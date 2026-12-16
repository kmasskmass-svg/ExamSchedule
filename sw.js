// يحفظ التطبيق للعمل دون إنترنت، ويجلب أحدث نسخة من الصفحة كلما وُجد اتصال
const CACHE = 'talib-1448-3';
const FILES = ['./', 'manifest.webmanifest', 'fonts.css', 'html2canvas.min.js', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png',
  'guide-1.webp', 'guide-2.webp', 'guide-3.webp', 'guide-4.webp', 'guide-5.webp', 'guide-6.webp', 'guide-7.webp', 'guide-8.webp'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('talib-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r.url, { cache: 'no-cache' })
      .then(res => {
        if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put('./', copy))); }
        return res;
      })
      .catch(() => caches.open(CACHE).then(c => c.match('./'))));
    return;
  }
  e.respondWith(caches.open(CACHE).then(c => c.match(r)).then(hit => hit || fetch(r)));
});
