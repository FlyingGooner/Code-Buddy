// Service worker: appens filer cache först (offline + installera). Svarar bara på GET från egen origin och raderar bara
// egna 'cb-'-cacher: apparna delar origin på GitHub Pages.
importScripts('version.js');
const CACHE_VERSION = 'cb-' + self.APP_VERSION;
const ASSETS = ['./', 'apps.js', 'boot-guard.js', 'index.html', 'styles.css', 'motion.css', 'glass.css', 'motion.js', 'glass.js', 'app.js', 'store.js', 'gen.js', 'ui.js', 'nav.js',
  'views/learn.js', 'views/quiz.js', 'views/practice.js', 'views/exam.js', 'views/settings.js', 'views/data.js',
  'version.js', 'i18n.js', 'install.js', 'i18n-en.js', 'backup.js', 'data/course.js', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', (e) => {
  // Varje fil hämtas med versionen i adressen (?v=…): GitHub Pages cachar filer i upp till ~10 min (som Power buddy).
  e.waitUntil(caches.open(CACHE_VERSION).then((c) => Promise.all(ASSETS.map(async (a) => {
    const r = await fetch(new Request(a + (a.includes('?') ? '&' : '?') + 'v=' + encodeURIComponent(self.APP_VERSION), { cache: 'reload' }));
    if (!r.ok) throw new Error('Kunde inte hämta ' + a);
    await c.put(a, r);
  }))));
  self.skipWaiting();
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('cb-') && k !== CACHE_VERSION).map((k) => caches.delete(k)))));
  self.clients.claim();
});
function fromCache(req) {
  return caches.open(CACHE_VERSION).then((c) => c.match(req)).then((r) => r || caches.match(req, { ignoreSearch: true }));
}
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(fromCache(e.request).then((r) => r || fetch(e.request)));
});
