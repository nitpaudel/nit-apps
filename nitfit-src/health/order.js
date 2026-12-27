// His own order of the cards on Summary. Press and hold a card and it moves like on Home (home/edit-mode.js does the touch, the wobble and
// the menu; HEALTH_BOARD tells it what is different here). Saved in his settings as { ids: the order, off: the hidden ones }. Home's order
// is another setting and is never touched. The three circles stay on top, his band stays at the end.

const HEALTH_FIXED = ["rings", "band"];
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
    all = HEALTH_CARDS.map(c => c[0]).filter(id => HEALTH_NAMES[id]);
  if (!s.ids.length && !s.off.length) return all;
  const out = s.ids.filter(id => !s.off.includes(id));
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
  return Object.keys(HEALTH_NAMES).filter(id => !on.includes(id));
};
function saveHealthOrder(ids) {
  const on = ids.filter(id => HEALTH_NAMES[id]);
  saveHomeSettings({ health: { ids: on, off: Object.keys(HEALTH_NAMES).filter(id => !on.includes(id)) } });
  showHiddenLine();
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
  pull: 21, // the page is long, so it rolls quicker than Home while he carries a card
  idOf: el => el.dataset.hp,
  width: grid => grid.firstElementChild.offsetWidth,
  // only cards that stand on the page: one without a number has nothing to show or to move
  ids: () =>
    ["rings"].concat(
      healthOrder().filter(id => healthCardOn(id) && healthCardOn(id).offsetHeight),
      "band"
    ),
  fixed: id => HEALTH_FIXED.includes(id),
  last: id => id === "band",
  wide: () => true,
  name: id => HEALTH_NAMES[id] || "Card",
  // one column. Each card is as high as it is on the page
  pack(ids, W) {
    const out = {};
    let y = 0;
    ids.forEach(id => {
      const h = (HEALTH_BOARD.high[id] = (healthCardOn(id) || {}).offsetHeight || HEALTH_BOARD.high[id] || 200);
      out[id] = { x: 0, y, w: W, h };
      y += h + 14;
    });
    out.H = Math.max(0, y - 14);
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
  add: () => openHealthCards(),
  tap: null,
  menu: [
    ["e6hm", "Move cards"],
    ["e6hr", "Hide", 1],
  ],
  ready: () => {},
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
  closeHoldMenu(() => openEditMode(HEALTH_BOARD), true);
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
// the list behind the plus: the hidden cards, each as a small picture of itself
function openHealthCards() {
  const L = healthHidden().filter(id => healthCardHtml(id));
  openPickSheet(
    "Add a card",
    "",
    L.length
      ? '<div class="h-adds">' +
          L.map(
            id =>
              '<button class="n4-card" data-a="healthAdd" data-id="' +
              id +
              '"><div class="h-mini"><div class="still">' +
              cardCopy(healthCardHtml(id)) +
              "</div></div><b>" +
              HEALTH_NAMES[id] +
              "</b><i>" +
              EDIT_ICONS.add +
              "</i></button>"
          ).join("") +
          "</div>"
      : '<p class="h-allon">All your cards are on Summary</p>'
  );
}
ACT.healthAdd = el => {
  const id = el.dataset.id;
  if (!editing || editing.ids.includes(id)) return;
  haptic();
  closeSheet();
  editing.ids.splice(editing.ids.length - 1, 0, id);
  editing.gone = editing.gone.filter(x => x !== id);
  fillEditGrid();
  saveEditOrder();
  const p = editing.L[id];
  setTimeout(() => {
    if (editing) editing.s.scrollTo({ top: editing.g.offsetTop + p.y - innerHeight * 0.3, behavior: wantsNoMotion() ? "auto" : "smooth" });
  }, 120);
};
