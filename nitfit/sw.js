// 14.6: NitFit opens straight from the copy saved on the phone (no waiting on the internet), then
// checks for a newer version in the background. When there is one, the open app is told, and it
// reloads itself if it has only just opened.
const CACHE = "nitfit-v173";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icons/nitfit-180.png", "./icons/nitfit-192.png", "./icons/nitfit-512.png", "./icons/launch-1170x2532.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  // only ever clean up NitFit's own old copies, never another app's
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("nitfit-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
async function freshPage(cache) {
  const res = await fetch("./index.html?t=" + Date.now(), { cache: "no-store" });
  if (!res.ok) return false;
  const text = await res.clone().text();
  const old = await cache.match("./index.html");
  if (old && (await old.text()) === text) return false;
  await cache.put("./index.html", new Response(text, { headers: { "Content-Type": "text/html; charset=utf-8" } }));
  return !!old;
}
async function tellPages() {
  const all = await self.clients.matchAll({ type: "window" });
  all.forEach(c => c.postMessage({ t: "nitfit-updated" }));
}
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  if (new URL(e.request.url).searchParams.has("nfcheck")) return;   // 15.28: the app's own "is there a newer version?" check goes to the internet   // GitHub saving goes straight to the internet
  if (e.request.mode === "navigate") {
    e.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const had = await cache.match("./index.html");
      const check = freshPage(cache).then(ch => { if (ch) return tellPages(); }).catch(() => {});
      if (had) { e.waitUntil(check); return had; }       // the saved copy at once
      await check;                                       // very first open: wait for the internet
      return (await cache.match("./index.html")) || fetch(e.request);
    })());
    return;
  }
  // the app's code and style (their names carry a hash), the muscle pictures and the 3D body files:
  // keep them after the first download, so opening NitFit and its pages needs no internet at all
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true }); if (hit) return hit;
    const res = await fetch(e.request);
    if (res.ok && /(anatomy|body|thumbs)-v\d|\/app\.[0-9a-f]{10}\.(js|css)$|\/r4\/|\/r5\/|\/r6\/|\/w5\/|\/w8\/|\/f1\/|\/n1\//.test(e.request.url)) c.put(e.request, res.clone());
    return res;
  }));
});
