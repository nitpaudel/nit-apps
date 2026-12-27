// The three lines beside "Summary": the sheet of Health. It is the same sheet as the one behind his picture on Home (settings/profile.js), with
// views of its own: At a glance, his best days, which cards are on Summary, and his band.

const HEALTH_MENU_BUTTON =
  '<button class="h-more" data-a="healthMenu" aria-label="Menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>';
// the three circles of today, small, as the picture of the first row
function menuRings(d) {
  const r = bandDay(d),
    s = r && readiness(d),
    V = r
      ? [
          [sleepScore(r, d), "#7f86ff"],
          [s ? s.score : 0, "#2fd69a"],
          [strainOf(r), "#f6b93b"],
        ]
      : [];
  return (
    '<svg class="h-mrings" viewBox="0 0 56 56" fill="none" stroke-width="4.6" stroke-linecap="round" aria-hidden="true">' +
    V.map((q, i) => {
      const R = 24.5 - i * 7,
        all = 2 * Math.PI * R;
      return (
        '<circle cx="28" cy="28" r="' +
        R +
        '" stroke="' +
        q[1] +
        '" opacity=".24"/><circle cx="28" cy="28" r="' +
        R +
        '" stroke="' +
        q[1] +
        '" stroke-dasharray="' +
        twoDigits((all * between(q[0], 1, 100)) / 100) +
        " " +
        twoDigits(all) +
        '" transform="rotate(-90 28 28)"/>'
      );
    }).join("") +
    "</svg>"
  );
}
PROFILE_VIEWS.health = [
  "Health",
  () => {
    const on = healthOrder().length,
      all = Object.keys(HEALTH_NAMES).length;
    return (
      '<div class="n4-sgp"><button class="n4-pame" data-a="menuGlance">' +
      menuRings(newestBandDay()) +
      '<span class="n4-st">At a glance<small>Today, yesterday and last week</small></span>' +
      LINK_ARROW +
      "</button></div>" +
      settingsGroup(opensProfileView("Best days", "", "healthBest")) +
      settingsGroup(
        opensProfileView("Cards", on + " of " + all, "healthCards") + settingsRow("Change their order", "", "menuOrder"),
        "Your Summary"
      ) +
      settingsGroup(
        opensFromProfile("Body details", "", "n4body") +
          opensFromProfile("Garmin CIRQA", bandIsExample() ? "Not linked" : "Linked", "n4b_band")
      )
    );
  },
];

// ---------- Best days ----------
// [name, the number of a day, how it is written, which page it opens, the lowest is the best]
const BEST_DAYS = [
  ["Longest sleep", r => r.night.asleep, v => hoursMinutesHtml(v), "sleep"],
  ["Most steps", r => r.day.steps, v => settingNumber(v), "steps"],
  ["Highest recovery", (r, d) => (readiness(d) || {}).score, v => v, "ready"],
  ["Hardest day", r => strainOf(r), v => v, "strain"],
  ["Highest HRV", r => r.night.hrv, v => v + " ms", "hrv"],
  ["Lowest resting heart", r => r.day.rest, v => v + " bpm", "rest", 1],
  ["Longest workout", r => Math.max(0, ...(r.day.workouts || []).map(w => w.min)) || null, v => hoursMinutesHtml(v), "wos"],
];
const bestDay = (of, low) => {
  let best = null;
  daysBefore(TODAY, 364).forEach(d => {
    const v = bandValue(d, of);
    if (v != null && (!best || (low ? v <= best.v : v >= best.v))) best = { d, v };
  });
  return best;
};
PROFILE_VIEWS.healthBest = [
  "Best days",
  () =>
    settingsGroup(
      BEST_DAYS.map(([name, of, show, k, low]) => {
        const b = bestDay(of, low);
        return b ? settingsRow(name, show(b.v), "menuDay", { attr: ' data-k="' + k + '" data-d="' + b.d + '"', sub: dayName(b.d) }) : "";
      }).join(""),
      "",
      "From the last 12 months."
    ),
];
ACT.menuDay = el =>
  leaveProfile(() => {
    graphState("n4b_" + el.dataset.k).r = "D";
    openPage({ kind: "n4b_" + el.dataset.k, day: el.dataset.d });
  });

// ---------- Which cards are on Summary ----------
PROFILE_VIEWS.healthCards = [
  "Cards",
  () => {
    const on = healthOrder();
    return settingsGroup(
      HEALTH_CARDS.map(c => c[0])
        .filter(id => HEALTH_NAMES[id])
        .map(id =>
          settingsRow(HEALTH_NAMES[id], "", null, {
            sub: id === "nap" ? "Only on days with a nap" : "",
            right: toggleHtml(on.includes(id), "menuCard", id),
          })
        )
        .join("")
    );
  },
];
let menuDraws = 0;
ACT.menuCard = el => {
  const id = el.dataset.k,
    s = healthSaved(),
    on = !el.classList.contains("n4-on");
  haptic();
  el.classList.toggle("n4-on", on);
  // a hidden card keeps its place in his order, so it comes back where it was
  saveHomeSettings({ health: { ids: s.ids.length ? s.ids : healthOrder(), off: s.off.filter(x => x !== id).concat(on ? [] : id) } });
  clearTimeout(menuDraws);
  menuDraws = setTimeout(() => {
    if (PAGE || TAB !== "levels") return;
    const m = $("#main"),
      y = m.scrollTop;
    render();
    m.scrollTop = y;
  }, 320); // after the switch has moved
};

ACT.healthMenu = () => openProfile(["health"]);
ACT.menuGlance = () => leaveProfile(openGlance);
ACT.menuOrder = () => {
  closeProfile();
  setTimeout(ACT.healthEdit, 260);
};
