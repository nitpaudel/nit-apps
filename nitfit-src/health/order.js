// His own order of the cards on Summary. Press and hold a card and it moves like on Home (home/edit-mode.js does the touch, the wobble and
// the menu; HEALTH_BOARD tells it what is different here). Saved in his settings as { ids: the order, off: the hidden ones }. Home's order
// is another setting and is never touched. The three circles stay on top.

const HEALTH_FIXED = ["rings"];
const HEALTH_NAMES = {
  sleep: "Sleep",
  heart: "Heart rate",
  steps: "Steps",
  bed: "Bedtimes",
  nap: "Naps",
  energy: "Energy",
  hrv: "HRV",
  kcal: "Calories",
  stress: "Stress",
  load: "Training balance",
  ox: "Blood oxygen",
  zones: "Heart zones",
  rest: "Resting heart",
  still: "Time sitting",
  vo2: "Fitness",
  breath: "Breathing",
  wos: "Workouts",
  skin: "Skin temperature",
};
const healthSaved = () => {
  const h = homeSettings().health,
    known = L => (Array.isArray(L) ? L.filter((x, i) => HEALTH_NAMES[x] && L.indexOf(x) === i) : []);
  return { ids: known(h.ids), off: known(h.off) };
};
// the cards he sees, in his order. A card that is newer than what he saved comes after the one it stands behind in the usual order
function healthOrder() {
  const s = healthSaved(),
    all = HEALTH_CARDS.map(c => c[0]).filter(id => HEALTH_NAMES[id] && !bandLacks(id));
  if (!s.ids.length && !s.off.length) return all;
  const out = s.ids.filter(id => !s.off.includes(id) && !bandLacks(id));
  all.forEach((id, i) => {
    if (out.includes(id) || s.off.includes(id)) return;
    const before = all
      .slice(0, i)
      .reverse()
      .find(x => out.includes(x));
    out.splice(before ? out.indexOf(before) + 1 : 0, 0, id);
  });
  return out;
}
const healthHidden = () => {
  const on = healthOrder();
  return Object.keys(HEALTH_NAMES).filter(id => !on.includes(id) && !bandLacks(id));
};
function saveHealthOrder(ids) {
  const on = ids.filter(id => HEALTH_NAMES[id]),
    was = healthSaved().off;
  saveHomeSettings({
    health: { ids: on, off: Object.keys(HEALTH_NAMES).filter(id => !on.includes(id) && (!bandLacks(id) || was.includes(id))) },
  });
}
// a copy of a card whose colours have names of their own, or it would borrow them from the card it was copied from
let copyCount = 0;
function cardCopy(html) {
  const names = new Set(),
    more = "c" + (++copyCount % 97);
  return asPicture(
    html
      .replace(/url\((&quot;|")?#([\w-]+)(&quot;|")?\)/g, (_, a, id) => (names.add(id), "url(#" + id + more + ")"))
      .replace(/ id="([\w-]+)"/g, (t, id) => (names.has(id) ? ' id="' + id + more + '"' : t))
  );
}
const healthCardHtml = id => {
  const d = newestBandDay(),
    c = HEALTH_CARDS.find(x => x[0] === id);
  return c && bandDay(d) ? c[1](d) : "";
};
const healthCardOn = id => $('#main .h-tab > [data-hp="' + id + '"]');

const HEALTH_BOARD = {
  tab: "levels",
  grid: "#main .h-tab",
  held: "#main .h-tab > [data-hp]",
  slow: true, // big drawings: the ones he sees come first (fillFarCards)
  pull: 21, // the page is long, so it rolls quicker than Home while he carries a card
  idOf: el => el.dataset.hp,
  width: grid => grid.firstElementChild.offsetWidth,
  // only cards that stand on the page: one without a number has nothing to show or to move
  ids: () => ["rings"].concat(healthOrder().filter(id => healthCardOn(id) && healthCardOn(id).offsetHeight)),
  fixed: id => HEALTH_FIXED.includes(id),
  last: () => false,
  wide: () => true,
  name: id => HEALTH_NAMES[id] || "Card",
  // one column. Each card is as high as it is on the page
  pack(ids, W) {
    const out = {};
    let y = 0;
    ids.forEach(id => {
      const h = (HEALTH_BOARD.high[id] = (healthCardOn(id) || {}).offsetHeight || HEALTH_BOARD.high[id] || 200);
      out[id] = { x: 0, y, w: W, h };
      y += h + 10; // the gap of .h-tab
    });
    out.H = Math.max(0, y - 10);
    return out;
  },
  high: {},
  pictures(need) {
    const out = {};
    need.forEach(id => {
      const on = healthCardOn(id);
      out[id] = '<div class="still h-pic">' + cardCopy(on ? on.innerHTML : healthCardHtml(id)) + "</div>";
      if (!on) {
        const t = document.createElement("div");
        t.className = "n4 h-measure";
        t.style.width = editing.W + "px";
        t.innerHTML = out[id];
        document.body.appendChild(t);
        HEALTH_BOARD.high[id] = t.offsetHeight;
        t.remove();
      }
    });
    return out;
  },
  save: ids => {
    // a card without a number isn't on the board: it keeps its place in the saved order
    const seen = ids.filter(id => HEALTH_NAMES[id]),
      away = healthOrder().filter(id => !seen.includes(id) && !(editing && editing.gone.includes(id)) && !healthCardOn(id));
    saveHealthOrder(seen.concat(away));
  },
  hide: () => ({}),
  add: () => openCardSheet(),
  tap: null,
  menu: [
    ["e6hm", "Move cards"],
    ["e6hr", "Hide", 1],
  ],
  ready: () => readyThePlus(),
  // these cards are big: the ones far away from what he sees are not drawn and don't wobble
  placed(o) {
    if (!editing.eye)
      editing.eye = new IntersectionObserver(L => L.forEach(e => e.target.classList.toggle("far", !e.isIntersecting)), {
        root: editing.s,
        rootMargin: "500px 0px",
      });
    editing.eye.observe(o);
  },
};
ACT.healthEdit = () => openEditMode(HEALTH_BOARD);
ACT.e6hm = () => {
  if (!holdMenu) return;
  haptic();
  closeHoldMenu(() => openEditMode(HEALTH_BOARD));
};
// hidden from the small menu: the others close up
function hideHealthCard(id) {
  const box = $("#main .h-tab"),
    at = () => {
      const o = {};
      $$("[data-hp]", box).forEach(e => (o[e.dataset.hp] = e.getBoundingClientRect().top));
      return o;
    },
    was = at();
  saveHealthOrder(healthOrder().filter(x => x !== id));
  const el = healthCardOn(id);
  if (el) el.remove();
  delete healthShown[id];
  if (wantsNoMotion()) return;
  const now = at();
  $$("[data-hp]", box).forEach(e => {
    const dy = was[e.dataset.hp] - now[e.dataset.hp];
    if (Math.abs(dy) > 1 && e.getBoundingClientRect().top < innerHeight + 60)
      e.animate([{ transform: "translateY(" + dy + "px)" }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.32,.72,0,1)" });
  });
}
// The sheet behind the plus is the one of Home (home/card-list.js): the cards by kind, each kind a circle of real cards he can turn
const HEALTH_KINDS = [
  [
    "hsleep",
    "Sleep",
    "See how you slept, when you went to bed, your naps, and your breathing at night.",
    ["sleep", "bed", "nap", "breath"],
  ],
  ["hheart", "Heart", "Follow your heart through the day, at rest, and in every workout.", ["heart", "zones", "rest", "hrv"]],
  ["hmove", "Moving", "See your steps, your calories, your workouts, and how long you sat.", ["steps", "wos", "kcal", "still"]],
  ["hbody", "Body", "Keep an eye on your energy, stress, skin temperature and blood oxygen.", ["energy", "stress", "skin", "ox"]],
  ["hfit", "Fitness", "See how fit you are, and if your training is too much or too little.", ["vo2", "load"]],
].map(k => [k[0], k[1], () => k[2], () => k[3].filter(id => healthPicture(id))]);
let healthPictures = {}; // made once for a day
function healthPicture(id) {
  const d = newestBandDay() + bandSource().band;
  if (healthPictures.d !== d) healthPictures = { d };
  if (healthPictures[id] == null) healthPictures[id] = healthCardHtml(id);
  return healthPictures[id];
}
const HEALTH_SHELF = {
  title: ["Add a Card to", "Your Summary"],
  kinds: HEALTH_KINDS,
  pictures: K => Object.fromEntries(K[3]().map(id => [id, '<div class="still h-pic">' + cardCopy(healthPicture(id)) + "</div>"])),
  row: (id, P) => '<div class="n4-dg e6-one wd' + (/ h-small/.test(healthPicture(id)) ? " hs" : "") + '">' + P[id] + "</div>",
  // a card that is not on Summary stands in front of its circle
  front: ids =>
    Math.max(
      0,
      ids.findIndex(id => !editing.ids.includes(id))
    ),
  key: () => newestBandDay() + editing.ids.slice().sort().join(),
  made: () => (HEALTH_SHELF.v && HEALTH_SHELF.of === HEALTH_SHELF.key() ? HEALTH_SHELF.v : null),
  keep: v => ((HEALTH_SHELF.of = HEALTH_SHELF.key()), (HEALTH_SHELF.v = v)),
  on: id => editing.ids.includes(id),
  put(id) {
    haptic();
    closeCardSheet(() => {
      if (!editing || editing.ids.includes(id)) return;
      editing.ids.push(id);
      editing.gone = editing.gone.filter(x => x !== id);
      fillEditGrid();
      saveEditOrder();
      const p = editing.L[id];
      setTimeout(() => {
        if (editing)
          editing.s.scrollTo({ top: editing.g.offsetTop + p.y - innerHeight * 0.3, behavior: wantsNoMotion() ? "auto" : "smooth" });
      }, 120);
    });
  },
};
HEALTH_BOARD.shelf = HEALTH_SHELF;
