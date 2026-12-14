const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const input=fs.readFileSync('classic/paleo-knowledge.js','utf8');
let text=input.replace("  area.addEventListener('input'", "  window.api={buildProducts,matchingProducts,renderProduct,buildSimilarityIndex,similarEvents,groupThreadEvents,messageIdentity,setSnapshot:x=>knowledgeSnapshot=x,setSearch:x=>searchText=x,setStage:x=>selectedStage=x};return;\n  area.addEventListener('input'");
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const base={id:'one',model:'M-1000',color:'AB1234-001',title:'同樣標題',body:'鞋底脫膠',author:'Person',time:'2026/12/01',source:'Outlook MSG',status:'closed',comments:[{name:'A',text:'需要復測',time:'a'}]};
const clone={...base,id:'two',comments:[{name:'B',text:'不同回覆',time:'b'}]};
const en={...base,id:'three',model:'M-2000',color:'AB1234-002',title:'Outsole delamination',body:'Outsole debonding defect',comments:[]};
const vi={...base,id:'four',model:'M-3000',color:'AB1234-003',title:'Bong keo đế giày',body:'Phát hiện bong keo đế giày',comments:[]};
const other={...base,id:'five',model:'M-4000',color:'AB1234-004',title:'Order planning',body:'Confirm tomorrow',comments:[]};
const snapshot=JSON.stringify([base,clone,en,vi,other]);
const context={document:{querySelector:()=>({})},window:{},posts:[base,clone,en,vi,other],readinessProjects:[],uiLang:'zh',esc,activeUser:null,console};
vm.createContext(context);vm.runInContext(text,context);const api=context.window.api;
const products=api.buildProducts(),one=products.find(x=>x.model==='M-1000');
assert.equal(one.posts.length,2,'different IDs survive identical title/content/author/date');
assert.equal(one.events.length,2);
assert.deepEqual(Array.from(one.posts,x=>x.id).sort(),['one','two']);
assert.equal(one.posts[0].comments[0].text,'需要復測');
assert.equal(one.posts[1].comments[0].text,'不同回覆');
assert.equal(JSON.stringify(context.posts),snapshot,'no source mutations');
context.posts=[{...base,id:''},{...clone,id:''}];
assert.equal(api.buildProducts().find(x=>x.model==='M-1000').events.length,2,'missing IDs are never merged');
context.posts=[base,clone,en,vi,other];

const dbCopy={...base,comments:[{name:'DB',text:'歷史回覆',time:'old'}]};
const dbBefore=JSON.stringify(dbCopy);
api.setSnapshot({products:[{id:'db-model',code:'M-1000',color:'AB1234-001',posts:[dbCopy],items:[]}],unmatchedPosts:[]});
const combined=api.buildProducts().find(x=>x.model==='M-1000');
assert.equal(combined.events.length,2,'same original ID deduped across inputs');
assert.equal(combined.posts.find(x=>x.id==='one').comments.length,2,'distinct replies from same ID both remain visible');
assert.equal(JSON.stringify(dbCopy),dbBefore,'snapshot source not mutated');
assert.equal(JSON.stringify(context.posts),snapshot,'feed source not mutated');
api.setSnapshot(null);
const shown=api.matchingProducts(),shownOne=shown.find(x=>x.model==='M-1000'),index=api.buildSimilarityIndex(products);
const similar=api.similarEvents({...one,events:[one.events[0]]},index);
assert.ok(similar.some(row=>row.event.post.id==='three'),'English quality synonym');
assert.ok(similar.some(row=>row.event.post.id==='four'),'Vietnamese quality synonym');
assert.ok(!similar.some(row=>row.event.post.id==='five'),'unrelated record not forced into match');
assert.ok(similar.find(row=>row.event.post.id==='three').reasons.includes('脫膠'),'basis explains relationship');
let html=api.renderProduct(shownOne,index);
assert.ok(html.includes('相似歷史問題（僅供參考）'));
assert.ok(html.includes('關聯依據'));
assert.ok(html.includes('data-kb-open-post="three"'));
assert.ok(html.includes('data-kb-open-post="one"'));
assert.ok(html.includes('data-kb-open-post="two"'));
assert.ok((html.match(/<h3>同樣標題<\/h3>/g)||[]).length===2,'identical subjects keep individual titles');
for(const [lang,label] of [['en','Similar historical issues (reference)'],['vi','Vấn đề tương tự trước đây (tham khảo)']]){
 context.uiLang=lang;html=api.renderProduct(shownOne,index);assert.ok(html.includes(label),lang);
}
context.uiLang='zh';
const newer={...en,id:'future',time:'2026/12/12'},older={...en,id:'past',time:'2026/11/01'};
context.posts=[base,newer,older];
const dated=api.buildProducts(),datedOne=dated.find(x=>x.model==='M-1000'),datedMatches=api.similarEvents(datedOne,api.buildSimilarityIndex(dated));
assert.ok(datedMatches.some(x=>x.event.post?.id==='past'));
assert.ok(!datedMatches.some(x=>x.event.post?.id==='future'),'known future events are not called historical');
context.posts=[base,clone,en,vi,other];
api.setSearch('AB1234-001');
assert.equal(api.matchingProducts().find(x=>x.model==='M-1000').visibleEvents.length,2,'model/color search remains intact');
api.setStage('mrc');assert.equal(api.matchingProducts().find(x=>x.model==='M-1000').visibleEvents.length,0);
api.setStage('all');api.setSearch('');
const mrcProject={id:'project-1',model:'M-5000',color:'AB1234-005',items:[{id:'check1',unit:'QM',zh:'鞋底脫膠',status:'issue',note:'確認鞋底剝離'}]};
context.readinessProjects=[mrcProject];
const withMrc=api.buildProducts(),mrc=withMrc.find(x=>x.model==='M-5000'),mrcIndex=api.buildSimilarityIndex(withMrc);
assert.ok(mrc.events.some(x=>x.kind==='mrc'));
assert.ok(api.similarEvents(mrc,mrcIndex).some(x=>x.event.post?.id==='three'),'MRC text linked to post');
html=api.renderProduct(api.matchingProducts(withMrc).find(x=>x.model==='M-5000'),mrcIndex);
assert.ok(html.includes('data-kb-open-checklist="project-1"'),'MRC link preserved');
const post=(id,msg,refs)=>({kind:'post',post:{id,title:'same subject',mailMessageId:msg,mailReferences:refs}});
const a=post('a','<a@test.com>',''),b=post('b','<b@test.com>','<a@test.com>'),c=post('c','',''),d=post('d','','');
let groups=api.groupThreadEvents([a,b,c,d]);
assert.deepEqual(Array.from(groups,x=>Array.from(x,e=>e.post.id)),[['a','b'],['c'],['d']]);
const link=post('link','<link@test.com>','<a@test.com> <z@test.com>'),z=post('z','<z@test.com>','');
groups=api.groupThreadEvents([a,z,link]);assert.equal(groups.length,1,'transitive reliable IDs');
assert.equal(new Set(Array.from(groups[0],x=>x.post.id)).size,3,'grouping never removes events');
assert.equal(api.messageIdentity({mailMessageId:'not an email id'}).ownIds.size,0);
const sibling1=post('sibling-1','<s1@test.com>','<absent-parent@test.com>');
const sibling2=post('sibling-2','<s2@test.com>','<absent-parent@test.com>');
groups=api.groupThreadEvents([sibling1,sibling2]);
assert.equal(groups.length,2,'shared reference without the actual parent cannot join two messages');
const parentMail=post('parent','<absent-parent@test.com>','');
groups=api.groupThreadEvents([sibling1,sibling2,parentMail]);
assert.equal(groups.length,1,'both are directly linked to the actual parent');
const missingOwn=post('missing-own','','<a@test.com>');
groups=api.groupThreadEvents([a,missingOwn]);assert.equal(groups.length,2,'reference without own ID is ambiguous');
const mixed={kind:'post',post:{id:'mixed',title:'same subject',mailHistory:[{ids:['<a@test.com>','<mixed@test.com>']}]}};
groups=api.groupThreadEvents([a,mixed]);assert.equal(groups.length,2,'mixed history ids cannot prove ownership or reference');
const mixedWithOwn={kind:'post',post:{id:'mixed-own',title:'same subject',mailHistory:[{messageId:'<x@test.com>',ids:['<a@test.com>','<x@test.com>']}]}};
groups=api.groupThreadEvents([a,mixedWithOwn]);assert.equal(groups.length,2,'mixed ids cannot be treated as explicit references');
const fromHistory={kind:'post',post:{id:'history',title:'same subject',mailHistory:[{messageId:'<h@test.com>',inReplyTo:'<a@test.com>'}]}};
groups=api.groupThreadEvents([a,fromHistory]);assert.equal(groups.length,1,'explicit history own ID and reference establish relation');
const sameOwn=post('same-own','<a@test.com>','');
groups=api.groupThreadEvents([a,sameOwn]);assert.equal(groups.length,1,'same actual Message-ID may group without deleting records');
assert.equal(groups[0].length,2);
const unrelated=post('unrelated','<different@test.com>','');
groups=api.groupThreadEvents([a,unrelated]);assert.equal(groups.length,2,'same subject alone cannot link independent message IDs');
const roles=api.messageIdentity({mailMessageId:'<OWN@EXAMPLE.COM>',references:'<other@example.com>',mailHistory:[{messageId:'<reply@example.com>',ids:['<unclassified@example.com>']}]});
assert.ok(roles.ownIds.has('<own@example.com>')&&roles.ownIds.has('<reply@example.com>'));
assert.ok(roles.referenceIds.has('<other@example.com>'));
assert.ok(!roles.ownIds.has('<other@example.com>')&&!roles.referenceIds.has('<unclassified@example.com>'));
const visibleSiblings=[{...base,id:'display-s1',mailMessageId:'<s1@test.com>',mailReferences:'<absent-parent@test.com>'},{...base,id:'display-s2',mailMessageId:'<s2@test.com>',mailReferences:'<absent-parent@test.com>'}];
context.posts=visibleSiblings;context.readinessProjects=[];
const groupedData=api.matchingProducts().find(x=>x.model==='M-1000');
const beforeGrouping=JSON.stringify(visibleSiblings);
let groupedHtml=api.renderProduct(groupedData);
assert.ok(!groupedHtml.includes('class="kbThread"'),'shared reference alone is not visually grouped');
assert.equal((groupedHtml.match(/data-kb-open-post=/g)||[]).length,2,'both source links visible');
context.posts=[...visibleSiblings,{...base,id:'display-parent',mailMessageId:'<absent-parent@test.com>',mailReferences:''}];
const linkedData=api.matchingProducts().find(x=>x.model==='M-1000');
groupedHtml=api.renderProduct(linkedData);
assert.ok(groupedHtml.includes('class="kbThread"'),'actual parent makes a visible thread');
assert.equal((groupedHtml.match(/data-kb-open-post=/g)||[]).length,3,'grouped events keep all source links');
assert.equal(JSON.stringify(visibleSiblings),beforeGrouping,'thread display does not mutate original posts');

const malicious={...base,id:'evil',title:'<img src=x onerror=alert(1)> 脫膠',model:'M-6000',color:'AB1234-006'};
context.posts=[base,malicious];context.readinessProjects=[];const escaped=api.buildProducts(),idx=api.buildSimilarityIndex(escaped);
html=api.renderProduct(api.matchingProducts(escaped).find(x=>x.model==='M-1000'),idx);
assert.ok(!html.includes('<img src=x onerror=alert(1)>'),'suggestions escaped');
const css=fs.readFileSync('classic/paleo.css','utf8');
assert.ok(css.includes('body[data-theme="dark"] .kbRelated'),'existing dark-mode styles cover related references');
assert.ok(fs.readFileSync('classic/index.html','utf8').includes('.kbRelated{'),'existing light-mode styles cover related references');
// Isolate pairs so a third recommendation cannot hide a false positive.
function compare(source, candidate) {
  const product = (id, body, at) => ({
    key:id, events:[{kind:'post',post:{id},body,at,title:'周三廠型體團隊會議'}]
  });
  const current=product('current', source, '2026-12-10');
  const past=product('past', candidate, '2026-12-01');
  return api.similarEvents(current,api.buildSimilarityIndex([current,past]));
}
const pairs=[
  ['開膠','底加發現大底 RB/TPU 開膠','Outsole RB-to-TPU delamination observed during stock fitting','TPU/EVA outsole delamination during stock fitting'],
  ['黏著','成型鞋面黏著不良','Poor adhesion observed on the upper during assembly','Poor adhesion on the outsole during assembly'],
  ['拉力','大底 RB/TPU 拉力不合格','RB/TPU outsole pull test failed','RB/TPU outsole pull test passed'],
  ['色差','噴漆鞋面色差','Phát hiện lệch màu thân giày','Không phát hiện lệch màu thân giày'],
  ['移染','內裡發現移染','Color transfer on the lining','Color transfer on the toe'],
  ['髒汙','鞋頭髒汙','Vết bẩn mũi giày','沒有發現鞋頭髒汙'],
  ['變形','射出中底出現變形','Injection molding midsole deformation','Please check for midsole deformation']
];
for(const [mode,source,positive,negative] of pairs){
  assert.equal(compare(source,positive).length,1,mode+' affirmative, contextual evidence');
  assert.equal(compare(source,negative).length,0,mode+' incompatible or non-failure');
}
assert.equal(compare('大底 RB/TPU 拉力未達標','RB/TPU outsole pull test failed').length,1);
const bonding='底加發現大底 RB/TPU 開膠';
const recommendation=compare(bonding,'Outsole TPU/RB delamination observed during stock fitting')[0];
assert.ok(recommendation.reasons.includes('RB/TPU 界面')&&recommendation.reasons.includes('底加'));
for(const candidate of [
  '周三廠型體團隊會議\n成型鞋面出現色差',
  '周三廠型體團隊會議\n下週三確認出席名單',
  '開膠、拉力、色差',
  '大底拉力正常；請提供大底 RB/TPU 開膠測試',
  'RB/TPU outsole delamination was not observed',
  '大底未發現 RB/TPU 開膠',
  '大底 RB/TPU 開膠測試已完成',
  'RB/TPU outsole delamination test scheduled',
  '周三開會\n-----Original Message-----\n'+bonding,
  '確認收到\n寄件者: Alice\n寄件日期: 周三\n'+bonding,
  '確認收到\n寄件者：Alice\n收件者：Bob\n'+bonding,
  '確認收到\n> '+bonding,
  '確認收到\nBest regards,\n'+bonding,
  '確認收到\nDisclaimer: internal only\n'+bonding,
  '確認收到\nSubject: '+bonding,
  '大底已通過檢查。鞋面出現開膠。'
]) assert.equal(compare(bonding,candidate).length,0,candidate);
assert.equal(compare(bonding,'Outsole RB/TPU delamination was observed. The retest passed.').length,1,'separate retest does not erase an observed failure');
console.log('PASS seven quality issue families, cross-model evidence, incompatible interfaces, polarity and email noise');
const scaleStart=Date.now();
context.posts=Array.from({length:500},(_,i)=>({...base,id:'scale-'+i,model:'MODEL-'+Math.floor(i/20),color:'COLOR-'+Math.floor(i/20),title:'鞋底脫膠 '+i,body:'鞋底發現脫膠',comments:[]}));
context.readinessProjects=[];
const scaleProducts=api.buildProducts(),scaleIndex=api.buildSimilarityIndex(scaleProducts);
for(const product of scaleProducts)api.similarEvents(product,scaleIndex);
assert.equal(scaleIndex.rows.length,500,'500 distinct source events remain indexed');
assert.ok(api.similarEvents(scaleProducts[0],scaleIndex).length>0,'common quality issue still returns references');
console.log('500-event isolated check completed in '+(Date.now()-scaleStart)+' ms');
console.log('PASS ID deduplication, source immutability, reliable thread grouping, EN/ZH/VI similarities, MRC/source links, search and escaping');
