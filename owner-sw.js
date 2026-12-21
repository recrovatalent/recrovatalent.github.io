/* Recrova Core (owner dashboard) service worker.
   Scope is limited to /owner.html so it never takes over the main site. */
const C = 'rvcore1';

self.addEventListener('install', e => { self.skipWaiting(); });

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const ks = await caches.keys();
    await Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  let u; try { u = new URL(e.request.url); } catch (_) { return; }
  if (u.origin !== location.origin) return;
  if (e.request.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const r = await fetch(e.request, { cache: 'reload' });
        if (r && r.ok) { const c = await caches.open(C); c.put('/owner.html', r.clone()); }
        return r;
      } catch (_) {
        const m = await caches.match('/owner.html');
        return m || new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      }
    })());
  }
});
