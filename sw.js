// Keeps a copy of the demo for offline use. Tries the server first, so edits show up on reload.
const CACHE = 'alignment-demo-v12';
const FILES = ['./', 'index.html', 'style.css', 'manifest.webmanifest',
  'js/config.js', 'js/geodata.js', 'js/devices.js', 'js/player.js', 'js/scene.js', 'js/app.js',
  'assets/basemap.webp', 'assets/icon-192.png', 'assets/icon-512.png',
  'assets/barlow-semi-condensed-latin-500-normal.woff2', 'assets/barlow-semi-condensed-latin-600-normal.woff2'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('alignment-demo-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || Response.error())));
});
