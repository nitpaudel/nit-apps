// A wheel of numbers that never ends, like the one of the iPhone's alarm: it follows the finger, spins on when he flicks it, gets slower
// and slower, and always comes to rest with one number in the middle. A small tock for every number that passes, and a tick in the hand
// while the finger moves (app/glide-haptics.js).
// Only the nine rows in view exist. They are used again and again, so there is no end and nothing big to draw.

// box: the element that becomes the wheel. o: count, at (the number it starts on, from 0), row (its height), text(i), step(i) for each
// number that passes, rest(i) when it stands still, bend (how round the drum is, 0.42 is a small one)
function makeWheel(box, o) {
  const N = o.count,
    VIEW = 4,
    bend = o.bend || 0.42,
    wrap = i => ((i % N) + N) % N,
    rows = Array.from({ length: VIEW * 2 + 1 }, () => {
      const b = document.createElement("b");
      box.appendChild(b);
      return b;
    });
  box.classList.add("whl");
  let pos = o.at, // which number is in the middle, with its fraction. It simply goes on past the end
    mid = o.at,
    raf = 0,
    F = null, // the finger
    run = null; // the way to rest: { from, to, t0, tau }

  const draw = () => {
    const m = Math.round(pos);
    for (let k = m - VIEW; k <= m + VIEW; k++) {
      const e = rows[((k % rows.length) + rows.length) % rows.length],
        d = k - pos,
        a = Math.max(-1.5, Math.min(1.5, d * bend)),
        near = Math.max(0, 1 - Math.abs(d));
      if (e._k !== k) {
        e._k = k;
        e.textContent = o.text(wrap(k));
      }
      e.style.transform =
        "translateY(" +
        ((Math.sin(a) / bend) * o.row).toFixed(2) +
        "px) rotateX(" +
        ((-a * 180) / Math.PI).toFixed(1) +
        "deg) scale(" +
        (0.8 + 0.2 * near).toFixed(3) +
        ")";
      e.style.opacity = (Math.pow(Math.max(0, Math.cos(a)), 1.7) * (0.4 + 0.6 * near)).toFixed(3);
    }
    if (m === mid) return;
    mid = m;
    wheelTock();
    if (F) haptic();
    o.step(wrap(m));
  };
  const frame = now => {
    raf = 0;
    if (F) {
      pos = F.pos;
      return draw();
    }
    if (!run || !box.isConnected) return;
    const k = Math.exp(-(now - run.t0) / run.tau);
    pos = run.to - (run.to - run.from) * k;
    if (Math.abs(run.to - pos) * o.row < 0.25) {
      pos = run.to;
      run = null;
    }
    draw();
    if (run) raf = requestAnimationFrame(frame);
    else o.rest(wrap(Math.round(pos)));
  };
  const go = () => raf || (raf = requestAnimationFrame(frame));
  const roll = (to, tau) => {
    run = { from: pos, to, tau, t0: performance.now() };
    go();
  };
  box.addEventListener("pointerdown", e => {
    if (F || e.button > 0) return;
    const spinning = !!run && Math.abs(run.to - pos) > 0.5;
    run = null; // a finger stops the wheel
    F = { id: e.pointerId, y0: e.clientY, from: pos, pos, spinning, L: [[performance.now(), e.clientY]], far: false };
    try {
      box.setPointerCapture(e.pointerId);
    } catch (_) {}
  });
  box.addEventListener("pointermove", e => {
    if (!F || F.id !== e.pointerId) return;
    if (!F.far && Math.abs(e.clientY - F.y0) > 4) {
      F.far = true;
      F.y0 = e.clientY; // no jump of the first few points
    }
    if (!F.far) return;
    F.pos = F.from - (e.clientY - F.y0) / o.row;
    F.L.push([performance.now(), e.clientY]);
    if (F.L.length > 12) F.L.shift();
    go();
  });
  const end = e => {
    if (!F || F.id !== e.pointerId) return;
    const f = F,
      now = performance.now();
    F = null;
    pos = f.pos;
    if (!f.far && !f.spinning && e.type === "pointerup") {
      // a tap on a number above or below brings it to the middle
      const r = box.getBoundingClientRect(),
        d = Math.round((e.clientY - r.top - r.height / 2) / (o.row * 0.9));
      return roll(Math.round(pos) + Math.max(-3, Math.min(3, d)), 90);
    }
    // how fast the finger went in its last tenth of a second
    const L = f.L.filter(p => now - p[0] < 110),
      a = L[0],
      b = L[L.length - 1],
      v = L.length > 1 && b[0] > a[0] ? -(b[1] - a[1]) / (b[0] - a[0]) / o.row : 0, // numbers in a thousandth of a second
      to = Math.round(pos + Math.max(-0.12, Math.min(0.12, v)) * 480),
      way = to - pos;
    // it leaves the finger with the finger's own speed, and gets slower all the way to its number
    roll(to, Math.abs(v) > 0.0015 && way * v > 0 ? Math.max(110, Math.min(620, way / v)) : 90);
  };
  box.addEventListener("pointerup", end);
  box.addEventListener("pointercancel", end);
  draw();
  return { busy: () => !!(F || run) };
}
