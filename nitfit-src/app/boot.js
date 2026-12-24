// The start: opens the log, draws the first page, and tells the phone about a newer version. This file runs last.

// Apple's grey spinner on black while NitFit opens, gone once the first screen is drawn
function bootDone() {
  const b = document.getElementById("nfboot");
  if (!b) return;
  b.classList.add("go");
  setTimeout(() => b.remove(), 300);
}
setTimeout(bootDone, 6000);

// a newer NitFit was saved in the background. If the app opened only a moment ago, reload once now
// (the spinner covers it); otherwise the new version shows the next time NitFit opens.
const BOOT_AT = Date.now();
if ("serviceWorker" in navigator)
  navigator.serviceWorker.addEventListener("message", e => {
    if (!e.data || e.data.t !== "nitfit-updated") return;
    if (Date.now() - BOOT_AT < 8000 && !sessionStorage.getItem("nitfit:reloaded")) {
      sessionStorage.setItem("nitfit:reloaded", "1");
      location.reload();
    }
  }); // never leave the spinner up, whatever happens

// an iPhone home-screen app often comes back from the background without opening again, so it could
// stay on an old version for days. Each time NitFit comes to the front, it checks the page on the internet; when the
// app file there is newer and no workout is running, it reloads once.
document.addEventListener("visibilitychange", async () => {
  if (document.visibilityState !== "visible") return;
  try {
    if ("serviceWorker" in navigator)
      navigator.serviceWorker
        .getRegistration()
        .then(r => r && r.update())
        .catch(() => {});
    const t = await (await fetch("index.html?nfcheck=" + Date.now(), { cache: "no-store" })).text(),
      m = /app\.([0-9a-f]{10})\.js/.exec(t);
    const cur = [...document.scripts].map(s => /app\.([0-9a-f]{10})\.js/.exec(s.src)).find(Boolean);
    if (m && cur && m[1] !== cur[1] && !activeSession()) location.reload();
  } catch (_) {}
});
async function boot() {
  try {
    await openLog();
  } catch (e) {
    bootDone();
    $("#main").innerHTML =
      '<div class="head"><div class="title">NitFit</div></div><p class="hint" style="padding:20px">NitFit could not open its storage. Close it and open it again.</p>';
    return;
  }
  applyStartSettings();
  render();
  foldOnScroll($("#main"));
  bindTabGlass();
  requestAnimationFrame(bootDone);
  if (activeSession()) {
    PAGE = { kind: "log" };
    renderPage();
  }
  if (KV.token) syncNow(true);
  if ("serviceWorker" in navigator && isStandalone()) navigator.serviceWorker.register("sw.js").catch(() => {});
  setInterval(() => {
    const s = activeSession();
    if (!s) return;
    const P = pauseOf(s),
      t = fmtClock(elapsed(s));
    ["#clock", "#mclock"].forEach(q => {
      const el = $(q);
      if (el) {
        el.textContent = t;
        el.classList.toggle("paused", !!P.at);
      }
    });
  }, 1000);
  let lastDay = today();
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible") return;
    if (today() !== lastDay) {
      lastDay = today();
      render();
    }
    if (KV.token) syncNow();
  });
}
boot();
