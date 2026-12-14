const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('classic/paleo-posts.js', 'utf8');
const css = fs.readFileSync('classic/paleo.css', 'utf8');
const previewCss = fs.readFileSync('classic/paleo-mail-preview.css', 'utf8');
const start = source.indexOf("$('#posts').addEventListener('click', async event => {");
const end = source.indexOf("  const trigger = event.target.closest('[data-mail-gallery]');", start);
assert.ok(start >= 0 && end > start);
let listener;
const nodes = [];
function element(tag) {
  return { tag, children: [], attributes: {}, append(...items) { this.children.push(...items); },
    setAttribute(name, value) { this.attributes[name] = value; },
    addEventListener() {}, showModal() { this.open = true; }, close() { this.open = false; this.onclose(); },
    remove() { this.removed = true; } };
}
const text = '完整郵件內容 <保留>&\n'.repeat(5000);
let language = 'zh';
const trigger = { dataset: { mailSource: 'MAIL-1' }, focus() { this.focused = true; } };
const context = { $: () => ({ addEventListener: (_event, fn) => { listener = fn; } }),
  posts: [{ id: 'MAIL-1', originalMail: text }], activeUser: { name: 'Tino' },
  window: { verifiedWatermarkAccount: 'tino', scrollX: 20, scrollY: 480, scrollTo(x, y) { this.restored = [x, y]; } },
  tr: (zh, en, vi) => ({ zh, en, vi })[language],
  document: { createElement: element, body: { append(node) { nodes.push(node); } } } };
vm.runInNewContext(source.slice(start, end) + '});', context);
async function open() {
  await listener({ target: { closest: selector => selector === '[data-mail-source]' ? trigger : null } });
  return nodes.at(-1);
}
(async () => {
  for (const [lang, title, closeLabel] of [['zh','完整郵件','關閉'],['en','Full email','Close'],['vi','Toàn bộ thư','Đóng']]) {
    language = lang; trigger.focused = false;
    const dialog = await open();
    assert.equal(dialog.open, true);
    assert.equal(dialog.attributes['aria-label'], title);
    assert.equal(dialog.children[0].children[0].textContent, title);
    const close = dialog.children[0].children[1];
    assert.equal(close.textContent, '×'); assert.equal(close.attributes['aria-label'], closeLabel);
    assert.equal(dialog.children[1].children[0].textContent, text);
    assert.equal(dialog.children[2].attributes['aria-hidden'], 'true');
    assert.equal(dialog.children[2].children.length, 72);
    assert.ok(dialog.children[2].children.every(label => label.textContent === 'tino'));
    close.onclick(); assert.equal(dialog.open, false); assert.equal(dialog.removed, true); assert.equal(trigger.focused, true); assert.deepEqual(context.window.restored, [20, 480]);
  }
  // Browsers dispatch close after an unprevented native dialog cancel (Escape).
  // This exercises our cleanup callback; browser keyboard behavior still needs visual acceptance.
  const dialog = await open(); trigger.focused = false;
  assert.doesNotMatch(source.slice(start, end), /(?:oncancel|preventDefault\s*\()/);
  dialog.close(); assert.equal(dialog.removed, true); assert.equal(trigger.focused, true);
  assert.match(css, /\.mailCardDetails > div\s*\{[^}]*overflow:\s*auto/);
  assert.match(css, /\.mailFullDialog \.mailCardDetails > div\s*\{[^}]*max-height:/);
  for (const selector of ['.mailFullDialog {', '.mailFullDialog header {', '.mailFullDialog header button {', '.mailFullDialog .mailCardDetails > div {']) {
    assert.ok(css.includes('body ' + selector)); assert.ok(css.includes('body[data-theme="dark"] ' + selector));
  }
  assert.match(previewCss, /\.mailGalleryWatermark\s*\{[^}]*pointer-events:none/);
  assert.match(previewCss, /body\[data-theme="dark"\] \.mailGalleryWatermark/);
  context.window.verifiedWatermarkAccount = ''; const noWatermark = await open(); assert.equal(noWatermark.children.length, 2); noWatermark.close();
  console.log('PASS mail modal: open, close cleanup, native cancel contract, long content, watermark, theme styles and translations');
})().catch(error => { console.error(error); process.exitCode = 1; });
