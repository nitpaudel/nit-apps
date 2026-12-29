// Edit mode on Home: the cards wobble, move, go away. And the small menu when he holds a card.

// Changing Home, exactly like Apple Fitness. Sizes, springs and timing are measured from
// his own screen recording (24 Dec, 11:35), so please don't invent here: hold a card = Edit and Hide; Edit = a sheet with the
// versions of that card; hold and pull = edit mode (+ on the left, tick on the right, wobbling cards with a minus);
// + = one long list, "Add a Card to Your Dashboard". The look: styles/edit-mode.css. Reading a saved layout: readLayout() in home/dashboard.js.
// The grid by numbers: two columns, 180 high, 10 between; Scale weight is two rows high. The first free half is always filled.
const WIDE_CARDS = { score: 180, scale: 370 };
function packCards(ids, W) {
  const hw = (W - 10) / 2,
    rows = [],
    out = {};
  ids.forEach(id => {
    const h = WIDE_CARDS[id];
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
const isFixedCard = id => FIXED_CARDS.includes(id);
const wantsNoMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const asPicture = h => h.replace(/<label class="hp"[^>]*><input[^>]*><\/label>/g, "").replace(/ data-(a|k|x|c|i)="[^"]*"/g, ""); // a picture of a card: nothing in it can be tapped
function cardName(id, c) {
  c = c || homeSettings();
  if (id.startsWith("m-")) return MUSCLE_NAMES[id.slice(2)];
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
let showSamples = false,
  drawingPictures = false; // showSamples: with example numbers where he has none. drawingPictures: a picture of a card, nothing moves in it
function cardPictures(ids, smp) {
  const out = {},
    box = document.createElement("div");
  syncDayRecords();
  drawingPictures = true;
  showSamples = !!smp;
  try {
    box.innerHTML = cardsHtml(ids, homeSettings());
  } finally {
    drawingPictures = showSamples = false;
  }
  box.querySelectorAll("[data-cid]").forEach(e => {
    const id = e.dataset.cid;
    if (smp) addSample(id, e);
    out[id] = asPicture(e.outerHTML);
  });
  return out;
}
function addSample(id, e) {
  const big = e.querySelector(".n4-big"),
    m = weightByDay();
  if (id === "sets" && big && big.textContent === "0") {
    e.querySelector(".n4-dcb").innerHTML =
      '<span class="n4-cs">This week</span>' + bigNumber(62) + weekBars((d, i) => [0, 18, 16, 0, 17, 11, 0][i]);
    e.dataset.smp = 1;
  }
  if (id === "weighin" && !Object.keys(m).length) e.dataset.smp = 1;
  if (id === "scale" && Object.keys(m).length < 2) {
    const P = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => [4 + i * 34.4, [150, 138, 142, 120, 108, 112, 90, 74, 70, 48][i]]);
    e.querySelector(".n4-scg").insertAdjacentHTML(
      "afterbegin",
      '<path d="' + smoothPath(P) + '" fill="none" stroke="var(--c)" stroke-width="2.3" stroke-linecap="round"/>'
    );
    e.dataset.smp = 1;
  }
}
const homeCardPicture = id => {
  const e = [...document.querySelectorAll("#main .n4-dg > [data-cid]")].find(x => x.dataset.cid === id);
  if (!e) return null;
  const k = e.cloneNode(true);
  k.style.visibility = "";
  k.classList.remove("e6-held", "n6-new");
  return asPicture(k.outerHTML);
};

// icons, drawn in a 44 box like Apple's glass buttons. The tick is measured from Apple's edit mode
const editIcon = d =>
  '<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  d +
  '"/></svg>';
const EDIT_ICONS = {
  plus: editIcon("M22 13.6v16.8M13.6 22h16.8"),
  x: editIcon("M14.2 14.2l15.6 15.6M29.8 14.2L14.2 29.8"),
  back: editIcon("M25.2 13.6L16.8 22l8.4 8.4"),
  tick: editIcon("M13.7 23.4L19.7 30.7L30.1 14.4"),
  pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M6.8 17.2L15.3 8.7"/><path d="M17.5 6.5l.02-.02" stroke-width="2.7"/></svg>',
  min: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><circle cx="12" cy="12" r="8.2"/><path d="M8.2 12h7.6"/></svg>',
  add: '<svg viewBox="0 0 20 20"><path fill="currentColor" fill-rule="evenodd" d="M10 1a9 9 0 1 1 0 18a9 9 0 0 1 0-18zM10 5.3a.95.95 0 0 0-.95.95v2.8h-2.8a.95.95 0 0 0 0 1.9h2.8v2.8a.95.95 0 0 0 1.9 0v-2.8h2.8a.95.95 0 0 0 0-1.9h-2.8v-2.8a.95.95 0 0 0-.95-.95z"/></svg>',
};

// The kinds of cards, each with its versions, in the order of the + list
// A version is a card id; "strength:<exercise>" is the Strength card of one lift.
const CARD_KINDS = [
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
    () => Object.keys(MUSCLE_NAMES).map(k => "m-" + k),
  ],
  [
    "str",
    "Strength",
    () => "See your newest personal record, or follow your best on one lift.",
    () =>
      ["records", "records:list"].concat(
        bestLifts()
          .slice(0, 8)
          .map(x => "strength:" + x),
        bestLifts().length ? [] : ["strength"]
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
    () => "See how long you slept last night. It fills in once your band is linked.",
    () => ["sleep", "bedtime", "stages"],
  ],
];
const baseCard = v => v.split(":")[0],
  lookOf = v => v.split(":")[1] || "",
  looksOf = b => b === "records" || b.startsWith("b-");
const cardsNow = () => (editing ? editing.ids : homeSettings().dash);
function isOnHome(v, c) {
  const b = baseCard(v);
  if (!cardsNow().includes(b)) return false;
  return b === "strength" ? !v.includes(":") || liftPoints(c) === v.slice(9) : !looksOf(b) || ((c.look || {})[b] || "") === lookOf(v);
}

// pictures of many versions at once
function versionPictures(vs, smp) {
  const c = homeSettings(),
    out = {},
    box = [];
  vs.forEach(v => {
    const b = baseCard(v);
    if (b === "strength" || looksOf(b)) {
      showSamples = !!smp;
      forcedLook = { [b]: b === "strength" ? "" : lookOf(v) };
      try {
        out[v] = asPicture(
          cardHtml(b, b === "strength" && v.includes(":") ? Object.assign({}, c, { lift: v.slice(9) }) : c).replace(
            /^(\s*<a\b)/,
            '$1 data-cid="' + b + '"'
          )
        );
      } finally {
        showSamples = false;
        forcedLook = null;
      }
    } else box.push(b);
  });
  return box.length ? Object.assign(cardPictures(box, smp), out) : out;
}
const muscleChange = (id, on) => {
  if (!id.startsWith("m-")) return {};
  const k = id.slice(2),
    m = homeSettings().mus.filter(x => x !== k);
  return { mus: on ? m.concat(k) : m };
}; // Settings, Muscles, follows the cards

// Edit mode works on a board: Home, or Summary on the Health tab (HEALTH_BOARD in health/order.js). The board says where its cards are, which
// ones stay where they are, how they are laid out, and where the order is saved
const HOME_BOARD = {
  tab: "dashboard",
  grid: "#main .n4-dg",
  held: "#main .n4-dg > [data-cid]",
  pull: 13,
  idOf: el => el.dataset.cid,
  width: grid => grid.clientWidth,
  ids: () => homeSettings().dash.slice(),
  fixed: isFixedCard,
  last: () => false,
  wide: id => WIDE_CARDS[id],
  name: id => cardName(id),
  pack: packCards,
  pictures(need) {
    const home = {};
    need.forEach(id => (home[id] = homeCardPicture(id)));
    const miss = need.filter(id => !home[id]);
    return Object.assign(home, miss.length ? cardPictures(miss) : {});
  },
  save: (ids, more) => saveHomeSettings(Object.assign({ dash: ids }, more || {})),
  hide: id => muscleChange(id, false),
  add: () => openCardSheet(),
  tap: id => openCardSheet(id),
  menu: [
    ["e6hc", "Edit"],
    ["e6hr", "Hide", 1],
  ],
  ready: () => readyThePlus(),
};
// the list and its pictures are ready before he presses +
function readyThePlus() {
  const E = editing;
  setTimeout(function pic() {
    if (editing !== E || cardSheet) return;
    if (E.drag || E.empty.length) return void setTimeout(pic, 700);
    mountCardSheet();
  }, 650);
}
let editing = null; // open: { B the board, ids, el, drag, W, gone: taken off this time }
// how he goes from one page to the other with edit mode on (ACT.tab): the old one stays on top until the new one stands
function carryEditMode(tab, go) {
  const old = editing,
    B = [HOME_BOARD, HEALTH_BOARD].find(b => b.tab === tab);
  dropCard();
  if (cardSheet) closeCardSheet();
  unmountCardSheet();
  tabScroll[TAB] = old.s.scrollTop;
  editing = null;
  go(() => {
    openEditMode(B);
    setTimeout(() => old.root.remove(), 200);
  });
}
function openEditMode(B = HOME_BOARD) {
  if (editing) return true;
  const main = $("#main"),
    dg = $(B.grid);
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
    EDIT_ICONS.plus +
    '</button><button class="e6-gl e6-ok" data-a="e6done" aria-label="Done">' +
    EDIT_ICONS.tick +
    "</button></div>";
  // the minus he puts his finger on is the one that counts, also when the cards are still sliding; a double tap never takes the next card
  let dn = null,
    lt = null;
  root.addEventListener(
    "touchstart",
    e => {
      if (editing) editing.tt = Date.now();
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
      if (editing) editing.tt = Date.now();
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
  editing = { B, ids: B.ids(), el: {}, drag: null, root, s: $(".e6-s", root), g: $(".e6-g", root), W: B.width(dg), gone: [] };
  fillEditGrid();
  editing.s.scrollTop = main.scrollTop;
  void root.offsetHeight;
  root.classList.add("on");
  fillFarCards();
  document.body.classList.add("e6on");
  setTimeout(() => {
    if (editing && editing.root === root) document.body.classList.add("e6over");
  }, 260); // Home is not drawn under edit mode
  B.ready();
  return true;
}

// one box per card. Boxes never change place in the page, they only slide, so a finger on one is never lost
function fillEditGrid() {
  const B = editing.B,
    need = editing.ids.filter(id => !editing.el[id]),
    L = B.pack(editing.ids, editing.W),
    y = $("#main").scrollTop - (editing.s.firstChild.offsetHeight || 0),
    seen = id => !B.slow || Object.keys(editing.el).length || (L[id].y + L[id].h > y - 60 && L[id].y < y + innerHeight + 60),
    got = B.pictures(need.filter(seen));
  editing.empty = need.filter(id => !seen(id));
  Object.keys(editing.el).forEach(id => {
    if (!editing.ids.includes(id)) {
      const o = editing.el[id];
      delete editing.el[id];
      o.classList.add("bye");
      setTimeout(() => o.classList.add("gone"), 120);
      setTimeout(() => o.remove(), 260);
    }
  });
  need.forEach(id => {
    const o = document.createElement("div"),
      fx = B.fixed(id);
    o.className = "e6-c " + (fx ? "fx" : "mv") + (B.wide(id) ? " wd" : "");
    o.dataset.id = id;
    if (!fx && B.tap) o.dataset.a = "e6tap";
    const d = Math.random();
    o.innerHTML =
      '<div class="e6-in" style="animation-delay:-' +
      (d * 0.25).toFixed(3) +
      "s,-" +
      ((d * 0.7) % 0.3).toFixed(3) +
      's">' +
      (got[id] || "") +
      (fx ? "" : '<button class="e6-x" data-a="e6rm" data-id="' + id + '" aria-label="Hide ' + esc(B.name(id)) + '"></button>') +
      "</div>";
    editing.g.appendChild(o);
    editing.el[id] = o;
    if (B.placed) B.placed(o);
  });
  placeEditCards(need);
}
// the pictures of the cards he doesn't see yet, two at a time, so edit mode itself opens at once
function fillFarCards() {
  const E = editing;
  setTimeout(function more() {
    if (editing !== E || !E.empty.length) return;
    const ids = E.empty.splice(0, 2),
      got = E.B.pictures(ids);
    ids.forEach(id => E.el[id] && E.el[id].firstChild.insertAdjacentHTML("afterbegin", got[id] || ""));
    setTimeout(more, 16);
  }, 60);
}
function placeEditCards(now) {
  const L = editing.B.pack(editing.ids, editing.W);
  editing.L = L;
  editing.g.style.height = L.H + "px";
  editing.ids.forEach(id => {
    const o = editing.el[id],
      p = L[id];
    if (!o || !p) return;
    o.style.width = p.w + "px";
    o.style.height = p.h + "px";
    if (editing.drag && editing.drag.id === id) return;
    if (now && now.includes(id)) {
      o.style.transition = "none";
      o.style.transform = "translate3d(" + p.x + "px," + p.y + "px,0)";
      void o.offsetWidth;
      o.style.transition = "";
    } else o.style.transform = "translate3d(" + p.x + "px," + p.y + "px,0)";
  });
}
function saveEditOrder(more) {
  editing.B.save(editing.ids.slice(), more);
}
function grabCard(id, x, y) {
  const o = editing && editing.el[id];
  if (!o || editing.B.fixed(id) || editing.drag) return;
  const p = editing.L[id],
    g = editing.g.getBoundingClientRect();
  editing.drag = {
    id,
    dx: Math.max(0, Math.min(p.w, x - g.left - p.x)),
    dy: Math.max(0, Math.min(p.h, y - g.top - p.y)),
    x,
    y,
    from: editing.ids.join(),
    raf: 0,
    last: null,
  };
  o.classList.add("on");
  editing.root.classList.add("drag");
  haptic();
  dragTick();
}
function dragTick() {
  const D = editing && editing.drag;
  if (!D) return;
  const s = editing.s,
    o = editing.el[D.id],
    sr = s.getBoundingClientRect(),
    t0 = sr.top + 128,
    b0 = sr.top + s.clientHeight - 104; // near the top or the bottom the page rolls along
  const v = D.y < t0 ? -Math.min(1, (t0 - D.y) / 90) : D.y > b0 ? Math.min(1, (D.y - b0) / 80) : 0;
  if (v) s.scrollTop += v * editing.B.pull;
  const g = editing.g.getBoundingClientRect(),
    px = D.x - g.left,
    py = D.y - g.top;
  o.style.transform = "translate3d(" + (px - D.dx) + "px," + (py - D.dy) + "px,0)";
  // like Apple: the card his finger comes over makes room, and the others close up behind it
  const L = editing.L,
    own = L[D.id],
    over = p => px >= p.x && px <= p.x + p.w && py >= p.y && py <= p.y + p.h,
    end = editing.ids.length - 1 - (editing.B.last(editing.ids[editing.ids.length - 1]) ? 1 : 0), // a card that is always last stays last
    hit =
      editing.ids.find(q => q !== D.id && !editing.B.fixed(q) && over(L[q])) ||
      (py > L[editing.ids[end]].y + L[editing.ids[end]].h + 6 ? "end" : null);
  if (over(own)) D.last = null;
  else if (hit && hit !== D.last) {
    D.last = hit;
    const to = hit === "end" ? end : editing.ids.indexOf(hit),
      was = editing.ids.join();
    editing.ids = editing.ids.filter(q => q !== D.id);
    editing.ids.splice(to, 0, D.id);
    if (editing.ids.join() !== was) {
      placeEditCards();
      if (navigator.vibrate) navigator.vibrate(4);
    }
  }
  D.raf = requestAnimationFrame(dragTick);
}
function dropCard() {
  const D = editing && editing.drag;
  if (!D) return;
  cancelAnimationFrame(D.raf);
  editing.drag = null;
  const o = editing.el[D.id];
  o.classList.remove("on");
  o.classList.add("land");
  setTimeout(() => o.classList.remove("land"), 400);
  editing.root.classList.remove("drag");
  placeEditCards();
  if (editing.ids.join() !== D.from) saveEditOrder();
  haptic();
}
ACT.n4edit = () => {
  if (profileViews) closeProfile();
  profileToReturnTo = null;
  if (PAGE || TAB !== "dashboard") {
    PAGE = null;
    pageStack = [];
    TAB = "dashboard";
    render();
    setTimeout(openEditMode, 330);
  } else openEditMode();
  haptic();
};

// Home is drawn again under edit mode: its rings and bars stand still, they don't grow a second time (Apple's don't)
function redrawHomeStill(f) {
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
  if (!editing) return;
  dropCard();
  if (cardSheet) unmountCardSheet();
  const R = editing.root,
    y = editing.s.scrollTop;
  editing = null;
  haptic();
  redrawHomeStill(render);
  $("#main").scrollTop = y;
  document.body.classList.remove("e6on", "e6over");
  R.classList.remove("on");
  R.classList.add("out");
  setTimeout(() => R.remove(), 300);
};
ACT.e6add = () => {
  if (!editing || editing.drag) return;
  haptic();
  editing.B.add();
};
ACT.e6tap = el => {
  if (!editing || editing.drag || cardSheet || Date.now() - (editing.rm || 0) < 750) return; // while the cards are still closing up, a quick next tap is meant for a minus, not for the card under it
  haptic();
  editing.B.tap(el.dataset.id);
};
ACT.e6rm = el => {
  if (!editing || editing.drag || (el.nodeType && Date.now() - (editing.tt || 0) < 900)) return;
  const id = el.dataset.id; // a finger is handled in openEditMode, this click is only for a mouse
  if (!editing.ids.includes(id)) return;
  haptic();
  editing.rm = Date.now();
  editing.ids = editing.ids.filter(x => x !== id);
  editing.gone.push(id);
  saveEditOrder(editing.B.hide(id));
  fillEditGrid();
};

// change Home without edit mode: the cards slide to their new places
function changeHomeCards(f, fade) {
  // fade = the card that was swapped in place: it only comes up softly
  const R = {},
    all = () => [...document.querySelectorAll("#main .n4-dg > [data-cid]")];
  all().forEach(e => {
    R[e.dataset.cid] = e.getBoundingClientRect();
  });
  f();
  render();
  if (wantsNoMotion()) return;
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

// Press and hold a card: it stays exactly where it is, all around it goes dark, and a small glass menu opens at it. The dark is one plain pane
// with an opening of the shape of the card, so nothing is copied, nothing moves and the menu stands at once
let holdMenu = null; // { id, card, root, live, x, y }: live = the finger that opened it is still down
const boardOf = card => (card.dataset.hp ? HEALTH_BOARD : HOME_BOARD);
function openingFor(x, y, w, h) {
  const r = 27,
    k = 4.3; // the corner of a card, as in styles/dashboard.css
  return (
    "M-9-9H9999V9999H-9ZM" +
    [x + r, y].join(" ") +
    "H" +
    (x + w - r) +
    "C" +
    [x + w - k, y, x + w, y + k, x + w, y + r].join(" ") +
    "V" +
    (y + h - r) +
    "C" +
    [x + w, y + h - k, x + w - k, y + h, x + w - r, y + h].join(" ") +
    "H" +
    (x + r) +
    "C" +
    [x + k, y + h, x, y + h - k, x, y + h - r].join(" ") +
    "V" +
    (y + r) +
    "C" +
    [x, y + k, x + k, y, x + r, y].join(" ") +
    "Z"
  );
}
function openHoldMenu(card, x, y) {
  const B = boardOf(card),
    id = B.idOf(card),
    fx = B.fixed(id),
    vh = innerHeight,
    W = Math.min(innerWidth, 600),
    L0 = (innerWidth - W) / 2,
    sat = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--sat")) || 47,
    mw = 248,
    mh = 104,
    root = document.createElement("div"),
    mi = (a, ic, t, red) => '<button data-a="' + a + '"' + (red ? ' class="red"' : "") + ">" + ic + "<span>" + t + "</span></button>";
  card.classList.add("e6-held"); // a card under a finger is pressed in a little: this one stands still
  const r = card.getBoundingClientRect(),
    right = r.left + r.width / 2 > innerWidth / 2 + 20 && r.width < W * 0.7,
    left = Math.max(L0 + 16, Math.min(L0 + W - 16 - mw, right ? r.right - mw : r.width > W * 0.7 ? r.left + (r.width - mw) / 2 : r.left)),
    low = vh - 34 - mh, // as low as the menu may stand
    under = r.bottom + 12 <= low,
    over = !under && r.top - 12 - mh >= sat,
    top = under ? r.bottom + 12 : over ? r.top - 12 - mh : low;
  haptic();
  if (navigator.vibrate) navigator.vibrate(12);
  root.id = "e6h";
  root.innerHTML =
    '<div class="e6-dm" data-a="e6hx" style="clip-path:path(evenodd,\'' +
    openingFor(r.left, r.top, r.width, r.height) +
    '\')"></div><div class="e6-ht" data-a="e6hx"></div><div class="e6-mn" style="left:' +
    left +
    "px;top:" +
    top +
    "px;width:" +
    mw +
    "px;transform-origin:" +
    (right ? "70%" : "30%") +
    (over ? " 108%" : " -8%") +
    '"><i class="e6-hl"></i>' +
    (fx
      ? (currentPause() ? mi("n7resume", PAUSE_ICONS.play, "Resume Score") : mi("e6hp", PAUSE_ICONS.pause, "Pause Score")) +
        mi("e6hg", PAUSE_ICONS.goal, "Change Goal")
      : B.menu.map(m => mi(m[0], m[0] === "e6hr" ? EDIT_ICONS.min : EDIT_ICONS.pen, m[1], m[2])).join("")) +
    "</div>";
  document.body.appendChild(root);
  document.body.classList.add("e6hold");
  holdMenu = { B, id, card, root, live: true, x, y };
  pickBySliding($(".e6-mn", root));
  void root.offsetHeight;
  root.classList.add("on");
  if (!fx && B === HOME_BOARD)
    setTimeout(() => {
      if (holdMenu && holdMenu.root === root) mountCardSheet();
    }, 220); // the list behind Edit is put together once the menu stands
}
function closeHoldMenu(then) {
  const h = holdMenu;
  if (h) {
    holdMenu = null;
    if (!cardSheet)
      setTimeout(() => {
        if (!cardSheet && !editing && !holdMenu) unmountCardSheet();
      }, 300);
    h.root.classList.remove("on");
    document.body.classList.remove("e6hold");
    h.card.classList.remove("e6-held");
    setTimeout(() => h.root.remove(), 160);
  }
  if (then) then(); // what he picked starts at once, while the menu is still going away
}
ACT.e6hx = () => closeHoldMenu();
ACT.e6hc = () => {
  const id = holdMenu && holdMenu.id;
  if (!id) return;
  haptic();
  openCardSheet(id);
  closeHoldMenu();
};

// a finger that slides over the menu lights up the row under it, and letting go picks that row, like Apple's
function pickBySliding(mn) {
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
  const id = holdMenu && holdMenu.id;
  if (!id) return;
  haptic();
  if (holdMenu.B !== HOME_BOARD) return closeHoldMenu(() => hideHealthCard(id));
  closeHoldMenu(() =>
    changeHomeCards(() => saveHomeSettings(Object.assign({ dash: homeSettings().dash.filter(x => x !== id) }, muscleChange(id, false))))
  );
};

// One finger for all of it: hold on Home, hold and drag in edit mode
(function e6touch() {
  let t = null,
    x0 = 0,
    y0 = 0,
    el = null,
    eat = 0,
    touched = 0,
    last = 0;
  const off = () => {
    clearTimeout(t);
    t = null;
    el = null;
  };
  const down = (T, x, y) => {
    off();
    if (!T.closest) return;
    x0 = x;
    y0 = y;
    if (editing) {
      const c = T.closest("#e6 .e6-c.mv");
      if (!c || cardSheet || T.closest(".e6-x") || editing.drag) return;
      t = setTimeout(() => {
        t = null;
        grabCard(c.dataset.id, x, y);
      }, 200);
      return;
    }
    let c = T.closest(HOME_BOARD.held) || T.closest(HEALTH_BOARD.held);
    if (c && c.dataset.hp && (HEALTH_BOARD.fixed(c.dataset.hp) || daySlide)) c = null; // the circles and his band have no menu
    if (!c || holdMenu || cardSheet || PAGE || openSheetName || profileViews || $("#n4cal")) return;
    el = c;
    t = setTimeout(() => {
      t = null;
      const k = el;
      off();
      if (k && k.isConnected) openHoldMenu(k, x, y);
    }, 320);
  };
  const move = (x, y, e) => {
    if (editing && editing.drag) {
      editing.drag.x = x;
      editing.drag.y = y;
      if (e && e.cancelable) e.preventDefault();
      return;
    }
    if (holdMenu && holdMenu.live) {
      if (e && e.cancelable) e.preventDefault();
      const h = holdMenu,
        mn = $(".e6-mn", h.root);
      if (h.B.fixed(h.id) && (h.sl || Math.abs(y - h.y) > 14)) {
        h.sl = 1;
        mn._at(y);
        return;
      }
      if (Math.hypot(x - h.x, y - h.y) > 14) {
        h.live = false;
        eat = Date.now();
        closeHoldMenu();
        if (openEditMode(h.B) && !h.B.fixed(h.id)) grabCard(h.id, x, y);
      }
      return;
    } // hold and pull: straight into edit mode
    if ((t || el) && Math.hypot(x - x0, y - y0) > 9) off();
  };
  const up = () => {
    off();
    if (editing && editing.drag) {
      eat = Date.now();
      dropCard();
    }
    if (holdMenu && holdMenu.live) {
      holdMenu.live = false;
      eat = Date.now();
      if (holdMenu.sl) $(".e6-mn", holdMenu.root)._go();
    }
  };
  document.addEventListener(
    "touchstart",
    e => {
      last = touched = Date.now();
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
      if (Date.now() - eat > 450 || !e.target.closest) return;
      // the menu stays when he lets go, whatever stands under his finger. A new tap on it always counts
      if (e.target.closest("#main,#e6 .e6-g") || (e.isTrusted && eat >= touched && e.target.closest("#e6h"))) {
        e.stopPropagation();
        e.preventDefault();
      }
    },
    true
  );
  document.addEventListener("contextmenu", e => {
    if (e.target.closest && e.target.closest("#main .n4-dg > [data-cid],#main .h-tab > [data-hp],#e6,#e6h,#e6a")) e.preventDefault();
  });
  // the app is closed or put away in the middle: the card in his hand lands where it is, so nothing is ever half done
  const away = () => {
    off();
    if (editing && editing.drag) dropCard();
    if (holdMenu) closeHoldMenu();
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) away();
  });
  addEventListener("pagehide", away);
  addEventListener("resize", () => {
    if (!editing) return;
    const w = $(editing.B.grid);
    if (w && w.clientWidth) {
      editing.W = editing.B.width(w);
      placeEditCards(editing.ids);
    }
  });
})();
