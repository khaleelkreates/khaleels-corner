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
  c.save();c.translate(540,710);c.rotate(-.35);c.strokeStyle='#d3ad6770';
  for(let i=0;i<3;i++){c.beginPath();c.ellipse(0,0,360+i*45,190+i*50,0,0,Math.PI*2);c.stroke();}c.restore();
  c.fillStyle='#e4c78e';c.font='600 28px system-ui';c.fillText('KHALEEL’S CORNER',105,145);
  c.save();c.translate(540,690);c.rotate(-.07);
  c.fillStyle='#c59b55';c.fillRect(-285+14,-385+16,580,785);
  const cover=c.createLinearGradient(-285,0,295,0);cover.addColorStop(0,'#1a3c2c');cover.addColorStop(.4,'#3b6248');cover.addColorStop(1,'#193b2a');c.fillStyle=cover;c.fillRect(-285,-385,580,785);
  c.strokeStyle='#e5c680';c.lineWidth=3;c.strokeRect(-258,-357,526,729);c.lineWidth=1;c.strokeRect(-245,-344,500,703);
  c.textAlign='center';c.fillStyle='#efd399';c.font='600 19px system-ui';c.fillText('KHALEEL’S CORNER',5,-305);
  c.font='150px Georgia';c.fillText(year,5,-165);c.font='italic 68px Georgia';c.fillText('in Review',5,-95);
  const artwork=document.querySelector('.yb-book-illustration');
  if(artwork?.complete&&artwork.naturalWidth){c.drawImage(artwork,-215,-55,430,430);c.strokeStyle='#e5c680';c.strokeRect(-215,-55,430,430);}
  c.font='600 18px system-ui';c.fillText('THE CORNER YEARBOOK',5,395);c.restore();
  c.fillStyle='#f4e7c9';c.font='italic 38px Georgia';c.fillText('A year of figuring things out.',105,1225);
  const blob=await new Promise(r=>canvas.toBlob(r,'image/png'));if(!blob){announce('Could not create the card.');return;}
  const file=new File([blob],'khaleels-corner-'+year+'.png',{type:'image/png'});
  if(url&&navigator.canShare?.({files:[file]})&&navigator.share){try{await navigator.share({files:[file],title:year+' in Review',...(url?{text:url}:{})});return;}catch(e){if(e.name==='AbortError')return;}}
  const objectUrl=URL.createObjectURL(blob),a=document.createElement('a');a.href=objectUrl;a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(objectUrl),1000);announce('Yearbook card downloaded.');
 }
 document.addEventListener('click',e=>{if(e.target.closest('[data-share]'))share();});
})();
