// The Health tab: Summary. Three circles on top, then one tall card for each big thing, each with its own kind of graph.

// ---------- The three circles ----------
// a thick ring with its own dark track. The colour grows along it, and its tip lies over the start with a small shadow
const healthRing = (id, v, name) =>
  '<a class="h-r h-r-' +
  id +
  '" data-a="healthOpen" data-k="' +
  id +
  '"><div class="h-ring" style="--p:' +
  between(v, 1, 100) +
  '"><i class="t"></i><i class="a"></i><i class="s"></i><i class="e"></i><b>' +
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
let healthShown = {}; // what stands on the page, by name
function healthTabHtml() {
  const d = newestBandDay();
  healthShown = {};
  return wrapHomePage(
    "n4health",
    '<div class="h-sky"></div><div class="n4-dhead"><h1 class="n4-lt">Summary</h1></div><div class="n4-dpad h-tab">' +
      (bandDay(d)
        ? HEALTH_CARDS.map(c => '<div data-hp="' + c[0] + '">' + (healthShown[c[0]] = c[1](d)) + "</div>").join("")
        : '<div class="n4-card h-none"><b class="n4-ct">No numbers yet</b></div>') +
      "</div>"
  );
}

// Once a minute, while the app is open and no finger is on it: is there something newer? Only what changed is swapped, where it stands
function freshenHealth() {
  const box = TAB === "levels" && !PAGE && $("#main .h-tab");
  if (!box || document.hidden || openSheetName || healthGlide || Date.now() - lastTouch < 1500) return;
  const d = newestBandDay();
  HEALTH_CARDS.forEach(c => {
    const h = bandDay(d) ? c[1](d) : "",
      el = $('[data-hp="' + c[0] + '"]', box);
    if (!el || h === healthShown[c[0]]) return;
    el.classList.add("still");
    el.innerHTML = healthShown[c[0]] = h;
  });
}
setInterval(freshenHealth, 60000);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) setTimeout(freshenHealth, 1600);
});
