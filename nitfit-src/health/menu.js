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
          settingsRow("Share my day", "", "menuShare")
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
PROFILE_VIEWS.healthAfter = [
  "Recovery after sleep",
  () => {
    const N = nightsWithRecovery();
    return (
      '<div class="n4-sgp">' +
      SLEEP_GROUPS.map(([name, a, b], i) => {
        const L = N.filter(q => q[0] >= a && q[0] < b);
        if (!L.length) return "";
        const v = meanAt(L, 1);
        return (
          '<div class="n4-sr h-barrow"><span class="n4-st">' +
          name +
          "<small>" +
          plural(L.length, "night") +
          '</small><i style="width:' +
          v +
          "%;background:" +
          mixColour(
            [
              [0, [138, 124, 255]],
              [5, [47, 214, 154]],
            ],
            i
          ) +
          '"></i></span><b>' +
          v +
          "</b></div>"
        );
      }).join("") +
      '</div><p class="n4-sgf">Your average recovery on the morning after, from your last 6 months.</p>'
    );
  },
];

ACT.menuDay = el =>
  leaveProfile(() => {
    graphState("n4b_" + el.dataset.k).r = "D";
    openPage({ kind: "n4b_" + el.dataset.k, day: el.dataset.d });
  });

// ---------- The cards on Summary ----------
// At the very end of Summary stand the names of the cards he hid. A tap on one brings it back to its old place
const hiddenLine = () => {
  const L = healthHidden();
  return L.length
    ? "<p>Hidden cards</p><div>" +
        L.map(
          id =>
            '<button data-a="menuBack" data-id="' +
            id +
            '"><svg viewBox="0 0 24 24" fill="none" stroke="#a7a7ad" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 6v12M6 12h12"/></svg>' +
            HEALTH_NAMES[id] +
            "</button>"
        ).join("") +
        "</div>"
    : "";
};
const showHiddenLine = () => {
  const e = $("#main .h-hidden");
  if (e) e.innerHTML = hiddenLine();
};
// on: show it, else hide it. A hidden card keeps its place in his order, so it comes back where it was
const switchHealthCard = (id, on) => {
  const s = healthSaved();
  saveHomeSettings({ health: { ids: s.ids.length ? s.ids : healthOrder(), off: s.off.filter(x => x !== id).concat(on ? [] : id) } });
};
ACT.menuBack = el => {
  const id = el.dataset.id;
  haptic();
  switchHealthCard(id, true);
  const m = $("#main"),
    y = m.scrollTop;
  render();
  m.scrollTop = y;
  const card = healthCardOn(id);
  if (!card || !card.offsetHeight) return toast(HEALTH_NAMES[id] + (id === "nap" ? " shows on days with a nap" : " is back"));
  // he sees where it went
  card.scrollIntoView({ block: "center", behavior: wantsNoMotion() ? "auto" : "smooth" });
  if (!wantsNoMotion())
    card.animate([{ opacity: 0.2 }, { opacity: 0.2, offset: 0.4 }, { opacity: 1 }], { duration: 900, easing: "ease-out" });
};
// every card by its name with a switch: the hidden ones first. A card that he switches stays where it is in the list until he comes back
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
    return (L.off.length ? settingsGroup(rows(L.off), "Hidden") : "") + settingsGroup(rows(L.on), L.off.length ? "On Summary" : "");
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
