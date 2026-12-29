// The Health tab: Summary. Three circles on top, then one tall card for each big thing, each with its own kind of graph.

// ---------- The three circles ----------
// a thick ring with its own dark track. The colour grows along it, and its tip lies over the start with a small shadow
// mark: a fine line in the ring at that number, and a little glow up to it (Strain: the level of today)
const healthRing = (id, v, name, mark) =>
  '<a class="h-r h-r-' +
  id +
  '" data-a="healthOpen" data-k="' +
  id +
  '"><div class="h-ring" style="--p:' +
  Math.max(v, 1) +
  '"><i class="t"></i>' +
  (mark ? '<i class="g" style="--m:' + mark + '"></i>' : "") +
  '<i class="a"></i><i class="s"></i>' +
  (v > 100 ? '<i class="o"></i>' : "") + // over 100 it goes on over its own start
  '<i class="e"></i>' +
  (mark ? '<i class="m" style="--m:' + mark + '"></i>' : "") +
  "<b>" +
  v +
  "</b></div><span>" +
  name +
  "</span></a>";
const ringsCard = d => {
  const r = bandDay(d),
    s = readiness(d);
  return (
    '<div class="n4-card h-rings">' +
    healthRing("sleep", sleepScore(r, d), "Sleep") +
    (s ? healthRing("ready", s.score, "Recovery") : "") +
    healthRing("strain", strainOf(r), "Strain", strainLevel(d)) +
    "</div>"
  );
};

// ---------- A card ----------
const SMALL_CARDS = ["bed", "kcal", "rest", "ox"];
const healthCard = (id, title, value, unit, body, small) =>
  '<a class="n4-card h-card h-c-' +
  id +
  (small || SMALL_CARDS.includes(id) ? " h-small" : "") +
  '" data-a="healthOpen" data-k="' +
  id +
  '"><b class="n4-ct">' +
  title +
  "</b>" +
  CARD_ARROW +
  '<strong class="h-n">' +
  value +
  (unit ? "<small" + (unit.length > 3 ? ' class="far"' : "") + ">" + unit + "</small>" : "") +
  "</strong>" +
  body +
  "</a>";
ACT.healthOpen = el => {
  const k = "n4b_" + el.dataset.k;
  if (!HOME_PAGES[k]) return;
  freshCard(el.closest && el.closest("[data-hp]")); // the card says what its page says, also after he comes back
  const st = graphState(k);
  st.r = "D"; // a page opens on its newest day
  st.pick = null;
  openPage({ kind: k });
};

// no two neighbours look alike
const HEALTH_CARDS = [
  ["rings", ringsCard],
  ["sleep", sleepCard],
  ["heart", heartCard],
  ["steps", stepsCard],
  ["bed", bedCard],
  ["nap", napCard],
  ["energy", energyCard],
  ["hrv", hrvCard],
  ["kcal", kcalCard],
  ["stress", stressCard],
  ["load", balanceCard],
  ["ox", oxCard],
  ["zones", zonesCard],
  ["rest", restCard],
  ["still", stillCard],
  ["vo2", vo2Card],
  ["breath", breathCard],
  ["wos", wosCard],
  ["skin", skinCard],
];
// in his own order, with the circles first
const healthCardsNow = () => {
  const card = id => HEALTH_CARDS.find(c => c[0] === id);
  return [card("rings")].concat(healthOrder().map(card));
};
// the cards that take a moment the first time are worked out before the page is built, one at a time. true: there was one to do
const SLOW_CARDS = ["rings", "ox", "vo2", "wos"];
function readyHealth() {
  const id = SLOW_CARDS.shift(),
    d = newestBandDay();
  if (id && bandDay(d)) HEALTH_CARDS.find(c => c[0] === id)[1](d);
  return !!id;
}
let healthShown = {}; // what stands on the page, by name
// a year of days takes a moment to make: a few at a time in quiet moments, so the first tap on Y is as quick as the next
let yearReady = false;
function readyTheYear(i) {
  if (i > 400) return readyMenu();
  const busy = TAB !== "levels" || document.hidden || healthGlide || Date.now() - lastTouch < 400;
  if (!busy) for (let j = 0; j < 4; j++) bandDay(shiftDay(TODAY, -i - j));
  setTimeout(() => readyTheYear(busy ? i : i + 4), busy ? 500 : 24);
}
function healthTabHtml() {
  const d = newestBandDay();
  if (!yearReady) {
    yearReady = true;
    setTimeout(() => readyTheYear(28), 1200);
  }
  healthShown = {};
  return wrapHomePage(
    "n4health",
    '<i class="h-sky-up"></i><div class="h-sky"></div><div class="n4-dhead"><h1 class="n4-lt">Summary</h1>' +
      HEALTH_MENU_BUTTON +
      '</div><div class="n4-dpad h-tab">' +
      (bandDay(d)
        ? healthCardsHtml(d)
        : '<div class="n4-card h-none"><b class="n4-ct">' +
          (bandOn() && !bandLink().trouble ? "Bringing in your numbers" : "No numbers yet") +
          "</b></div>") +
      "</div>"
  );
}
let cardsOf = ""; // whose numbers they are, and which cards stand there
const cardsKey = () =>
  bandIsExample() +
  healthCardsNow()
    .map(c => c[0])
    .join();
const healthCardsHtml = d => {
  cardsOf = cardsKey();
  return healthCardsNow()
    .map(c => '<div data-hp="' + c[0] + '">' + (healthShown[c[0]] = c[1](d)) + "</div>")
    .join("");
};

// one card with its newest numbers, swapped only if they changed
function freshCard(el) {
  const d = newestBandDay(),
    c = el && HEALTH_CARDS.find(x => x[0] === el.dataset.hp),
    h = c && bandDay(d) ? c[1](d) : "";
  if (!c || h === healthShown[c[0]]) return;
  el.classList.add("still");
  el.innerHTML = healthShown[c[0]] = h;
}
// Once a minute, while the app is open and no finger is on it: is there something newer? Only what changed is swapped, where it stands
function freshenHealth() {
  const box = TAB === "levels" && !PAGE && $("#main .h-tab");
  if (!box || document.hidden || openSheetName || healthGlide || editing || holdMenu || Date.now() - lastTouch < 1500) return;
  $$("[data-hp]", box).forEach(freshCard);
}

// ---------- The icon in the bar ----------
// It lives: the ring round the heart is his energy. Full in the morning, it runs out through the day, and the heart gets a little smaller with
// it. Without a number for energy it stays full
let energyShown = null;
function showEnergyOnTab() {
  const d = bandDay(newestBandDay()),
    e = d && energyNow(d),
    v = e == null ? 100 : Math.round(between(e, 3, 100) / 3) * 3; // small steps: the bar makes new pictures of its icons for each one
  if (v === energyShown || healthGlide || tabGlass.run) return;
  energyShown = v;
  $$("#tabs .en-r").forEach(c => c.setAttribute("stroke-dasharray", twoDigits(Math.min(59.7, (v / 100) * 59.7)) + " 99"));
  $$("#tabs .en-h").forEach(g =>
    g.setAttribute("transform", "translate(12 12.3) scale(" + twoDigits(0.78 + 0.22 * (v / 100)) + ") translate(-12 -12.3)")
  );
  $$('#tabs [data-tab="levels"]').forEach(b => (b.dataset.look = v)); // tells the glass bar that this icon changed (app/liquid-glass.js)
}
// His own band brought something in, was connected or let go. Never under a finger: then it waits for a quiet moment
let bandNews = 0;
function showBandNews() {
  clearTimeout(bandNews);
  const busy = healthGlide || editing || holdMenu || (Date.now() - lastTouch < 700 && !profileViews);
  if (document.hidden || busy) return void (bandNews = setTimeout(showBandNews, 600));
  bandNews = 0;
  showEnergyOnTab();
  if (TAB !== "levels") return;
  const id = PAGE && /^n4b_/.test(PAGE.kind) && PAGE.kind.slice(4),
    box = $("#main .h-tab"),
    d = newestBandDay();
  // an open page: only a day can get something new while he looks at it
  if (HEALTH_PAGES[id] && graphState(PAGE.kind).r === "D") {
    const L = HEALTH_PAGES[id] && healthRange(id, "D", PAGE.day);
    if (L.html !== HOME_PAGES[PAGE.kind].i.ranges.D.html) {
      fillBandPage(PAGE.kind);
      drawStill = true;
      redrawGraph();
      drawStill = false;
    }
  }
  if (PAGE || !box) return;
  if (bandDay(d) && cardsOf === cardsKey() && $("[data-hp]", box)) return $$("[data-hp]", box).forEach(freshCard);
  render();
}
document.addEventListener("bandchange", () => {
  if (!bandNews) bandNews = setTimeout(showBandNews, 250);
});
const lookAgain = () => {
  freshenHealth();
  showEnergyOnTab();
};
setTimeout(showEnergyOnTab, 350);
setInterval(lookAgain, 60000);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) setTimeout(lookAgain, 1600);
});
