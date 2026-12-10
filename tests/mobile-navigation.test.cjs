const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
class El{
 constructor(tag='div'){this.tagName=tag;this.children=[];this.attributes={};this.dataset={};this.listeners={};this.classList={contains:()=>false};this.hidden=false}
 append(...nodes){this.children.push(...nodes)}
 replaceChildren(...nodes){this.children=nodes}
 setAttribute(k,v){this.attributes[k]=String(v)}
 addEventListener(k,fn){this.listeners[k]=fn}
 contains(node){return this===node||this.children.some(child=>child.contains(node))}
 closest(selector){if(selector==='[data-mobile-more]'&&Object.hasOwn(this.dataset,'mobileMore'))return this;if(selector==='[data-mobile-view]'&&this.dataset.mobileView)return this;return null}
 querySelector(selector){return this.children.find(c=>selector==='[data-mobile-more]'&&Object.hasOwn(c.dataset,'mobileMore'))||null}
 click(){this.clicked=true}
}
const keys=['feed','mine','knowledge','members','models','meeting','checklist-admin'];
const sources=Object.fromEntries(keys.map(key=>[key,new El('button')]));
const originalNav={querySelector:sel=>sources[sel.match(/"([^"]+)"/)?.[1]],classList:{contains:()=>false}};
const body=new El('body'),lang=new El('select'),readiness=new El('button');lang.value='zh';body.classList={add(){}};
const document={body,listeners:{},querySelector:s=>s==='#nav'?originalNav:s==='#lang'?lang:s==='#paleoReady'?readiness:null,createElement:t=>new El(t),addEventListener(type,fn){this.listeners[type]=fn}};
const context={document,MutationObserver:class{observe(){}},queueMicrotask:fn=>fn(),console};
vm.createContext(context);vm.runInContext(fs.readFileSync('classic/paleo-mobile.js','utf8'),context);
const [nav,menu]=body.children;
assert.equal(nav.children.length,5);assert.equal(menu.children.length,4);
let stopped=false;const event={target:nav.children[4],stopPropagation(){stopped=true}};
nav.listeners.click(event);if(!stopped)document.listeners.click(event);
assert.equal(menu.hidden,false,'more menu remains open after document bubbling');
nav.listeners.click({target:nav.children[4],stopPropagation(){}});
assert.equal(menu.hidden,true);

for(const key of keys){
  if(['models','meeting','checklist-admin'].includes(key))nav.listeners.click({target:nav.children[4],stopPropagation(){}});
  const button=[...nav.children,...menu.children].find(x=>x.dataset.mobileView===key);
  assert.ok(button,key);const parent=nav.children.includes(button)?nav:menu;
  parent.listeners.click({target:button});assert.equal(sources[key].clicked,true,key);
}
nav.listeners.click({target:nav.children[4],stopPropagation(){}});menu.listeners.click({target:menu.children.find(x=>x.dataset.mobileView==='readiness')});assert.equal(readiness.clicked,true);
lang.value='en';lang.listeners.change();assert.equal(nav.children[0].attributes['aria-label'],'Feed');
lang.value='vi';lang.listeners.change();assert.equal(nav.children[0].attributes['aria-label'],'Bảng tin');
const html=fs.readFileSync('classic/index.html','utf8');for(const match of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi))if(match[1].trim())new vm.Script(match[1]);
const css=fs.readFileSync('classic/paleo-mobile.css','utf8');
assert.ok(css.includes('@media(max-width:768px)'));assert.ok(css.includes('safe-area-inset-bottom'));assert.ok(css.includes('body[data-theme=dark]'));
for(const key of ['#chatPanel','#chatForm','.notifyPanel','.readyWorkspace','.modelTableWrap','.meetingArea','#membersArea'])assert.ok(css.includes(key),key);
console.log('PASS seven existing navigation targets, menu, three languages, scripts and mobile CSS coverage');
