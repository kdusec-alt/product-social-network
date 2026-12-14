const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('classic/paleo-decision.js','utf8');
const start=source.indexOf("radar.querySelectorAll('[data-mrc-edit-project]')");
const end=source.indexOf("\n  radar.querySelectorAll",start+1);
assert.ok(start>=0&&end>start);
let view='feed',renders=0,scroll;
const card={getBoundingClientRect:()=>({top:260})};
const button={dataset:{mrcEditProject:'TARGET'}};
const context={
 radar:{querySelectorAll:()=>[button]},
 readinessProjects:[{id:'TARGET'}],
 render:()=>{renders++},
 requestAnimationFrame:callback=>callback(),
 CSS:{escape:x=>x},
 document:{querySelector:selector=>selector.includes('data-ready-detail')?{closest:()=>card}:{getBoundingClientRect:()=>({bottom:64})}},
 window:{scrollY:400,scrollTo:value=>scroll=value}
};
Object.defineProperty(context,'view',{get:()=>view,set:value=>view=value});
vm.runInNewContext(source.slice(start,end),context);
button.onclick();
assert.equal(view,'readiness');
assert.equal(renders,1);
assert.equal(scroll.top,584);
const timeline=fs.readFileSync('classic/paleo-timeline.js','utf8');
assert.doesNotMatch(timeline,/readyTimelineShortcut/);
const html=fs.readFileSync('classic/index.html','utf8');
assert.match(html,/readyEditMeta/);
assert.match(html,/data-ready-detail/);
console.log('MRC card navigation and single metadata entry passed');
assert.match(html,/class="readyWorkspaceTop"[^\n]*\$\{can&&missing\.length\?manager:''\}/);
assert.match(html,/if\(p\.excludedUnits\?\.\[unit\]\)\{changeMrcUnitApplicability\(id,unit,false\)/);
