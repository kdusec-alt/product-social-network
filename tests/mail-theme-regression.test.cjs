const assert = require('node:assert/strict');
const fs = require('node:fs');
const css = fs.readFileSync('classic/paleo.css', 'utf8');
const js = fs.readFileSync('classic/paleo-posts.js', 'utf8');
const html = fs.readFileSync('classic/index.html', 'utf8');
// :is() takes the specificity of its most specific argument, including this ID.
assert.match(css, /body\s+:is\(button\.active,\s*button\[aria-expanded="true"\],\s*#paleoFeedMode button\[aria-pressed="true"\]\)/);
assert.match(js, /class="mailReadingAction" data-mail-history-toggle aria-expanded="false"/);
assert.match(js, /historyToggle\.setAttribute\('aria-expanded', String\(expanded\)\)/);
assert.doesNotMatch(js.match(/<button type="button" class="mailReadingAction" data-mail-history-toggle[^>]*>/)[0], /disabled/);
const end = css.slice(css.indexOf('/* The global :is() expanded rule'));
function rule(selector) {
  const pos=end.indexOf(selector + ' {'); assert.ok(pos>=0, `missing ${selector}`);
  return end.slice(pos+selector.length+2, end.indexOf('}',pos));
}
const base='body[data-theme] #posts .postBody .mailReadingAction';
const dark='body[data-theme="dark"] #posts .postBody .mailReadingAction';
function hex(ruleText, prop) { const m=ruleText.match(new RegExp(`(?:^|;)\\s*${prop}:\\s*(#[0-9a-f]+)\\s*!important`, 'i')); assert.ok(m, `missing ${prop} in ${ruleText}`); return m[1]; }
function contrast(a,b) { const lum=h=>{h=h.slice(1);if(h.length===3)h=[...h].map(x=>x+x).join('');const rgb=h.match(/../g).map(x=>parseInt(x,16)/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4);return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]};let x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); }
for (const root of [base,dark]) {
  const normal=rule(root), expanded=rule(root+':not(:disabled)[aria-expanded="true"]'), disabled=rule(root+':disabled');
  for (const suffix of [':not(:disabled):hover', ':not(:disabled):active', ':not(:disabled)[aria-expanded="true"]:hover', ':not(:disabled)[aria-expanded="true"]:active']) {
    const state=rule(root+suffix); const text=hex(suffix.includes('[aria-expanded')?expanded:normal,'color');
    assert.ok(contrast(text,hex(state,'background-color'))>=4.5, root+suffix);
  }
  for(const state of [normal,expanded,disabled]) assert.ok(contrast(hex(state,'color'),hex(state,'background-color'))>=4.5,root+state);
  assert.match(rule(root+':focus-visible'), /outline/);
}
assert.match(rule(base+' > span'), /color:inherit\s*!important/);
assert.match(rule('body[data-theme="dark"] #posts .postBody .mailReadingHistory'), /background-color:#253545\s*!important/);
assert.match(rule('body[data-theme="dark"] #posts .postBody .mailReadingHistory pre'), /background-color:transparent\s*!important/);
assert.match(html, /paleo\.css\?v=42/);
console.log('PASS mail theme: scoped precedence over global ID selector, state colors and contrast, history and cache version');
