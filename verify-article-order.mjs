import assert from 'node:assert/strict';
import {compareArticlesNewestFirst} from './article-order.mjs';
const posts=[
 {slug:'old',date:'2026-12-07',_createdAt:'2026-12-07T08:00:00Z',featured:'true'},
 {slug:'new',_createdAt:'2026-12-20T11:23:24Z'},
 {slug:'middle',date:'2026-12-13',_createdAt:'2026-12-13T09:54:25Z'},
 {slug:'unknown',order:0}
];
assert.deepEqual(posts.sort(compareArticlesNewestFirst).map(p=>p.slug),['new','middle','old','unknown']);
assert.equal([{slug:'a',date:'2026-12-20',_createdAt:'2026-12-20T10:00:00Z'},{slug:'b',date:'2026-12-20',_createdAt:'2026-12-20T12:00:00Z'}].sort(compareArticlesNewestFirst)[0].slug,'b');
assert.equal([{slug:'b',order:2},{slug:'a',order:1}].sort(compareArticlesNewestFirst)[0].slug,'a');
console.log('PASS newest-first ordering, undated CMS fallback, same-day ties and archive order.');
