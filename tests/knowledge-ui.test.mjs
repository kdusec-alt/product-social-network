import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const post={id:'case-1',model:'SOB-1743GS',color:'IW3945-100',title:'Issue',body:'Problem',author:'Person',time:'2026/12/09',source:'Outlook MSG',status:'closed',comments:[{name:'Person',text:'修正完成',time:'2026/12/10'}]};
const area={};
const context={document:{querySelector:()=>area},window:{},posts:[post],readinessProjects:[],uiLang:'zh',esc:s=>String(s),activeUser:null,console};
vm.createContext(context);
let knowledge=fs.readFileSync('classic/paleo-knowledge.js','utf8');
knowledge=knowledge.replace("  area.addEventListener('input'", "  window.kbTest={matchingProducts,renderProduct,setSearch:value=>searchText=value,setStage:value=>selectedStage=value};return;\n  area.addEventListener('input'");
vm.runInContext(knowledge,context);
for(const query of ['SOB-1743GS','IW3945-100','修正完成','']){
  context.window.kbTest.setSearch(query);
  const product=context.window.kbTest.matchingProducts()[0];
  assert.equal(product.visibleEvents.length,1);
  const html=context.window.kbTest.renderProduct(product);
  assert.match(html,/data-kb-open-post="case-1"/);
  assert.doesNotMatch(html,/目前尚無已回報/);
}
context.window.kbTest.setSearch('no-such-record');
assert.equal(context.window.kbTest.matchingProducts().length,0);
context.window.kbTest.setSearch('SOB-1743GS');
context.window.kbTest.setStage('mrc');
assert.equal(context.window.kbTest.matchingProducts()[0].visibleEvents.length,0);

const index=fs.readFileSync('classic/index.html','utf8');
for(const match of index.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi))if(match[1].trim())new vm.Script(match[1]);
for(const file of ['paleo-knowledge.js','paleo-sync.js','paleo-posts.js'])new vm.Script(fs.readFileSync('classic/'+file,'utf8'));
const htmlContext={uiLang:'zh',activeUser:{name:'Person'},activePersona:'Person',esc:s=>String(s??''),tx:x=>x,cls:{closed:'green'},postTags:()=>'',sourceBadge:()=>'',tagText:s=>String(s??''),isOwnIssuePost:p=>p.author==='Person'};
vm.createContext(htmlContext);
const start=index.indexOf('function postHtml(p){'),end=index.indexOf('\nfunction modal(',start);
vm.runInContext(index.slice(start,end),htmlContext);
const wrapperStart=index.indexOf('const postHtmlBeforeEdit=postHtml;'),wrapperEnd=index.indexOf('function editIssuePost',wrapperStart);
vm.runInContext(index.slice(wrapperStart,wrapperEnd),htmlContext);
const rendered=htmlContext.postHtml({...post,factory:'',season:'',td:'',people:'',stage:'',photo:'',launch:'',due:''});
assert.deepEqual(rendered.match(/data-action="(?:reply|status|detail)"/g), ['data-action="status"', 'data-action="detail"']);
assert.match(rendered, /data-action="send"/);
assert.match(rendered,/postReplyCount/);
assert.match(rendered,/<details class="postActionMenu">/);
assert.match(rendered,/data-edit-post="case-1"/);
assert.doesNotMatch(rendered,/reply \(1\)/);
const notOwn=htmlContext.postHtml({...post,author:'Other',factory:'',season:'',td:'',people:'',stage:'',photo:'',launch:'',due:''});
assert.doesNotMatch(notOwn,/data-edit-post/);
assert.match(index,/class="replyPhotoButton"[^>]*><svg/);
console.log('Knowledge search/display consistency, closed posts, feed action markup, ownership, attachment icon and script syntax passed');

const marker="else if(modalMode.startsWith('status:')){";
const markerStart=index.indexOf(marker);
const markerEnd=index.indexOf("}else close()};$('#exportMeeting')",markerStart);
assert.ok(markerStart>0&&markerEnd>markerStart);
const statusCode=index.slice(markerStart+marker.length,markerEnd);
for(const scenario of ['success','rejected','lost-response','unconfirmed']){
  let closed=false,saved=false,shown='';
  const current={id:'status-1',status:'progress',comments:[]};
  const fields={'#newStatus':{value:'closed'},'#statusNote':{value:'Verified'},'#submitModal':{disabled:false}};
  const statusContext={
    posts:[current],modalMode:'status:status-1',location:{href:'https://example.invalid/classic/index.html'},URL,Date,
    $:selector=>fields[selector],close:()=>closed=true,save:()=>saved=true,render:()=>{},tx:()=>{},toast:text=>shown=text,
    fetch:async()=>({ok:scenario==='lost-response',json:async()=>[{id:current.id,data:{...current,status:'closed',comments:[captured]}}]}),
    window:{persistClassicPost:async draft=>{captured=draft.comments[0];if(scenario==='success')return draft;const error=Error('blocked');if(scenario==='rejected')error.status=409;throw error},acceptClassicRecord:()=>{}}
  };
  let captured;
  vm.createContext(statusContext);
  await vm.runInContext('(async()=>{'+statusCode+'})()',statusContext);
  if(scenario==='success'||scenario==='lost-response'){assert.equal(current.status,'closed');assert.equal(closed,true);assert.equal(saved,true)}
  else {assert.equal(current.status,'progress');assert.equal(closed,false);assert.equal(saved,false);assert.ok(shown)}
  assert.equal(fields['#submitModal'].disabled,false);
}
console.log('Status success, rejection, lost response confirmation and unknown outcome passed');

