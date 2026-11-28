/* Recrova Talent service worker - v3 (network-first everywhere, never serves a stale build) */
const C='rv3';
const acked=new Set();
self.addEventListener('message',e=>{try{if(e.data&&e.data.rvack&&e.source&&e.source.id)acked.add(e.source.id)}catch(_){}});
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['/index.html','/favicon.svg']).catch(()=>{})))});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
 const ks=await caches.keys();
 await Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)));
 await self.clients.claim();
 const cs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
 cs.forEach(c=>{try{c.postMessage({rv:'sw3'})}catch(_){}});
 setTimeout(()=>{cs.forEach(c=>{try{if(!acked.has(c.id))c.navigate(c.url)}catch(_){}})},2200);
})())});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 let u;try{u=new URL(e.request.url)}catch(_){return}
 if(u.origin!==location.origin)return;
 if(e.request.mode==='navigate'){
  e.respondWith((async()=>{
   try{const r=await fetch(e.request.url,{cache:'reload',credentials:'include'});
    if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put('/index.html',cp)).catch(()=>{})}
    return r}
   catch(_){const m=await caches.match('/index.html');return m||new Response('Offline',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})}
  })());return;
 }
 if(/\.(js|css|webmanifest|json)$/.test(u.pathname)){
  e.respondWith((async()=>{
   try{const r=await fetch(new Request(e.request,{cache:'reload'}));
    if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp)).catch(()=>{})}
    return r}
   catch(_){const m=await caches.match(e.request);return m||new Response('',{status:503})}
  })());return;
 }
 if(/\.(svg|png|jpg|jpeg|webp|woff2?)$/.test(u.pathname)){
  e.respondWith((async()=>{
   const m=await caches.match(e.request);if(m)return m;
   try{const r=await fetch(e.request);if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp)).catch(()=>{})}return r}
   catch(_){return new Response('',{status:503})}
  })());return;
 }
});
