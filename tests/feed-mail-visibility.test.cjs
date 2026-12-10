const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const mail=fs.readFileSync('classic/paleo-mail-v33.js','utf8');
const latest=mail.slice(mail.indexOf('function latestMailReply'),mail.indexOf('// Keep the source'));
const fn=mail.slice(mail.indexOf('function paleoClassify'),mail.indexOf('function paleoAttachmentList'));
const c={entities:[],posts:[{model:'ALL',color:'ALL'},{model:'BBB-1699',color:'AB1234-001'}]};
vm.createContext(c);vm.runInContext(latest+fn,c);
const classify=(subject,body)=>JSON.parse(JSON.stringify(c.paleoClassify({subject,body})));
assert.deepEqual(classify('RE: BBB-1699 F17熱壓申請上線熱壓','Hi All'),{model:'BBB-1699',color:'',owner:''});
assert.deepEqual(classify('Other topic','Hi all'),{model:'',color:'',owner:''});
assert.deepEqual(classify('BBB-1699 AB1234-001','Hi all'),{model:'BBB-1699',color:'AB1234-001',owner:''});
assert.match(mail,/型體與配色不能使用 ALL/);
const postsJs=fs.readFileSync('classic/paleo-posts.js','utf8');
assert.match(postsJs,/model:displayCode\(post.model\),color:displayCode\(post.color\),tagRefs:displayTags/);
let captured;
const cPost={window:{},uiLang:'zh',activeUser:null,postHtml:p=>(captured=p,'<div class="postBody"></div>'),esc:String};
vm.createContext(cPost);
let wrapper=postsJs.slice(0,postsJs.indexOf("$('#posts').addEventListener"));
wrapper+="window.renderPost=postHtml;})();";
vm.runInContext(wrapper,cPost);
const legacy={id:'MAIL-1',model:'ALL',color:'all',source:'Outlook MSG',body:'x',author:'person',time:'now',comments:[],tagRefs:[{marker:'#',name:'ALL'},{marker:'@',name:'PED'}]};
cPost.window.renderPost(legacy);
assert.equal(captured.model,'待確認');assert.equal(captured.color,'待確認');
assert.equal(captured.tagRefs.length,1);assert.equal(captured.tagRefs[0].name,'PED');
assert.equal(legacy.model,'ALL');assert.equal(legacy.tagRefs.length,2);

const src=fs.readFileSync('classic/paleo-sync.js','utf8');
const snippet=src.slice(src.indexOf('  async function refresh('),src.indexOf('  updates.onclick='));
const old={id:'old',data:{id:'old',body:'remote old'}},newPost={id:'new',data:{id:'new',author:'colleague',body:'fresh'}};
async function testRefresh(blocked){
  let renderCount=0,putCount=0;
  const known={posts:new Map([['old',JSON.stringify(old.data)]]),projects:new Map()};
  const context={ready:true,busy:false,document:{hidden:false,activeElement:{matches:()=>blocked==='focused'},querySelector:()=>blocked==='modal'?{}:null},
    posts:[{id:'old',body:'local unsaved'}],known,window:{classicAuthorProfiles:new Map()},
    updates:{hidden:true},remote:async k=>k==='posts'?[old,newPost]:[],detectMentions:()=>{},store:()=>{},render:()=>renderCount++,apply:()=>putCount++,console};
  vm.createContext(context);vm.runInContext(snippet,context);await context.refresh(false);
  assert.equal(context.posts.length,blocked?1:2);
  assert.equal(context.posts[0].body,'local unsaved');
  assert.equal(renderCount,blocked?0:1);
  assert.equal(putCount,0);
  if(!blocked)assert.ok(known.posts.has('new'));
}
(async()=>{
  for(const mode of [null,'focused','modal'])await testRefresh(mode);
  const html=fs.readFileSync('classic/index.html','utf8');
  for(const m of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi))if(m[1].trim())new vm.Script(m[1]);
  for(const f of ['paleo-sync.js','paleo-mail-v33.js','paleo-posts.js'])new vm.Script(fs.readFileSync('classic/'+f,'utf8'));
  const css=fs.readFileSync('classic/paleo.css','utf8');
  assert.match(css,/body\[data-theme\] #loginGate \.loginCard\{background:#fff!important;color:#19324e!important\}/);
  assert.match(css,/#loginGate input::placeholder\{color:#687b8f!important/);
  console.log('PASS mail classification and ALL guard; fresh feed append with unsaved data and editing protection; syntax; scoped login contrast');
})().catch(e=>{console.error(e);process.exit(1)});
