import {isActive,colours,symbols,animations} from './seasonal-core.mjs';

const CACHE='corner-seasonal-config-v1', TTL=5*60*1000;
const query='*[_type=="seasonalExperience" && _id=="seasonalExperience"][0]{_id,_updatedAt,enabled,heading,startDate,endDate,background,foreground,accent,symbol,animation,greetingEnabled,greeting,dismissible}';
const endpoint=new URL('https://nlzgbij6.apicdn.sanity.io/v2025-02-19/data/query/production');
endpoint.searchParams.set('query',query);
endpoint.searchParams.set('perspective','published');
let ribbon=null,dialog=null,activeKey='',memory=null,loading=false;
function read(key){try{return localStorage.getItem(key);}catch{return null;}}
function write(key,value){try{localStorage.setItem(key,value);}catch{}}
async function config(){
 const cached=memory||(()=>{try{return JSON.parse(read(CACHE)||'null');}catch{return null;}})();
 if(cached&&Date.now()-cached.at>=0&&Date.now()-cached.at<TTL)return cached.value;
 const response=await fetch(endpoint,{credentials:'omit',signal:AbortSignal.timeout(10000)});
 if(!response.ok)throw Error('Seasonal settings unavailable');
 const data=await response.json();
 if(!Object.prototype.hasOwnProperty.call(data,'result'))throw Error('Invalid settings');
 memory={at:Date.now(),value:data.result};
 write(CACHE,JSON.stringify(memory));
 return memory.value;
}
function clear(){
 if(dialog?.open)dialog.close();
 dialog?.remove();ribbon?.remove();dialog=null;ribbon=null;activeKey='';
}
function button(text,label,fn){
 const el=document.createElement('button');el.type='button';el.textContent=text;el.setAttribute('aria-label',label);el.addEventListener('click',fn);return el;
}
function render(c){
 const key=c?c._id+':'+c._updatedAt:'';
 if(!isActive(c)||read('corner-seasonal-dismissed:'+key)==='yes'){clear();return;}
 if(ribbon&&activeKey===key)return;
 clear();
 const header=document.querySelector('.site-header');if(!header)return;
 activeKey=key;
 const color=colours(c);
 ribbon=document.createElement('section');ribbon.className='seasonal-ribbon';ribbon.setAttribute('aria-label','Seasonal greeting');
 ribbon.style.setProperty('--season-bg',color.background);ribbon.style.setProperty('--season-fg',color.foreground);ribbon.style.setProperty('--season-accent',color.accent);
 const animation=animations.includes(c.animation)?c.animation:'none';
 ribbon.dataset.animation=animation;
 const decoration=document.createElement('span');decoration.className='seasonal-decoration';decoration.setAttribute('aria-hidden','true');
 if(animation!=='none')for(let i=0;i<10;i++){const particle=document.createElement('i');particle.style.setProperty('--i',i);decoration.append(particle);}
 ribbon.append(decoration);
 const inner=document.createElement('div');inner.className='seasonal-inner';
 const icon=document.createElement('span');icon.className='seasonal-symbol';icon.setAttribute('aria-hidden','true');icon.textContent=symbols[c.symbol]??symbols.sparkle;
 const title=document.createElement('span');title.className='seasonal-title';title.textContent=c.heading;
 inner.append(icon,title);
 if(animation!=='none'){
  const motion=button('','Pause animation',()=>{
   const paused=ribbon.dataset.motion!=='paused';
   ribbon.dataset.motion=paused?'paused':'playing';
   write('corner-seasonal-motion',paused?'paused':'playing');
   updateMotion();
  });
  motion.className='seasonal-motion';
  function updateMotion(){
   const paused=ribbon.dataset.motion==='paused';
   motion.textContent=paused?'▶':'Ⅱ';
   motion.setAttribute('aria-label',paused?'Resume animation':'Pause animation');
   motion.title=paused?'Resume animation':'Pause animation';
  }
  ribbon.dataset.motion=read('corner-seasonal-motion')==='paused'?'paused':'playing';
  updateMotion();inner.append(motion);
 }

 if(c.greetingEnabled&&typeof c.greeting==='string'&&c.greeting.trim()){
  dialog=document.createElement('dialog');dialog.className='seasonal-dialog';dialog.setAttribute('aria-labelledby','seasonal-dialog-title');
  const heading=document.createElement('h2');heading.id='seasonal-dialog-title';heading.textContent=c.heading;
  const message=document.createElement('p');message.textContent=c.greeting;
  const close=button('Close','Close greeting',()=>dialog.close());
  dialog.append(heading,message,close);
  const open=button('','Read seasonal greeting',()=>dialog.showModal());open.className='seasonal-read';
  const desktopLabel=document.createElement('span');desktopLabel.className='seasonal-read-desktop';desktopLabel.textContent='Read greeting';
  const mobileLabel=document.createElement('span');mobileLabel.className='seasonal-read-mobile';mobileLabel.textContent='Greeting';
  open.append(desktopLabel,mobileLabel);
  inner.append(open);document.body.append(dialog);
 }
 if(c.dismissible!==false){
  const close=button('×','Dismiss seasonal greeting',()=>{write('corner-seasonal-dismissed:'+key,'yes');clear();});
  close.className='seasonal-dismiss';inner.append(close);
 }
 ribbon.append(inner);header.insertAdjacentElement('afterend',ribbon);
}
async function refresh(){
 if(loading)return;loading=true;
 try{render(await config());}catch{clear();}finally{loading=false;}
}
refresh();
setInterval(refresh,60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
