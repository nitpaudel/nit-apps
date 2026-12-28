// The finger glides: over a row of choices (the thumb swells and follows, like D W M 6M Y) and down the rows of the workout menu.
// One listener for the whole app, so a switch needs no set-up: class gsw around the buttons and <i class="gth"></i> in front of them.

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
  const rowAt = (box, y) =>
    $$(".iw-mr", box).find(b => {
      const r = b.getBoundingClientRect();
      return y >= r.top && y < r.bottom;
    });
  // the soft light behind the row under the finger. It keeps inside the round corners of the pane
  const light = (box, row) => {
    let l = $(".gmh", box);
    if (!l) {
      l = document.createElement("i");
      l.className = "gmh";
      box.prepend(l);
    }
    if (row) {
      const first = !l.classList.contains("on");
      if (first) l.style.transition = "opacity .12s";
      l.style.height = row.offsetHeight + "px";
      l.style.transform = "translateY(" + row.offsetTop + "px)";
      if (first) {
        void l.offsetWidth;
        l.style.transition = "";
      }
    }
    l.classList.toggle("on", !!row);
  };
  const hold = () => {
    if (!G || G.held) return;
    G.held = true;
    G.box.classList.add("held");
    haptic();
  };
  const startMenu = (box, e, late) => {
    G = { menu: true, box, id: e.pointerId, row: null, late };
    overMenu(e);
  };
  const overMenu = e => {
    const r = G.box.getBoundingClientRect(),
      row = e.clientX > r.left - 8 && e.clientX < r.right + 8 ? rowAt(G.box, e.clientY) : null;
    if (row === G.row) return;
    if (row && (G.row || G.late)) haptic();
    G.row = row;
    light(G.box, row);
  };

  document.addEventListener("pointerdown", e => {
    if (e.button > 0 || G || !e.target.closest) return;
    const sw = e.target.closest(".gsw");
    if (sw) {
      const on = $("button.on", sw);
      G = { box: sw, id: e.pointerId, x0: e.clientX, was: on, over: on, held: false };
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
      G = { wait, id };
    }
  });
  document.addEventListener(
    "pointermove",
    e => {
      if (!G || G.id !== e.pointerId || G.wait) return;
      if (G.menu) {
        overMenu(e);
        return;
      }
      if (!G.held && Math.abs(e.clientX - G.x0) > 5) hold();
      if (!G.held) return;
      const box = G.box,
        th = $(".gth", box),
        x = e.clientX - box.getBoundingClientRect().left,
        b = nearest(box, x),
        w = b.offsetWidth;
      th.style.width = w + "px";
      th.style.setProperty("--x", Math.max(2, Math.min(box.clientWidth - w - 2, x - w / 2)) + "px");
      if (b !== G.over) {
        G.over = b;
        glideButtons(box).forEach(q => q.classList.toggle("on", q === b));
        haptic();
      }
    },
    { passive: true }
  );
  const end = e => {
    if (!G || G.id !== e.pointerId) return;
    const g = G,
      off = e.type === "pointercancel";
    G = null;
    if (g.wait) return clearTimeout(g.wait);
    if (g.menu) {
      eat = Date.now() + 400;
      if (off || !g.row) return light(g.box, null);
      const row = g.row;
      setTimeout(() => ACT[row.dataset.a] && ACT[row.dataset.a](row), 40);
      return;
    }
    clearTimeout(g.t);
    if (!g.held) return; // a plain tap: the click does the work
    g.box.classList.remove("held");
    eat = Date.now() + 400;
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
      if (Date.now() < eat && e.isTrusted !== false) {
        e.stopPropagation();
        e.preventDefault();
      }
    },
    true
  );
})();
