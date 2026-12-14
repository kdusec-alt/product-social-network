const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('classic/paleo-posts.js', 'utf8');
const prefix = source.slice(0, source.indexOf("$('#posts').addEventListener"));
const context = { uiLang:'zh', activeUser:null, window:{}, postHtml:()=>'<div class="person"></div><div class="postBody"><p></p></div>', esc:s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;') };
vm.createContext(context);
vm.runInContext(prefix + 'window.renderPost=postHtml;window.parts=mailReadingParts;})();', context);
const render = (body,extra={}) => context.window.renderPost({id:'MAIL-1',source:'Outlook MSG',author:'Operator',originalMail:body,...extra});
const header = '寄件者: Alice <alice@example.com>\n寄件日期: 2026-12-09\n收件者: Bob';

context.structuredClone = structuredClone;
context.trialMailInfo = () => ({season:'SU27',models:['MODEL-1'],colors:['COLOR-1']});
context.trialProjectMatches = (_trial, projects) => projects;
let statusHtml = render('trial');
assert.match(statusHtml,/MRC 狀態待確認/);
assert.match(statusHtml,/檢核狀態待確認/);
context.window.classicPersistedProjects = new Map();
statusHtml = render('trial'); assert.match(statusHtml,/尚未建立 MRC/);
context.window.classicPersistedProjects.set('M1',{id:'M1',season:'SU27',model:'MODEL-1',color:'COLOR-1'});
statusHtml = render('trial'); assert.match(statusHtml,/正式檢核狀態待確認/); assert.match(statusHtml,/查看 MRC/); assert.match(statusHtml,/尚未建立試做六項檢核/);
context.window.classicPersistedProjects.get('M1').trialChecks=['sample','flow','mold','material','chemical','machine'].map(id=>({id,status:'pending'}));
statusHtml = render('trial'); assert.match(statusHtml,/0\/6/); assert.match(statusHtml,/查看檢核/);
context.window.classicPersistedProjects.get('M1').trialChecks[0].status='done';
statusHtml = render('trial'); assert.match(statusHtml,/1\/6/);

const project=context.window.classicPersistedProjects.get('M1');
project.items=[];
statusHtml=render('trial');assert.match(statusHtml,/正式檢核尚未建立/);assert.match(statusHtml,/trialStatusRow--missing/);
project.items=[{status:'pending'},{status:'progress'},{status:'done'},{status:'na'}];
statusHtml=render('trial');assert.match(statusHtml,/正式檢核 · 2\/4 · 50%/);assert.match(statusHtml,/trialStatusRow--missing/);
project.items.forEach(item=>item.status='done');
statusHtml=render('trial');assert.match(statusHtml,/正式檢核 · 4\/4 · 100%/);assert.match(statusHtml,/trialStatusRow--present/);
for(const [language,expected] of [['en','Formal checklist'],['vi','Kiểm tra chính thức']]){context.uiLang=language;assert.ok(render('trial').includes(expected))}
context.uiLang='zh';
delete context.trialMailInfo;

let html = render('新的內容\n'+header+'\n舊回覆');
assert.match(html,/新的內容/); assert.match(html,/展開歷史郵件/); assert.match(html,/Alice &lt;alice@example.com&gt;/); assert.match(html,/舊回覆/);
assert.match(html,/<div class="mailReadingHistory" hidden>/); assert.match(html,/data-mail-history-toggle/);
html = render('最新完整正文 '.repeat(100));
assert.ok(html.includes('最新完整正文 '.repeat(100))); assert.doesNotMatch(html,/mailReadingHistory/);
assert.match(html,/class="mailReadingCurrent"/); assert.match(html,/aria-expanded="false"/); assert.match(html,/展開全文/); assert.match(html,/收合/);
const special = '<script>alert("&")</script> & more';
html=render(special); assert.ok(html.includes('&lt;script&gt;alert("&amp;")&lt;/script&gt; &amp; more')); assert.doesNotMatch(html,/<script>/);
const css=fs.readFileSync('classic/paleo.css','utf8');
assert.match(css,/\.mailReadingCurrent > \.mailReadingText\s*\{\s*max-height:\s*12em;\s*overflow:\s*auto/);
assert.match(css,/\.mailReadingCurrent:has\(\.mailReadingToggle\[aria-expanded="true"\]\) > \.mailReadingText\s*\{\s*max-height:\s*none;\s*overflow:\s*visible/);
assert.match(css,/body\[data-theme="dark"\] \.postBody \.mailReadingAction\s*\{[^}]*color:/);
const handlerStart=source.indexOf("$('#posts').addEventListener('click', async event => {");
const handlerEnd=source.indexOf("  const trigger = event.target.closest('[data-mail-gallery]');",handlerStart);
let click; const listenerContext={$:()=>({addEventListener:(_type,fn)=>{click=fn;}})};
vm.runInNewContext(source.slice(handlerStart,handlerEnd)+'});',listenerContext);
let state='false'; const button={getAttribute:()=>state,setAttribute:(_key,value)=>{state=value;}};
(async()=>{ const event={target:{closest:selector=>selector==='[data-mail-reading-toggle]'?button:null}}; await click(event); assert.equal(state,'true'); await click(event); assert.equal(state,'false'); })().catch(e=>{console.error(e);process.exitCode=1;});
let historyState='false'; const panel={hidden:true}; const historyButton={getAttribute:()=>historyState,setAttribute:(_key,value)=>{historyState=value;},closest:()=>({querySelector:()=>panel})};
(async()=>{const event={target:{closest:selector=>selector==='[data-mail-history-toggle]'?historyButton:null}}; await click(event); assert.equal(panel.hidden,false); assert.equal(historyState,'true'); await click(event); assert.equal(panel.hidden,true); assert.equal(historyState,'false');})().catch(e=>{console.error(e);process.exitCode=1;});
for (const text of ['From: Alice\nSome ordinary text', '文字說明 From: Alice 是寄件者', 'From: Alice\nSent: yesterday\n正文']) {
  html=render(text); assert.ok(html.includes(text)); assert.doesNotMatch(html,/mailReadingHistory/);
}
html=render('保留正文',{mailLatest:{body:'最新回覆\n'+header+'\n歷史',senderName:'Alice'}}); assert.match(html,/最新回覆/); assert.doesNotMatch(html,/查看原始郵件/); assert.doesNotMatch(html,/保留正文/);
html=render('獨特正文',{mailAttachments:[{name:'image.png'}]}); assert.equal((html.match(/獨特正文/g)||[]).length,1); assert.match(html,/data-mail-gallery=/); assert.match(html,/查看附件 · 1/); assert.match(html,/data-mail-source=/); assert.doesNotMatch(html,/mailGalleryBar/);
assert.match(source,/text\.textContent = String\(post\.originalMail \|\| post\.mailLatest\?\.body \|\| post\.body \|\| ''\)/);
assert.match(css,/body\[data-theme="dark"\] :is\([^}]*\.mailGalleryDialog[^}]*background-color:\s*#1c2734/);
assert.match(css,/\.mailCardDetails > div \{[^}]*border:/);
const nodes=[]; function element(tag){return {tag,children:[],append(...items){this.children.push(...items)},setAttribute(){},showModal(){this.shown=true},close(){this.onclose()},remove(){this.removed=true}}}
Object.assign(listenerContext,{posts:[{id:'MAIL-1',originalMail:'原始 <MSG> & 內容'}],activeUser:{},window:{verifiedWatermarkAccount:'tester',scrollX:0,scrollY:0,scrollTo(){}},tr:(zh)=>zh,document:{createElement:element,body:{append(node){nodes.push(node)}}}});
const sourceButton={dataset:{mailSource:'MAIL-1'},focus(){this.focused=true}};
(async()=>{await click({target:{closest:selector=>selector==='[data-mail-source]'?sourceButton:null}}); const dialog=nodes[0]; assert.equal(dialog.shown,true); assert.equal(dialog.children[1].children[0].textContent,'原始 <MSG> & 內容'); assert.equal(dialog.children[2].children.length,72); dialog.close(); assert.equal(sourceButton.focused,true);})().catch(e=>{console.error(e);process.exitCode=1;});
html=render('本電子郵件及其附件係屬機密，這是不同內容'); assert.match(html,/本電子郵件及其附件係屬機密，這是不同內容/); assert.doesNotMatch(html,/mailReadingDisclaimer/);
const disclaimer='This email, including any attachments thereto, is confidential and may be legally privileged. Any unauthorized use, dissemination, or copying of the information is strictly prohibited. If you are not the intended recipient, please immediately notify the sender, then delete the e-mail including its attachments and destroy all hard copies. Furthermore, unless otherwise legally authorized, this e-mail does not represent any official statement/commitment of POU CHEN GROUP or its affiliates. Your cooperation is extremely appreciated.';
html=render('正文\n'+disclaimer+'\n後文'); assert.match(html,/mailReadingDisclaimer/); assert.ok(html.includes(disclaimer)); assert.match(html,/後文/);
for (const [lang,label,expand,collapse] of [['en','Expand email history','Show full message','Collapse'],['vi','Mở rộng thư trước','Xem toàn bộ','Thu gọn'],['zh','展開歷史郵件','展開全文','收合']]) { context.uiLang=lang; html=render('hi\n'+header+'\nold'); assert.ok(html.includes(label)); assert.ok(html.includes(expand)); assert.ok(html.includes(collapse)); }
const original={id:'MAIL-2',source:'Outlook MSG',originalMail:'hi\n'+header+'\nold',mailAttachments:[{name:'x.pdf'}],mailHistory:[{body:'original'},{body:'new'}]};
const before=JSON.stringify(original); context.window.renderPost(original); assert.equal(JSON.stringify(original),before);
console.log('PASS mail reading: full current text, conservative history, exact disclaimer, translations, preservation and escaping');
