// Büyük dosyalar bir kez iner, sonra cihazdan açılır. Sayfanın kendisi hep ağdan sorulur, ağ yoksa son hâli açılır.
const AD = 'beylik-7acb2552a9';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('beylik-') && k !== AD).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || e.request.headers.has('range')) return;
  const sakla = r => { if (r.ok && r.status === 200) { const k = r.clone(); caches.open(AD).then(c => c.put(e.request, k)); } return r; };
  if (e.request.mode === 'navigate') return e.respondWith(fetch(u.href, { cache: 'no-cache', credentials: 'same-origin' }).then(sakla).catch(() => caches.match(e.request, { ignoreSearch: true })));
  e.respondWith(caches.open(AD).then(c => c.match(e.request)).then(r => r || fetch(e.request).then(sakla)));
});
