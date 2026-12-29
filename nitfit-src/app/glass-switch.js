// Every on/off switch in NitFit, like Apple's own on iOS 26 (measured from a recording of his iPhone's Settings): a wide pill with a solid
// white wide knob. While a finger is on it the knob grows into clear glass that bends the pill under it, and it follows the finger.
// On top lies a real, see-through <input switch>. The iPhone itself decides when it flips, and ticks once on and once off; this file draws.
// glassSwitch(on, act, k) is the switch; ACT[act] gets the input when it has flipped: el.checked is new, el.dataset.k says which one.

function glassSwitch(on, act, k, more) {
  return (
    '<span class="gw' +
    (on ? " on" : "") +
    '"><input type="checkbox"' +
    (setOn("vibe", true) ? " switch" : "") +
    (on ? " checked" : "") +
    ' data-gw="' +
    act +
    '"' +
    (k ? ' data-k="' + k + '"' : "") +
    (more || "") +
    ' aria-label="Switch"></span>'
  );
}

const SWITCH = { w: 63, h: 28, kw: 37, kh: 24, gw: 58, gh: 38, room: 16 }; // the pill, the knob at rest, the knob as glass, free space around
let movingSwitch = null, // the one that is moving
  switchCanvas = null,
  switchLate = []; // what has to wait until it stands still
const afterSwitch = f => (movingSwitch ? void switchLate.push(f) : f());
const step01 = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
// how far a point is from the edge of a pill around 0, less than 0 inside
const pillEdge = (x, y, w, h) => {
  const r = h / 2,
    dx = Math.max(0, Math.abs(x) - (w / 2 - r));
  return Math.sqrt(dx * dx + y * y) - r;
};

function drawSwitch(M) {
  const S = SWITCH,
    c = switchCanvas,
    k = c.k,
    W = c.width,
    H = c.height,
    img = c.img,
    D = img.data,
    s = M.s,
    clear = step01(0.12, 0.85, s),
    gw = S.kw + (S.gw - S.kw) * s,
    gh = S.kh + (S.gh - S.kh) * s,
    gx = 2 + S.kw / 2 + (S.w - 4 - S.kw) * M.p, // the middle of the knob
    col = M.off.map((v, i) => v + (M.on[i] - v) * M.c),
    fog = (1 - clear) * 3 + 0.35; // on its way to glass it is still milky
  for (let j = 0, o = 0; j < H; j++) {
    const y = (j + 0.5) / k - S.room - S.h / 2;
    for (let i = 0; i < W; i++, o += 4) {
      const x = (i + 0.5) / k - S.room,
        g = pillEdge(x - gx, y, gw, gh),
        ing = Math.max(0, Math.min(1, 0.5 - g * k)),
        t = Math.max(0, Math.min(1, 0.5 - pillEdge(x - S.w / 2, y, S.w, S.h) * k));
      let r = col[0],
        gr = col[1],
        b = col[2],
        a = col[3] * t;
      if (ing < 1 && t && s > 0.02) {
        // the pill lies in the shadow of the glass
        const f = 1 - s * (0.42 * Math.exp(-Math.max(0, g) * 1.7) + 0.16 * Math.exp(-Math.max(0, g) / 5));
        r *= f;
        gr *= f;
        b *= f;
      }
      if (ing) {
        const u = gw / 2 - Math.abs(x - gx), // from the end of the knob
          sx = gx + (x - gx) * (1 + 0.14 * s),
          // the dark parts over and under the pill have round outer corners
          corner = Math.min(3, 1.5 * (Math.max(0, Math.abs(y) - 14.5) / 3.3) ** 2),
          sy = y * (1 + (0.72 + 0.61 * step01(5, 11.5, u - corner) - 1) * s),
          seen = step01(fog, -fog, pillEdge(sx - S.w / 2, sy, S.w, S.h)) * col[3],
          shade = 1.05 - 0.27 * Math.max(step01(3, -10.5, y), step01(15, 3, u) * step01(9, -4, y)) * clear;
        // the pill seen through the glass, or the lighter grey of the glass itself
        let R = Math.min(255, col[0] * shade),
          G = Math.min(255, col[1] * shade),
          B = Math.min(255, col[2] * shade),
          A = seen + (1 - seen) * 0.05;
        const q = seen / (A || 1);
        R = R * q + 255 * (1 - q);
        G = G * q + 255 * (1 - q);
        B = B * q + 255 * (1 - q);
        const rim = Math.max(0, 1 + g / 0.75) * clear; // the thin bright edge
        if (rim > 0) {
          const under = step01(1.5, -1.5, pillEdge(sx - S.w / 2, 0, S.w, S.h)) * col[3],
            e = rim * (0.35 + 0.6 * under);
          R += (col[0] * under + 255 * (1 - under) - R) * rim;
          G += (col[1] * under + 255 * (1 - under) - G) * rim;
          B += (col[2] * under + 255 * (1 - under) - B) * rim;
          A = Math.max(A, e);
        }
        const white = 1 - clear;
        R += (255 - R) * white;
        G += (255 - G) * white;
        B += (255 - B) * white;
        A += (1 - A) * white;
        const na = A * ing + a * (1 - ing);
        if (na) {
          r = (R * A * ing + r * a * (1 - ing)) / na;
          gr = (G * A * ing + gr * a * (1 - ing)) / na;
          b = (B * A * ing + b * a * (1 - ing)) / na;
        }
        a = na;
      }
      D[o] = r;
      D[o + 1] = gr;
      D[o + 2] = b;
      D[o + 3] = a * 255;
    }
  }
  c.x.putImageData(img, 0, 0);
}
function moveSwitch(now) {
  const M = movingSwitch;
  if (!M) return;
  if (!M.el.isConnected) return stopSwitch();
  const dt = Math.min(0.034, (now - M.at) / 1000 || 0.016),
    near = (v, to, tau) => to + (v - to) * Math.exp(-dt / tau);
  M.at = now;
  const held = M.held || now < M.until,
    to = M.finger != null ? M.finger : M.is ? 1 : 0;
  if (M.finger != null) {
    M.p = near(M.p, to, 0.03);
    M.v = 0;
  } else {
    // a spring without a swing
    const w = 19;
    for (let n = 0; n < 4; n++) {
      M.v += ((to - M.p) * w * w - 2 * w * M.v) * (dt / 4);
      M.p += M.v * (dt / 4);
    }
  }
  M.s = near(M.s, held ? 1 : 0, held ? 0.04 : 0.075);
  M.c = near(M.c, M.is ? 1 : 0, 0.075);
  if (!held && M.s < 0.01 && Math.abs(M.p - to) < 0.004 && Math.abs(M.c - to) < 0.01) return stopSwitch();
  drawSwitch(M);
  M.raf = requestAnimationFrame(moveSwitch);
}
function stopSwitch() {
  const M = movingSwitch;
  if (!M) return;
  cancelAnimationFrame(M.raf);
  M.el.classList.remove("mv");
  M.el.classList.toggle("on", M.in.checked);
  switchCanvas.remove();
  movingSwitch = null;
  switchLate.splice(0).forEach(f => f());
}
function startSwitch(input, was) {
  const el = input.parentNode;
  if (movingSwitch && movingSwitch.el === el) return movingSwitch;
  stopSwitch();
  if (!switchCanvas) {
    const c = (switchCanvas = document.createElement("canvas")),
      S = SWITCH;
    c.k = Math.min(3, devicePixelRatio || 1);
    c.width = Math.round((S.w + 2 * S.room) * c.k);
    c.height = Math.round((S.h + 2 * S.room) * c.k);
    c.x = c.getContext("2d", { willReadFrequently: true });
    c.img = c.x.createImageData(c.width, c.height);
  }
  // its two colors, each place has its own
  const colorWhen = on => {
    el.classList.toggle("on", on);
    const x = switchCanvas.x;
    x.clearRect(0, 0, 1, 1);
    x.fillStyle = getComputedStyle(el).backgroundColor;
    x.fillRect(0, 0, 1, 1);
    const d = x.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2], d[3] / 255];
  };
  const M = (movingSwitch = { el, in: input, is: was, p: was ? 1 : 0, v: 0, s: 0, c: was ? 1 : 0, held: false, until: 0, finger: null });
  M.on = colorWhen(true);
  M.off = colorWhen(false);
  el.appendChild(switchCanvas);
  M.at = performance.now();
  drawSwitch(M);
  el.classList.add("mv");
  M.raf = requestAnimationFrame(moveSwitch);
  return M;
}

// ---------- The finger ----------
let switchTouch = null,
  switchDeaf = 0; // a late click of a tap that was already done by hand
const switchInput = e => (e.target.matches && e.target.matches("input[data-gw]") ? e.target : null);
function flipSwitch(input) {
  lastHapticTap = Date.now(); // the iPhone has ticked by itself
  if (wantsNoMotion()) input.parentNode.classList.toggle("on", input.checked);
  else {
    const M = startSwitch(input, !input.checked);
    M.is = input.checked;
    M.finger = null;
    M.until = Math.max(M.until, performance.now() + 170);
  }
  ACT[input.dataset.gw](input);
}
// the app itself turns it (his iPhone said no to the weather)
function turnSwitch(input, on) {
  input.checked = on;
  if (movingSwitch && movingSwitch.in === input) movingSwitch.is = on;
  else input.parentNode.classList.toggle("on", on);
}
document.addEventListener("change", e => {
  const i = switchInput(e);
  if (!i) return;
  if (switchTouch && switchTouch.in === i) switchTouch.done = true;
  flipSwitch(i);
});
document.addEventListener(
  "click",
  e => {
    if (switchInput(e) && Date.now() < switchDeaf) e.preventDefault();
  },
  true
);
document.addEventListener(
  "touchstart",
  e => {
    const i = switchInput(e);
    if (!i || e.touches.length > 1) return;
    const t = e.touches[0];
    switchTouch = { in: i, x: t.clientX, y: t.clientY, was: i.checked, box: i.getBoundingClientRect(), far: 0, moved: false, done: false };
    if (wantsNoMotion()) return;
    startSwitch(i, i.checked).held = true;
  },
  { passive: true }
);
document.addEventListener(
  "touchmove",
  e => {
    const T = switchTouch,
      M = movingSwitch;
    if (!T || !M || M.in !== T.in) return;
    const x = e.touches[0].clientX,
      dx = x - T.x;
    T.far = Math.max(T.far, Math.abs(dx), Math.abs(e.touches[0].clientY - T.y));
    if (Math.abs(dx) < 4 && M.finger == null) return;
    // the knob goes with the finger, a little further than its place and no more
    const f = (T.was ? 1 : 0) + dx / (SWITCH.w - 4 - SWITCH.kw);
    M.finger = f < 0 ? -0.2 * (1 - Math.exp(f)) : f > 1 ? 1 + 0.2 * (1 - Math.exp(1 - f)) : f;
    // the iPhone's own rule for the place where it flips (WebKit, CheckboxInputType)
    const w = T.box.width,
      at = x - T.box.left,
      from = T.x - T.box.left,
      free = w - T.box.height;
    let edge = w / 2;
    if (!T.moved) edge = !M.is && from > free ? from + 0.4 * w : M.is && from < free ? from - 0.4 * w : edge;
    if (M.is ? at < edge : at >= edge) {
      M.is = !M.is;
      T.moved = true;
    }
  },
  { passive: true }
);
const switchLeft = e => {
  const T = switchTouch,
    M = movingSwitch;
  if (!T) return;
  switchTouch = null;
  if (M && M.in === T.in) {
    M.held = false;
    M.finger = null;
    M.until = performance.now() + 110;
  }
  // the iPhone answers right after the finger has left. If it doesn't, the switch flips by hand, so a tap is never lost
  const tap = e.type === "touchend" && T.far < 24 && !T.moved;
  setTimeout(() => {
    if (T.done || !T.in.isConnected) return;
    const want = tap ? !T.was : M && T.moved ? M.is : T.was;
    if (e.type === "touchcancel" || want === T.in.checked) {
      if (M && movingSwitch === M) M.is = T.in.checked;
      return;
    }
    switchDeaf = Date.now() + 500;
    T.in.checked = want;
    flipSwitch(T.in);
  }, 90);
};
document.addEventListener("touchend", switchLeft, { passive: true });
document.addEventListener("touchcancel", switchLeft, { passive: true });
