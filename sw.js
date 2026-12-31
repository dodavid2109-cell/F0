// Keeps the big files on the device so the game opens quickly and works offline. Code is always checked for a newer version first.
const BIG = 'f0-assets-3', CODE = 'f0-code-2';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('f0-') && k !== BIG && k !== CODE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || e.request.headers.has('range')) return;
  const put = (c, r) => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(c).then(x => x.put(e.request, k)).catch(() => { })); } return r; };
  if (/^\/(tex|heads|models|voice|lib|fonts|icons|maps)\//.test(u.pathname)) e.respondWith(caches.match(e.request).then(h => h || fetch(e.request).then(r => put(BIG, r))));
  else e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => put(CODE, r)).catch(() => caches.match(e.request, { ignoreSearch: true }).then(h => h || (e.request.mode === 'navigate' ? caches.match('/') : Response.error()))));
});
