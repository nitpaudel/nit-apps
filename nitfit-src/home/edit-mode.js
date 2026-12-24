// Edit mode on Home: the cards wobble, move, go away. And the small menu when he holds a card.

// Changing Home, exactly like Apple Fitness. Sizes, springs and timing are measured from
// his own screen recording (24 Dec, 11:35), so please don't invent here: hold a card = Edit and Hide; Edit = a sheet with the
// versions of that card; hold and pull = edit mode (+ on the left, tick on the right, wobbling cards with a minus);
// + = one long list, "Add a Card to Your Dashboard". The look: styles/edit-mode.css. Reading a saved layout: n4dash() in home/dashboard.js.
// The grid by numbers: two columns, 180 high, 10 between; Scale weight is two rows high. The first free half is always filled.
const N6BIG = { score: 180, scale: 370 };
function n6pack(ids, W) {
  const hw = (W - 10) / 2,
    rows = [],
    out = {};
  ids.forEach(id => {
    const h = N6BIG[id];
    if (h) {
      rows.push({ a: 1, b: 1, h, ids: [[id, 0, W]] });
      return;
    }
    let r = rows.find(q => !q.a || !q.b);
    if (!r) rows.push((r = { a: 0, b: 0, h: 180, ids: [] }));
    if (!r.a) {
      r.a = 1;
      r.ids.push([id, 0, hw]);
    } else {
      r.b = 1;
      r.ids.push([id, hw + 10, hw]);
    }
  });
  let y = 0;
  rows.forEach(r => {
    r.ids.forEach(([id, x, w]) => {
      out[id] = { x, y, w, h: r.h };
    });
    y += r.h + 10;
  });
  out.H = Math.max(0, y - 10);
  return out;
}
const n6fix = id => N4FIX.includes(id);
const n6still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const n6plain = h => h.replace(/<label class="hp"[^>]*><input[^>]*><\/label>/g, "").replace(/ data-(a|k|x|c|i)="[^"]*"/g, ""); // a picture of a card: nothing in it can be tapped
function n6name(id, c) {
  c = c || n4c();
  if (id.startsWith("m-")) return N4MUS[id.slice(2)];
  if (id.startsWith("b-")) return (c.meas.find(m => "b-" + m.id === id) || {}).n || "Card";
  return (
    {
      score: "Training score",
      work: "Workouts",
      ex: "Exercises",
      sets: "Sets",
      weighin: "Weigh-in",
      scale: "Scale weight",
      steps: "Steps",
      sleep: "Sleep",
      records: "PRs",
      next: "Next up",
      streak: "Streak",
      strength: "Strength",
      goal: "Goal weight",
      last: "Last workout",
      time: "Workout time",
      wdays: "Weigh-in days",
      sizes: "Body size",
      stepgoal: "Step goal",
      dist: "Distance",
      bedtime: "Bedtime",
      stages: "Sleep stages",
    }[id] || "Card"
  );
}

// the real cards as pictures. smp: with example numbers where he has none (only on the add screens)
let N6SMP = false,
  N6PIC = false; // N6SMP: with example numbers where he has none. N6PIC: a picture of a card, nothing moves in it
function n6cards(ids, smp) {
  const out = {},
    box = document.createElement("div");
  lvSync();
  N6PIC = true;
  N6SMP = !!smp;
  try {
    box.innerHTML = n4cards(ids, n4c());
  } finally {
    N6PIC = N6SMP = false;
  }
  box.querySelectorAll("[data-cid]").forEach(e => {
    const id = e.dataset.cid;
    if (smp) n6sample(id, e);
    out[id] = n6plain(e.outerHTML);
  });
  return out;
}
function n6sample(id, e) {
  const big = e.querySelector(".n4-big"),
    m = n4wmap();
  if (id === "sets" && big && big.textContent === "0") {
    e.querySelector(".n4-dcb").innerHTML = '<span class="n4-cs">This week</span>' + n6n(62) + n6wk((d, i) => [0, 18, 16, 0, 17, 11, 0][i]);
    e.dataset.smp = 1;
  }
  if (id === "weighin" && !Object.keys(m).length) e.dataset.smp = 1;
  if (id === "scale" && Object.keys(m).length < 2) {
    const P = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => [4 + i * 34.4, [150, 138, 142, 120, 108, 112, 90, 74, 70, 48][i]]);
    e.querySelector(".n4-scg").insertAdjacentHTML(
      "afterbegin",
      '<path d="' + n4smooth(P) + '" fill="none" stroke="var(--c)" stroke-width="2.3" stroke-linecap="round"/>'
    );
    e.dataset.smp = 1;
  }
}
const n6homeCard = id => {
  const e = [...document.querySelectorAll("#main .n4-dg > [data-cid]")].find(x => x.dataset.cid === id);
  if (!e) return null;
  const k = e.cloneNode(true);
  k.style.visibility = "";
  k.classList.remove("n4-press", "n6-new");
  return n6plain(k.outerHTML);
};

// icons, drawn in a 44 box like Apple's glass buttons. The tick is measured from Apple's edit mode
const n6i = d =>
  '<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  d +
  '"/></svg>';
const N6I = {
  plus: n6i("M22 13.6v16.8M13.6 22h16.8"),
  x: n6i("M14.2 14.2l15.6 15.6M29.8 14.2L14.2 29.8"),
  back: n6i("M25.2 13.6L16.8 22l8.4 8.4"),
  tick: n6i("M13.7 23.4L19.7 30.7L30.1 14.4"),
  pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M6.8 17.2L15.3 8.7"/><path d="M17.5 6.5l.02-.02" stroke-width="2.7"/></svg>',
  min: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><circle cx="12" cy="12" r="8.2"/><path d="M8.2 12h7.6"/></svg>',
  add: '<svg viewBox="0 0 20 20"><path fill="currentColor" fill-rule="evenodd" d="M10 1a9 9 0 1 1 0 18a9 9 0 0 1 0-18zM10 5.3a.95.95 0 0 0-.95.95v2.8h-2.8a.95.95 0 0 0 0 1.9h2.8v2.8a.95.95 0 0 0 1.9 0v-2.8h2.8a.95.95 0 0 0 0-1.9h-2.8v-2.8a.95.95 0 0 0-.95-.95z"/></svg>',
};

// The kinds of cards, each with its versions, in the order of the + list
// A version is a card id; "strength:<exercise>" is the Strength card of one lift.
const N6K = [
  ["sets", "Sets", () => "See how many sets and exercises you did this week, day by day.", () => ["sets", "ex"]],
  [
    "work",
    "Workouts",
    () => "See this week's workouts and time, your last workout, or your streak.",
    () => ["work", "last", "time", "streak"],
  ],
  [
    "wt",
    "Weight",
    () => "See today's weight, your last 30 days as one line, or how often you weighed in.",
    () => ["weighin", "scale", "wdays"],
  ],
  [
    "mus",
    "Muscles",
    () => "Count your sets of the week for one muscle, and see it on your body.",
    () => Object.keys(N4MUS).map(k => "m-" + k),
  ],
  [
    "str",
    "Strength",
    () => "See your newest personal record, or follow your best on one lift.",
    () =>
      ["records", "records:list"].concat(
        n6lifts()
          .slice(0, 8)
          .map(x => "strength:" + x),
        n6lifts().length ? [] : ["strength"]
      ),
  ],
  [
    "body",
    "Body Size",
    () => "Keep an eye on the parts of your body you measure with a tape.",
    c =>
      c.meas
        .map(m => "b-" + m.id)
        .concat(
          c.meas.length ? ["sizes"] : [],
          c.meas.map(m => "b-" + m.id + ":tape")
        ),
  ],
  ["steps", "Steps", () => "A quick glance at your steps. It fills in once NitFit can read them.", () => ["steps", "stepgoal", "dist"]],
  [
    "sleep",
    "Sleep",
    () => "See how long you slept last night. It fills in once your Fitbit is linked.",
    () => ["sleep", "bedtime", "stages"],
  ],
];
const n6base = v => v.split(":")[0],
  n6lk = v => v.split(":")[1] || "",
  n6looks = b => b === "records" || b.startsWith("b-");
const n6now = () => (E6 ? E6.ids : n4c().dash);
function n6isOn(v, c) {
  const b = n6base(v);
  if (!n6now().includes(b)) return false;
  return b === "strength" ? !v.includes(":") || n6lift(c) === v.slice(9) : !n6looks(b) || ((c.look || {})[b] || "") === n6lk(v);
}

// pictures of many versions at once
function n6vers(vs, smp) {
  const c = n4c(),
    out = {},
    box = [];
  vs.forEach(v => {
    const b = n6base(v);
    if (b === "strength" || n6looks(b)) {
      N6SMP = !!smp;
      N7LK = { [b]: b === "strength" ? "" : n6lk(v) };
      try {
        out[v] = n6plain(
          n4card(b, b === "strength" && v.includes(":") ? Object.assign({}, c, { lift: v.slice(9) }) : c).replace(
            /^(\s*<a\b)/,
            '$1 data-cid="' + b + '"'
          )
        );
      } finally {
        N6SMP = false;
        N7LK = null;
      }
    } else box.push(b);
  });
  return box.length ? Object.assign(n6cards(box, smp), out) : out;
}
const n6mus = (id, on) => {
  if (!id.startsWith("m-")) return {};
  const k = id.slice(2),
    m = n4c().mus.filter(x => x !== k);
  return { mus: on ? m.concat(k) : m };
}; // Settings, Muscles, follows the cards

// Edit mode
let E6 = null; // open: { ids, el, drag, W }
function e6open() {
  if (E6) return true;
  const main = $("#main"),
    dg = $("#main .n4-dg");
  if (!dg || PAGE) return false;
  closeSheet();
  const top = dg.getBoundingClientRect().top - main.getBoundingClientRect().top + main.scrollTop,
    root = document.createElement("div");
  root.id = "e6";
  root.className = "n4";
  root.innerHTML =
    '<div class="e6-s"><div style="height:' +
    top +
    'px"></div><div class="n4-dg e6-g"></div></div><div class="e6-b"><button class="e6-gl" data-a="e6add" aria-label="Add a card">' +
    N6I.plus +
    '</button><button class="e6-gl e6-ok" data-a="e6done" aria-label="Done">' +
    N6I.tick +
    "</button></div>";
  // the minus he puts his finger on is the one that counts, also when the cards are still sliding; a double tap never takes the next card
  let dn = null,
    lt = null;
  root.addEventListener(
    "touchstart",
    e => {
      if (E6) E6.tt = Date.now();
      const x = e.touches.length === 1 && e.target.closest(".e6-x"),
        p = e.touches[0];
      dn = x ? { id: x.dataset.id, x: p.clientX, y: p.clientY } : null;
      if (dn && lt && Date.now() - lt.t < 450 && Math.hypot(dn.x - lt.x, dn.y - lt.y) < 24) dn.id = null;
    },
    { passive: true }
  );
  root.addEventListener(
    "touchend",
    e => {
      if (E6) E6.tt = Date.now();
      const d = dn,
        p = e.changedTouches[0];
      dn = null;
      if (!d) return;
      if (!d.id || Math.hypot(p.clientX - d.x, p.clientY - d.y) > 14) return;
      lt = { x: d.x, y: d.y, t: Date.now() };
      ACT.e6rm({ dataset: { id: d.id } });
    },
    { passive: false }
  );
  document.body.appendChild(root);
  E6 = { ids: n4c().dash.slice(), el: {}, drag: null, root, s: $(".e6-s", root), g: $(".e6-g", root), W: dg.clientWidth };
  e6fill();
  E6.s.scrollTop = main.scrollTop;
  void root.offsetHeight;
  root.classList.add("on");
  document.body.classList.add("e6on");
  setTimeout(() => {
    if (E6 && E6.root === root) document.body.classList.add("e6over");
  }, 260); // Home is not drawn under edit mode
  setTimeout(function pic() {
    if (!E6 || A6) return;
    if (E6.drag) return void setTimeout(pic, 700);
    n6mount();
    [...new Set(n6warm().innerHTML.match(/[rn]\d\/[\w-]+\.\w+/g))].forEach(u => {
      const i = new Image();
      i.src = u;
      if (i.decode) i.decode().catch(() => {});
    });
  }, 650); // the list and its pictures are ready before he presses +
  return true;
}

// one box per card. Boxes never change place in the page, they only slide, so a finger on one is never lost
function e6fill() {
  const need = E6.ids.filter(id => !E6.el[id]),
    home = {};
  need.forEach(id => {
    home[id] = n6homeCard(id);
  });
  const miss = need.filter(id => !home[id]),
    got = miss.length ? n6cards(miss) : {};
  Object.keys(E6.el).forEach(id => {
    if (!E6.ids.includes(id)) {
      const o = E6.el[id];
      delete E6.el[id];
      o.classList.add("bye");
      setTimeout(() => o.classList.add("gone"), 120);
      setTimeout(() => o.remove(), 260);
    }
  });
  need.forEach(id => {
    const o = document.createElement("div"),
      fx = n6fix(id);
    o.className = "e6-c " + (fx ? "fx" : "mv") + (N6BIG[id] ? " wd" : "");
    o.dataset.id = id;
    if (!fx) o.dataset.a = "e6tap";
    const d = Math.random();
    o.innerHTML =
      '<div class="e6-in" style="animation-delay:-' +
      (d * 0.25).toFixed(3) +
      "s,-" +
      ((d * 0.7) % 0.3).toFixed(3) +
      's">' +
      (home[id] || got[id] || "") +
      (fx ? "" : '<button class="e6-x" data-a="e6rm" data-id="' + id + '" aria-label="Hide ' + esc(n6name(id)) + '"></button>') +
      "</div>";
    E6.g.appendChild(o);
    E6.el[id] = o;
  });
  e6place(need);
}
function e6place(now) {
  const L = n6pack(E6.ids, E6.W);
  E6.L = L;
  E6.g.style.height = L.H + "px";
  E6.ids.forEach(id => {
    const o = E6.el[id],
      p = L[id];
    if (!o || !p) return;
    o.style.width = p.w + "px";
    o.style.height = p.h + "px";
    if (E6.drag && E6.drag.id === id) return;
    if (now && now.includes(id)) {
      o.style.transition = "none";
      o.style.transform = "translate3d(" + p.x + "px," + p.y + "px,0)";
      void o.offsetWidth;
      o.style.transition = "";
    } else o.style.transform = "translate3d(" + p.x + "px," + p.y + "px,0)";
  });
}
function e6save(more) {
  n4save(Object.assign({ dash: E6.ids.slice() }, more || {}));
}
function e6grab(id, x, y) {
  const o = E6 && E6.el[id];
  if (!o || n6fix(id) || E6.drag) return;
  const p = E6.L[id],
    g = E6.g.getBoundingClientRect();
  E6.drag = {
    id,
    dx: Math.max(0, Math.min(p.w, x - g.left - p.x)),
    dy: Math.max(0, Math.min(p.h, y - g.top - p.y)),
    x,
    y,
    from: E6.ids.join(),
    raf: 0,
    last: null,
  };
  o.classList.add("on");
  E6.root.classList.add("drag");
  haptic();
  e6tick();
}
function e6tick() {
  const D = E6 && E6.drag;
  if (!D) return;
  const s = E6.s,
    o = E6.el[D.id],
    sr = s.getBoundingClientRect(),
    t0 = sr.top + 128,
    b0 = sr.top + s.clientHeight - 104; // near the top or the bottom the page rolls along
  const v = D.y < t0 ? -Math.min(1, (t0 - D.y) / 90) : D.y > b0 ? Math.min(1, (D.y - b0) / 80) : 0;
  if (v) s.scrollTop += v * 13;
  const g = E6.g.getBoundingClientRect(),
    px = D.x - g.left,
    py = D.y - g.top;
  o.style.transform = "translate3d(" + (px - D.dx) + "px," + (py - D.dy) + "px,0)";
  // like Apple: the card his finger comes over makes room, and the others close up behind it
  const L = E6.L,
    own = L[D.id],
    over = p => px >= p.x && px <= p.x + p.w && py >= p.y && py <= p.y + p.h,
    hit = E6.ids.find(q => q !== D.id && !n6fix(q) && over(L[q])) || (py > L.H + 6 ? "end" : null);
  if (over(own)) D.last = null;
  else if (hit && hit !== D.last) {
    D.last = hit;
    const to = hit === "end" ? E6.ids.length - 1 : E6.ids.indexOf(hit),
      was = E6.ids.join();
    E6.ids = E6.ids.filter(q => q !== D.id);
    E6.ids.splice(to, 0, D.id);
    if (E6.ids.join() !== was) {
      e6place();
      if (navigator.vibrate) navigator.vibrate(4);
    }
  }
  D.raf = requestAnimationFrame(e6tick);
}
function e6drop() {
  const D = E6 && E6.drag;
  if (!D) return;
  cancelAnimationFrame(D.raf);
  E6.drag = null;
  const o = E6.el[D.id];
  o.classList.remove("on");
  o.classList.add("land");
  setTimeout(() => o.classList.remove("land"), 400);
  E6.root.classList.remove("drag");
  e6place();
  if (E6.ids.join() !== D.from) e6save();
  haptic();
}
ACT.n4edit = () => {
  if (N4PS) n4psClose();
  N4PSRET = null;
  if (PAGE || TAB !== "dashboard") {
    PAGE = null;
    STACK = [];
    TAB = "dashboard";
    render();
    setTimeout(e6open, 330);
  } else e6open();
  haptic();
};

// Home is drawn again under edit mode: its rings and bars stand still, they don't grow a second time (Apple's don't)
function n6quiet(f) {
  const h = document.documentElement,
    was = h.classList.contains("n4calm");
  h.classList.add("n4calm");
  try {
    f();
  } finally {
    if (!was) h.classList.remove("n4calm");
  }
  const m = $("#main");
  if (m && m.getAnimations)
    m.getAnimations({ subtree: true }).forEach(a => {
      try {
        const t = a.effect.getComputedTiming();
        if (t.iterations !== Infinity) a.finish();
      } catch (e) {}
    });
}
ACT.e6done = () => {
  if (!E6) return;
  e6drop();
  n6unmount();
  const R = E6.root,
    y = E6.s.scrollTop;
  E6 = null;
  haptic();
  n6quiet(render);
  $("#main").scrollTop = y;
  document.body.classList.remove("e6on", "e6over");
  R.classList.remove("on");
  R.classList.add("out");
  setTimeout(() => R.remove(), 300);
};
ACT.e6add = () => {
  if (!E6 || E6.drag) return;
  haptic();
  n6sheet();
};
ACT.e6tap = el => {
  if (!E6 || E6.drag || A6 || Date.now() - (E6.rm || 0) < 750) return; // while the cards are still closing up, a quick next tap is meant for a minus, not for the card under it
  haptic();
  n6sheet(el.dataset.id);
};
ACT.e6rm = el => {
  if (!E6 || E6.drag || (el.nodeType && Date.now() - (E6.tt || 0) < 900)) return;
  const id = el.dataset.id; // a finger is handled in e6open, this click is only for a mouse
  if (!E6.ids.includes(id)) return;
  haptic();
  E6.rm = Date.now();
  E6.ids = E6.ids.filter(x => x !== id);
  e6save(n6mus(id, false));
  e6fill();
};

// change Home without edit mode: the cards slide to their new places
function n6flip(f, fade) {
  // fade = the card that was swapped in place: it only comes up softly
  const R = {},
    all = () => [...document.querySelectorAll("#main .n4-dg > [data-cid]")];
  all().forEach(e => {
    R[e.dataset.cid] = e.getBoundingClientRect();
  });
  f();
  render();
  if (n6still()) return;
  all().forEach(e => {
    const a = R[e.dataset.cid],
      b = e.getBoundingClientRect();
    if (!e.animate) return;
    if (!a || e.dataset.cid === fade) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: "ease-out" });
    else if (Math.abs(a.left - b.left) + Math.abs(a.top - b.top) > 1)
      e.animate([{ transform: "translate(" + (a.left - b.left) + "px," + (a.top - b.top) + "px)" }, { transform: "none" }], {
        duration: 420,
        easing: "cubic-bezier(.32,.72,0,1)",
      });
  });
}

// Press and hold a card: it lifts, the rest goes dark, and Apple's small glass menu opens under it
let H6 = null; // { id, card, root, live, x, y }: live = the finger that opened it is still down
function e6hold(card, x, y) {
  const id = card.dataset.cid,
    fx = n6fix(id),
    r = card.getBoundingClientRect(),
    w = card.offsetWidth,
    h = card.offsetHeight,
    vh = innerHeight,
    W = Math.min(innerWidth, 600),
    L0 = (innerWidth - W) / 2,
    sat = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--sat")) || 47;
  const mw = 248,
    mh = 104,
    cx = r.left + r.width / 2,
    cy = r.top + r.height / 2,
    g = Math.min(1.145, (W - 33) / w, (vh - sat - mh - 60) / h),
    gw = w * g,
    gh = h * g,
    M = 16.5;
  haptic();
  if (navigator.vibrate) navigator.vibrate(12);
  const tx = Math.max(L0 + M, Math.min(L0 + W - M - gw, cx - gw / 2)) + gw / 2 - cx,
    ty = Math.max(sat + 8, Math.min(vh - 30 - mh - 16 - gh, cy - gh / 2)) + gh / 2 - cy;
  const left = cx + tx - gw / 2,
    bot = cy + ty + gh / 2,
    right = cx > innerWidth / 2 + 20 && w < W * 0.7,
    root = document.createElement("div"),
    mi = (a, ic, t, red) => '<button data-a="' + a + '"' + (red ? ' class="red"' : "") + ">" + ic + "<span>" + t + "</span></button>";
  root.id = "e6h";
  const k = card.cloneNode(true);
  k.classList.remove("n4-press", "n6-new");
  k.style.cssText = "";
  root.innerHTML =
    '<div class="e6-dm" data-a="e6hx"></div><div class="n4 n4-shc e6-hc" style="left:' +
    (cx - w / 2) +
    "px;top:" +
    (cy - h / 2) +
    "px;width:" +
    w +
    "px;height:" +
    h +
    "px;--dx:" +
    tx +
    "px;--dy:" +
    ty +
    "px;--g:" +
    g.toFixed(4) +
    '"><div class="n4-dg e6-one">' +
    n6plain(k.outerHTML) +
    "</div></div>" +
    '<div class="e6-mn" style="left:' +
    (w > W * 0.7 ? left + 55 : right ? left + gw - mw : left) +
    "px;top:" +
    (bot + 16) +
    "px;width:" +
    mw +
    "px;transform-origin:" +
    (right ? "70%" : "30%") +
    ' -8px">' +
    '<i class="e6-hl"></i>' +
    (fx
      ? (n7now() ? mi("n7resume", N7I.play, "Resume Score") : mi("e6hp", N7I.pause, "Pause Score")) + mi("e6hg", N7I.goal, "Change Goal")
      : mi("e6hc", N6I.pen, "Edit") + mi("e6hr", N6I.min, "Hide", 1)) +
    "</div>";
  document.body.appendChild(root);
  card.style.visibility = "hidden";
  H6 = { id, card, root, live: true, x, y };
  n7slide($(".e6-mn", root));
  void root.offsetHeight;
  root.classList.add("on");
  if (!fx)
    setTimeout(() => {
      if (H6 && H6.root === root) n6mount();
    }, 460);
}
function e6hEnd(then, fast) {
  const h = H6;
  if (!h) {
    if (then) then();
    return;
  }
  H6 = null;
  if (!A6)
    setTimeout(() => {
      if (!A6 && !E6 && !H6) n6unmount();
    }, 300);
  h.root.classList.remove("on");
  const end = () => {
    h.card.style.visibility = "";
    h.root.remove();
  };
  if (fast) {
    end();
    if (then) then();
  } else
    setTimeout(() => {
      end();
      if (then) then();
    }, 200);
}
ACT.e6hx = () => e6hEnd();
ACT.e6hc = () => {
  const id = H6 && H6.id;
  if (!id) return;
  haptic();
  n6sheet(id);
  e6hEnd();
}; // the list starts at once, while the menu is still going away

// a finger that slides over the menu lights up the row under it, and letting go picks that row, like Apple's
function n7slide(mn) {
  const hl = $(".e6-hl", mn),
    B = $$("button", mn);
  let from = null,
    at = -1;
  mn._at = y => {
    const r = mn.getBoundingClientRect(),
      i = y < r.top + 4 || y > r.bottom - 4 ? -1 : y < r.top + r.height / 2 ? 0 : 1;
    if (i === at) return;
    const was = at;
    at = i;
    if (i < 0) {
      hl.classList.remove("on");
      return;
    }
    if (was < 0) {
      hl.style.transition = "opacity .12s";
    }
    hl.style.transform = "translateY(" + i * 42 + "px)";
    void hl.offsetWidth;
    hl.style.transition = "";
    hl.classList.add("on");
    if (navigator.vibrate) navigator.vibrate(3);
  };
  mn._go = () => {
    const b = B[at];
    at = -1;
    hl.classList.remove("on");
    if (b) b.click();
  };
  mn.addEventListener(
    "touchstart",
    e => {
      from = e.touches[0].clientY;
      mn._at(from);
    },
    { passive: true }
  );
  mn.addEventListener(
    "touchmove",
    e => {
      const y = e.touches[0].clientY;
      if (from != null && Math.abs(y - from) > 6) mn._sl = 1;
      mn._at(y);
      if (e.cancelable) e.preventDefault();
    },
    { passive: false }
  );
  mn.addEventListener("touchend", e => {
    if (mn._sl) {
      mn._sl = 0;
      if (e.cancelable) e.preventDefault();
      mn._go();
    } else {
      at = -1;
    }
  }); // a plain tap stays a real tap
}
ACT.e6hr = () => {
  const id = H6 && H6.id;
  if (!id) return;
  haptic();
  e6hEnd(() => n6flip(() => n4save(Object.assign({ dash: n4c().dash.filter(x => x !== id) }, n6mus(id, false)))), true);
};

// One finger for all of it: hold on Home, hold and drag in edit mode
(function e6touch() {
  let t = null,
    x0 = 0,
    y0 = 0,
    el = null,
    eat = 0,
    last = 0;
  const off = () => {
    clearTimeout(t);
    t = null;
    if (el) el.classList.remove("n4-press");
    el = null;
  };
  const down = (T, x, y) => {
    off();
    if (!T.closest) return;
    x0 = x;
    y0 = y;
    if (E6) {
      const c = T.closest("#e6 .e6-c.mv");
      if (!c || A6 || T.closest(".e6-x") || E6.drag) return;
      t = setTimeout(() => {
        t = null;
        e6grab(c.dataset.id, x, y);
      }, 260);
      return;
    }
    const c = T.closest("#main .n4-dg > [data-cid]");
    if (!c || H6 || A6 || PAGE || SHEET || N4PS || $("#n4cal")) return;
    el = c;
    c.classList.add("n4-press");
    t = setTimeout(() => {
      t = null;
      const k = el;
      off();
      if (k && k.isConnected) e6hold(k, x, y);
    }, 450);
  };
  const move = (x, y, e) => {
    if (E6 && E6.drag) {
      E6.drag.x = x;
      E6.drag.y = y;
      if (e && e.cancelable) e.preventDefault();
      return;
    }
    if (H6 && H6.live) {
      if (e && e.cancelable) e.preventDefault();
      const h = H6,
        mn = $(".e6-mn", h.root);
      if (n6fix(h.id) && (h.sl || y - h.y > 14)) {
        h.sl = 1;
        mn._at(y);
        return;
      }
      if (Math.hypot(x - h.x, y - h.y) > 14) {
        h.live = false;
        eat = Date.now();
        e6hEnd(null, true);
        if (e6open() && !n6fix(h.id)) e6grab(h.id, x, y);
      }
      return;
    } // hold and pull: straight into edit mode
    if ((t || el) && Math.hypot(x - x0, y - y0) > 9) off();
  };
  const up = () => {
    off();
    if (E6 && E6.drag) {
      eat = Date.now();
      e6drop();
    }
    if (H6 && H6.live) {
      H6.live = false;
      eat = Date.now();
      if (H6.sl) $(".e6-mn", H6.root)._go();
    }
  };
  document.addEventListener(
    "touchstart",
    e => {
      last = Date.now();
      if (e.touches.length > 1) {
        up();
        return;
      }
      down(e.target, e.touches[0].clientX, e.touches[0].clientY);
    },
    { passive: true }
  );
  document.addEventListener(
    "touchmove",
    e => {
      last = Date.now();
      move(e.touches[0].clientX, e.touches[0].clientY, e);
    },
    { passive: false }
  );
  ["touchend", "touchcancel"].forEach(k =>
    document.addEventListener(k, () => {
      last = Date.now();
      up();
    })
  );
  document.addEventListener("mousedown", e => {
    if (e.button === 0 && Date.now() - last > 900) down(e.target, e.clientX, e.clientY);
  });
  document.addEventListener("mousemove", e => {
    if (Date.now() - last > 900) move(e.clientX, e.clientY, e);
  });
  document.addEventListener("mouseup", () => {
    if (Date.now() - last > 900) up();
  });
  // letting go after a hold or a drag is not a tap
  document.addEventListener(
    "click",
    e => {
      if (Date.now() - eat < 450 && e.target.closest && e.target.closest("#main,#e6 .e6-g,#e6h .e6-dm")) {
        e.stopPropagation();
        e.preventDefault();
      }
    },
    true
  );
  document.addEventListener("contextmenu", e => {
    if (e.target.closest && e.target.closest("#main .n4-dg > [data-cid],#e6,#e6h,#e6a")) e.preventDefault();
  });
  // the app is closed or put away in the middle: the card in his hand lands where it is, so nothing is ever half done
  const away = () => {
    off();
    if (E6 && E6.drag) e6drop();
    if (H6) e6hEnd(null, true);
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) away();
  });
  addEventListener("pagehide", away);
  addEventListener("resize", () => {
    if (!E6) return;
    const w = $("#main .n4-dg");
    if (w && w.clientWidth) {
      E6.W = w.clientWidth;
      e6place(E6.ids);
    }
  });
})();
