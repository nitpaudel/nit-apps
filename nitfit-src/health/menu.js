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
const tileNumber = (v, unit) => '<b class="h-tv">' + v + "<small>" + unit + "</small></b>";
const tileList = L =>
  '<span class="h-tl4">' +
  L.map(q => "<span" + (q[2] ? ' style="color:' + q[2] + '"' : "") + ">" + q[0] + "<b>" + q[1] + "</b></span>").join("") +
  "</span>";
const daysOfYear = () => daysBefore(shiftDay(TODAY, 1), 365);
// what needs a whole year of days is worked out once an hour
const menuKept = {};
const keptToday = (id, f) => {
  const key = TODAY + new Date().getHours();
  if (!menuKept[id] || menuKept[id].key !== key) menuKept[id] = { key, v: f() };
  return menuKept[id].v;
};
// and before he opens the menu, one thing at a time in quiet moments (health/summary.js calls it when the year is there)
const readyMenu = () => [walked, nightsWithRecovery, thenAndNow, bestFour].forEach((f, i) => setTimeout(f, 60 + i * 120));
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
    y += s.high * 0.42 + 5;
  });
  return graphSvg(w, Math.ceil(y), out);
}
PROFILE_VIEWS.health = [
  "Health",
  () => {
    const d = newestBandDay();
    if (!bandDay(d)) return settingsGroup(opensFromProfile("Garmin CIRQA", "Not linked", "n4b_band"));
    const best = bestFour(),
      two = (...t) => '<div class="h-two-tiles">' + t.join("") + "</div>";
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
      two(
        viewTile(
          "Walk to Sydney",
          "healthWalk",
          tileNumber(settingNumber(Math.round(walked().km)), "km") +
            walkArc(tileWidth(), 84) +
            '<span class="h-ends"><i>Nepal</i><i>Sydney</i></span>'
        ),
        viewTile(
          "Best days",
          "healthBest",
          !best.some(Boolean)
            ? NO_BEST_YET
            : tileList(
                [
                  ["Sleep", 0, "#8f9bff"],
                  ["Steps", 1, "#5fe08a"],
                  ["Recovery", 2, "#2fd69a"],
                  ["HRV", 4, "#7fb6ff"],
                ]
                  .map((q, i) => best[i] && [q[0], BEST_DAYS[q[1]][2](best[i].v), q[2]])
                  .filter(Boolean)
              )
        )
      ) +
      sleepTile() +
      two(
        viewTile("Heartbeats", "healthBeats", tileNumber(settingNumber(beatsOf(d)), d === TODAY ? "today" : "") + beatLine(tileWidth())),
        viewTile(
          "Then and now",
          "healthThen",
          '<small class="h-ts">' +
            (longAgo() ? "A year ago, and today" : "Your first days, and today") +
            "</small>" +
            '<span class="h-tl4">' +
            thenAndNow()
              .slice(0, 3)
              .map(q => '<span style="color:' + q.c + '">' + q.name + "<b><i>" + q.then + "</i>" + q.now + "</b></span>")
              .join("") +
            "</span>"
        )
      ) +
      "</div>" +
      settingsGroup(
        opensFromProfile("Body details", "", "n4body") +
          opensFromProfile("Garmin CIRQA", bandIsExample() ? "Not linked" : "Linked", "n4b_band") +
          settingsRow("Share my day", "", "menuShare")
      )
    );
  },
];
const tileWidth = () => (healthWidth() - 32 - 12) / 2 - 32;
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

// ---------- Walk to Sydney ----------
// The straight way from Kathmandu to Sydney over the globe, and the places that lie on it (within 40 km more on foot). In km
const SYDNEY = 9745;
const ON_THE_WAY = [
  ["Dhaka", 668],
  ["Yangon", 1643],
  ["Bangkok", 2208],
  ["Ho Chi Minh City", 2910],
  ["Kuching", 3942],
  ["Makassar", 5170],
  ["Darwin", 6631],
  ["Alice Springs", 7731],
  ["Dubbo", 9441],
  ["Sydney", SYDNEY],
];
// how far he came in the last 12 months, and on which day he passed each place
const walked = () =>
  keptToday("walk", () => {
    let km = 0;
    const when = {};
    daysOfYear().forEach(d => {
      km += bandValue(d, r => r.day.km) || 0;
      ON_THE_WAY.forEach(p => {
        if (km >= p[1] && !when[p[0]]) when[p[0]] = d;
      });
    });
    return { km, when };
  });
function walkArc(w, h) {
  const A = [4, h * 0.2],
    B = [w * 0.72, 2],
    C = [w - 6, h - 6],
    at = t => [0, 1].map(i => (1 - t) ** 2 * A[i] + 2 * t * (1 - t) * B[i] + t * t * C[i]),
    line = to => smoothRun([...Array(13)].map((_, i) => at((to * i) / 12)));
  return graphSvg(
    w,
    h,
    '<defs><linearGradient id="hwalk' +
      w +
      '" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="' +
      w +
      '" y2="' +
      h +
      '"><stop offset="0" stop-color="#1fae7a"/><stop offset=".5" stop-color="#7fe07a"/><stop offset="1" stop-color="#e6f56a"/></linearGradient></defs><g fill="none" stroke-linecap="round"><path d="' +
      line(1) +
      '" stroke="#fff" stroke-opacity=".13" stroke-width="3"/><path d="' +
      line(between(walked().km / SYDNEY, 0.01, 1)) +
      '" stroke="url(#hwalk' +
      w +
      ')" stroke-width="4"/></g>'
  );
}
PROFILE_VIEWS.healthWalk = [
  "Walk to Sydney",
  () => {
    const W = walked(),
      left = Math.max(0, SYDNEY - W.km);
    return (
      '<div class="n4-sgp h-tile h-big">' +
      tileNumber(settingNumber(Math.round(W.km)), "km in the last 12 months") +
      walkArc(healthWidth() - 64, 170) +
      '<span class="h-ends"><i>Nepal</i><i>Sydney</i></span></div>' +
      settingsGroup(
        ON_THE_WAY.map(p =>
          settingsRow(p[0], settingNumber(p[1]) + " km", null, {
            sub: W.when[p[0]] ? "You passed it on " + shortDay(W.when[p[0]]) : settingNumber(Math.round(p[1] - W.km)) + " km to go",
          })
        ).join(""),
        left ? settingNumber(Math.round(left)) + " km to go" : "You made it",
        "Counted from your steps, along the straight way from Kathmandu to Sydney."
      )
    );
  },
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

// ---------- Heartbeats ----------
// the band writes his heart rate every five minutes
const beatsOf = d => {
  const r = bandDay(d);
  return r && r.day.heart ? Math.round(r.day.heart.reduce((a, b) => a + b * 5, 0) / 10) * 10 : 0;
};
function beatLine(w) {
  const P = [...Array(61)].map((_, i) => {
    const u = (i % 20) / 20,
      up =
        u < 0.3
          ? 0
          : u < 0.36
            ? -5
            : u < 0.42
              ? 26
              : u < 0.5
                ? -12
                : u < 0.56
                  ? 0
                  : u < 0.75
                    ? 5 * Math.sin(((u - 0.56) / 0.19) * Math.PI)
                    : 0;
    return twoDigits((i / 60) * w) + " " + twoDigits(34 - up);
  });
  return graphSvg(
    w,
    52,
    '<defs><linearGradient id="hbeat"><stop offset="0" stop-color="#ff5f68" stop-opacity=".1"/><stop offset="1" stop-color="#ff5f68"/></linearGradient></defs><path d="M' +
      P.join("L") +
      '" fill="none" stroke="url(#hbeat)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>'
  );
}
PROFILE_VIEWS.healthBeats = [
  "Heartbeats",
  () => {
    const L = weekUpTo(newestBandDay())
        .reverse()
        .map(d => [d, beatsOf(d)])
        .filter(q => q[1]),
      whole = L.filter(q => q[0] < TODAY),
      most = Math.max(...L.map(q => q[1])),
      mean = whole.length ? Math.round(meanOf(whole.map(q => q[1])) / 10) * 10 : 0;
    return (
      '<div class="n4-sgp">' +
      L.map(
        ([d, v]) =>
          '<div class="n4-sr h-barrow"><span class="n4-st">' +
          dayName(d) +
          '<i style="width:' +
          twoDigits((v / most) * 100) +
          '%;background:#ff5f68"></i></span><b>' +
          settingNumber(v) +
          "</b></div>"
      ).join("") +
      "</div>" +
      (mean
        ? settingsGroup(
            settingsRow("A usual day", settingNumber(mean), null) + settingsRow("An hour", settingNumber(Math.round(mean / 24)), null),
            "Average"
          )
        : "")
    );
  },
];

// ---------- Then and now ----------
// two weeks a year ago against the last two weeks. A band he hasn't worn that long starts with its first two weeks
const thenAndNow = () =>
  keptToday("then", () => {
    const Y = daysOfYear().filter(d => bandDay(d)),
      then = Y.slice(0, 14),
      now = Y.slice(-14),
      n = v => settingNumber(Math.round(v));
    return [
      ["Fitness", r => r.day.vo2, "#d9e27a", v => v.toFixed(1)],
      ["Resting heart", r => r.day.rest, "#ff7a80", n, "bpm"],
      ["HRV", r => r.night.hrv, "#7fb6ff", n, "ms"],
      ["Sleep", r => r.night.asleep, "#8f9bff", plainMinutes],
      ["Recovery", (r, d) => (readiness(d) || {}).score, "#2fd69a", n],
      ["Steps", (r, d) => (d < TODAY ? r.day.steps : null), "#5fe08a", n],
      ["Breathing", r => r.night.br, "#8fe6cf", v => v.toFixed(1)],
    ]
      .map(([name, of, c, show, unit]) => {
        const a = bandMean(then, of),
          b = bandMean(now, of);
        return a == null || b == null ? null : { name, c, then: show(a), now: show(b), unit: unit || "", from: then[0] };
      })
      .filter(Boolean);
  });
const longAgo = () => (thenAndNow()[0] || { from: TODAY }).from < shiftDay(TODAY, -330);
PROFILE_VIEWS.healthThen = [
  "Then and now",
  () => {
    const L = thenAndNow();
    return (
      '<div class="n4-sgp h-then"><p><span></span><span>' +
      (L.length ? MONTHS_SHORT[dateOf(L[0].from).getMonth()] + " " + dateOf(L[0].from).getFullYear() : "") +
      "</span><span>Now</span></p>" +
      L.map(q => '<p><span style="color:' + q.c + '">' + q.name + "</span><b>" + q.then + "</b><b>" + q.now + "</b></p>").join("") +
      '</div><p class="n4-sgf">Averages of two weeks.</p>'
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
const NO_BEST_YET = '<small class="h-ts">From your first whole day on</small>';
const bestFour = () => keptToday("best", () => [0, 1, 2, 4].map(i => bestDay(BEST_DAYS[i][1], BEST_DAYS[i][4])));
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

// ---------- The hidden cards ----------
// a quiet line at the very end of Summary, only when he took a card off. It opens the cards he hid, to bring them back
const hiddenLine = () => {
  const n = healthHidden().length;
  return n ? '<button data-a="menuHidden">' + plural(n, "hidden card") + "</button>" : "";
};
const showHiddenLine = () => {
  const e = $("#main .h-hidden");
  if (e) e.innerHTML = hiddenLine();
};
let hiddenShown = []; // a card that he switched on stays in the list until he closes it
ACT.menuHidden = () => {
  hiddenShown = healthHidden();
  openProfile(["healthCards"]);
};
PROFILE_VIEWS.healthCards = [
  "Hidden cards",
  () => {
    const on = healthOrder();
    return settingsGroup(
      hiddenShown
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
