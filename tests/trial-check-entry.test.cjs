const assert = require('node:assert/strict');
const fs = require('node:fs');
const posts = fs.readFileSync('classic/paleo-posts.js', 'utf8');
const html = fs.readFileSync('classic/index.html', 'utf8');
assert.match(posts, /missing\(noChecks,createChecks,'',true\)/);
assert.match(posts, /data-trial-check-open/);
assert.match(posts, /method:'POST'/);
assert.match(posts, /method:'PATCH'/);
console.log('Independent trial checklist entry passed');

assert.match(posts, /validChecks&&checkCount===6\?'present':'missing'/);
assert.match(posts, /class="mrcCheckRow"/);
assert.match(posts, /data-upload-trial/);
assert.match(posts, /data-check/);
