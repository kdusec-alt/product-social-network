const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync('classic/index.html', 'utf8');
const script = fs.readFileSync('classic/paleo-header-panels.js', 'utf8');
const read = fs.readFileSync('classic/paleo-posts.js', 'utf8');
const actions = html.match(/<div class="actions"><button data-action="status"[\s\S]*?<div class="comments">/)[0];
assert.doesNotMatch(actions, /data-action="reply"/);
assert.match(actions, /data-action="detail"/);
assert.match(html, /<div class="reply"><input[\s\S]*?data-action="send"/);
assert.match(html, /Object\.keys\(label\)\.map\(k=>/);
assert.match(read, /data-post-history/);
for (const [status, context] of [['結案管理','關聯脈絡'],['Closure management','Related context'],['Quản lý đóng vấn đề','Bối cảnh liên quan']]) {
  assert.ok(html.includes("updateStatus:'" + status + "'"));
  assert.ok(html.includes("issueContext:'" + context + "'"));
}

let scrollY = 740;
const nodes = new Map();
const handlers = {};
function node(id, parent = null) {
  const n = {
    parent,
    hidden: id === 'chatPanel',
    classes: new Set(),
    contains(target) { return target === this || !!target?.parent && this.contains(target.parent); },
    focus(options) { if (!options?.preventScroll) scrollY = 0; this.focused = true; }
  };
  n.classList = { contains: name => n.classes.has(name), remove: name => n.classes.delete(name) };
  nodes.set(id, n);
  return n;
}
const pairs = [['notifyBell','notifyPanel'], ['chatLauncher','chatPanel'], ['accountButton','accountPanel']];
for (const [trigger, panel] of pairs) { node(trigger); node(panel); }
const document = {
  getElementById: id => nodes.get(id),
  addEventListener(type, fn, capture) {
    assert.ok(!handlers[type], 'one listener per event');
    if (type === 'click') assert.equal(capture, true);
    handlers[type] = fn;
  }
};
vm.runInNewContext(script, {document});
const isOpen = id => id === 'chatPanel' ? !nodes.get(id).hidden : nodes.get(id).classes.has('show');
function click(target, trigger) {
  handlers.click({target});
  if (!trigger) return;
  const panel = pairs.find(pair => pair[0] === trigger)[1];
  if (panel === 'chatPanel') nodes.get(panel).hidden = !nodes.get(panel).hidden;
  else if (isOpen(panel)) nodes.get(panel).classes.delete('show');
  else nodes.get(panel).classes.add('show');
}
const outside = node('outside');
for (const [trigger, panel] of pairs) {
  const button = nodes.get(trigger);
  const icon = node(trigger + '-icon', button);
  click(icon, trigger);
  assert.deepEqual(pairs.map(pair => pair[1]).filter(isOpen), [panel]);
  click(node(panel + '-inside', nodes.get(panel)));
  assert.ok(isOpen(panel));
}
click(outside);
assert.ok(pairs.every(pair => !isOpen(pair[1])));
assert.equal(scrollY, 740);
for (const [trigger, panel] of pairs) {
  const button = nodes.get(trigger);
  click(button, trigger);
  handlers.keydown({key:'Escape', defaultPrevented:true});
  assert.ok(isOpen(panel));
  let prevented = false;
  handlers.keydown({key:'Escape', preventDefault() { prevented = true; }});
  assert.ok(prevented && button.focused);
  assert.ok(!isOpen(panel));
  assert.equal(scrollY, 740);
}
console.log('PASS feed actions and header panels: translations, mutual exclusion, outside clicks, Escape and scroll-preserving focus');
