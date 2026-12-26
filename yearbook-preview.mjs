import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {fileURLToPath} from 'node:url';
import {loadSanityPosts,sanitySettings,API_VERSION} from './content-source.mjs';
import {withCovers} from './covers.mjs';
import {renderYearbook,prepareYearbook} from './yearbook.mjs';
import {writeOriginalSoundtrack} from './yearbook/compose-original.mjs';
import site from './site-config.json' with {type:'json'};
const root=path.dirname(fileURLToPath(import.meta.url));
const args=process.argv.slice(2),year=Number(args.find(a=>a.startsWith('--year='))?.slice(7)||2026);
if(!Number.isInteger(year)||year<2000||year>2100)throw Error('Invalid year');
let edition;
if(args.includes('--cms')||args.includes('--draft')){
 const {projectId,dataset}=sanitySettings();const draft=args.includes('--draft');
 const u=new URL('https://'+projectId+'.api.sanity.io/v'+API_VERSION+'/data/query/'+dataset);
 u.searchParams.set('query','*[_type=="yearbookEdition" && year=='+year+']');
 u.searchParams.set('perspective',draft?'previewDrafts':'published');
 let headers={};
 if(draft){const token=JSON.parse(fs.readFileSync(process.env.USERPROFILE+'/.config/sanity/config.json','utf8')).authToken;if(!token)throw Error('Sanity CLI sign-in required for draft preview');headers.Authorization='Bearer '+token;}
 const r=await fetch(u,{headers,signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error('Yearbook read failed: '+r.status);
 const list=(await r.json()).result;if(!Array.isArray(list)||list.length!==1)throw Error('Expected one edition for '+year);edition=list[0];
}else edition=JSON.parse(fs.readFileSync(path.join(root,'yearbook','editorial-'+year+'.json'),'utf8'));
const posts=withCovers(await loadSanityPosts());
const {stories}=prepareYearbook(posts,edition);if(!stories.length)throw Error('No dated published stories for '+year);
const hasAudio=year===2026;
const parent=path.resolve(root,'..','yearbook-preview',String(year));
fs.mkdirSync(parent,{recursive:true});
const marker=path.join(parent,'.corner-yearbook-preview');
if(!fs.existsSync(marker)&&fs.readdirSync(parent).length)throw Error('Preview directory contains unrelated files: '+parent);
fs.writeFileSync(marker,'Local Khaleel’s Corner yearbook preview\n');
for(const name of ['yearbook.css','yearbook.js','yearbook-sound.js','writer-cover-2026.jpg'])fs.copyFileSync(path.join(root,'yearbook',name),path.join(parent,name));
if(hasAudio)writeOriginalSoundtrack(path.join(parent,'recap-original.wav'));
if(fs.existsSync(path.join(parent,'recap-soundtrack.mp3')))fs.unlinkSync(path.join(parent,'recap-soundtrack.mp3'));
for(const p of stories){if(!p.image||p.coverImageUrl)continue;if(!/^images\/[a-zA-Z0-9._/-]+\.(png|jpe?g|webp|gif)$/i.test(p.image)||p.image.split('/').includes('..'))throw Error('Invalid cover path');
 const dest=path.join(parent,p.image);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(root,'assets',p.image),dest);}
fs.writeFileSync(path.join(parent,'index.html'),renderYearbook(posts,edition,{origin:site.siteUrl.replace(/\/$/,''),preview:true,audio:hasAudio}),'utf8');
console.log('Private preview built:',parent,'·',stories.length,'stories');
if(args.includes('--serve')){
 const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.gif':'image/gif','.wav':'audio/wav'};
 http.createServer((req,res)=>{try{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  let file=path.resolve(parent,'.'+pathname);if(file!==parent&&!file.startsWith(parent+path.sep))throw Error();
  if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');
  if(path.basename(file).startsWith('.'))throw Error();
  if(path.extname(file)==='.wav'){
   const size=fs.statSync(file).size,range=req.headers.range;
   res.setHeader('Content-Type','audio/wav');res.setHeader('Accept-Ranges','bytes');res.setHeader('Cache-Control','no-store');res.setHeader('X-Robots-Tag','noindex, nofollow');
   if(range){const m=/^bytes=(\d+)-(\d*)$/.exec(range);if(!m){res.writeHead(416,{'Content-Range':'bytes */'+size}).end();return;}
    const start=Number(m[1]),end=m[2]?Math.min(Number(m[2]),size-1):size-1;
    if(start>end||start>=size){res.writeHead(416,{'Content-Range':'bytes */'+size}).end();return;}
    res.writeHead(206,{'Content-Range':'bytes '+start+'-'+end+'/'+size,'Content-Length':end-start+1});fs.createReadStream(file,{start,end}).pipe(res);return;
   }
   res.setHeader('Content-Length',size);fs.createReadStream(file).pipe(res);return;
  }
  res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');res.setHeader('X-Robots-Tag','noindex, nofollow');res.setHeader('Cache-Control','no-store');fs.createReadStream(file).pipe(res);
 }catch{res.writeHead(404).end('Not found');}}).listen(4174,'127.0.0.1',()=>console.log('Preview: http://127.0.0.1:4174/'));
}
