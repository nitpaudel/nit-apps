// Keeps the app filling the iPhone's screen: the gap iOS sometimes leaves at the bottom, the keyboard, and the tab bar that gets
// small while he scrolls.

let MAXH = window.innerHeight;
window.addEventListener("resize", () => {
  MAXH = Math.max(MAXH, window.innerHeight);
});
function fixGap() {
  if (!isStandalone() || innerHeight > innerWidth * 3 || innerWidth > innerHeight) {
    document.documentElement.style.setProperty("--vgap", "0px");
    document.documentElement.classList.remove("gapfix");
    return;
  }
  let pr = document.getElementById("vprobe");
  if (!pr) {
    pr = document.createElement("div");
    pr.id = "vprobe";
    pr.style.cssText = "position:absolute;left:-9px;top:0;width:1px;height:100vh;height:100lvh;visibility:hidden;pointer-events:none";
    document.documentElement.appendChild(pr);
  }
  const vis = Math.min(innerHeight, document.documentElement.clientHeight || innerHeight);
  const full = Math.max(screen.height, pr.getBoundingClientRect().height);
  const g = Math.round(full - vis);
  let gap = g > 10 && g < 80 ? g : 0;
  const a = document.activeElement,
    typing = a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA");
  if (!gap && (typing || g >= 80) && fixGap.last) gap = fixGap.last;
  if (gap) fixGap.last = gap;
  document.documentElement.style.setProperty("--vgap", gap + "px");
  document.documentElement.classList.toggle("gapfix", gap > 0);
}

// iPhone sometimes reports the screen size late (right after opening, or when coming back to the app)
// without any resize event, so check again a few times and on every return. This stops the page
// from ending in a straight cut above the bottom of the screen.
fixGap();
addEventListener("resize", () => setTimeout(fixGap, 60));
addEventListener("orientationchange", () => setTimeout(fixGap, 300));
[50, 250, 700, 1500, 3000].forEach(t => setTimeout(fixGap, t));

// the bar waits until the screen size has settled, then fades in already in its final place (no jump on open)
document.documentElement.classList.add("barwait");
setTimeout(() => {
  fixGap();
  requestAnimationFrame(() => {
    document.documentElement.classList.remove("barwait");
  });
}, 320);
addEventListener("pageshow", () => {
  fixGap();
  setTimeout(fixGap, 300);
});
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    fixGap();
    setTimeout(fixGap, 300);
    setTimeout(fixGap, 1000);
  }
});
if (window.visualViewport) visualViewport.addEventListener("resize", () => setTimeout(fixGap, 60));
function healViewport(force) {
  const a = document.activeElement;
  if (a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA")) return;
  window.scrollTo(0, 0);
  if (!force && window.innerHeight >= MAXH - 4) return;
  const els = [$("#main"), $("#page")],
    ys = els.map(e => e.scrollTop);
  els.forEach(e => {
    e.style.display = "none";
  });
  void document.body.offsetHeight;
  els.forEach((e, i) => {
    e.style.display = "";
    e.scrollTop = ys[i];
  });
}
document.addEventListener("focusout", e => {
  if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) {
    setTimeout(healViewport, 150);
    setTimeout(healViewport, 600);
  }
});
if (window.visualViewport) visualViewport.addEventListener("resize", () => setTimeout(healViewport, 120));
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") setTimeout(() => healViewport(true), 200);
});

// Instagram style: scroll down and the tab bar gets a little smaller, scroll back up and it comes back.
// Only a real swipe counts: the bounce at the top or bottom of a page and tiny finger jitter are ignored.
let LASTY = 0,
  ACC = 0,
  FOLDLOCK = 0;
function setFold(on) {
  if (document.body.classList.contains("tsmall") === on) return;
  document.body.classList.toggle("tsmall", on);
  FOLDLOCK = Date.now() + 280;
  ACC = 0;
}
function bindCompact(m) {
  m.addEventListener(
    "scroll",
    () => {
      if (m.id !== "main") return;
      const y = m.scrollTop,
        max = m.scrollHeight - m.clientHeight,
        dy = y - LASTY;
      LASTY = y;
      if (y <= 0 || y >= max - 1) {
        ACC = 0;
        if (y <= 0) setFold(false);
        return;
      }
      if (y < 40) {
        ACC = 0;
        return setFold(false);
      }
      if (Math.abs(dy) > 160) {
        ACC = 0;
        return;
      }
      if (ACC > 0 !== dy > 0 && Math.abs(dy) < 4) return;
      ACC = ACC > 0 === dy > 0 ? ACC + dy : dy;
      if (Date.now() < FOLDLOCK) return;
      if (ACC > 36 && y > 100) setFold(true);
      else if (ACC < -28) setFold(false);
    },
    { passive: true }
  );
}

// on a computer with ?dev, the F key folds and unfolds the tab bar, to check the mini player without a finger
document.addEventListener("keydown", e => {
  if (e.key !== "f" || !/dev/.test(location.search) || (e.target.closest && e.target.closest("input,textarea"))) return;
  setFold(!document.body.classList.contains("tsmall"));
});

// the keyboard covers the bottom of the screen on iPhone: a half-height card rides up on top of it
(() => {
  const vv = window.visualViewport;
  if (!vv) return;
  const fit = () => {
    const sh = $("#sheet");
    if (!sh) return;
    const kb = Math.max(0, innerHeight - vv.height - vv.offsetTop);
    const up = sh.classList.contains("mid") && kb > 80;
    sh.style.bottom = up ? kb + "px" : "";
    // the card is 75% tall now, so with the keyboard up it shrinks to fit the space above it
    // the top edge stays on the same line as when it opened (75%); the card only loses what the keyboard covers
    if (up) {
      const h = Math.max(170, Math.min(innerHeight * 0.75 - kb, vv.height - 16)) + "px";
      sh.style.setProperty("height", h, "important");
      sh.style.setProperty("max-height", h, "important");
      sh.__kb23 = 1;
    } else if (sh.__kb23) {
      sh.style.removeProperty("height");
      sh.style.removeProperty("max-height");
      sh.__kb23 = 0;
    }
  };
  vv.addEventListener("resize", fit);
  vv.addEventListener("scroll", fit);
})();
