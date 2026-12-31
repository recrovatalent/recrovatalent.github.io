/* Recrova Talent service worker - v6: cache versioned per build (bump C on every deploy), network-first HTML + app scripts */
const C='rv-1087';
const BUILD='rv1007';
const acked=new Set();
self.addEventListener('message',e=>{try{if(e.data==='RV_SKIP'){self.skipWaiting();return}if(e.data&&e.data.rvack&&e.source&&e.source.id)acked.add(e.source.id)}catch(_){}});
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['/index.html','/favicon.svg']).catch(()=>{})))});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
 const ks=await caches.keys();
 await Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)));
 await self.clients.claim();
 const cs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
 for(const c of cs){try{c.postMessage({rv:'build',build:BUILD})}catch(_){}}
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

self.addEventListener('push',e=>{
 let d={};try{d=e.data?e.data.json():{}}catch(_){}
 const title=d.title||'Recrova Talent';
 const opts={body:d.body||'',tag:d.tag||'rv',data:{url:d.url||'/'},dir:'auto',
  icon:'https://wfznzvctfxddafsiycwv.supabase.co/storage/v1/object/public/recrova-images/brand/1-logo-r-512.png'};
 e.waitUntil(self.registration.showNotification(title,opts));
});
self.addEventListener('notificationclick',e=>{
 e.notification.close();
 const url=(e.notification.data&&e.notification.data.url)||'/';
 e.waitUntil((async()=>{
  const cs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  for(const c of cs){if('focus' in c){try{await c.focus();await c.navigate(url)}catch(_){}return}}
  return self.clients.openWindow(url);
 })());
});
