import {escapeText as esc} from './reading-text.mjs';
const categoryKeys={'Love & Lagos':'love','Life & perspective':'life','Growth & ambition':'growth'};
const categories=['love','life','growth','other'];
const defaults={love:'Love, Lagos and everything in between',life:'Life, as it came',growth:'The business of becoming',other:'More stories'};
export function yearbookStories(posts,year){
 if(!Number.isInteger(year)||year<2000||year>2100)throw Error('Invalid year');
 return posts.filter(p=>p.date?.startsWith(year+'-')&&/^\d{4}-\d{2}-\d{2}$/.test(p.date)).sort((a,b)=>a.date.localeCompare(b.date)||a.slug.localeCompare(b.slug));
}
export function prepareYearbook(posts,edition){
 const captions=Array.isArray(edition.captions)?Object.fromEntries(edition.captions.filter(c=>c?.slug).map(c=>[c.slug,c.text])):edition.captions||{};
 const stories=yearbookStories(posts,Number(edition.year)).map(p=>({...p,caption:String(captions[p.slug]||p.excerpt||'').trim()}));
 const groups=Object.fromEntries(categories.map(k=>[k,[]]));
 for(const p of stories)groups[categoryKeys[p.category]||'other'].push(p);
 return {stories,groups,months:new Set(stories.map(p=>p.date.slice(0,7))).size};
}
function chapter(edition,key){return {title:edition.chapters?.[key]?.title||defaults[key],text:edition.chapters?.[key]?.text||''};}
function paragraphs(text){return String(text||'').split(/\n\s*\n/).filter(Boolean).map(p=>'<p>'+esc(p).replace(/\n/g,'<br>')+'</p>').join('');}
function chapterParagraphs(key,text,stories,origin,year){
 let html=paragraphs(year===2026?String(text||'').replace(/ My personal favourite\b/g,'\n\nMy personal favourite'):text);
 const slug={love:'the-girl-in-my-dreams',life:'let-it-go',growth:'dont-put-all-your-eggs-in-one-basket'}[key];
 const story=year===2026&&stories.find(p=>p.slug===slug);
 if(story){const label=story.title.trim().replace(/\.$/,'');const needle=esc(label);if(html.includes(needle))html=html.replace(needle,'<strong><a href="'+esc(origin+'/posts/'+story.slug+'.html')+'">'+needle+'</a></strong>');}
 return html;
}
function cover(p){
 const url=p.coverImageUrl||(/^images\/[a-zA-Z0-9._/-]+\.(png|jpe?g|webp|gif)$/i.test(p.image||'')&&!p.image.split('/').includes('..')?'/'+p.image:null);
 return url?'<img src="'+esc(url)+'" alt="'+esc(p.imageAlt||p.title+' cover')+'" loading="lazy" decoding="async">':'<span class="yb-cover-fallback" aria-hidden="true">KC</span>';
}
function finesseTeaser(edition){
 const f=edition.finesse;
 if(!f?.enabled)return '';
 return '<section class="yb-finesse" id="finesse-preview"><div class="yb-finesse-art" aria-hidden="true"><span class="yb-comic-star">✳</span><div class="yb-comic-page"><span>FINESSE<br>LABS</span><i>BUSINESS<br>MEETS STORY</i></div><span class="yb-comic-bubble">Aha!</span></div><div class="yb-finesse-copy"><p class="yb-kicker">Coming into view · '+esc(f.timing||'2027 and beyond')+'</p><h2>'+esc(f.title||'Meet Finesse Labs')+'</h2>'+paragraphs(f.introduction)+'<div class="yb-topic-list">'+(f.topics||[]).map(t=>'<span>'+esc(t)+'</span>').join('')+'</div><p class="yb-finesse-status">'+esc(f.status||'In development · launch date to be confirmed')+'</p></div></section>';
}
function bookArt(year,author,label){
 return '<div class="yb-book-stage" aria-hidden="true"><div class="yb-orbit yb-orbit-one"></div><div class="yb-orbit yb-orbit-two"></div><div class="yb-book-art"><div class="yb-book-inner"><span class="yb-book-label">KHALEEL’S CORNER</span><span class="yb-book-year">'+year+'</span><span class="yb-book-title">in Review</span>'+(year===2026?'<img class="yb-book-illustration" src="writer-cover-2026.jpg" alt="" width="1100" height="1100" decoding="async">':'')+(author?'<span class="yb-book-author">'+esc(author)+'</span>':'')+'<span class="yb-book-bottom">'+esc(label)+'</span></div></div></div>';
}
function shortSlideText(text,limit=260){
 const clean=String(text||'').trim().replace(/\s+/g,' ');
 if(clean.length<=limit)return clean;
 const parts=[...new Intl.Segmenter('en',{granularity:'sentence'}).segment(clean)];
 let summary='';
 for(const {segment} of parts){const next=(summary+' '+segment.trim()).trim();if(next.length>limit)break;summary=next;}
 if(summary.length>=70)return summary;
 const part=clean.slice(0,limit),end=part.lastIndexOf(' ');
 return part.slice(0,end>limit*.65?end:limit).replace(/[ ,;:]+$/,'')+'…';
}
function slideVisual(s,year){
 const photo=p=>cover(p).replace('loading="lazy"','loading="eager"');
 if(s.story)return '<div class="yb-slide-visual yb-slide-photo" aria-hidden="true">'+photo(s.story)+'</div>';
 if(s.stories?.length){
  const selected=s.stories.length<=3?s.stories:[s.stories[0],s.stories[Math.floor(s.stories.length/2)],s.stories.at(-1)];
  return '<div class="yb-slide-visual yb-slide-mosaic" data-count="'+selected.length+'" aria-hidden="true">'+selected.map(p=>'<div>'+photo(p)+'</div>').join('')+'</div>';
 }
 if(s.kind==='writer'&&year===2026)return '<div class="yb-slide-visual yb-slide-photo" aria-hidden="true"><img src="writer-cover-2026.jpg" alt="" decoding="async"></div>';
 const art={
  finesse:'<path d="M45 46h310v210H45z" fill="#f4d699" stroke="#17392d" stroke-width="8"/><path d="M65 68h125v164H65zM207 68h126v75H207zM207 156h126v76H207z" fill="#d7e1c5" stroke="#17392d" stroke-width="5"/><path d="M82 191l29-41 25 19 37-63" fill="none" stroke="#39715a" stroke-width="10"/><path d="M219 126l32-35 25 22 40-34M221 205h95" fill="none" stroke="#ad7033" stroke-width="7"/><path d="M285 28l7 17 18 5-18 6-7 17-6-17-18-6 18-5z" fill="#f9e5a8"/>',
  note:'<path d="M57 91l143 87 143-87v150H57z" fill="#e4c38b" stroke="#18392f" stroke-width="7"/><path d="M57 91l143-60 143 60-143 88z" fill="#f7e8c4" stroke="#18392f" stroke-width="7"/><path d="M58 241l105-83m180 83-105-83" fill="none" stroke="#9e713c" stroke-width="5"/><path d="M126 77h148v61l-74 45-74-45z" fill="#fff3d9" stroke="#18392f" stroke-width="5"/><path d="M151 101h98m-98 17h74" stroke="#b69760" stroke-width="5"/>',
  closing:'<path d="M45 221h310" stroke="#e8c780" stroke-width="6"/><path d="M110 220a90 90 0 0 1 180 0" fill="#e6b968" stroke="#f6dda3" stroke-width="5"/><path d="M200 45v43M97 86l30 33m177-33-30 33M48 150l42 13m262-13-42 13" stroke="#e8c780" stroke-width="7" stroke-linecap="round"/><path d="M72 242q40-18 80 0t80 0t80 0" fill="none" stroke="#b9d0a7" stroke-width="5"/>',
  writer:'<path d="M60 67h115q25 0 25 22v153q-10-19-33-19H60zm280 0H225q-25 0-25 22v153q10-19 33-19h107z" fill="#e4c38b" stroke="#18392f" stroke-width="7"/><path d="M90 105h75m-75 25h75m70-25h75m-75 25h75" stroke="#8c683a" stroke-width="5"/>'
 };
 return '<div class="yb-slide-visual yb-slide-illustration" aria-hidden="true"><svg viewBox="0 0 400 290" xmlns="http://www.w3.org/2000/svg">'+(art[s.kind]||art.writer)+'</svg></div>';
}

function audioCredit(){
 return '<p class="yb-audio-credit">Original instrumental</p>';
}
function soundButton(dock=false){
 return '<button type="button" class="yb-sound-toggle'+(dock?' yb-sound-dock':'')+'" data-sound-toggle aria-label="Yearbook sound" '+(dock?'data-sound-dock hidden ':'')+'aria-pressed="false"><svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12"/></svg><span data-sound-label>Sound off</span></button>';
}
function storyCard(p,origin){
 return '<article class="yb-story"><div class="yb-cover">'+cover(p)+'</div><div class="yb-story-copy"><time datetime="'+esc(p.date)+'">'+esc(new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'Africa/Lagos'}).format(new Date(p.date+'T12:00:00Z')))+'</time><h3>'+esc(p.title.trim())+'</h3>'+(p.caption?'<p>'+esc(p.caption)+'</p>':'')+'<a href="'+esc(origin+'/posts/'+p.slug+'.html')+'">Read story <span aria-hidden="true">↗</span></a></div></article>';
}
export function renderYearbook(posts,edition,{origin='https://khaleelscorner.vercel.app',preview=false,audio=false}={}){
 const year=Number(edition.year),{stories,groups,months}=prepareYearbook(posts,edition);
 const author=edition.coverAuthor||(year===2026?'Ibrahim A. LATEEF':'');
 const label=edition.coverLabel||(year===2026?'The year, with receipts.':'A Year in Words');
 const keys=categories.filter(k=>groups[k].length);
 const first=stories[0];
 const storyUrl=p=>origin+'/posts/'+p.slug+'.html';
 const cards=k=>groups[k].map(p=>storyCard(p,origin)).join('');
 const sections=keys.map(k=>{const c=chapter(edition,k);return '<section id="chapter-'+k+'" class="yb-chapter yb-'+k+'"><div class="yb-section-heading"><p class="yb-kicker">The collection · '+groups[k].length+' stories</p><h2>'+esc(c.title)+'</h2>'+ '<div class="yb-chapter-description">'+chapterParagraphs(k,c.text,stories,origin,year)+'</div></div><div class="yb-grid">'+cards(k)+'</div></section>';}).join('');
 const slides=[
  {kicker:'Khaleel’s Corner',title:edition.title||year+' in Review',text:edition.introduction,kind:'writer'},
  {kicker:'The year in numbers',title:stories.length+' stories',text:keys.length+' collections · '+months+' publishing months',stories:keys.map(k=>groups[k][0])},
  ...(first?[{kicker:'The first story of '+year,title:first.title.trim(),text:first.caption,story:first}]:[]),
  ...keys.map(k=>({kicker:'The collection',title:chapter(edition,k).title,text:chapter(edition,k).text,stories:groups[k],anchor:'chapter-'+k})),
  {kicker:'Beyond the articles',title:'A corner taking shape',text:edition.beyond,kind:'writer',anchor:'yearbook-beyond'},
  ...(edition.finesse?.enabled?[{kicker:'An upcoming project · '+(edition.finesse.timing||'2027 and beyond'),title:edition.finesse.title||'Meet Finesse Labs',text:edition.finesse.introduction,kind:'finesse',anchor:'finesse-preview'}]:[]),
  {kicker:'A note to you',title:'Thank you for being here',text:edition.note,kind:'note',anchor:'yearbook-note'},
  {kicker:'The next chapter',title:'Hello, '+(year+1)+'!',text:edition.closing,kind:'closing',closing:true}
 ];
 const slideHtml=slides.map(s=>'<template data-yb-slide><div class="yb-slide-content">'+slideVisual(s,year)+'<div class="yb-slide-copy"><p class="yb-kicker">'+esc(s.kicker)+'</p><h2>'+esc(s.title)+'</h2>'+paragraphs(shortSlideText(s.text))+(s.story?'<a href="'+esc(storyUrl(s.story))+'">Read story ↗</a>':'')+(s.anchor?'<a href="#'+esc(s.anchor)+'" data-jump>'+(s.anchor==='finesse-preview'?'Explore the preview ↗':s.anchor.startsWith('chapter-')?'Explore this collection ↗':'Read the full section ↗')+'</a>':'')+(s.closing?'<button type="button" data-share>Share yearbook card</button>':'')+'</div></div></template>').join('');
 const canonical=origin+'/year-in-review/'+year+'.html';
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(edition.title||year+' in Review')+' | Khaleel\'s Corner</title><meta name="description" content="'+esc(edition.subtitle||'A year of figuring things out')+'">'+(preview?'<meta name="robots" content="noindex,nofollow">':'<link rel="canonical" href="'+esc(canonical)+'"><meta property="og:title" content="'+esc(edition.title)+'"><meta property="og:url" content="'+esc(canonical)+'">')+'<link rel="stylesheet" href="yearbook.css"><script defer src="yearbook.js"></script>'+(audio?'<script defer src="yearbook-sound.js"></script>':'')+'</head><body data-year="'+year+'" data-author="'+esc(author)+'" data-cover-label="'+esc(label)+'" data-share-url="'+(preview?'':esc(canonical))+'"><a class="yb-skip" href="#yb-main">Skip to yearbook</a><header class="yb-header"><a href="'+esc(origin)+'/">Khaleel’s Corner</a><span>Yearbook '+year+'</span></header><main id="yb-main"><section class="yb-hero"><div class="yb-hero-copy"><p class="yb-kicker">'+esc(label)+' · '+year+'</p><h1>'+esc(edition.title||year+' in Review')+'</h1><p class="yb-subtitle">'+esc(edition.subtitle||'A year of figuring things out')+'</p>'+(author?'<p class="yb-hero-author">By '+esc(author)+'</p>':'')+'<div class="yb-hero-actions"><button type="button" data-play>Play the year <span aria-hidden="true">▶</span></button>'+(audio?soundButton():'')+'<a href="#chapters">Explore the chapters ↓</a></div>'+(audio?audioCredit():'')+'</div>'+bookArt(year,author,label)+'</section><section class="yb-intro"><p class="yb-kicker">Opening the yearbook</p>'+paragraphs(edition.introduction)+'</section><section class="yb-numbers"><p class="yb-kicker">A year in numbers</p><div class="yb-stats"><div><strong>'+stories.length+'</strong><span>Published stories</span></div><div><strong>'+keys.length+'</strong><span>Collections</span></div><div><strong>'+months+'</strong><span>Publishing months</span></div></div></section><div id="chapters">'+(first?'<section class="yb-first" id="yearbook-first"><p class="yb-kicker">First story of '+year+'</p><h2>Where the year began</h2>'+storyCard(first,origin)+'</section>':'')+sections+'</div><section class="yb-letter" id="yearbook-beyond"><p class="yb-kicker">Beyond the articles</p><h2>A corner taking shape</h2>'+paragraphs(edition.beyond)+'</section>'+finesseTeaser(edition)+'<section class="yb-letter yb-note" id="yearbook-note"><p class="yb-kicker">A note to you</p><h2>Thank you for being here</h2>'+paragraphs(edition.note)+'<p class="yb-signature">With love, Khaleel</p></section><section class="yb-ending"><p class="yb-kicker">The next chapter</p><h2>Hello, '+(year+1)+'!</h2>'+paragraphs(edition.closing)+'<button type="button" data-share>Share yearbook card ↗</button></section><section class="yb-archive"><p class="yb-kicker">The complete collection</p><h2>The '+year+' Story Archive</h2><p>Revisit a favourite or discover a story you missed.</p><ol>'+stories.map(p=>'<li><a href="'+esc(storyUrl(p))+'">'+esc(p.title.trim())+'</a></li>').join('')+'</ol></section></main><footer class="yb-footer">Khaleel’s Corner · '+year+'</footer><dialog class="yb-player" aria-label="Yearbook player"><div class="yb-player-shell"><div class="yb-player-top"><span data-progress aria-live="polite"></span>'+(audio?soundButton():'')+'<button type="button" data-close aria-label="Close yearbook player">×</button></div><div class="yb-progress" aria-hidden="true"></div><div class="yb-slide" tabindex="-1"></div><div class="yb-player-nav"><button type="button" data-prev>← Previous</button><button type="button" data-next>Next →</button></div></div></dialog><div hidden data-templates>'+slideHtml+'</div><p class="yb-status" role="status" aria-live="polite"></p>'+(audio?soundButton(true):'')+'<p class="yb-sr-only" data-sound-status role="status" aria-live="polite"></p></body></html>';
}
export async function loadPublishedYearbooks(env=process.env){
 const project=env.SANITY_PROJECT_ID||'nlzgbij6',dataset=env.SANITY_DATASET||'production';
 if(!/^[a-z0-9]+$/.test(project)||!/^[a-z0-9_-]+$/.test(dataset))throw Error('Invalid Sanity settings');
 const u=new URL('https://'+project+'.api.sanity.io/v2025-02-19/data/query/'+dataset);
 u.searchParams.set('query','*[_type=="yearbookEdition" && enabled==true && !(_id in path("drafts.**")) && !(_id in path("versions.**"))]');u.searchParams.set('perspective','published');
 const r=await fetch(u,{signal:AbortSignal.timeout(30000),cache:'no-store'});if(!r.ok)throw Error('Yearbook settings unavailable');
 const data=await r.json();if(!Array.isArray(data.result))throw Error('Invalid yearbook settings');
 const years=new Set();return data.result.map(e=>{if(!Number.isInteger(e.year)||e.year<2000||e.year>2100||years.has(e.year))throw Error('Invalid or duplicate yearbook year');years.add(e.year);return e;});
}
