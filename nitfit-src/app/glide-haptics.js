// A light tap for every step while a finger glides.
// An iPhone web app can not ask for a vibration. But the iPhone's own switch ticks each time a dragged finger crosses its middle, and
// that also works in the middle of a glide (iOS 18 and later). So every row of buttons gets one wide, see-through switch over it. When the
// app wants a tick, the switch is moved so that the next bit of the finger's way crosses its middle.
// Two limits come from the iPhone: the finger has to land on the row, and nothing ticks in the first 0.2 seconds.
// A plain tap also lands on the switch. The iPhone ticks by itself then, and the button under the finger gets its click from here.

const hapticsWork = "switch" in HTMLInputElement.prototype || /[?&]hp=1/.test(location.search);

// every row of buttons he can glide over
const GLIDE_ROWS =
  '.gsw,.rsg,.n4-seg,#tabs .tcap,.iw-mn,#sheet[data-n="iwmenu"] .iw-mg,.w7s-g,.iw-chips8,.nt-w,.pz,#sheet[data-n="iwdel"] .iw-sheet,.kp-rir,.n7-bs,.trp-pick,.whl';
const GLIDE_WAIT = 215; // the iPhone starts to follow a finger on a switch after 0.2 seconds
const GLIDE_WIDE = 4000;
let glideFinger = null, // the finger on a row now
  glideTook = 0, // when a glide has done the work itself: the click that follows is not a tap
  glidePoint = { x: 0, y: 0 }; // where the finger was last, for a click that brings no place

function addGlideSwitches(root) {
  const L = root.matches && root.matches(GLIDE_ROWS) ? [root] : [];
  root.querySelectorAll(GLIDE_ROWS).forEach(e => L.push(e));
  L.forEach(e => {
    if (e.querySelector(":scope > .gbz")) return;
    const s = document.createElement("span");
    s.className = "gbz";
    s.setAttribute("aria-hidden", "true");
    s.innerHTML = '<input type="checkbox" switch tabindex="-1">';
    e.classList.add("gbh");
    e.appendChild(s);
  });
}
// haptic() asks here first. True: the finger is on a row, the tick comes with its next move
const glideTick = () => !!glideFinger && (glideFinger.want = true);

// what stands under the finger, without the see-through switches and labels
const underFinger = (x, y) =>
  document
    .elementsFromPoint(x, y)
    .filter(e => !e.closest(".gbz,.hp"))
    .map(e => e.closest("[data-a]"))
    .find(Boolean) || null;

function placeGlideSwitch(g) {
  const r = g.host.getBoundingClientRect(),
    k = r.width / g.host.offsetWidth || 1,
    x = (g.x - r.left) / k - (g.side ? 0.75 : 0.25) * GLIDE_WIDE;
  g.sw.style.cssText = "left:" + x.toFixed(1) + "px;top:0;width:" + GLIDE_WIDE + "px;height:8px";
  void g.sw.offsetWidth; // the iPhone reads the place while it handles this very touch
}
(() => {
  if (!hapticsWork) return;
  const mine = e => glideFinger && [...e.changedTouches].find(t => t.identifier === glideFinger.id);
  const opt = { capture: true, passive: true };
  window.addEventListener("pointerdown", e => (glidePoint = { x: e.clientX, y: e.clientY }), true);
  window.addEventListener("pointerup", e => (glidePoint = { x: e.clientX, y: e.clientY }), true);
  window.addEventListener(
    "touchstart",
    e => {
      stopCoast();
      const host = e.target.closest && e.target.closest(".gbz");
      if (!host || glideFinger || e.targetTouches.length !== 1) return;
      const t = e.changedTouches[0],
        sw = host.firstElementChild;
      sw.checked = false;
      glideFinger = { host, sw, id: t.identifier, t0: performance.now(), x: t.clientX, x0: t.clientX, y0: t.clientY, side: 0, want: false };
      glideFinger.page = pageBehind(host);
      placeGlideSwitch(glideFinger);
    },
    opt
  );
  window.addEventListener(
    "touchmove",
    e => {
      const g = glideFinger,
        t = g && mine(e);
      if (!t) return;
      g.x = t.clientX;
      g.y1 = t.clientY;
      if (Math.hypot(g.x - g.x0, g.y1 - g.y0) > 7) g.far = true;
      if (g.page && scrollByHand(g, t)) return;
      if (g.want && performance.now() - g.t0 > GLIDE_WAIT) {
        g.want = false;
        g.side = 1 - g.side;
      }
      placeGlideSwitch(g);
    },
    opt
  );
  const end = e => {
    const g = glideFinger;
    if (!g || !mine(e)) return;
    glideFinger = null;
    if (g.moved) coast(g);
    // only a plain tap on a button may click and tick by itself. Else the switch is gone before the iPhone sees the finger leave
    if (g.far || e.type === "touchcancel" || !underFinger(g.x, g.y0)) g.sw.style.display = "none";
    void g.sw.offsetWidth;
    setTimeout(() => (g.sw.style.cssText = ""), Math.max(0, g.t0 + GLIDE_WAIT + 60 - performance.now()));
  };
  window.addEventListener("touchend", end, opt);
  window.addEventListener("touchcancel", end, opt);

  // The switch keeps the page from scrolling, so on a page that scrolls a quick move up or down is done by hand
  function pageBehind(host) {
    for (let p = host.parentElement; p && p !== document.body; p = p.parentElement)
      if (p.scrollHeight > p.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(p).overflowY)) return p;
    return null;
  }
  function scrollByHand(g, t) {
    const dx = Math.abs(t.clientX - g.x0),
      dy = t.clientY - g.y0,
      now = performance.now();
    if (!g.moved) {
      if (g.flat || dx + Math.abs(dy) < 9) return false;
      g.flat = Math.abs(dy) < dx * 1.3 || now - g.t0 > 260; // a finger that rested first wants to glide
      if (g.flat) return false;
      g.moved = true;
      g.top = g.page.scrollTop + dy;
      g.speed = 0;
      glideTook = Date.now();
      // whatever began to glide lets go
      g.host.dispatchEvent(
        new PointerEvent("pointercancel", { bubbles: true, pointerId: lastPointer, clientX: t.clientX, clientY: t.clientY })
      );
    }
    if (g.at) g.speed = g.speed * 0.4 + ((g.y - t.clientY) / Math.max(4, now - g.at)) * 0.6;
    g.at = now;
    g.y = t.clientY;
    glideTook = Date.now();
    g.page.scrollTop = g.top - dy;
    return true;
  }
  let lastPointer = 0,
    coasting = 0;
  window.addEventListener("pointerdown", e => (lastPointer = e.pointerId), true);
  function coast(g) {
    let v = performance.now() - g.at > 60 ? 0 : g.speed,
      y = g.page.scrollTop,
      at = performance.now();
    const step = now => {
      const dt = Math.min(40, now - at);
      at = now;
      y += v * dt;
      v *= Math.pow(0.998, dt); // the iPhone's own slowing down
      g.page.scrollTop = y;
      coasting = Math.abs(v) > 0.03 ? requestAnimationFrame(step) : 0;
    };
    if (Math.abs(v) > 0.03) coasting = requestAnimationFrame(step);
  }
  function stopCoast() {
    cancelAnimationFrame(coasting);
  }
})();
