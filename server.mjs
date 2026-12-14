import {createAuth,resolvePlayer} from './lib/auth.mjs';
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {randomBytes,createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {openDatabase} from './lib/database.mjs';
import {api} from './lib/api.mjs';
import {createAdmin} from './lib/admin.mjs';

export function createApp(db,{production=process.env.NODE_ENV==='production',publicUrl=process.env.RENDER_EXTERNAL_URL,adminSecret=process.env.SIBER_ADMIN_PASSWORD}={}){
 const auth=createAuth(db,{production});
 const admin=createAdmin(db,{secret:adminSecret,production});
 const adminHtml=readFileSync(new URL('./public/admin.html',import.meta.url));
 const cookieName=production?'__Host-academy':'academy';
 const html=readFileSync(new URL('./public/index.html',import.meta.url));
 const favicon=readFileSync(new URL('./public/favicon.svg',import.meta.url));
 const assets=new Map(['/app.css','/app.mjs','/worlds.mjs','/characters.mjs','/badge-art.mjs','/rewards-v3.css','/readability-v4.css','/screen-fit.css','/adventure.css','/adventure-data.mjs','/adventure-ui.mjs','/learning-rules.mjs','/challenge-content.mjs','/question-ui.mjs','/activities.css','/learning-lab-data.mjs','/learning-lab.css','/home.mjs','/home.css','/visual-data.mjs','/visual-scenes.mjs','/visual-activities.css','/account-ui.mjs','/journey-ux.css','/experience.css','/studio-data.mjs','/admin-studio.mjs','/studio-ui.mjs','/studio.css','/admin.mjs'].map(path=>[path,{body:readFileSync(new URL('./public'+path,import.meta.url)),type:path.endsWith('.css')?'text/css; charset=utf-8':'text/javascript; charset=utf-8'}]));
 for(const file of ['expeditions.mjs','sea.mjs','icons.js','sea.css','islands.mjs','shop.mjs','baloo-2-latin-wght-normal.woff2','baloo-2-latin-ext-wght-normal.woff2','nunito-latin-wght-normal.woff2','nunito-latin-ext-wght-normal.woff2']){
  const types={woff2:'font/woff2',webp:'image/webp',css:'text/css; charset=utf-8',mjs:'text/javascript; charset=utf-8',js:'text/javascript; charset=utf-8'};
  assets.set('/'+file,{body:readFileSync(new URL('./public/'+file,import.meta.url)),type:types[file.split('.').at(-1)]});
 }
 const rates=new Map();
 const timer=setInterval(()=>rates.clear(),60000);timer.unref();
 const server=createServer(async(req,res)=>{
  const send=(status,body,contentType='application/json; charset=utf-8')=>{res.writeHead(status,{'Content-Type':contentType,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin','X-Frame-Options':'DENY'});res.end(body)};
  try{
   const origin=publicUrl||`http://${req.headers.host}`;
   const url=new URL(req.url,origin);
   if(url.pathname==='/health'){await db.prepare('SELECT 1 AS ready').first();return send(200,'{"ok":true}');}
   if(req.method==='GET'&&url.pathname==='/')return send(200,html,'text/html; charset=utf-8');
   if(req.method==='GET'&&url.pathname==='/yonetim')return send(200,adminHtml,'text/html; charset=utf-8');
   if(req.method==='GET'&&url.pathname==='/favicon.svg')return send(200,favicon,'image/svg+xml');
   if(req.method==='GET'&&assets.has(url.pathname)){const asset=assets.get(url.pathname);asset.etag||='"'+createHash('sha256').update(asset.body).digest('hex')+'"';const headers={'Content-Type':asset.type,'Cache-Control':'no-cache',ETag:asset.etag,'X-Content-Type-Options':'nosniff'};if(req.headers['if-none-match']===asset.etag){res.writeHead(304,headers);return res.end();}res.writeHead(200,headers);return res.end(asset.body);}
   if(!url.pathname.startsWith('/api/'))return send(404,'{"error":"Sayfa bulunamadı."}');
   if(!['GET','PUT','POST'].includes(req.method))return send(405,'{"error":"Geçersiz işlem."}');
   if(req.method!=='GET'&&req.headers.origin!==new URL(origin).origin)return send(403,'{"error":"İstek doğrulanamadı."}');
   const cookies=Object.fromEntries((req.headers.cookie||'').split(';').map(x=>x.trim().split('=')));
   let token=cookies[cookieName];
   if(!/^[A-Za-z0-9_-]{43}$/.test(token||''))token=randomBytes(32).toString('base64url');
   res.setHeader('Set-Cookie',`${cookieName}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000${production?'; Secure':''}`);
   const rate=rates.get(token)||0;rates.set(token,rate+1);
   if(rate>=180)return send(429,'{"error":"Biraz hızlı ilerledin. Bir dakika sonra yeniden dene."}');
   if(Number(req.headers['content-length']||0)>4096)return send(413,'{"error":"İstek çok uzun."}');
   let size=0;const chunks=[];
   for await(const chunk of req){size+=chunk.length;if(size>4096){send(413,'{"error":"İstek çok uzun."}');return;}chunks.push(chunk);}
   const request=new Request(url,{method:req.method,headers:{...req.headers,origin:req.headers.origin||''},body:req.method==='GET'?undefined:Buffer.concat(chunks)});
   const identity=await resolvePlayer(db,token);
   const response=url.pathname.startsWith('/api/admin/')?await admin(request,req.socket?.remoteAddress||'unknown'):url.pathname.startsWith('/api/auth/')?await auth(request,token,identity):await api(request,db,identity);
   if(response.headers.has('set-cookie'))res.setHeader('Set-Cookie',response.headers.get('set-cookie'));
   res.writeHead(response.status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
   res.end(Buffer.from(await response.arrayBuffer()));
  }catch(error){console.error('Request failed:',error.code||error.name);if(!res.headersSent)send(500,'{"error":"Bağlantı şu an kurulamadı. Yeniden dene."}');else res.end();}
 });
 server.on('close',()=>clearInterval(timer));
 return server;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const db=await openDatabase();
 const server=createApp(db);
 server.listen(Number(process.env.PORT)||3000,'0.0.0.0',()=>console.log('Siber Akademi is ready'));
 const shutdown=()=>{server.close(async()=>{await db.close();process.exit(0)});setTimeout(()=>process.exit(1),25000).unref()};
 process.on('SIGTERM',shutdown);process.on('SIGINT',shutdown);
}
