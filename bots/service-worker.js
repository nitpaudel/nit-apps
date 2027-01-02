// Lets Bots open with no internet. Online it takes the newest files; offline it uses the saved ones.
// bots.json is left alone here: app.js keeps its own last good copy.
const CACHE = 'bots-v4'; // this site also holds other apps, so only caches starting with "bots-" are ever touched
const FILES = ['./', 'app.js', 'glass.js', 'live.js', 'boss.js', 'style.css', 'manifest.json', 'office.html', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('bots-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.endsWith('/bots.json')) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), key = url.pathname.replace(/index\.html$/, ''), saved = await cache.match(key);
    const fresh = fetch(key, { cache: 'no-cache' }).then(res => { if (res.ok && !res.redirected) cache.put(key, res.clone()); return res; });
    if (!saved) return fresh;
    fresh.catch(() => {}); e.waitUntil(fresh.catch(() => {}));
    // the office is large and the icons rarely change: show the saved one now, refresh it quietly
    if (/office\.html$|boss\.js$|\.png$/.test(key)) return saved;
    // everything else: newest first, but never wait more than 2.5 seconds
    return Promise.race([fresh.then(r => r.ok ? r : saved), new Promise(r => setTimeout(r, 2500, saved))]).catch(() => saved);
  })());
});
