// Everything the app needs is saved on the phone, so it opens at once, also with a weak signal or none.
// IMPORTANT: after changing any file of the app, raise the number below. That is what makes phones fetch the new files.
// bots.json is never saved here: app.js always asks for the newest one and keeps its own last good copy.
const CACHE = 'bots-v9'; // this site also holds other apps, so only caches starting with "bots-" are ever touched
const FILES = ['./', 'app.js', 'glass.js', 'live.js', 'demo.js', 'boss.js', 'style.css', 'manifest.json', 'office.html', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('bots-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.endsWith('/bots.json')) return;
  const key = url.pathname.replace(/index\.html$/, '');
  e.respondWith(caches.open(CACHE).then(c => c.match(key)).then(saved => saved || fetch(e.request)));
});
