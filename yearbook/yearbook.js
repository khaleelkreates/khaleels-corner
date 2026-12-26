(() => {
 const dialog=document.querySelector('.yb-player'),slide=dialog.querySelector('.yb-slide'),templates=[...document.querySelectorAll('[data-yb-slide]')];
 const prev=dialog.querySelector('[data-prev]'),next=dialog.querySelector('[data-next]'),progress=dialog.querySelector('.yb-progress'),label=dialog.querySelector('[data-progress]'),status=document.querySelector('.yb-status');
 let index=0,opener=null,startX=null,timer;
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&'IntersectionObserver' in window){
  const numbers=[...document.querySelectorAll('.yb-stats strong')];
  const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;observer.unobserve(entry.target);
   const el=entry.target,value=Number(el.textContent);el.setAttribute('aria-label',String(value));
   const start=performance.now();function tick(now){const t=Math.min(1,(now-start)/850);el.textContent=String(Math.round(value*(1-Math.pow(1-t,3))));if(t<1)requestAnimationFrame(tick);}requestAnimationFrame(tick);
  }},{threshold:.5});numbers.forEach(el=>observer.observe(el));
 }

 function announce(text){status.textContent=text;clearTimeout(timer);timer=setTimeout(()=>status.textContent='',4000);}
 function show(n,focus=true){
  index=Math.max(0,Math.min(templates.length-1,n));slide.replaceChildren(templates[index].content.cloneNode(true));
  label.textContent='Chapter '+(index+1)+' of '+templates.length;
  progress.replaceChildren(...templates.map((_,i)=>{const bar=document.createElement('i');if(i<=index)bar.className='done';return bar;}));
  prev.disabled=index===0;next.textContent=index===templates.length-1?'Finish':'Next →';
  if(focus)slide.focus();
 }
 function close(){dialog.close();}
 document.querySelector('[data-play]').addEventListener('click',e=>{opener=e.currentTarget;show(0,false);dialog.showModal();slide.focus();});
 dialog.querySelector('[data-close]').addEventListener('click',close);
 dialog.addEventListener('close',()=>opener?.focus());
 prev.addEventListener('click',()=>show(index-1));next.addEventListener('click',()=>index===templates.length-1?close():show(index+1));
 dialog.addEventListener('keydown',e=>{if(e.target.closest('button,a,input,textarea'))return;if(e.key==='ArrowRight'){e.preventDefault();index===templates.length-1?close():show(index+1);}if(e.key==='ArrowLeft'){e.preventDefault();show(index-1);}});
 dialog.addEventListener('touchstart',e=>{startX=e.changedTouches[0].clientX;},{passive:true});
 dialog.addEventListener('touchend',e=>{if(startX===null)return;const dx=e.changedTouches[0].clientX-startX;startX=null;if(Math.abs(dx)>65)show(index+(dx<0?1:-1));},{passive:true});
 dialog.addEventListener('click',e=>{const jump=e.target.closest('[data-jump]');if(jump){e.preventDefault();const target=document.querySelector(jump.getAttribute('href'));close();target?.scrollIntoView();}});
 async function share(){
  const year=document.body.dataset.year,url=document.body.dataset.shareUrl;
  const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1350;const c=canvas.getContext('2d');
  const bg=c.createLinearGradient(0,0,1080,1350);bg.addColorStop(0,'#102c24');bg.addColorStop(.55,'#305440');bg.addColorStop(1,'#112b23');c.fillStyle=bg;c.fillRect(0,0,1080,1350);
  c.strokeStyle='#d3ad67';c.lineWidth=3;c.strokeRect(48,48,984,1254);c.lineWidth=1;c.strokeRect(62,62,956,1226);
  c.textAlign='center';c.fillStyle='#efd399';c.font='600 28px system-ui';c.fillText('KHALEEL’S CORNER',540,150);
  c.font='150px Georgia';c.fillText(year,540,320);c.fillStyle='#fff2ce';c.font='italic 68px Georgia';c.fillText('in Review',540,405);
  const artwork=document.querySelector('.yb-book-illustration');
  if(artwork){try{await artwork.decode();if(artwork.naturalWidth){c.drawImage(artwork,215,455,650,650);c.strokeStyle='#e5c680';c.lineWidth=3;c.strokeRect(215,455,650,650);}}catch{}}
  c.fillStyle='#ffe5aa';c.font='600 42px Georgia';c.fillText(document.body.dataset.author||'',540,1180,850);
  c.fillStyle='#efd399';c.font='600 22px system-ui';c.fillText(document.body.dataset.coverLabel||'The year, with receipts.',540,1240,850);
  const blob=await new Promise(r=>canvas.toBlob(r,'image/png'));if(!blob){announce('Could not create the card.');return;}
  const file=new File([blob],'khaleels-corner-'+year+'.png',{type:'image/png'});
  if(url&&navigator.canShare?.({files:[file]})&&navigator.share){try{await navigator.share({files:[file],title:year+' in Review',...(url?{text:url}:{})});return;}catch(e){if(e.name==='AbortError')return;}}
  const objectUrl=URL.createObjectURL(blob),a=document.createElement('a');a.href=objectUrl;a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(objectUrl),1000);announce('Yearbook card downloaded.');
 }
 document.addEventListener('click',e=>{if(e.target.closest('[data-share]'))share();});
})();
