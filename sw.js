const CACHE = 'abfall-aakri-v11';
const FILES = ['./', './index.html', './style.css', './app.js', './zones.json', './streets.json', './manifest.webmanifest',
  './icon.svg', './apple-touch-icon.png?v=2', './icons/apple-touch-icon.png', './icons/icon-192.png',
  ...Array.from({length: 10}, (_, i) => `./ics/zone-${i + 1}.ics`)];

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));

self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));

// Network first, so updates arrive; cache as the offline fallback.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request, {ignoreSearch: true})));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.openWindow('./index.html'));
});
