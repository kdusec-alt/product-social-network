const assert = require('node:assert/strict');
const fs = require('node:fs');
const posts = fs.readFileSync('classic/paleo-posts.js', 'utf8');
const html = fs.readFileSync('classic/index.html', 'utf8');
assert.match(posts, /missing\(noChecks,createChecks,'',true\)/);
assert.match(posts, /data-trial-check-open/);
assert.match(posts, /method:'POST'/);
assert.match(posts, /method:'PATCH'/);
console.log('Independent trial checklist entry passed');
