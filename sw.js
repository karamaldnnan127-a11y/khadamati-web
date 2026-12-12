/* خدماتي — يخلي الموقع يشتغل بدون إنترنت */
const CACHE = 'khadamati-a191422f';
const SHELL = ['./', 'index.html', 'css/app.css', 'js/icons.js', 'js/data.js', 'js/app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  'fonts/plex-arabic-400.woff2', 'fonts/plex-arabic-500.woff2', 'fonts/plex-arabic-600.woff2', 'fonts/plex-arabic-700.woff2',
  'fonts/plex-latin-400.woff2', 'fonts/plex-latin-500.woff2', 'fonts/plex-latin-600.woff2', 'fonts/plex-latin-700.woff2',
  'fonts/kufi-arabic-500.woff2', 'fonts/kufi-arabic-700.woff2', 'fonts/kufi-latin-500.woff2', 'fonts/kufi-latin-700.woff2'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // الشبكة أولاً (عشان التحديثات توصل فوراً)، وإذا ما في نت من الذاكرة
  e.respondWith(fetch(req, { cache: 'no-cache' }).then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); return res; }).catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('index.html'))));
});
