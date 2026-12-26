import assert from 'node:assert/strict';
import fs from 'node:fs';
import {prepareYearbook,renderYearbook,yearbookStories} from './yearbook.mjs';
const edition=JSON.parse(fs.readFileSync(new URL('./yearbook/editorial-2026.json',import.meta.url),'utf8'));
const posts=[
 {title:'A <script>',slug:'a',date:'2026-02-20',category:'Love & Lagos',excerpt:'First'},
 {title:'B',slug:'b',date:'2026-12-22',category:'Growth & ambition',excerpt:'Second'},
 {title:'Old',slug:'old',date:'2024-08-10',category:'Life & perspective'},
 {title:'Undated',slug:'undated',category:'Life & perspective'}
];
assert.equal(yearbookStories(posts,2026).length,2);
assert.equal(prepareYearbook(posts,edition).months,2);
const captioned=prepareYearbook(posts,{...edition,captions:{a:'Opening caption'}});
assert.equal(captioned.stories[0].caption,'Opening caption');
assert.equal(captioned.groups.love[0].caption,'Opening caption');
const opening=renderYearbook(posts,{...edition,captions:{a:'Opening caption'}},{preview:true});
assert.match(opening,/Where the year began[\s\S]*?Opening caption/);
const noCaption=renderYearbook([{title:'No caption',slug:'none',date:'2026-01-01',category:'Love & Lagos'}],{year:2026},{preview:true});
assert.ok(!noCaption.includes('undefined'));
assert.throws(()=>yearbookStories(posts,0));
const html=renderYearbook(posts,{...edition,note:'<script>alert(1)</script>'},{preview:true});
assert.ok(html.includes('noindex,nofollow')&&html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
assert.ok(!html.includes('<script>alert(1)</script>'));
assert.ok(html.includes('The 2026 Story Archive')&&html.includes('/posts/a.html'));
assert.ok(!html.includes('/posts/old.html'));
assert.ok(html.includes('data-play')&&html.includes('data-yb-slide')&&html.includes('data-share'));
const withAudio=renderYearbook(posts,edition,{preview:true,audio:true});
assert.ok(!html.includes('data-sound-toggle')&&!html.includes('yearbook-sound.js'));
assert.ok(withAudio.includes('src="yearbook-sound.js"')&&withAudio.includes('Original instrumental'));
assert.equal((withAudio.match(/data-sound-toggle/g)||[]).length,3);
assert.ok(withAudio.includes('data-sound-dock hidden')&&withAudio.includes('aria-pressed="false"'));

assert.ok(html.includes('id="finesse-preview"')&&html.includes('href="#finesse-preview"'));
assert.ok(html.includes('yb-book-stage')&&html.includes('launch date to be confirmed'));
const withoutFinesse=renderYearbook(posts,{...edition,finesse:{enabled:false}},{preview:true});
assert.ok(!withoutFinesse.includes('id="finesse-preview"'));
const escapedFinesse=renderYearbook(posts,{...edition,finesse:{enabled:true,title:'<script>',topics:['<b>']}},{preview:true});
assert.ok(escapedFinesse.includes('&lt;script&gt;')&&!escapedFinesse.includes('<script>'));
console.log('PASS yearbook year filtering, chapters, escaping, preview, player and archive.');
