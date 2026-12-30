// Keeps the app working without a signal, and holds an update back until the person says yes.
importScripts('version.js');
const PREFIX = APP.id + '-', CACHE = PREFIX + APP.version;
const FILES = ['./', 'index.html', 'styles.css', 'version.js', 'working.js', 'saves.js', 'working.css', 'vote.js', 'vote.css', 'back.js', 'back.css', 'snapshot.js', 'starter.js', 'app.js', 'qr.svg', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-180.png',
  'font-atkinson-400.woff2', 'font-atkinson-700.woff2', 'font-lexend.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
// Clears this app's old copies only: other apps at the same address keep theirs.
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('message', e => {
  if (e.data === 'about') e.ports[0].postMessage(APP);
  if (e.data === 'update') self.skipWaiting();
});
self.addEventListener('fetch', e => {
  const r = e.request, home = self.registration.scope;
  if (r.method !== 'GET' || !r.url.startsWith(home)) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(r.mode === 'navigate' ? 'index.html' : r, { ignoreSearch: true })).then(hit => hit || fetch(r)));
});
