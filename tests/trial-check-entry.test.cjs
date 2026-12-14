const assert = require('node:assert/strict');
const fs = require('node:fs');
const posts = fs.readFileSync('classic/paleo-posts.js', 'utf8');
const html = fs.readFileSync('classic/index.html', 'utf8');
assert.match(posts,/window.openMrcProject\(record.id\)/);
assert.doesNotMatch(posts,/standalone\.items/);
