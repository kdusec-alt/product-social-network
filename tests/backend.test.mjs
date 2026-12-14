import assert from 'node:assert/strict';import fs from 'node:fs';import {DatabaseSync} from 'node:sqlite';import app from '../dist/server/index.js';
const db=new DatabaseSync(':memory:');db.exec(fs.readFileSync('drizzle/0000_paleonet.sql','utf8'));db.exec(fs.readFileSync('drizzle/0001_demo_sessions.sql','utf8'));db.exec(fs.readFileSync('drizzle/0002_direct_messages.sql','utf8'));
const DB={prepare(sql){let args=[];return {bind(...values){args=values.map(v=>v instanceof ArrayBuffer?new Uint8Array(v):v);return this},first:async()=>db.prepare(sql).get(...args)||null,all:async()=>({results:db.prepare(sql).all(...args)}),run:async()=>db.prepare(sql).run(...args)}} ,async batch(statements){db.exec('BEGIN');try{const result=[];for(const stmt of statements)result.push(await stmt.all());db.exec('COMMIT');return result}catch(e){db.exec('ROLLBACK');throw e}}};
const objects=new Map();const versions=new Map();
const BUCKET={async put(key,value,{onlyIf}={}){
  if(onlyIf instanceof Headers ? onlyIf.get('If-None-Match')==='*'&&objects.has(key) : onlyIf&&onlyIf.etagMatches!==versions.get(key))return null;
  const etag=crypto.randomUUID();objects.set(key,String(value));versions.set(key,etag);return {etag};
},async get(key){const value=objects.get(key);return objects.has(key)?{etag:versions.get(key),text:async()=>value}:null},async list({prefix}){return{objects:[...objects.keys()].filter(key=>key.startsWith(prefix)).map(key=>({key}))}}};const testPassword=crypto.randomUUID();const env={TRUST_SITES_HEADERS:'true',DB,...(process.env.TEST_D1_STORAGE?{}:{BUCKET}),OWNER_EMAIL:'owner@example.invalid',DEMO_PASSWORD:testPassword,DEMO_PROFILES_JSON:JSON.stringify({demo:['Demo User','PM','admin']})};
async function req(path,uid,email,method='GET',data){const headers=new Headers({'oai-authenticated-user-id':uid,'oai-authenticated-user-email':email,'origin':'https://test.example'});if(data)headers.set('content-type','application/json');const r=await app.fetch(new Request('https://test.example'+path,{method,headers,body:data?JSON.stringify(data):undefined}),env);let result=await r.text();try{result=JSON.parse(result)}catch{};return{status:r.status,data:result}}
let r=await req('/api/me','owner-id','owner@example.invalid');assert.equal(r.status,200);assert.equal(r.data.user.role,'admin');
const absentOrigin=await app.fetch(new Request('https://test.example/api/models',{method:'POST',headers:{'oai-authenticated-user-id':'owner-id','oai-authenticated-user-email':'owner@example.invalid','content-type':'application/json'},body:'{}'}),env);assert.equal(absentOrigin.status,403,'unsafe request without Origin must be rejected');
const foreignOrigin=await app.fetch(new Request('https://test.example/api/models',{method:'POST',headers:{'oai-authenticated-user-id':'owner-id','oai-authenticated-user-email':'owner@example.invalid','origin':'https://attacker.example','content-type':'application/json'},body:'{}'}),env);assert.equal(foreignOrigin.status,403,'cross-origin unsafe request must be rejected');
const malformed=await app.fetch(new Request('https://test.example/api/login',{method:'POST',headers:{origin:'https://test.example','content-type':'application/json'},body:'{bad json'}),env);assert.equal(malformed.status,400,'malformed JSON returns a client error');
assert.equal(malformed.headers.get('x-content-type-options'),'nosniff');assert.equal(malformed.headers.get('x-frame-options'),'SAMEORIGIN');assert.equal(malformed.headers.get('referrer-policy'),'strict-origin-when-cross-origin');
const unapprovedLLM=await app.fetch(new Request('https://test.example/api/mrc-ai',{method:'POST',headers:{'oai-authenticated-user-id':'owner-id','oai-authenticated-user-email':'owner@example.invalid','origin':'https://test.example','content-type':'application/json'},body:JSON.stringify({task:'extract_trial_notice',input:{text:'private test'}})}),{...env,MRC_LLM_API_URL:'https://example.invalid/v1/chat/completions',MRC_LLM_MODEL:'test'});assert.equal(unapprovedLLM.status,503,'LLM host must be explicitly approved by IT');
r=await req('/api/models','owner-id','owner@example.invalid','POST',{code:'BBB-1988',color:'BTWA-300',launchDate:'2027-09-23'});assert.equal(r.status,201,JSON.stringify(r));const modelId=r.data.id;
assert.ok(db.prepare('SELECT count(*) n FROM checklist_items').get().n>190);
r=await req('/api/invites','owner-id','owner@example.invalid','POST',{email:'demo1@example.com',unit:'DCC',name:'Demo User 1'});assert.equal(r.status,200);
r=await req('/api/me','demo1-id','demo1@example.com');assert.equal(r.status,200);assert.equal(r.data.user.unit,'DCC');
const avatar='data:image/jpeg;base64,/9j/2Q==';
r=await req('/api/profile','demo1-id','demo1@example.com','PUT',{nickname:'DCC_Demo User',avatar});assert.equal(r.status,200);
r=await req('/api/users','owner-id','owner@example.invalid');assert.equal(r.status,200,JSON.stringify(r.data));assert.equal(r.data.find(member=>member.id==='demo1-id').avatar,avatar);assert.equal(r.data.find(member=>member.id==='demo1-id').nickname,'DCC_Demo User');
r=await req('/api/profile','owner-id','owner@example.invalid');assert.notEqual(r.data.avatar,avatar);
r=await req('/api/posts','owner-id','owner@example.invalid','POST',{modelId,title:'測試新型體問題',body:'@DCC 請確認主材',ownerUnit:'DCC',assignments:[{unit:'DCC',request:'回覆 BOM',dueAt:'2026-11-17'}]});assert.equal(r.status,201,JSON.stringify(r));const postId=r.data.id;
r=await req('/api/notifications','demo1-id','demo1@example.com');assert.equal(r.data.filter(n=>n.kind==='assignment').length,1);
r=await req('/api/posts/'+postId,'demo1-id','demo1@example.com');assert.equal(r.data.assignments.length,1);const assignmentId=r.data.assignments[0].id;
r=await req('/api/assignments/'+assignmentId,'demo1-id','demo1@example.com','PATCH',{status:'done',note:'BOM 已確認'});assert.equal(r.status,200,JSON.stringify(r));
r=await req('/api/posts/'+postId,'owner-id','owner@example.invalid');assert.ok(r.data.comments.some(c=>c.body.includes('BOM 已確認')));
r=await req('/api/models/'+modelId+'/checklist','demo1-id','demo1@example.com');const item=r.data.find(x=>x.unit==='DCC');assert.ok(item);
r=await req('/api/checklist/'+item.id,'demo1-id','demo1@example.com','PATCH',{status:'progress',note:'資料核對中'});assert.equal(r.status,200,JSON.stringify(r));
const shared={id:'SHARED-1',model:'BBB-1988',color:'BTWA-300',title:'跨帳號測試',author:'Demo User',comments:[]};
assert.equal((await req('/api/classic-state/posts/SHARED-1','owner-id','owner@example.invalid','PUT',shared)).status,200);
assert.equal((await req('/api/classic-state?kind=posts','demo1-id','demo1@example.com')).data[0].data.title,'跨帳號測試');
assert.equal((await req('/api/classic-state/posts/SHARED-1','demo1-id','demo1@example.com','DELETE')).status,403);
const reply={...shared,comments:[{name:'Demo User 1',time:'11/17',text:'已確認'}]};
assert.equal((await req('/api/classic-state/posts/SHARED-1','demo1-id','demo1@example.com','PUT',reply)).data.data.comments.length,1);
const templateResult=await req('/api/checklist-templates','demo1-id','demo1@example.com');assert.equal(templateResult.status,200,JSON.stringify(templateResult));const templates=templateResult.data;
assert.equal((await req('/api/checklist-templates','demo1-id','demo1@example.com','PUT',{unit:'PED',items:templates.PED})).status,403);
const revised=[...templates.DCC,{id:'DCC-NEW',zh:'新檢核',vi:'Kiểm tra mới',en:'New check',targetRule:'',owners:'DCC',dimension:'',source:'新檢核'}];
assert.equal((await req('/api/checklist-templates','demo1-id','demo1@example.com','PUT',{unit:'DCC',items:revised})).status,200);
assert.equal(db.prepare("SELECT count(*) n FROM checklist_items WHERE model_id=? AND template_id='DCC-NEW'").get(modelId).n,1);
r=await req('/api/report','owner-id','owner@example.invalid');assert.equal(r.status,200);assert.ok(r.data.includes('BBB-1988'));
assert.ok(db.prepare("SELECT count(*) n FROM audit_events WHERE action='download'").get().n===1);
console.log('Backend lifecycle OK: identity, invite, model template, assignment, notification, checklist, report audit');

const login=await app.fetch(new Request('https://test.example/api/login',{method:'POST',headers:{origin:'https://test.example','content-type':'application/json'},body:JSON.stringify({account:'demo',password:testPassword})}),env);assert.equal(login.status,200,await login.text());const cookie=login.headers.get('set-cookie').split(';')[0];const signed=await app.fetch(new Request('https://test.example/api/me',{headers:{cookie}}),env);assert.equal((await signed.json()).user.name,'Demo User');
const migrated=await app.fetch(new Request('https://test.example/api/legacy-import',{method:'POST',headers:{cookie,origin:'https://test.example','content-type':'application/json'},body:JSON.stringify({posts:[{id:'OLD-1',model:'JDB-1666',color:'HV6474-400',title:'舊 MRC 問題',author:'Example User · PED',body:'原始紀錄',comments:[{name:'Demo User',text:'已確認'}]}],projects:[]})}),env);assert.equal(migrated.status,200,await migrated.clone().text());assert.equal((await migrated.json()).posts,1);assert.ok(db.prepare("SELECT count(*) n FROM posts WHERE title='舊 MRC 問題'").get().n===1);console.log('Demo sign-in and legacy migration OK');
const logout=await app.fetch(new Request('https://test.example/api/logout',{method:'POST',headers:{cookie,origin:'https://test.example'}}),env);assert.equal(logout.status,200);assert.ok(logout.headers.get('set-cookie').includes('paleo_signed_out=1'));
const signedOut=await app.fetch(new Request('https://test.example/api/me',{headers:{cookie:'paleo_signed_out=1','oai-authenticated-user-id':'owner-id','oai-authenticated-user-email':'owner@example.invalid'}}),env);assert.equal(signedOut.status,401);


// Trial prerequisites: exact matching, six mandatory pending checks, permissions and stale saves.
const project={id:'READY-TRIAL',season:'SU27',model:'SWBT-1790',color:'IW3943-700',items:[]};
assert.equal((await req('/api/classic-state/projects/READY-TRIAL','owner-id','owner@example.invalid','PUT',project)).status,200);
const trialPost={id:'MAIL-TRIAL',author:'Demo User',model:project.model,color:project.color,comments:[],trialReadiness:{stage:'內部全套試做',time:'12/1 13:30',items:[{id:'sample',status:'done'}]}};
r=await req('/api/classic-state/posts/MAIL-TRIAL','owner-id','owner@example.invalid','PUT',trialPost);
assert.equal(r.status,200);assert.equal(r.data.data.readinessId,project.id);assert.equal(r.data.data.trialReadiness.items.length,6);assert.ok(r.data.data.trialReadiness.items.every(i=>i.status==='pending'));
const trialUpdate={itemId:'sample',status:'done',note:'Physical sample checked; signed receipt ref TEST-01',revision:0};
assert.equal((await req('/api/classic-trial/MAIL-TRIAL','demo1-id','demo1@example.com','PATCH',trialUpdate)).status,403);
assert.equal((await req('/api/classic-trial/MAIL-TRIAL','owner-id','owner@example.invalid','PATCH',{...trialUpdate,note:''})).status,400);
r=await req('/api/classic-trial/MAIL-TRIAL','owner-id','owner@example.invalid','PATCH',trialUpdate);assert.equal(r.status,200);assert.equal(r.data.data.trialReadiness.revision,1);
assert.equal((await req('/api/classic-trial/MAIL-TRIAL','owner-id','owner@example.invalid','PATCH',trialUpdate)).status,409);
r=await req('/api/classic-state/posts/MAIL-TRIAL','owner-id','owner@example.invalid','PUT',trialPost);assert.equal(r.data.data.trialReadiness.items[0].status,'done');assert.equal(r.data.data.trialReadiness.revision,1);
const assignedPost={id:'CLOSE-GUARD',author:'Demo User',model:'SWBT-1790',color:'IW3943-700',status:'progress',assignments:[{id:'FB-1',status:'open'}],comments:[]};
assert.equal((await req('/api/classic-state/posts/CLOSE-GUARD','owner-id','owner@example.invalid','PUT',assignedPost)).status,200);
assert.equal((await req('/api/classic-state/posts/CLOSE-GUARD','owner-id','owner@example.invalid','PUT',{...assignedPost,status:'closed'})).status,409,'cannot close while assigned feedback remains open');
assert.equal((await req('/api/classic-state/posts/CLOSE-GUARD','owner-id','owner@example.invalid','PUT',{...assignedPost,status:'closed',assignments:[{id:'FB-1',status:'done'}]})).status,200,'closure allowed after assigned feedback is complete');
const mismatch={...trialPost,id:'MAIL-NOMATCH',color:'IW3943-701'};
r=await req('/api/classic-state/posts/MAIL-NOMATCH','owner-id','owner@example.invalid','PUT',mismatch);assert.equal(r.data.data.readinessId,null);
assert.equal((await req('/api/classic-trial/MAIL-NOMATCH','owner-id','owner@example.invalid','PATCH',{readinessId:project.id,revision:0})).status,400);
assert.equal((await req('/api/classic-state/projects/READY-TRIAL-2','owner-id','owner@example.invalid','PUT',{...project,id:'READY-TRIAL-2',season:'FA27'})).status,200);
r=await req('/api/classic-state/posts/MAIL-AMBIG','owner-id','owner@example.invalid','PUT',{...trialPost,id:'MAIL-AMBIG'});assert.equal(r.data.data.readinessId,null);
assert.equal((await req('/api/classic-trial/MAIL-AMBIG','owner-id','owner@example.invalid','PATCH',{readinessId:project.id,revision:0})).status,200);
// Meeting mode shares MRC records, enforces six-check Ready, carries source links and preserves revisions.
const projectRecord={id:project.id,data:{...project,items:[]}};
assert.equal((await req('/api/classic-state/projects/'+project.id,'owner-id','owner@example.invalid','PUT',project)).status,200);
const meeting={id:'MTG-ERC1-1',projectId:project.id,type:'meeting',title:'Trial readiness review',data:{title:'Trial readiness review',meetingType:'Trial review',meetingDate:'2026-12-07',status:'draft',agenda:['Review six checks'],actions:[{id:'ACT-1',title:'Confirm sample shoes',unit:'CM',priority:'high',status:'open',linkedPostId:'MAIL-TRIAL'},{id:'ACT-2',title:'Prepare overdue test',unit:'PM',assigneeId:'owner-id',due:'2026-12-06',priority:'urgent',status:'open'}],decision:{status:'ready',reason:''},minutes:'Reviewed draft'}};

const pendingReady=await req('/api/mrc-records','owner-id','owner@example.invalid','POST',meeting);assert.equal(pendingReady.status,409,'Ready decision is blocked until all six MRC checks pass');
let checkRevision=0;for(const itemId of ['sample','flow','mold','material','chemical','machine']){const saved=await req('/api/classic-mrc/'+project.id+'/checks','owner-id','owner@example.invalid','PATCH',{itemId,status:'done',note:'verified by test',revision:checkRevision++});assert.equal(saved.status,200,JSON.stringify(saved.data));}
r=await req('/api/mrc-records','owner-id','owner@example.invalid','POST',meeting);assert.equal(r.status,201,JSON.stringify(r.data));
const revisedMeeting=JSON.parse(JSON.stringify(meeting));revisedMeeting.data.status='published';revisedMeeting.data.minutes='Reviewed and approved minutes';
assert.equal((await req('/api/mrc-records','owner-id','owner@example.invalid','POST',revisedMeeting)).status,200);
let history=await req('/api/mrc-records/MTG-ERC1-1/history','owner-id','owner@example.invalid');assert.equal(history.status,200);assert.equal(history.data.length,1);assert.equal(history.data[0].data.status,'draft');assert.equal((await req('/api/mrc-records/MTG-ERC1-1/history','demo1-id','demo1@example.com')).status,403,'meeting history is restricted to its owner, PM/admin or same unit');const kb=await req('/api/knowledge','owner-id','owner@example.invalid');assert.ok(kb.data.meetings.some(x=>x.id==='MTG-ERC1-1'&&x.projectId===project.id),'published meeting is linked into existing product knowledge');const reverted=JSON.parse(JSON.stringify(revisedMeeting));reverted.data.status='draft';assert.equal((await req('/api/mrc-records','owner-id','owner@example.invalid','POST',reverted)).status,409,'published minutes cannot be silently downgraded');const meetingNotices=await req('/api/notifications','owner-id','owner@example.invalid');assert.ok(meetingNotices.data.some(x=>x.id==='meeting:MTG-ERC1-1:ACT-2'&&x.kind==='meeting_overdue'));
const invalidClose=JSON.parse(JSON.stringify(revisedMeeting));invalidClose.id='MTG-ERC1-2';invalidClose.data.actions[0].status='done';
assert.equal((await req('/api/mrc-records','owner-id','owner@example.invalid','POST',invalidClose)).status,400,'Action closure requires evidence');
console.log('Meeting mode passed: Ready gate, MRC-linked record, reviewed publication, immutable revision and closure evidence');
console.log('Trial readiness passed: exact/ambiguous matching, mandatory evidence, ACL, stale revision and whole-post preservation');

const racePath='/api/classic-state/posts/RACE-1';
const racePost={...shared,id:'RACE-1',mailHistory:[],mailAttachments:[]};
const writeRace=data=>req(racePath,'owner-id','owner@example.invalid','PUT',data);
assert.equal((await writeRace(racePost)).status,200);
const updates=['one','two'].map(hash=>({...racePost,comments:[{name:'Demo User',time:'1',text:hash}],mailHistory:[{hash}],mailAttachments:[{attachmentId:hash}]}));
for(const result of await Promise.all(updates.map(writeRace)))assert.equal(result.status,200);
const replay=await writeRace(updates[0]);
for(const field of ['comments','mailHistory','mailAttachments'])assert.equal(replay.data.data[field].length,2);


// MRC uniqueness must hold across concurrent requests with different record IDs.
const parallelProjects = ['UNIQUE-A','UNIQUE-B'].map(id=>({id,model:'SOB-1743GS',color:'IU6313-003',season:'SU27',items:[]}));
const parallelResults=await Promise.all(parallelProjects.map(project=>req('/api/classic-state/projects/'+project.id,'owner-id','owner@example.invalid','PUT',project)));
const projectRows=(await req('/api/classic-state?kind=projects','owner-id','owner@example.invalid')).data;
assert.equal(projectRows.filter(row=>row.data.model==='SOB-1743GS'&&row.data.color==='IU6313-003'&&row.data.season==='SU27').length,1,'concurrent requests must not create duplicate MRCs');
for(const result of parallelResults)assert.equal(result.status,200);
const winner=parallelResults[0].data;
assert.equal(parallelResults[1].data.id,winner.id);
assert.equal(winner.data.trialChecks.length,6);
const retry={...parallelProjects[0],id:'RETRY-MRC',season:' su27 ',model:'sob1743gs'};
const repeat=()=>req('/api/classic-state/projects/'+retry.id,'owner-id','owner@example.invalid','PUT',retry);
assert.equal((await repeat()).data.id,winner.id);
const checkPath='/api/classic-mrc/'+winner.id+'/checks';
assert.equal((await req(checkPath,'demo1-id','demo1@example.com','POST')).status,403);
const objectKey='classic/projects/'+winner.id+'.json';
// Simulate a failed materialization after the unique claim was written.
if(process.env.TEST_D1_STORAGE)db.prepare('DELETE FROM storage_objects WHERE key=?').run(objectKey);
else objects.delete(objectKey);
assert.deepEqual((await repeat()).data,winner);
const partial=structuredClone(winner);
partial.data.trialChecks=partial.data.trialChecks.slice(0,1);
Object.assign(partial.data.trialChecks[0],{status:'done',note:'verified',evidence:[{attachmentId:'keep'}]});
if(process.env.TEST_D1_STORAGE)db.prepare('UPDATE storage_objects SET value=? WHERE key=?').run(Buffer.from(JSON.stringify(partial)),objectKey);
else await BUCKET.put(objectKey,JSON.stringify(partial));
const initialize=()=>req(checkPath,'owner-id','owner@example.invalid','POST');
for(const response of await Promise.all([initialize(),initialize(),initialize()])){
 assert.equal(response.status,200);
 assert.equal(response.data.data.trialChecks.length,6);
 assert.equal(response.data.data.trialChecksRevision,1);
 assert.deepEqual(response.data.data.trialChecks[0],partial.data.trialChecks[0]);
}
console.log('MRC concurrency, recoverable claim, repeat initialization, evidence preservation and ACL passed');

const independentMail={id:'MAIL-INDEPENDENT',author:'Administrator',source:'Outlook MSG',mailHash:'standalone-test',model:'BBB-4321',color:'AB1234-001',comments:[]};
assert.equal((await req('/api/classic-state/posts/MAIL-INDEPENDENT','owner-id','owner@example.invalid','PUT',independentMail)).status,200);
assert.equal((await req('/api/classic-trial/MAIL-INDEPENDENT','demo1-id','demo1@example.com','POST')).status,403);
const createTrial=()=>req('/api/classic-trial/MAIL-INDEPENDENT','owner-id','owner@example.invalid','POST');
const createdTrials=await Promise.all([createTrial(),createTrial()]);
for(const result of createdTrials){assert.equal(result.status,200);assert.equal(result.data.data.trialReadiness.items.length,6)}
const changed=await req('/api/classic-trial/MAIL-INDEPENDENT','owner-id','owner@example.invalid','PATCH',{revision:0,itemId:'sample',status:'done',note:'checked'});
assert.equal(changed.status,200);
assert.equal((await createTrial()).data.data.trialReadiness.items[0].note,'checked');
console.log('Independent trial checklist creation, retry and permissions passed');
const evidenceUrl='https://test.example/api/classic-attachments?post=MAIL-INDEPENDENT&trialItem=sample&name=shoe.png&mime=image%2Fpng';
const evidenceHeaders={'oai-authenticated-user-id':'owner-id','oai-authenticated-user-email':'owner@example.invalid','origin':'https://test.example','content-type':'image/png'};
const evidenceResponse=await app.fetch(new Request(evidenceUrl,{method:'POST',headers:evidenceHeaders,body:new Uint8Array([137,80,78,71])}),env);
assert.equal(evidenceResponse.status,201);
const evidence=await evidenceResponse.json();
const afterEvidence=await createTrial();
assert.equal(afterEvidence.data.data.trialReadiness.items[0].evidence[0].attachmentId,evidence.id);
assert.equal(afterEvidence.data.data.trialReadiness.items[0].note,'checked');
console.log('Independent checklist photo and note persistence passed');
