// Büyük dosyalar bir kez iner, sonra cihazdan açılır. Sayfanın kendisi hep ağdan sorulur, ağ yoksa son hâli açılır.
const AD = 'beylik-62633f9a55';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('beylik-') && k !== AD).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || e.request.headers.has('range')) return;
  const sakla = r => { if (r.ok && r.status === 200) { const k = r.clone(); caches.open(AD).then(c => c.put(e.request, k)); } return r; };
  if (e.request.mode === 'navigate') return e.respondWith(fetch(u.href, { cache: 'no-cache', credentials: 'same-origin' }).then(sakla).catch(() => caches.match(e.request, { ignoreSearch: true })));
  e.respondWith(caches.open(AD).then(c => c.match(e.request)).then(r => r || fetch(e.request).then(sakla)));
});
// Bildirim: oyun açıksa telefon çalmaz, haber oyunun içinde görünür. Safari her bildirimi göstermeyi şart koşar, orada sessiz gelir
const pencereler = () => self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => l.filter(c => c.url.startsWith(self.registration.scope)));
self.addEventListener('push', e => e.waitUntil((async () => {
  let d = {}; try { d = e.data.json(); } catch { } const l = await pencereler(), acik = l.some(c => c.visibilityState === 'visible'); l.forEach(c => c.postMessage({ bildirim: d }));
  const ua = navigator.userAgent; if (acik && !(/Safari/.test(ua) && !/Chrom|Android/.test(ua))) return;
  const o = { body: d.m || '', icon: 'simge-192.png', badge: 'rozet-96.png', tag: d.e || 'beylik', renotify: !acik, silent: acik, lang: 'tr', data: d.u || '' }; if (!acik && d.t === 'saldiri') o.vibrate = [200, 100, 200, 100, 400]; await self.registration.showNotification(d.b || 'Beylik', o);
})()));
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil((async () => { const u = e.notification.data || '', c = (await pencereler())[0]; if (c) { try { await c.focus(); c.postMessage({ ac: u }); return; } catch { } } await self.clients.openWindow(self.registration.scope + u); })()); });
