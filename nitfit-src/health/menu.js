// The three lines beside "Summary": the sheet of Health. It is the same sheet as the one behind his picture on Home (settings/profile.js), with
// views of its own: a page of tiles, each with something that is on no card, and a small view behind every tile.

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
// ---------- The tiles ----------
// one tile: its name, what stands in it, and what a tap does
const menuTile = (name, act, body, more) =>
  '<button class="n4-sgp h-tile" data-a="' +
  act +
  '"' +
  (more || "") +
  '><span class="h-tn">' +
  name +
  LINK_ARROW +
  "</span>" +
  body +
  "</button>";
const viewTile = (name, v, body) => menuTile(name, "n4psGo", body, ' data-v="' + v + '"');
// what needs half a year of days is worked out once an hour
const menuKept = {};
const keptToday = (id, f) => {
  const key = TODAY + new Date().getHours();
  if (!menuKept[id] || menuKept[id].key !== key) menuKept[id] = { key, v: f() };
  return menuKept[id].v;
};
// and before he opens the menu, in a quiet moment (health/summary.js calls it when the year is there)
const readyMenu = () => setTimeout(nightsWithRecovery, 60);
// the first three lines of At a glance, small
function miniGlance() {
  const d = newestBandDay(),
    w = healthWidth() - 64,
    now = d === TODAY ? dayPart(d) * 1440 : 1440;
  let y = 0,
    out = "";
  GLANCE_STRIPS.slice(0, 3).forEach((s, i) => {
    const o = s.draw({ R: [bandDay(d)], X: (_, m) => (m / now) * w, one: true, live: true, now, w, key: "hmg" + i, next: null });
    out +=
      '<g transform="translate(0 ' +
      twoDigits(y) +
      ') scale(1 .42)">' +
      o.svg.replace(/stroke-width="2"/g, 'stroke-width="1.7" vector-effect="non-scaling-stroke"') +
      "</g>";
    y += STRIP_HIGH * 0.42 + 9;
  });
  return graphSvg(w, Math.ceil(y), out);
}
PROFILE_VIEWS.health = [
  "Health",
  () => {
    const d = newestBandDay();
    if (!bandDay(d)) return settingsGroup(opensFromProfile("Body details", "", "n4body"));
    const gone = healthHidden();
    return (
      '<div class="h-tiles">' +
      menuTile("At a glance", "menuGlance", miniGlance()) +
      viewTile(
        "Last 7 days",
        "healthWeek",
        '<span class="h-seven">' +
          weekUpTo(d)
            .map(x => "<span" + (x === TODAY ? ' class="on"' : "") + ">" + menuRings(x) + DAYS_SHORT[dateOf(x).getDay()] + "</span>")
            .join("") +
          "</span>"
      ) +
      sleepTile() +
      "</div>" +
      settingsGroup(
        settingsRow("Cards on Summary", gone.length ? gone.length + " hidden" : "", "menuCards", {
          sub: gone.map(id => HEALTH_NAMES[id]).join(", "),
        }) +
          opensFromProfile("Body details", "", "n4body") +
          settingsRow("Share my day", "", "menuShare") +
          opensProfileView("Connect with your tracker", "", "healthTracker")
      )
    );
  },
];
ACT.menuShare = () => {
  const d = newestBandDay(),
    r = bandDay(d),
    s = readiness(d),
    t = [
      dayName(d) + " on NitFit",
      "Sleep " + sleepScore(r, d) + (s ? ", recovery " + s.score : "") + ", strain " + strainOf(r),
      plainMinutes(r.night.asleep) + " of sleep and " + settingNumber(r.day.steps) + " steps",
    ].join("\n");
  if (navigator.share) navigator.share({ text: t }).catch(() => {});
  else if (navigator.clipboard)
    navigator.clipboard.writeText(t).then(
      () => toast("Copied to share"),
      () => toast(t)
    );
};

// ---------- Last 7 days ----------
PROFILE_VIEWS.healthWeek = [
  "Last 7 days",
  () =>
    '<div class="n4-sgp">' +
    weekUpTo(newestBandDay())
      .reverse()
      .filter(d => bandDay(d))
      .map(d => {
        const r = bandDay(d),
          s = readiness(d);
        return (
          '<button class="n4-sr h-dayrow" data-a="menuDay" data-k="ready" data-d="' +
          d +
          '">' +
          menuRings(d) +
          '<span class="n4-st">' +
          dayName(d) +
          '<span class="h-trio"><span>Sleep <b>' +
          sleepScore(r, d) +
          "</b></span>" +
          (s ? "<span>Recovery <b>" + s.score + "</b></span>" : "") +
          "<span>Strain <b>" +
          strainOf(r) +
          "</b></span></span></span>" +
          LINK_ARROW +
          "</button>"
        );
      })
      .join("") +
    "</div>",
];

// ---------- Recovery after sleep ----------
const nightsWithRecovery = () =>
  keptToday("nights", () =>
    daysBefore(shiftDay(TODAY, 1), 180)
      .map(d => [bandValue(d, r => r.night.asleep), (readiness(d) || {}).score])
      .filter(q => q[0] && q[1] != null)
      .sort((a, b) => a[0] - b[0])
  );
const meanAt = (L, i) => Math.round(meanOf(L.map(q => q[i])));
function hill(x, v, wide, h, colour, id) {
  const y = h - (v / 100) * h + 2,
    d = smoothRun([
      [x - wide, h],
      [x - wide * 0.55, h - (h - y) * 0.22],
      [x - wide * 0.22, y + (h - y) * 0.16],
      [x, y],
      [x + wide * 0.22, y + (h - y) * 0.16],
      [x + wide * 0.55, h - (h - y) * 0.22],
      [x + wide, h],
    ]);
  return (
    "<defs>" +
    upDownColour(id, h, [
      [y, colour, 0.5],
      [h, colour, 0],
    ]) +
    '</defs><path d="' +
    d +
    'Z" fill="url(#' +
    id +
    ')"/><path d="' +
    d +
    '" fill="none" stroke="' +
    colour +
    '" stroke-width="2.2" stroke-linecap="round"/><text class="h-tm" x="' +
    twoDigits(x) +
    '" y="' +
    twoDigits(y - 10) +
    '">' +
    v +
    "</text>"
  );
}
function sleepTile() {
  const N = nightsWithRecovery(),
    q = Math.floor(N.length / 4);
  if (q < 3) return ""; // a few weeks of nights first
  const w = healthWidth() - 64,
    short = N.slice(0, q),
    long = N.slice(-q);
  return viewTile(
    "Recovery after sleep",
    "healthAfter",
    graphSvg(
      w,
      110,
      hill(w * 0.25, meanAt(short, 1), w * 0.24, 108, "#8a7cff", "hhs") + hill(w * 0.75, meanAt(long, 1), w * 0.24, 108, "#2fd69a", "hhl")
    ) +
      '<span class="h-hills"><span style="color:#a79bff">Short nights<small>about ' +
      plainMinutes(meanAt(short, 0)) +
      '</small></span><span style="color:#2fd69a">Long nights<small>about ' +
      plainMinutes(meanAt(long, 0)) +
      "</small></span></span>"
  );
}
const SLEEP_GROUPS = [
  ["Under 6 hours", 0, 360],
  ["6 to 6½ hours", 360, 390],
  ["6½ to 7 hours", 390, 420],
  ["7 to 7½ hours", 420, 450],
  ["7½ to 8 hours", 450, 480],
  ["Over 8 hours", 480, 2000],
];
// Every night of half a year is one thread. They stand side by side from the shortest night to the longest, as high as the recovery of the
// morning after, and the white line runs through the middle of them
function nightThreads(N, w, h) {
  const n = N.length,
    x = i => ((i + 0.5) / n) * w,
    y = v => h - (v / 100) * h,
    P = [...Array(9)].map((_, k) => {
      const c = (k / 8) * (n - 1);
      let all = 0,
        sum = 0;
      N.forEach((q, i) => {
        const near = Math.exp((-(i - c) * (i - c)) / Math.max(12, n * 1.5));
        all += near;
        sum += near * q[1];
      });
      return [(k / 8) * w, y(sum / all)];
    });
  return graphSvg(
    w,
    h,
    '<defs><linearGradient id="hnt" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="' +
      w +
      '" y2="0"><stop offset="0" stop-color="#8f7dff"/><stop offset=".5" stop-color="#4fa9f0"/><stop offset="1" stop-color="#2fe0a0"/></linearGradient>' +
      upDownColour("hntf", h, [
        [h * 0.12, "#fff", 0.85],
        [h, "#fff", 0.05],
      ]) +
      '<mask id="hntm"><rect width="' +
      w +
      '" height="' +
      h +
      '" fill="url(#hntf)"/></mask></defs><path d="' +
      N.map((q, i) => "M" + twoDigits(x(i)) + " " + h + "V" + twoDigits(y(q[1]))).join("") +
      '" fill="none" stroke="url(#hnt)" stroke-width="' +
      twoDigits(between((w / n) * 0.46, 0.8, 2)) +
      '" mask="url(#hntm)"/>' +
      strokePath(smoothLine(P), "#fff", 'style="stroke-width:2.2"')
  );
}
PROFILE_VIEWS.healthAfter = [
  "Recovery after sleep",
  () => {
    const N = nightsWithRecovery(),
      n = N.length,
      part = g => N.filter(q => q[0] >= g[1] && q[0] < g[2]),
      G = SLEEP_GROUPS.filter(g => part(g).length >= 8) // a few nights say nothing about their group yet
        .map(g => [g[0], meanAt(part(g), 1)])
        .sort((a, b) => b[1] - a[1]),
      low = G[G.length - 1],
      hours = [5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9]
        .map(q => [N.filter(x => x[0] < q * 60).length / n, Math.floor(q) + (q % 1 ? "\u00bd" : "") + "h"])
        .filter(x => x[0] > 0.04 && x[0] < 0.96)
        .reduce((L, x) => (L.length && x[0] - L[L.length - 1][0] < 0.1 ? L.slice(0, -1).concat([x]) : L.concat([x])), []);
    return (
      '<div class="h-after"><div class="n4-hd">' +
      (G.length ? headOf(G[0][0], String(G[0][1]), "", G.length > 1 && [low[0], low[1]]) : "") +
      '</div><div class="h-plot h-whole">' +
      nightThreads(N, pageGraphWidth(), 340) +
      axisWords(hours) +
      '</div><p class="n4-sgf">Your last ' +
      plural(n, "night") +
      ", shortest to longest</p></div>"
    );
  },
];

// ---------- Connect with your tracker ----------
// A list of trackers, and the app goes through the steps with him, one on the screen at a time. The steps are Garmin's own (its band manual and
// the page of its personal key). NitFit can't take the key yet, so the last step says so: nothing is asked for and nothing is kept
const TRACKERS = ["Garmin CIRQA", "Fitbit Air", "WHOOP", "Oura", "Polar", "Amazfit", "Apple Watch"];
const GUIDE = [
  ["Plug in your band", "Use its own cable. The light flashes purple when it's ready to pair.", "It flashes purple"],
  ["Pair it with your phone", "Keep the band close. Open the Garmin Connect app and follow the screen.", "It's paired"],
  [
    "Open your key page",
    "Sign in to Garmin Connect on the web.",
    "I'm signed in",
    ["Open Garmin", "https://connect.garmin.com/app/settings/personalApiToken"],
    "NitFit can't use a key yet, so you can wait with this one.",
  ],
  ["Create a key", "Tap Create Key. Read Garmin's terms, then pick how long it lasts, up to a year.", "I have a key"],
  ["Copy the key", "Garmin shows it only once. Keep it safe, like a password.", "I copied it"],
  ["Connect to NitFit", "This last step isn't ready yet.", "Got it"],
];
PROFILE_VIEWS.healthTracker = [
  "Connect with your tracker",
  () =>
    settingsGroup(
      TRACKERS.map((t, i) =>
        i
          ? '<div class="h-off">' + settingsRow(t, "Not available", null) + "</div>"
          : settingsRow(t, "Available", "n4psGo", { attr: ' data-v="healthGuide0"' })
      ).join("")
    ),
];
// the band: a loop of fine threads. With every step it fills with light a little further round
function bandLoop(k, w, h) {
  const n = 15,
    rx = Math.min(132, w * 0.38),
    ry = 46,
    all = GUIDE.length;
  let back = "",
    front = "",
    lit = "";
  for (let i = 0; i < n; i++) {
    const y = h / 2 + (i - (n - 1) / 2) * 4.6,
      half = up =>
        "M" +
        twoDigits(w / 2 - rx) +
        " " +
        twoDigits(y) +
        "A" +
        rx +
        " " +
        ry +
        " 0 0 " +
        up +
        " " +
        twoDigits(w / 2 + rx) +
        " " +
        twoDigits(y);
    back += half(1);
    front += half(0);
    lit +=
      '<path pathLength="1" stroke-dasharray="' +
      twoDigits(Math.max(0.03, k / all - i * 0.006)) +
      ' 2" d="' +
      half(0) +
      "A" +
      rx +
      " " +
      ry +
      " 0 0 0 " +
      twoDigits(w / 2 - rx) +
      " " +
      twoDigits(y) +
      '"/>';
  }
  return graphSvg(
    w,
    h,
    '<defs><linearGradient id="hloop" gradientUnits="userSpaceOnUse" x1="' +
      twoDigits(w / 2 - rx) +
      '" x2="' +
      twoDigits(w / 2 + rx) +
      '" y1="0" y2="0"><stop offset="0" stop-color="#9a7bff"/><stop offset=".55" stop-color="#4fa9f0"/><stop offset="1" stop-color="#2fe0a0"/></linearGradient></defs><g fill="none" stroke-width="1.4" stroke-linecap="round" transform="rotate(-9 ' +
      w / 2 +
      " " +
      h / 2 +
      ')"><path d="' +
      back +
      '" stroke="rgba(255,255,255,.09)"/><path d="' +
      front +
      '" stroke="rgba(255,255,255,.2)"/><g stroke="url(#hloop)">' +
      lit +
      "</g></g>"
  );
}
GUIDE.forEach((s, k) => {
  const last = k === GUIDE.length - 1;
  PROFILE_VIEWS["healthGuide" + k] = [
    "Garmin CIRQA",
    () =>
      '<div class="h-guide"><div class="h-bars">' +
      GUIDE.map((_, i) => "<i" + (i <= k ? ' class="on"' : "") + "></i>").join("") +
      "</div>" +
      bandLoop(k, pageGraphWidth(), 250) +
      "<h3>" +
      s[0] +
      "</h3><p>" +
      s[1] +
      "</p>" +
      (s[4] ? '<p class="h-wait">' + s[4] + "</p>" : "") +
      (s[3] ? '<a class="h-more2" href="' + s[3][1] + '" target="_blank" rel="noopener">' + s[3][0] + "</a>" : "") +
      '<button class="h-go" data-a="' +
      (last ? "guideDone" : "n4psGo") +
      '" data-v="healthGuide' +
      (k + 1) +
      '">' +
      s[2] +
      "</button></div>",
  ];
});
// back to the list, over all the steps
ACT.guideDone = () => {
  haptic();
  profileViews = profileViews.filter(v => !/^healthGuide/.test(v));
  drawProfile(-1);
};

ACT.menuDay = el =>
  leaveProfile(() => {
    graphState("n4b_" + el.dataset.k).r = "D";
    openPage({ kind: "n4b_" + el.dataset.k, day: el.dataset.d });
  });

// ---------- The cards on Summary ----------
// on: show it, else hide it. A hidden card keeps its place in his order, so it comes back where it was
const switchHealthCard = (id, on) => {
  const s = healthSaved();
  saveHomeSettings({ health: { ids: s.ids.length ? s.ids : healthOrder(), off: s.off.filter(x => x !== id).concat(on ? [] : id) } });
};
// every card by its name with a switch: the hidden ones last. A card that he switches stays where it is in the list until he comes back
let cardsListed = null;
ACT.menuCards = () => {
  cardsListed = null;
  ACT.n4psGo({ dataset: { v: "healthCards" } });
};
PROFILE_VIEWS.healthCards = [
  "Cards on Summary",
  () => {
    const on = healthOrder(),
      L = cardsListed || (cardsListed = { off: healthHidden(), on: on.slice() }),
      rows = ids =>
        ids
          .map(id =>
            settingsRow(HEALTH_NAMES[id], "", null, {
              sub: id === "nap" ? "Only on days with a nap" : "",
              right: toggleHtml(on.includes(id), "menuCard", id),
            })
          )
          .join("");
    return settingsGroup(rows(L.on), L.off.length ? "On Summary" : "") + (L.off.length ? settingsGroup(rows(L.off), "Hidden") : "");
  },
];
let menuDraws = 0;
ACT.menuCard = el => {
  const id = el.dataset.k,
    on = !el.classList.contains("n4-on");
  haptic();
  el.classList.toggle("n4-on", on);
  switchHealthCard(id, on);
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
