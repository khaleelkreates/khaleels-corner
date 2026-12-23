
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {renderBookshelf} from './bookshelf.mjs';
const html=renderBookshelf();
const ids=[...html.matchAll(/<article class="shelf-card" id="([^"]+)"/g)].map(m=>m[1]);
assert.equal(ids.length,12);
assert.equal(new Set(ids).size,ids.length);
assert.ok(ids.includes('book-the-almanack-of-naval-ravikant'));
assert.equal([...html.matchAll(/data-book-detail/g)].length,ids.length);
for(const [,id] of html.matchAll(/href="#(book-[^"]+)" data-book-preview/g))assert.ok(ids.includes(id),id);
for(const [,file] of html.matchAll(/src="images\/books\/([^"]+)"/g))assert.ok(fs.existsSync(new URL('./assets/images/books/'+file,import.meta.url)),file);
assert.ok(html.includes('data-book-search')&&html.includes('<dialog')&&html.includes('aria-live="polite"'));
assert.ok(!html.includes('javascript:'));
assert.ok(html.includes('href="https://drive.google.com/file/d/1RlQ0Z-b3UWwyZOCe5KDRn3sIoPDTP5he/view?usp=drive_link"'),'Rich Dad Poor Dad opens the supplied Drive file');
console.log('PASS bookshelf: unique book anchors, covers, previews, search and accessible controls.');

assert.ok(fs.readFileSync(new URL('./dist/bookshelf.html',import.meta.url),'utf8').includes('href="bookshelf.css"'),'Bookshelf stylesheet is linked');

const {isMarketUnavailable}=await import('./market-source.mjs');
const marketEnv={MARKET_SUPABASE_URL:'https://example.supabase.co'};
assert.equal(isMarketUnavailable({status:521},marketEnv),true);
assert.equal(isMarketUnavailable({status:503},marketEnv),true);
assert.equal(isMarketUnavailable({cause:{code:'ENOTFOUND',hostname:'example.supabase.co'}},marketEnv),true);
assert.equal(isMarketUnavailable({cause:{code:'ENOTFOUND',hostname:'other.example'}},marketEnv),false);
assert.equal(isMarketUnavailable({status:401},marketEnv),false);
assert.equal(isMarketUnavailable({status:403},marketEnv),false);
console.log('PASS market outage classification: temporary failures only.');