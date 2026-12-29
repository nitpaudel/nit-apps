// The offline copy of NitFit.
// The app opens straight from the copy saved on the phone (no waiting on the internet), then this file looks for a
// newer version in the background. When there is one, the open app is told, and it reloads itself if it has only just opened.
// With every release: count CACHE up by one, together with APP_VERSION in the app.
const CACHE = "nitfit-v206";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icons/nitfit-180.png", "./icons/nitfit-192.png", "./icons/nitfit-512.png", "./icons/launch-1170x2532.png"];
const ownCaches = async () => (await caches.keys()).filter(k => /^nitfit-v\d+$/.test(k)).sort((a, b) => a.slice(8) - b.slice(8));

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  // Clean up NitFit's own old copies, never another app's. The copy just before this one stays: the app that is open
  // right now may still be the old version and ask for its old pictures.
  e.waitUntil(ownCaches().then(keys => Promise.all(keys.filter(k => k !== CACHE).slice(0, -1).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// Saves the newest page. True when it is different from the one on the phone.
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
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;   // saving to GitHub goes straight to the internet
  if (url.searchParams.has("nfcheck")) return;                                // so does the app's own "is there a newer version?" check

  if (e.request.mode === "navigate") {
    e.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const had = await cache.match("./index.html");
      const check = freshPage(cache).then(changed => { if (changed) return tellPages(); }).catch(() => {});
      if (had) { e.waitUntil(check); return had; }       // the saved copy at once
      await check;                                       // very first open: wait for the internet
      return (await cache.match("./index.html")) || fetch(e.request);
    })());
    return;
  }

  // The app's code and style (their names carry a hash) and the pictures are kept after the first download, so NitFit
  // needs no internet at all. A picture that the copy before this one has is taken over from there.
  e.respondWith((async () => {
    const keep = /\/(pictures|sounds)\/|\/app\.[0-9a-f]{10}\.(js|css)$/.test(url.pathname);
    for (const key of (await ownCaches()).reverse()) {
      const hit = await (await caches.open(key)).match(e.request, { ignoreSearch: true });
      if (hit && key !== CACHE && keep) (await caches.open(CACHE)).put(e.request, hit.clone());
      if (hit) return hit;
    }
    const res = await fetch(e.request);
    if (res.ok && keep) (await caches.open(CACHE)).put(e.request, res.clone());
    return res;
  })());
});
