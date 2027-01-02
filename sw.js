/* Keeps only pictures and fonts, which never change under the same name, so they are downloaded once.
   The page and the project list always come from the network; without a connection the page does not open. */
const C='sketchpad-1',keep=p=>p.startsWith('/images/')||p.startsWith('/assets/font-');
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const n of await caches.keys())if(n!==C)await caches.delete(n);
  const c=await caches.open(C);for(const q of await c.keys())if(!keep(new URL(q.url).pathname))await c.delete(q);
  await self.clients.claim()})()));
/* pictures of deleted or replaced projects leave the phone too */
async function tidy(r){
  const want=new Set((await r.json()).projects.flatMap(p=>[p.image,p.thumb])),c=await caches.open(C);
  for(const q of await c.keys()){const p=new URL(q.url).pathname.slice(1);if(p.startsWith('images/')&&!want.has(p))await c.delete(q)}}
async function once(q,p){
  const c=await caches.open(C),had=await c.match(p);if(had)return had;
  const r=await fetch(q);if(r.ok)await c.put(p,r.clone());return r}
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url),p=u.pathname;if(e.request.method!=='GET'||u.origin!==location.origin)return;
  if(p==='/'||p==='/index.html')e.respondWith(fetch('/',{cache:'no-cache'}));
  else if(p==='/projects.json'){const r=fetch(p,{cache:'no-cache'});e.respondWith(r.then(x=>x.clone()));e.waitUntil(r.then(x=>x.ok&&tidy(x)).catch(()=>{}))}
  else if(keep(p))e.respondWith(once(e.request,p))});
