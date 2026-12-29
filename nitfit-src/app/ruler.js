// A ruler of minutes he glides with his thumb: it follows the finger, runs on when he flicks it, and always comes to rest with one line in
// the middle, under the glass. A small tock for every minute, and a tick in the hand while the finger moves (app/glide-haptics.js).
// Two strips of the same lines lie on each other: up to the middle in the colour of the day, after it white. Only the strips move.

// box: the element that becomes the ruler. o: from, to, at, gap (between two minutes), every (where a number stands), step(n) for each
// minute that passes, rest(n) when it stands still. roll(n) brings a minute to the middle, quiet: without a sound and without step
function makeRuler(box, o) {
  const at = n => (n - o.from) * o.gap,
    wide = at(o.to) + 60;
  let lines = "",
    names = "";
  for (let n = o.from; n <= o.to; n++) {
    const big = n % o.every === 0;
    lines +=
      '<path d="M' + (30 + at(n)) + " " + (big ? 0 : n % 5 ? 18 : 10) + 'V50"' + (big ? ' class="b"' : n % 5 ? ' class="s"' : "") + "/>";
    if (big) names += '<b style="left:' + (30 + at(n)) + 'px">' + n + "</b>";
  }
  const strip = '<div><i><svg width="' + wide + '" height="52" viewBox="0 -1 ' + wide + ' 52">' + lines + "</svg></i></div>";
  box.classList.add("rul");
  box.innerHTML = strip + strip + '<p><i style="width:' + wide + 'px">' + names + "</i></p><em></em>";
  const strips = [...box.querySelectorAll("i")];
  let pos = o.at,
    mid = o.at,
    raf = 0,
    F = null, // the finger
    run = null, // the way to rest: { from, to, t0, tau, quiet }
    half = box.clientWidth / 2;

  const inside = p => Math.max(o.from, Math.min(o.to, p));
  const draw = () => {
    const x = -30 - at(pos);
    strips.forEach((e, i) => (e.style.transform = "translate3d(" + (i === 1 ? x : half + x).toFixed(2) + "px,0,0)"));
    const m = inside(Math.round(pos));
    if (m === mid) return;
    mid = m;
    if (run && run.quiet) return;
    wheelTock();
    if (F) haptic();
    o.step(m);
  };
  const frame = now => {
    raf = 0;
    if (F) {
      pos = F.pos;
      return draw();
    }
    if (!run || !box.isConnected) return;
    pos = run.to - (run.to - run.from) * Math.exp(-(now - run.t0) / run.tau);
    const there = Math.abs(run.to - pos) * o.gap < 0.25;
    if (there) pos = run.to;
    draw();
    if (!there) return go();
    const quiet = run.quiet;
    run = null;
    if (!quiet) o.rest(mid);
  };
  const go = () => raf || (raf = requestAnimationFrame(frame));
  const roll = (to, tau, quiet) => {
    if (F) return;
    run = { from: pos, to: inside(to), tau: tau || 90, t0: performance.now(), quiet };
    go();
  };
  box.addEventListener("pointerdown", e => {
    if (F || e.button > 0) return;
    const moving = !!run && Math.abs(run.to - pos) > 0.5;
    run = null; // a finger stops it
    F = { id: e.pointerId, x0: e.clientX, from: pos, pos, moving, L: [[performance.now(), e.clientX]], far: false };
    try {
      box.setPointerCapture(e.pointerId);
    } catch (_) {}
  });
  box.addEventListener("pointermove", e => {
    if (!F || F.id !== e.pointerId) return;
    if (!F.far && Math.abs(e.clientX - F.x0) > 4) {
      F.far = true;
      F.x0 = e.clientX; // no jump of the first few points
    }
    if (!F.far) return;
    const p = F.from - (e.clientX - F.x0) / o.gap,
      over = p - inside(p);
    F.pos = inside(p) + over / (1 + Math.abs(over) * 0.35); // past the last line it gets heavy
    F.L.push([performance.now(), e.clientX]);
    if (F.L.length > 12) F.L.shift();
    go();
  });
  const end = e => {
    if (!F || F.id !== e.pointerId) return;
    const f = F,
      now = performance.now();
    F = null;
    pos = f.pos;
    if (!f.far && !f.moving && e.type === "pointerup") {
      // a tap on a line brings it to the middle
      const r = box.getBoundingClientRect();
      return roll(Math.round(pos + (e.clientX - r.left - r.width / 2) / o.gap), 110);
    }
    // how fast the finger went in its last tenth of a second
    const L = f.L.filter(p => now - p[0] < 110),
      a = L[0],
      b = L[L.length - 1],
      v = L.length > 1 && b[0] > a[0] ? -(b[1] - a[1]) / (b[0] - a[0]) / o.gap : 0, // minutes in a thousandth of a second
      to = inside(Math.round(pos + Math.max(-0.16, Math.min(0.16, v)) * 420)),
      way = to - pos;
    roll(to, Math.abs(v) > 0.0015 && way * v > 0 ? Math.max(110, Math.min(560, way / v)) : 90);
  };
  box.addEventListener("pointerup", end);
  box.addEventListener("pointercancel", end);
  draw();
  return { roll, size: () => ((half = box.clientWidth / 2), draw()) };
}
