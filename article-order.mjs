// Publication dates take precedence. Sanity's creation time is the fallback for undated articles.
function dayOf(post) {
 const explicit=typeof post.date==='string' && /^\d{4}-\d{2}-\d{2}$/.test(post.date) ? post.date : '';
 const created=typeof post._createdAt==='string' && /^\d{4}-\d{2}-\d{2}T/.test(post._createdAt) ? post._createdAt.slice(0,10) : '';
 return explicit||created;
}
export function compareArticlesNewestFirst(a,b) {
 const day=dayOf(b).localeCompare(dayOf(a));
 if(day)return day;
 const created=(b._createdAt||'').localeCompare(a._createdAt||'');
 return created||((Number(a.order)||0)-(Number(b.order)||0))||a.slug.localeCompare(b.slug);
}
