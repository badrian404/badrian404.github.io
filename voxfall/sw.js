// Lets Voxfall install as an app and open with no connection.
// The voice pack is kept by the recogniser itself, so it is not stored twice here.
const CACHE = 'voxfall-v5';
const FILES = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'js/main.js', 'js/game.js', 'js/commander.js', 'js/render.js', 'js/sound.js', 'js/voice.js', 'js/bot.js', 'js/lang.js', 'js/pad.js',
  'fonts/tektur-latin-wght-normal.woff2', 'fonts/saira-latin-wght-normal.woff2', 'fonts/tektur-latin-ext-wght-normal.woff2', 'fonts/saira-latin-ext-wght-normal.woff2', 'icons/icon.svg', 'icons/icon-192.png', 'voice/mic-worklet.js'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('voxfall-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('.tar.gz')) return;
  // Network first, so updates show up right away; the saved copy covers being offline.
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copy))); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || Response.error())));
});
