(() => {
 const toggles=[...document.querySelectorAll('[data-sound-toggle]')];
 if(!toggles.length)return;
 const dock=document.querySelector('[data-sound-dock]'),status=document.querySelector('[data-sound-status]');
 let audio,active=false,busy=false,fadeId=0;
 const level=.65;
 function reflect(message=''){
  toggles.forEach(el=>{el.setAttribute('aria-pressed',String(active));const label=el.querySelector('[data-sound-label]');if(label)label.textContent=active?'Sound on':'Sound off';});
  if(dock)dock.hidden=!active;
  if(status&&message)status.textContent=message;
 }
 function fade(to,ms,done){
  cancelAnimationFrame(fadeId);if(!audio)return;
  const from=audio.volume,start=performance.now();
  function tick(now){const t=Math.min(1,(now-start)/ms);audio.volume=Math.max(0,Math.min(1,from+(to-from)*t));
   if(t<1)fadeId=requestAnimationFrame(tick);else done?.();}
  fadeId=requestAnimationFrame(tick);
 }
 function pause(){cancelAnimationFrame(fadeId);audio?.pause();active=false;reflect('Yearbook sound off.');}
 async function toggle(){
  if(busy)return;busy=true;
  try{
   if(active){active=false;reflect('Yearbook sound off.');fade(0,350,()=>audio.pause());}
   else{
    if(!audio){audio=new Audio();audio.preload='none';audio.loop=true;audio.src='recap-original.wav';
     audio.addEventListener('error',()=>{pause();reflect('Sound could not be loaded.');});
    }
    cancelAnimationFrame(fadeId);audio.volume=0;await audio.play();
    active=true;fade(level,600);reflect('Yearbook sound on.');
   }
  }catch{pause();reflect('Sound is unavailable in this browser.');}
  finally{busy=false;}
 }
 toggles.forEach(el=>el.addEventListener('click',toggle));
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)pause();});
 window.addEventListener('pagehide',pause);
 reflect();
})();