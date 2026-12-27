// The Health tab: Summary. Three circles on top, then one tall card for each big thing, each with its own kind of graph.

// ---------- The three circles ----------
// a thick ring with its own dark track. The colour grows along it, and its tip lies over the start with a small shadow
const healthRing = (id, v, name) =>
  '<a class="h-r h-r-' +
  id +
  '" data-a="healthOpen" data-k="' +
  id +
  '"><div class="h-ring" style="--p:' +
  Math.max(v, 1) +
  '"><i class="t"></i><i class="a"></i><i class="s"></i>' +
  (v > 100 ? '<i class="o"></i>' : "") + // over 100 it goes on over its own start
  '<i class="e"></i><b>' +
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
    healthRing("strain", strainOf(r), "Strain") +
    "</div>"
  );
};

// ---------- A card ----------
const healthCard = (id, title, value, unit, body) =>
  '<a class="n4-card h-card h-c-' +
  id +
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
  const st = graphState(k);
  st.r = "D"; // a page opens on its newest day
  st.pick = null;
  // workouts open on the last day with one
  const last = el.dataset.k === "wos" && workoutsIn(daysBefore(shiftDay(TODAY, 1), 21))[0];
  openPage(last ? { kind: k, day: last.d } : { kind: k });
};

// no two neighbours look alike
const HEALTH_CARDS = [
  ["rings", ringsCard],
  ["sleep", sleepCard],
  ["heart", heartCard],
  ["steps", stepsCard],
  ["bed", bedCard],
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
  ["band", bandRow],
];
// in his own order, with the circles first and his band last
const healthCardsNow = () => {
  const card = id => HEALTH_CARDS.find(c => c[0] === id);
  return [card("rings")].concat(healthOrder().map(card), [card("band")]);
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
  if (i > 400) return;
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
    '<div class="h-sky"></div><div class="n4-dhead"><h1 class="n4-lt">Summary</h1>' +
      GLANCE_BUTTON +
      '</div><div class="n4-dpad h-tab">' +
      (bandDay(d)
        ? healthCardsNow()
            .map(c => '<div data-hp="' + c[0] + '">' + (healthShown[c[0]] = c[1](d)) + "</div>")
            .join("")
        : '<div class="n4-card h-none"><b class="n4-ct">No numbers yet</b></div>') +
      "</div>"
  );
}

// pulled down past the top: the light behind the title grows with the finger, so there is never an edge over it
const SKY_HIGH = 460; // as in styles/health.css
let skyPulled = false;
function stretchSky(e) {
  const m = e.target;
  if (!m.dataset || m.dataset.tab !== "levels") return;
  const y = m.scrollTop;
  if (y >= 0 && !skyPulled) return;
  const sky = $(".h-sky", m);
  if (!sky) return;
  skyPulled = y < 0;
  m.classList.toggle("pulled", skyPulled); // the light itself reaches the top now, nothing has to stand in for it
  sky.style.transform = skyPulled ? "translateY(" + y + "px) scaleY(" + (SKY_HIGH - y) / SKY_HIGH + ")" : "";
}
document.addEventListener("scroll", stretchSky, { passive: true, capture: true });

// Once a minute, while the app is open and no finger is on it: is there something newer? Only what changed is swapped, where it stands
function freshenHealth() {
  const box = TAB === "levels" && !PAGE && $("#main .h-tab");
  if (!box || document.hidden || openSheetName || healthGlide || editing || holdMenu || Date.now() - lastTouch < 1500) return;
  const d = newestBandDay();
  healthCardsNow().forEach(c => {
    const h = bandDay(d) ? c[1](d) : "",
      el = $('[data-hp="' + c[0] + '"]', box);
    if (!el || h === healthShown[c[0]]) return;
    el.classList.add("still");
    el.innerHTML = healthShown[c[0]] = h;
  });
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
const lookAgain = () => {
  freshenHealth();
  showEnergyOnTab();
};
setTimeout(showEnergyOnTab, 350);
setInterval(lookAgain, 60000);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) setTimeout(lookAgain, 1600);
});
