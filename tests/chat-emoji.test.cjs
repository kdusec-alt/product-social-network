const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
class Element{
  constructor(tag='div'){this.tag=tag;this.children=[];this.listeners={};this.attributes={};this.hidden=false;this.value='';this.selectionStart=0;this.selectionEnd=0;this.className='';this.textContent=''}
  append(...nodes){this.children.push(...nodes)}
  replaceChildren(...nodes){this.children=nodes}
  setAttribute(k,v){this.attributes[k]=String(v)}
  addEventListener(k,fn){(this.listeners[k]??=[]).push(fn)}
  emit(k,event={}){for(const fn of this.listeners[k]||[])fn(event)}
  focus(){document.activeElement=this}
  setSelectionRange(start,end){this.selectionStart=start;this.selectionEnd=end}
  setRangeText(value,start,end){this.value=this.value.slice(0,start)+value+this.value.slice(end);this.selectionStart=this.selectionEnd=start+value.length}
  dispatchEvent(e){this.emit(e.type,e);return true}
  click(){if(this.onclick)this.onclick()}
}
const document={createElement:tag=>new Element(tag),addEventListener(){},activeElement:null};
const data=new Map(),localStorage={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)};
const source=fs.readFileSync('classic/paleo-chat.js','utf8'),start=source.indexOf('  const emojiGroups='),end=source.indexOf('  function updateSend()',start);
assert.ok(start>0&&end>start);
const field=new Element('input'),picker=new Element(),window={};picker.hidden=true;
let inputEvents=0,sendEvents=0;field.addEventListener('input',()=>inputEvents++);
const context={document,localStorage,field,picker,window,current:{id:'demo:one'},uiLang:'zh',Event,
  control:(_label,handler)=>{const b=new Element('button');b.onclick=handler;return b},
  icon:(b,label,glyph)=>{b.title=label;b.textContent=glyph},console};
vm.createContext(context);
vm.runInContext(source.slice(start,end)+'\nwindow.test={emojiItems,smile,recentEmoji,renderEmojiPicker,setCategory:value=>emojiCategory=value};',context);
const test=window.test;
assert.ok(test.emojiItems.length>=140&&test.emojiItems.length<=220);
assert.equal(new Set(test.emojiItems.map(x=>x.value)).size,test.emojiItems.length);
field.value='abCDxy';field.setSelectionRange(2,4);field.emit('select');
test.smile.click();assert.equal(picker.hidden,false);
const get=(cls)=>picker.children.find(e=>e.className===cls);
let search=get('emojiSearch');search.value='party';search.emit('input');
let content=get('emojiContent'),grid=content.children.find(x=>x.className==='emojiItems');
const party=grid.children.find(e=>e.textContent==='🎉');assert.ok(party);assert.equal(party.type,'button');party.click();
assert.equal(field.value,'ab🎉xy');assert.equal(field.selectionStart,4);assert.equal(inputEvents,1);assert.equal(sendEvents,0);assert.equal(picker.hidden,true);
assert.equal(test.recentEmoji()[0],'🎉');
test.smile.click();test.setCategory('recent');test.renderEmojiPicker();
content=get('emojiContent');grid=content.children.find(x=>x.className==='emojiItems');assert.equal(grid.children[0].textContent,'🎉');
search=get('emojiSearch');search.value='cảm ơn';search.emit('input');content=get('emojiContent');grid=content.children.find(x=>x.className==='emojiItems');assert.ok(grid.children.some(x=>x.textContent==='🙏'));
search=get('emojiSearch');let prevented=false;search.emit('keydown',{key:'Enter',preventDefault:()=>prevented=true});assert.equal(prevented,true);search.value='咖啡';search.emit('input');content=get('emojiContent');grid=content.children.find(x=>x.className==='emojiItems');assert.ok(grid.children.some(x=>x.textContent==='☕'));
search=get('emojiSearch');search.value='no-such-emoji-zz';search.emit('input');assert.ok(get('emojiContent').children.some(x=>x.className==='emojiEmpty'));
context.current={id:'demo:two'};assert.equal(test.recentEmoji().length,0);
new vm.Script(source);
const html=fs.readFileSync('classic/index.html','utf8');for(const match of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi))if(match[1].trim())new vm.Script(match[1]);
const css=fs.readFileSync('classic/paleo.css','utf8');for(const s of ['.emojiItems','.emojiSearch','.emojiCategories','body[data-theme=dark] #chatForm .chatEmojiGrid','scrollbar-gutter:stable'])assert.ok(css.includes(s));
console.log('PASS '+test.emojiItems.length+' emoji, categories, search, per-user recent, cursor replacement, no send, script syntax and CSS selectors');
