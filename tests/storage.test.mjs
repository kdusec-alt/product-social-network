import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {createD1Bucket,FILE_LIMIT,OBJECT_BUDGET} from '../worker/storage.js';
import app from '../dist/server/index.js';
const db=new DatabaseSync(':memory:');
for(const f of ['0000_paleonet.sql','0001_demo_sessions.sql','0002_direct_messages.sql'])db.exec((await import('node:fs')).readFileSync('drizzle/'+f,'utf8'));
let lastChanges=0;
const DB={prepare(sql){let args=[];return {bind(...v){args=v.map(x=>x instanceof ArrayBuffer?new Uint8Array(x):x);return this},first:async()=>db.prepare(sql).get(...args)||null,all:async()=>{const before=db.prepare('SELECT total_changes() AS n').get().n;const results=db.prepare(sql).all(...args);lastChanges=db.prepare('SELECT total_changes() AS n').get().n-before;return {results,meta:{changes:lastChanges}}},run:async()=>db.prepare(sql).run(...args)}},async batch(stmts){db.exec('BEGIN');try{const r=[];for(const s of stmts)r.push(await s.all());db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}}};
const store=createD1Bucket(DB);
assert.equal(await store.put('cas/row','v1',{expected:null}),true);
const casSnapshot=(await store.get('cas/row')).snapshot;
assert.equal(await store.put('cas/row','v2',{expected:casSnapshot}),true);
assert.equal(lastChanges,2,'one object update and its usage trigger both count toward total_changes');
assert.equal(await store.put('cas/row','stale',{expected:casSnapshot}),false);
assert.equal(await store.put('cas/row','duplicate',{expected:null}),false);
assert.equal(await (await store.get('cas/row')).text(),'v2');
await store.delete('cas/row');
await store.put('test/unicode','中文 🌏',{httpMetadata:{contentType:'text/plain'}});
assert.equal(await (await store.get('test/unicode')).text(),'中文 🌏');
const original=new Uint8Array([0,255,128,0,10]);await store.put('test/binary',original);
assert.deepEqual(new Uint8Array(await (await store.get('test/binary')).arrayBuffer()),original);
const before=await store.stats();await store.put('test/binary',new Uint8Array([1]));const after=await store.stats();assert.equal(before.objectBytes-after.objectBytes,4);
await store.put('test/x_1','x');await store.put('test/xA1','y');assert.equal((await store.list({prefix:'test/x_'})).objects.length,1);
const first=await store.list({prefix:'test/',limit:2});assert.equal(first.truncated,true);const second=await store.list({prefix:'test/',limit:2,cursor:first.cursor});assert.equal(first.objects.length+second.objects.length,4);
await assert.rejects(store.put('too-large',new Uint8Array(FILE_LIMIT+1)),e=>e.status===413);
assert.equal(await store.get('too-large'),null);
await store.delete('test/binary');assert.equal(await store.get('test/binary'),null);await store.delete('not-found');
const actualUsage=(await store.stats()).objectBytes;
db.prepare('UPDATE storage_usage SET bytes=? WHERE id=1').run(OBJECT_BUDGET);
await assert.rejects(store.put('over-budget','x'),e=>e.status===507);assert.equal(await store.get('over-budget'),null);
// Smaller replacements are allowed at the quota boundary, without a transient double charge.
await store.put('test/unicode','a');
db.prepare('UPDATE storage_usage SET bytes=(SELECT COALESCE(SUM(size),0) FROM storage_objects) WHERE id=1').run();
const used=await store.stats();assert.ok(used.objectBytes<actualUsage);
const password=crypto.randomUUID();const profiles={tino:['Tino','PM','admin'],tino1:['Tino 1','DCC','member'],tino2:['Tino 2','PED','member'],tino3:['Tino 3','QM','member'],tino4:['CM Tino','CM','member']};
const env={DB,DEMO_PASSWORD:password,DEMO_PROFILES_JSON:JSON.stringify(profiles)};
const cookies={};
async function req(path,account,method='GET',data,raw=false){const headers={origin:'https://test.example',...(cookies[account]?{cookie:cookies[account]}:{})};if(data!==undefined)headers['content-type']=raw?'image/png':'application/json';return app.fetch(new Request('https://test.example'+path,{method,headers,body:data===undefined?undefined:raw?data:JSON.stringify(data)}),env)}
for(const account of Object.keys(profiles)){const r=await req('/api/login',account,'POST',{account,password});assert.equal(r.status,200,await r.clone().text());cookies[account]=r.headers.get('set-cookie').split(';')[0];}
const members=await (await req('/api/users','tino')).json();for(const a of Object.keys(profiles))assert.ok(members.some(m=>m.id==='demo:'+a));
const post={id:'SHARE',author:'Tino',model:'TEST-1',color:'TEST-001',title:'Shared',comments:[]};assert.equal((await req('/api/classic-state/posts/SHARE','tino','PUT',post)).status,200);
assert.equal((await (await req('/api/classic-state?kind=posts','tino1')).json())[0].data.title,'Shared');

assert.equal((await req('/api/classic-state/posts/SHARE','tino1','DELETE')).status,403);
const pendingPost={id:'PENDING-CLOSE',author:'Tino',title:'Pending',status:'progress',comments:[],assignments:[{assignee:'PED',status:'open'}]};
assert.equal((await req('/api/classic-state/posts/PENDING-CLOSE','tino','PUT',pendingPost)).status,200);
assert.equal((await req('/api/classic-state/posts/PENDING-CLOSE','tino','PUT',{...pendingPost,status:'closed'})).status,409);
const stillOpen=(await (await req('/api/classic-state?kind=posts','tino')).json()).find(row=>row.id==='PENDING-CLOSE');
assert.equal(stillOpen.data.status,'progress');
assert.equal(stillOpen.data.assignments[0].status,'open');
assert.equal((await req('/api/classic-state/posts/PENDING-CLOSE','tino','PUT',{...pendingPost,status:'closed',assignments:[{assignee:'PED',status:'done'}]})).status,200);

// Six pre-trial checks belong to the MRC model record, are auditable, and support evidence uploads.
const mrcProject={id:'READY-MRC',model:'BBB-1988',color:'BTWA-300',items:[],season:'SU27',factory:'A'};
assert.equal((await req('/api/classic-state/projects/READY-MRC','tino','PUT',mrcProject)).status,200);
let mrcState=(await (await req('/api/classic-state?kind=projects','tino1')).json()).find(row=>row.id==='READY-MRC').data;
assert.equal(mrcState.trialChecks.length,6);assert.equal(mrcState.trialChecks.every(x=>x.status==='pending'),true);
assert.equal((await req('/api/classic-mrc/READY-MRC/checks','tino1','PATCH',{itemId:'machine',status:'done',note:'machine signed',revision:0})).status,403);
const mrcCheckResponse=await req('/api/classic-mrc/READY-MRC/checks','tino4','PATCH',{itemId:'machine',status:'done',note:'CM 確認量產標準機台',revision:0});
assert.equal(mrcCheckResponse.status,200,await mrcCheckResponse.clone().text());const mrcChecked=await mrcCheckResponse.json();
assert.equal(mrcChecked.data.trialChecks.find(x=>x.id==='machine').updatedBy,'CM Tino');assert.equal(mrcChecked.data.trialChecksRevision,1);
const mrcPhotoResponse=await req('/api/mrc-check-evidence?project=READY-MRC&item=flow&name=flow.png&mime=image/png','tino2','POST',original,true);
assert.equal(mrcPhotoResponse.status,200,await mrcPhotoResponse.clone().text());const mrcPhoto=await mrcPhotoResponse.json();
assert.equal(mrcPhoto.project.data.trialChecks.find(x=>x.id==='flow').evidence[0].name,'flow.png');assert.equal(mrcPhoto.project.data.trialChecksRevision,2);
const mrcPhotoRead=await req('/api/classic-attachments/'+mrcPhoto.id,'tino3');assert.equal(mrcPhotoRead.status,200);assert.deepEqual(new Uint8Array(await mrcPhotoRead.arrayBuffer()),original);
assert.equal((await req('/api/classic-mrc/READY-MRC/checks','tino4','PATCH',{itemId:'flow',status:'done',note:'stale change',revision:1})).status,409);
assert.equal((await req('/api/classic-state/projects/READY-MRC','tino','PUT',{...mrcChecked.data,id:'READY-MRC',model:'BBB-1988',color:'BTWA-300',items:[]})).status,200);
mrcState=(await (await req('/api/classic-state?kind=projects','tino1')).json()).find(row=>row.id==='READY-MRC').data;
assert.equal(mrcState.trialChecks.find(x=>x.id==='machine').status,'done');assert.equal(mrcState.trialChecks.find(x=>x.id==='flow').evidence[0].name,'flow.png');

const upload=await req('/api/classic-attachments?post=SHARE&name=test.png&mime=image/png','tino','POST',original,true);assert.equal(upload.status,201,await upload.clone().text());const attachment=await upload.json();
const download=await req('/api/classic-attachments/'+attachment.id,'tino1');assert.equal(download.status,200);assert.deepEqual(new Uint8Array(await download.arrayBuffer()),original);
assert.equal((await req('/api/classic-attachments/'+attachment.id,'anonymous')).status,401);
assert.equal((await req('/api/classic-attachments?post=SHARE&name=big.png&mime=image/png','tino','POST',new Uint8Array(FILE_LIMIT+1),true)).status,413);
const trial={id:'TRIAL-UPLOAD',author:'Tino',model:'SWBT-1790',color:'IW3943-700',title:'Trial readiness',comments:[],trialReadiness:{stage:'MST',time:'2026-12-10'}};
assert.equal((await req('/api/classic-state/posts/TRIAL-UPLOAD','tino','PUT',trial)).status,200);
assert.equal((await req('/api/classic-attachments?post=TRIAL-UPLOAD&trialItem=sample&name=sample.png&mime=image/png','tino1','POST',original,true)).status,403);
const cmUpload=await req('/api/classic-attachments?post=TRIAL-UPLOAD&trialItem=flow&name=flow.png&mime=image/png','tino4','POST',original,true);assert.equal(cmUpload.status,201,await cmUpload.clone().text());const cmEvidence=await cmUpload.json();assert.equal(cmEvidence.uploadedBy,'CM Tino');
const trialUpload=await req('/api/classic-attachments?post=TRIAL-UPLOAD&trialItem=sample&name=sample.png&mime=image/png','tino','POST',original,true);assert.equal(trialUpload.status,201,await trialUpload.clone().text());const trialEvidence=await trialUpload.json();assert.equal(trialEvidence.revision,2);assert.equal(trialEvidence.uploadedBy,'Tino');
const trialState=await (await req('/api/classic-state?kind=posts','tino2')).json(),savedTrial=trialState.find(row=>row.id==='TRIAL-UPLOAD').data;assert.equal(savedTrial.trialReadiness.items[0].evidence[0].attachmentId,trialEvidence.id);
const cmConfirmResponse=await req('/api/classic-trial/TRIAL-UPLOAD','tino4','PATCH',{itemId:'machine',status:'done',note:'CM 已確認量產標準機台',revision:2});assert.equal(cmConfirmResponse.status,200,await cmConfirmResponse.clone().text());const cmConfirm=await cmConfirmResponse.json();assert.equal(cmConfirm.data.trialReadiness.items[5].updatedBy,'CM Tino');
const trialConfirmResponse=await req('/api/classic-trial/TRIAL-UPLOAD','tino','PATCH',{itemId:'sample',status:'done',note:'',revision:3});assert.equal(trialConfirmResponse.status,200,await trialConfirmResponse.clone().text());const trialConfirm=await trialConfirmResponse.json();assert.equal(trialConfirm.data.trialReadiness.items[0].status,'done');assert.equal(trialConfirm.data.trialReadiness.items[0].updatedBy,'Tino');
const savedConfirm=(await (await req('/api/classic-state?kind=posts','tino2')).json()).find(row=>row.id==='TRIAL-UPLOAD').data;assert.equal(savedConfirm.trialReadiness.items[0].evidence[0].name,'sample.png');assert.equal(savedConfirm.trialReadiness.items[0].status,'done');assert.equal(savedConfirm.trialReadiness.items[5].updatedBy,'CM Tino');
assert.equal((await req('/api/storage','tino1')).status,403);assert.equal((await req('/api/storage','tino')).status,200);
assert.equal((await req('/api/messages','tino','POST',{to:'demo:tino1',body:'Hello'})).status,201);
const dm=await (await req('/api/messages?with=demo:tino','tino1')).json();assert.equal(dm[0].body,'Hello');
assert.equal((await req('/api/messages','tino3','POST',{to:'demo:tino2',body:'Message for tino2'})).status,201);
const recipientInbox=await (await req('/api/messages','tino2')).json();
assert.equal(recipientInbox[0].sender_id,'demo:tino3');
assert.equal(recipientInbox[0].body,'Message for tino2');
assert.equal((await (await req('/api/messages?with=demo:tino3','tino2')).json())[0].body,'Message for tino2');
assert.equal((await (await req('/api/messages','tino1')).json()).some(message=>message.body==='Message for tino2'),false);
console.log('D1 storage passed: binary/text roundtrip, overwrite/delete quota accounting, pagination, size/quota rejection, four logins/members, shared post/attachment ACLs, MRC-owned six-check authorization, revision conflict, photo evidence and project-save preservation, audited trial evidence/checks and direct messages');

const spoof=await app.fetch(new Request('https://test.example/api/me',{headers:{'oai-authenticated-user-id':'demo:tino','oai-authenticated-user-email':'tino@paleonet.demo'}}),env);assert.equal(spoof.status,401);


