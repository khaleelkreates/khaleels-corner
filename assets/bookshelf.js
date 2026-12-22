
(()=>{
 const cards=[...document.querySelectorAll('[data-book-card]')];
 const filters=[...document.querySelectorAll('[data-book-filter]')];
 const search=document.querySelector('[data-book-search]');
 const count=document.querySelector('[data-book-results]');
 const empty=document.querySelector('[data-book-empty]');
 const dialog=document.querySelector('.shelf-dialog');
 if(!cards.length||!dialog)return;
 let category='all',opener=null,activeId='';
 const apply=()=>{
  const query=(search?.value||'').trim().toLowerCase();
  let total=0;
  for(const card of cards){
   const visible=(category==='all'||card.dataset.category===category)&&(!query||card.dataset.search.includes(query));
   card.hidden=!visible;if(visible)total++;
  }
  for(const button of filters)button.setAttribute('aria-pressed',String(button.dataset.bookFilter===category));
  if(count)count.textContent='Showing '+total+' '+(total===1?'book':'books');
  if(empty)empty.hidden=total!==0;
 };
 const reset=()=>{category='all';if(search)search.value='';apply()};
 for(const button of filters)button.addEventListener('click',()=>{category=button.dataset.bookFilter;apply()});
 search?.addEventListener('input',apply);
 document.querySelector('[data-book-reset]')?.addEventListener('click',()=>{reset();search?.focus()});
 const open=id=>{
  const card=cards.find(item=>item.id===id);
  const template=card?.querySelector('[data-book-detail]');
  if(!template||typeof dialog.showModal!=='function')return false;
  dialog.querySelector('.shelf-dialog-content').replaceChildren(template.content.cloneNode(true));
  activeId=id;
  if(!dialog.open)dialog.showModal();
  return true;
 };
 const clearHash=()=>{
  if(location.hash==='#'+activeId)history.replaceState(null,'',location.pathname+location.search);
 };
 document.addEventListener('click',event=>{
  const link=event.target.closest('[data-book-preview]');
  if(!link||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  const id=link.hash.slice(1);
  if(open(id)){event.preventDefault();opener=link;history.pushState(null,'','#'+id)}
 });
 dialog.querySelector('[data-book-close]')?.addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close()}});
 dialog.addEventListener('close',()=>{clearHash();activeId='';if(opener?.isConnected)opener.focus();opener=null});
 const sync=()=>{
  const id=location.hash.slice(1);
  if(cards.some(card=>card.id===id)){open(id)}
  else if(dialog.open){dialog.close()}
 };
 window.addEventListener('hashchange',sync);
 window.addEventListener('popstate',sync);
 apply();sync();
})();
