const rows=[...document.querySelectorAll('.post-row')];
const search=document.querySelector('#search');
const journalMore=document.querySelector('.journal-more');
const showMore=document.querySelector('.journal-show-more');
const showAll=document.querySelector('.journal-show-all');
let category='All';
let revealLimit=typeof matchMedia==='function'&&matchMedia('(max-width: 600px)').matches?6:9;
let showingAll=false;
function filter(){
 const q=search?.value.trim().toLocaleLowerCase()||'';
 const matches=rows.filter(row=>(category==='All'||row.dataset.category===category)&&row.dataset.search.includes(q));
 const filtering=category!=='All'||Boolean(q);
 rows.forEach((row,index)=>{row.hidden=filtering?!matches.includes(row):!showingAll&&index>=revealLimit});
 const empty=document.querySelector('.empty-state');
 if(empty)empty.hidden=matches.length!==0;
 const note=document.querySelector('.results-note');
 if(note){note.hidden=!filtering;note.textContent=`${matches.length} ${matches.length===1?'piece':'pieces'} found.`}
 if(journalMore&&showMore&&showAll){
  const canReveal=!filtering&&!showingAll&&matches.length>revealLimit;
  journalMore.hidden=!canReveal;
  showMore.hidden=!canReveal;
  showAll.hidden=!canReveal;
  if(canReveal){const remaining=Math.min(typeof matchMedia==='function'&&matchMedia('(max-width: 600px)').matches?6:9,matches.length-revealLimit);showMore.textContent=`Show ${remaining} more ${remaining===1?'story':'stories'}`}
 }
}
if(search){
 document.querySelector('.journal-tools').hidden=false;
 search.addEventListener('input',filter);
 document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{category=b.dataset.filter;document.querySelectorAll('[data-filter]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});filter()}));
 showMore?.addEventListener('click',()=>{revealLimit+=typeof matchMedia==='function'&&matchMedia('(max-width: 600px)').matches?6:9;filter()});
 showAll?.addEventListener('click',()=>{showingAll=true;filter()});
 filter();
}
const share=document.querySelector('.whatsapp-share');
if(share&&/^https?:$/.test(location.protocol)){share.href='https://wa.me/?text='+encodeURIComponent(share.dataset.title+' — Khaleel’s Corner\n'+location.href);share.hidden=false}
document.querySelector('.copy-link')?.addEventListener('click',async()=>{const status=document.querySelector('.share-status');if(location.protocol==='file:'){status.textContent='This is a local preview. Share the public link after deployment.';return}try{await navigator.clipboard.writeText(location.href);status.textContent='Link copied. Send it to your person.'}catch{status.textContent='Copy this page’s link from the address bar.'}});
const progress=document.querySelector('.reading-progress span');
const marketLink=document.querySelector('.market-roll');
if(marketLink && typeof IntersectionObserver==='function' && typeof matchMedia==='function' && matchMedia('(prefers-reduced-motion: no-preference)').matches){
 const observer=new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting)return;
  marketLink.classList.add('is-visible');
  observer.disconnect();
 },{threshold:.5});
 observer.observe(marketLink);
}
const prose=document.querySelector('.prose');
if(progress&&prose){let pending=false;const update=()=>{const rect=prose.getBoundingClientRect();const range=Math.max(1,rect.height-window.innerHeight*.5);const fraction=Math.max(0,Math.min(1,(window.innerHeight*.3-rect.top)/range));progress.style.transform=`scaleX(${fraction})`;pending=false};window.addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(update)}},{passive:true});window.addEventListener('resize',update);update()}
