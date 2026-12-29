// The finger glides: over a row of choices (the thumb swells and follows, like D W M 6M Y), down the rows of the workout menu, and over
// every other row of buttons. One listener for the whole app, so a switch needs no set-up: class gsw around the buttons and
// <i class="gth"></i> in front of them. Nothing may ever lie over the buttons
// for this (a wide switch for a tick did, and the iPhone kept taps for itself): a tap always goes straight to its button.

const glideSwitchHtml = (cls, buttons) => '<div class="gsw ' + cls + '"><i class="gth"></i>' + buttons + "</div>";
const glideButtons = box => $$("button", box);
function placeThumb(box, on, still) {
  const th = $(".gth", box);
  on = on || $("button.on", box);
  if (!th || !on) return;
  glideButtons(box).forEach(b => b.classList.toggle("on", b === on));
  if (still) th.style.transition = "none";
  th.style.width = on.offsetWidth + "px";
  th.style.setProperty("--x", on.offsetLeft + "px");
  if (still) {
    void th.offsetWidth;
    th.style.transition = "";
  }
}

(() => {
  let G = null,
    eat = 0;
  const nearest = (box, x) =>
    glideButtons(box).reduce((a, b) => {
      const d = Math.abs(b.offsetLeft + b.offsetWidth / 2 - x);
      return a && a.d <= d ? a : { b, d };
    }, null).b;
  // Rows of plain buttons: the one under the finger lights up, letting go presses it, letting go outside does nothing
  const PLAIN_ROWS = '.w7s-g,.iw-chips8,.nt-w,.pz,#sheet[data-n="iwdel"] .iw-sheet,.kp-rir,.n7-bs';
  const startRow = (box, e) => {
    const L = $$("button", box)
      .filter(b => !b.disabled && b.offsetWidth)
      .map(b => ({ b, r: b.getBoundingClientRect() }));
    G = { row: true, L, box, id: e.pointerId, x0: e.clientX, y0: e.clientY, over: null, far: false };
    G.over = overRow(e);
    // ending the workout or deleting a set is never the end of a glide: the finger has to start on it
    if (G.over) G.over.classList.add("gon");
    G.L = G.L.filter(({ b }) => b === G.over || !/^(finish|iwDelSet|iwDelDrop)$/.test(b.dataset.a));
  };
  // a finger is wide: a few points beside a button still count as that button
  const overRow = e => {
    let best = null,
      d = 9;
    G.L.forEach(({ b, r }) => {
      const k = Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom));
      if (k < d) {
        d = k;
        best = b;
      }
    });
    return best;
  };
  const moveRow = e => {
    if (!G.far && Math.hypot(e.clientX - G.x0, e.clientY - G.y0) > 7) G.far = true;
    if (!G.far) return;
    const b = overRow(e);
    if (b === G.over) return;
    if (G.over) G.over.classList.remove("gon");
    if (b) {
      b.classList.add("gon");
      haptic();
    }
    G.over = b;
  };

  // The workout menu. A grey pill runs with the finger and rests a little on every row; the pane itself gives way a few points
  // toward the finger, and springs back when he lets go.
  const M = { on: false, y: 0, to: 0, px: 0, py: 0, sy: 0, wx: 0, wy: 0, ws: 0 };
  const menuPlace = box => {
    // from the layout, so the moving pane never changes the answer
    let x = 0,
      y = 0;
    for (let e = box; e; e = e.offsetParent) {
      x += e.offsetLeft;
      y += e.offsetTop;
      if (e.id === "sheet") break;
    }
    return { x, y, w: box.offsetWidth, h: box.offsetHeight };
  };
  const pillOf = box => {
    let l = $(".gmh", box);
    if (!l) {
      l = document.createElement("i");
      l.className = "gmh";
      box.prepend(l);
    }
    return l;
  };
  const drawMenu = now => {
    const dt = Math.min(40, now - M.at),
      k = 1 - Math.exp(-dt / 42),
      q = 1 - Math.exp(-dt / 70);
    M.at = now;
    M.y += (M.to - M.y) * k;
    M.px += (M.wx - M.px) * q;
    M.py += (M.wy - M.py) * q;
    M.sy += (M.ws - M.sy) * q;
    const still = M.pane.dataset.n !== "iwmenu" || (!M.on && Math.abs(M.px) + Math.abs(M.py) < 0.1 && Math.abs(M.sy) < 0.0005);
    M.l.style.transform = "translateY(" + M.y.toFixed(2) + "px)";
    M.pane.style.transform = still
      ? ""
      : "translate(" +
        M.px.toFixed(2) +
        "px," +
        M.py.toFixed(2) +
        "px) scale(" +
        (1 - M.sy * 0.35).toFixed(4) +
        "," +
        (1 + M.sy).toFixed(4) +
        ")";
    M.raf = still || !M.pane.isConnected ? 0 : requestAnimationFrame(drawMenu);
  };
  const runMenu = () => {
    if (M.raf) return;
    M.at = performance.now();
    M.raf = requestAnimationFrame(drawMenu);
  };
  const leaveMenu = () => {
    M.on = false;
    M.wx = M.wy = M.ws = 0;
    if (M.l) runMenu();
  };
  const hold = () => {
    if (!G || G.held) return;
    G.held = true;
    G.box.classList.add("held");
    haptic();
    moveThumb(G.x);
  };
  const moveThumb = cx => {
    const box = G.box,
      th = $(".gth", box),
      x = cx - box.getBoundingClientRect().left,
      b = nearest(box, x),
      w = b.offsetWidth;
    th.style.width = w + "px";
    th.style.setProperty("--x", Math.max(2, Math.min(box.clientWidth - w - 2, x - w / 2)) + "px");
    if (b === G.over) return;
    G.over = b;
    glideButtons(box).forEach(q => q.classList.toggle("on", q === b));
    haptic();
  };
  const startMenu = (box, e, late) => {
    // tap: the row he put his finger on. It counts as long as the finger rests, whatever the pane is doing
    G = { menu: true, box, id: e.pointerId, row: null, late, tap: late ? null : e.target.closest(".iw-mr"), x0: e.clientX, y0: e.clientY };
    overMenu(e);
  };
  const overMenu = e => {
    const box = G.box,
      R = G.R || (G.R = menuPlace(box)),
      x = e.clientX - R.x,
      y = e.clientY - R.y,
      rows = $$(".iw-mr", box),
      inside = x > -10 && x < R.w + 10,
      row = inside ? rows.find(b => y >= b.offsetTop && y < b.offsetTop + b.offsetHeight) || null : null;
    M.pane = $("#sheet");
    M.l = pillOf(box);
    // the pane leans to the finger: a little inside it, more (but never far) once the finger is past an edge
    const past = (v, n) => (v < 0 ? v : v > n ? v - n : 0),
      give = v => (30 * v) / (Math.abs(v) + 150);
    M.wx = Math.max(-6, Math.min(4, 2.5 * (x / R.w - 0.5) + give(past(x, R.w)) * 0.45)); // never close to the edge of the screen
    M.wy = Math.max(-8, Math.min(9, 7 * Math.max(-0.5, Math.min(0.5, y / R.h - 0.5)) + give(past(y, R.h)) * 0.6));
    M.ws = Math.min(0.05, Math.abs(give(past(y, R.h))) * 0.0028);
    if (row) {
      const h = row.offsetHeight,
        u = (y - row.offsetTop) / h - 0.5,
        first = rows[0].offsetTop,
        last = rows[rows.length - 1].offsetTop,
        to = row.offsetTop + Math.sign(u) * 0.5 * Math.pow(Math.abs(u) * 2, 1.9) * h;
      M.to = Math.max(first, Math.min(last, to));
      M.l.style.height = h + "px";
      if (!M.l.classList.contains("on")) M.y = M.to;
    }
    M.l.classList.toggle("on", !!row);
    M.on = true;
    runMenu();
    if (row === G.row) return;
    if (row && (G.row || G.late)) haptic();
    G.row = row;
  };

  document.addEventListener("pointerdown", e => {
    eat = 0; // a new finger: its tap counts
    if (e.button > 0 || G || !e.target.closest) return;
    const sw = e.target.closest(".gsw");
    if (sw) {
      const on = $("button.on", sw);
      G = { box: sw, id: e.pointerId, x0: e.clientX, x: e.clientX, was: on, over: on, held: false };
      G.t = setTimeout(hold, 140);
      return;
    }
    const menu = e.target.closest('#sheet[data-n="iwmenu"] .iw-mg');
    if (menu) return startMenu(menu, e);
    // like Apple's menus: keep the finger on the three lines, the menu opens, slide down and let go on a row
    const more = e.target.closest(".iw-mn");
    if (more) {
      const id = e.pointerId,
        wait = setTimeout(() => {
          if (!G || G.id !== id) return;
          haptic();
          ACT.iwMenu();
          const box = $('#sheet[data-n="iwmenu"] .iw-mg');
          if (box) G = { menu: true, box, id, row: null, late: true };
        }, 240);
      G = { wait, id, b: more, x0: e.clientX, y0: e.clientY };
      return;
    }
    const plain = e.target.closest(PLAIN_ROWS);
    if (plain && !e.target.closest(".pz-t")) startRow(plain, e);
  });
  document.addEventListener(
    "pointermove",
    e => {
      if (!G || G.id !== e.pointerId || G.wait) return;
      if (G.menu) {
        overMenu(e);
        return;
      }
      if (G.row === true) return moveRow(e);
      G.x = e.clientX;
      if (!G.held && Math.abs(e.clientX - G.x0) > 5) return hold();
      if (G.held) moveThumb(G.x);
    },
    { passive: true }
  );
  const end = e => {
    if (!G || G.id !== e.pointerId) return;
    const g = G,
      off = e.type === "pointercancel";
    G = null;
    if (g.wait) {
      clearTimeout(g.wait);
      const r = g.b.getBoundingClientRect(),
        near = e.clientX > r.left - 14 && e.clientX < r.right + 14 && e.clientY > r.top - 14 && e.clientY < r.bottom + 14;
      // a shaky tap: the iPhone may not send a click for it, so it is pressed from here
      if (off || !near || Math.hypot(e.clientX - g.x0, e.clientY - g.y0) < 8) return;
      eat = Date.now() + 400;
      glideTook = Date.now();
      return clickFor(g.b, e, { x: e.clientX, y: e.clientY });
    }
    if (g.row === true) {
      if (g.over) setTimeout(() => g.over.classList.remove("gon"), 90);
      if (!g.far || off) return; // a plain tap: the click does the work
      eat = Date.now() + 400;
      glideTook = Date.now();
      if (g.over) clickFor(g.over, e, { x: e.clientX, y: e.clientY });
      return;
    }
    if (g.menu) {
      eat = Date.now() + 400;
      glideTook = Date.now();
      leaveMenu();
      const row = g.tap && Math.hypot(e.clientX - g.x0, e.clientY - g.y0) < 14 ? g.tap : g.row;
      if (off || !row) return M.l && M.l.classList.remove("on");
      setTimeout(() => ACT[row.dataset.a] && ACT[row.dataset.a](row), 40);
      return;
    }
    clearTimeout(g.t);
    if (!g.held) return; // a plain tap: the click does the work
    g.box.classList.remove("held");
    eat = Date.now() + 400;
    glideTook = Date.now();
    const to = off ? g.was : g.over;
    placeThumb(g.box, to);
    if (to !== g.was && ACT[to.dataset.a]) ACT[to.dataset.a](to);
  };
  document.addEventListener("pointerup", end);
  document.addEventListener("pointercancel", end);
  // lifting the finger already did it
  document.addEventListener(
    "click",
    e => {
      if (Date.now() < eat && !ownClick && e.detail) {
        e.stopPropagation();
        e.preventDefault();
      }
    },
    true
  );
})();
