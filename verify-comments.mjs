import assert from 'node:assert/strict';
process.env.SANITY_COMMENTS_TOKEN='test-only-comment-token';
process.env.ADMIN_COMMENT_KEY='test-only-admin-key';
const {default:handler}=await import('./api/comments.mjs');const root='comment-11111111-1111-4111-8111-111111111111',reply='comment-22222222-2222-4222-8222-222222222222';
async function run(body,results,method='POST',extraHeaders={}){const calls=[];globalThis.fetch=async(url,options)=>{calls.push({url:String(url),options});const result=results.shift();assert.notEqual(result,undefined,'Unexpected network call');return new Response(JSON.stringify(result),{status:200});};const res={code:200,headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},json(data){this.data=data;return this}};await handler({method,query:{story:'test-story'},headers:{host:'example.test',origin:'https://example.test','content-type':'application/json',...extraHeaders},socket:{remoteAddress:'test'},body},res);return {res,calls};}
let r=await run({message:'Reply to another reply',signature:'Third reader',parentId:reply},[{result:{exists:true,parent:{id:reply,parentId:root,signature:'Second reader'}}},{result:true},{}]);assert.equal(r.res.code,201);assert.equal(r.res.data.comment.parentId,root);assert.equal(r.res.data.comment.replyToId,reply);assert.equal(r.res.data.comment.replyToSignature,'Second reader');const mutation=JSON.parse(r.calls[2].options.body).mutations[1].create;assert.equal(mutation.parentId,root);assert.equal(mutation.replyToId,reply);
r=await run({message:'A direct reply',parentId:root},[{result:{exists:true,parent:{id:root,signature:'First reader'}}},{}]);assert.equal(r.res.code,201);assert.equal(r.res.data.comment.parentId,root);assert.ok(!r.res.data.comment.replyToId);
r=await run({message:'Hidden or different story target',parentId:reply},[{result:{exists:true,parent:null}}]);assert.equal(r.res.code,404);assert.equal(r.calls.length,1);
r=await run({message:'Hidden conversation root',parentId:reply},[{result:{exists:true,parent:{id:reply,parentId:root}}},{result:false}]);assert.equal(r.res.code,404);assert.equal(r.calls.length,2);
r=await run(null,[{result:{exists:true,roots:[{id:root,message:'Root',signature:'A',replies:[{id:reply,parentId:root,replyToId:'another-message',message:'Reply',signature:'B'}]}]}}],'GET');assert.equal(r.res.data.rows.length,2);assert.equal(r.res.data.rows[1].replyToId,'another-message');
let rReserved=await run({message:'Impersonation attempt',signature:' K.h.a.l.e.e.l 👑 '},[]);
assert.equal(rReserved.res.code,403);assert.equal(rReserved.res.data.error,'This nickname is reserved for the admin.');assert.equal(rReserved.calls.length,0);
let rAdmin=await run({message:'Admin note',signature:'Khaleel'},[{result:{exists:true,parent:null}},{ok:true,status:200}],'POST',{'x-admin-key':'test-only-admin-key'});
assert.equal(rAdmin.res.code,201);assert.equal(rAdmin.res.data.comment.isAdmin,true);
let rSuffix=await run({message:'Allowed suffix',signature:"Khaleel's wife"},[{result:{exists:true,parent:null}},{ok:true,status:200}]);
assert.equal(rSuffix.res.code,201);assert.equal(rSuffix.res.data.comment.isAdmin,false);
let rAdminRead=await run(null,[{result:{exists:true,roots:[{id:root,message:'Admin',signature:'Khaleel',replies:[]}]}}],'GET');
assert.equal(rAdminRead.res.data.rows[0].isAdmin,true);
console.log('PASS reply-to-reply keeps conversation context, existing direct replies, cross-story/hidden target rejection and hidden-root rejection.');
