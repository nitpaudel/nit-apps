// What stands under the graphs of the Progress tab's pages, and the pages that have no graph of their own: workouts of the band, heart
// alerts, and which band gives what.

// ---------- Rows ----------
// rows of a name and its number: [name, number, unit, a small line under the name, the measure it opens]
// units stand in small capitals like on Home (KG, KM), words stay as they are
const unitHtml = u => (u ? "<small" + (/ |hours|times/.test(u) ? ' class="lo"' : "") + ">" + u + "</small>" : "");
const bodyHeading = t => '<h2 class="n4-sh">' + t + "</h2>";
function statList(L, title) {
  return (
    bodyHeading(title || "In detail") +
    '<div class="n4-list">' +
    L.filter(Boolean)
      .map(x => {
        const go = x[4],
          c = go ? " bk-" + BAND_MEASURES[go].c : "";
        return (
          (go ? '<button class="n4-li b-li' + c + '" data-a="bodyGo" data-k="' + go + '">' : '<div class="n4-li b-li">') +
          '<div class="n4-m"><b>' +
          x[0] +
          "</b>" +
          (x[3] ? "<span>" + x[3] + "</span>" : "") +
          "</div><em" +
          (go ? ' class="n4-cc"' : "") +
          ">" +
          x[1] +
          unitHtml(x[2]) +
          "</em>" +
          (go ? ROW_ARROW + "</button>" : "</div>")
        );
      })
      .join("") +
    "</div>"
  );
}
// a whole and its parts, each with a bar: [name, minutes, share, small words, strength of the colour, class]
function partList(L, title) {
  const top = Math.max(0.01, ...L.map(x => x[2]));
  return (
    bodyHeading(title) +
    '<div class="n4-list b-parts">' +
    L.map(
      x =>
        '<div class="n4-li b-li"><div class="n4-m"><b>' +
        x[0] +
        "<q>" +
        x[3] +
        '</q></b><div class="b-tr"><i class="' +
        (x[5] || "") +
        '" style="width:' +
        (x[1] ? Math.max(1.5, (x[2] / top) * 100) : 0).toFixed(1) +
        "%" +
        (x[4] ? ";opacity:" + x[4] : "") +
        '"></i></div></div><em>' +
        (x[1] ? hoursMinutesHtml(x[1]) : "0<small>m</small>") +
        "</em></div>"
    ).join("") +
    "</div>"
  );
}
const plainMinutes = m => (m >= 60 ? Math.floor(m / 60) + "h " : "") + Math.round(m % 60) + "m";
const dayWordOf = d =>
  d === TODAY ? "Today" : d === shiftDay(TODAY, -1) ? "Yesterday" : DAYS_SHORT[dateOf(d).getDay()] + " " + dateText(d);
const nightWord = d => (d === TODAY ? "Last night" : d === shiftDay(TODAY, -1) ? "The night before" : "That night");
const dateLine = d => DAYS_SHORT[dateOf(d).getDay()] + " " + dateOf(d).getDate() + " " + MONTHS_SHORT[dateOf(d).getMonth()];

ACT.bodyGo = el => {
  const id = el.dataset.k,
    k = "n4b_" + id,
    d = el.dataset.d;
  if (!d) return openPage({ kind: k });
  // a row of one day opens that day
  const st = graphState(k),
    r0 = st.r;
  st.r = "D";
  st.pick = null;
  openPage({ kind: k, day: d, _r0: r0 });
};

// one day back or on, over the graph of a day
const STEP_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
const dayStepper = d => {
  const on = (n, w) =>
    '<button data-a="bodyDay" data-d="' +
    shiftDay(d, n) +
    '" aria-label="' +
    w +
    '"' +
    (bandDay(shiftDay(d, n)) ? "" : " disabled") +
    ">" +
    STEP_ICON +
    "</button>";
  return (
    '<div class="b-day">' +
    on(-1, "The day before") +
    "<b>" +
    (d === TODAY || d === shiftDay(TODAY, -1)
      ? dayWordOf(d) + ", " + dateOf(d).getDate() + " " + MONTHS_SHORT[dateOf(d).getMonth()]
      : dateLine(d)) +
    "</b>" +
    on(1, "The next day") +
    "</div>"
  );
};
ACT.bodyDay = el => {
  if (!PAGE || el.disabled) return;
  PAGE.day = el.dataset.d;
  haptic();
  redrawGraph();
};

// ---------- Under the graph ----------
function aboutMeasure(id) {
  const M = BAND_MEASURES[id],
    g = BAND_GIVES.find(x => x[0] === M.gives) || [];
  return (
    bodyHeading("What it means") +
    '<div class="n6-hw b-say"><p>' +
    M.say +
    '</p></div><div class="n4-list b-from">' +
    [
      ["Fitbit Air", g[2]],
      ["Garmin CIRQA", g[3]],
    ]
      .map(
        x =>
          '<button class="n4-li b-li" data-a="bandInfo"><div class="n4-m"><b>' +
          x[0] +
          "</b></div><em>" +
          GIVES_WORDS[x[1]] +
          "</em></button>"
      )
      .join("") +
    "</div>"
  );
}
const dayBelow = (id, d) => BAND_MEASURES[id].dayRows(d) + aboutMeasure(id);
function rangeBelow(id, r) {
  const M = BAND_MEASURES[id],
    d = newestBandDay();
  return (M.more ? M.more(d) : "") + (M.share ? shareOfNight(id, r) : "") + rangeRows(id, r) + aboutMeasure(id);
}
// the days of the week, the weeks of the month, the months of the half year or year
function rangeRows(id, r) {
  const M = BAND_MEASURES[id],
    row = (name, sub, ds, go) => {
      const v = bandMean(ds, M.of);
      if (v == null) return "";
      const L = M.how === "span" && ds.map(d => bandValue(d, M.span)).filter(Boolean),
        t =
          '<div class="n4-m"><b>' +
          name +
          "</b>" +
          (sub ? "<span>" + sub + "</span>" : "") +
          "</div><em>" +
          (M.how === "bed"
            ? clockHtml(v) + "<q>to</q>" + clockHtml(bandMean(ds, x => x.night.up))
            : L
              ? spanText(Math.min(...L.map(x => x[0])), Math.max(...L.map(x => x[1])))
              : M.f(v) + unitHtml(M.u)) +
          "</em>";
      return go
        ? '<button class="n4-li b-li" data-a="bodyGo" data-k="' + id + '" data-d="' + go + '">' + t + ROW_ARROW + "</button>"
        : '<div class="n4-li b-li">' + t + "</div>";
    };
  const past = ds => ds.filter(d => d <= TODAY);
  if (r === "W")
    return listOf(
      "Day by day",
      past(thisWeekDays())
        .reverse()
        .map(d => row(d === TODAY ? "Today" : WEEKDAY_NAMES[dateOf(d).getDay()], "", [d], M.day && d))
    );
  if (r === "M")
    return listOf(
      "Week by week",
      fourWeeks().map((ds, i) => row("Week " + (i + 1), daySpan(ds), past(ds)))
    );
  const T = dateOf(TODAY),
    ms = [...Array(r === "Y" ? T.getMonth() + 1 : 6)].map((_, i) => dstr(new Date(T.getFullYear(), T.getMonth() - i, 1, 12)).slice(0, 7));
  return listOf(
    "Month by month",
    ms.map(m =>
      row(
        MONTHS[+m.slice(5) - 1],
        M.how === "span" || id === "vo2" ? "" : NIGHTLY.has(id) ? "Average a night" : "Average a day",
        past(monthDays(m))
      )
    )
  );
}
const listOf = (t, L) => (L.join("") ? bodyHeading(t) + '<div class="n4-list">' + L.join("") + "</div>" : "");

// ---------- Readiness ----------
function readyDayGraph(d) {
  const s = readiness(d);
  return {
    kind: "html",
    label: "Out of 100",
    value: s ? String(s.score) : "--",
    unit: "",
    side: [
      "Your body looks",
      s ? '<span class="b-word">' + { High: "Ready", Moderate: "All right", Low: "Tired" }[readyWord(s.score)] + "</span>" : "",
    ],
    pill: "",
    html: '<div class="b-dial">' + ringDial(226, 44, s ? s.score / 100 : 0, "bk-ready", true) + "</div>",
  };
}
const READY_NAMES = {
  hrv: ["HRV", "hrv", v => round0(v) + "<small>ms</small>"],
  rest: ["Resting heart rate", "rest", v => round0(v) + "<small>bpm</small>"],
  sleep: ["Sleep", "sleep", v => hoursMinutesHtml(v)],
  sleep3: ["Sleep, last 3 nights", "need", v => hoursMinutesHtml(v)],
  load: ["Training, last 7 days", "load", v => round0(v)],
  stress: ["Stress, the day before", "stress", v => round0(v)],
};
function readyRows(d) {
  const s = readiness(d);
  if (!s) return "";
  const say = p => (p >= 72 ? "Helps a lot" : p >= 50 ? "Normal" : p >= 30 ? "Pulls it down" : "Pulls it down a lot");
  return (
    bodyHeading("What made this number") +
    '<div class="n4-list b-ready">' +
    s.parts
      .map(x => {
        const N = READY_NAMES[x.part.id];
        return (
          '<button class="n4-li b-li bk-' +
          BAND_MEASURES[N[1]].c +
          '" data-a="bodyGo" data-k="' +
          N[1] +
          '"' +
          (BAND_MEASURES[N[1]].day && x.part.id !== "stress" ? ' data-d="' + d + '"' : "") +
          '><div class="n4-m"><b>' +
          N[0] +
          '</b><i class="b-meter"><u style="width:' +
          Math.max(3, x.p).toFixed(0) +
          '%"></u></i><span>' +
          say(x.p) +
          '</span></div><em class="b-two"><b class="n4-cc">' +
          N[2](x.v) +
          "</b><span>" +
          (x.part.id === "sleep" || x.part.id === "sleep3" ? "Need " : "Usual ") +
          N[2](x.usual)
            .replace(/<small>(?=[hm]<)/g, "")
            .replace(/<small>/g, " ")
            .replace(/<\/small>/g, "") +
          "</span></em>" +
          ROW_ARROW +
          "</button>"
        );
      })
      .join("") +
    "</div>"
  );
}

// ---------- Sleep ----------
function sleepDayGraph(d) {
  const n = bandDay(d).night;
  return {
    kind: "html",
    label: "Asleep",
    value: hoursMinutesHtml(n.asleep),
    unit: "",
    side: ["Sleep score", n.score + "<small>/100</small>"],
    pill: "",
    html: nightGraph(d),
  };
}
function sleepRows(d) {
  const n = bandDay(d).night,
    all = n.inBed;
  return (
    bodyHeading("Stages") +
    '<div class="n4-list b-parts">' +
    ["deep", "rem", "light", "awake"]
      .map(
        s =>
          '<button class="n4-li b-li" data-a="bodyGo" data-k="' +
          s +
          '"><div class="n4-m"><b>' +
          stageName(s) +
          "<q>" +
          Math.round((n.min[s] / all) * 100) +
          '%</q></b><div class="b-tr"><i class="s-' +
          s +
          '" style="width:' +
          ((n.min[s] / Math.max(...Object.values(n.min))) * 100).toFixed(1) +
          '%"></i></div></div><em>' +
          hoursMinutesHtml(n.min[s]) +
          "</em>" +
          ROW_ARROW +
          "</button>"
      )
      .join("") +
    "</div>" +
    statList(
      [
        ["In bed", hoursMinutesHtml(n.inBed), "", minuteClock(n.bed * 60) + " to " + minuteClock(n.up * 60), "bed"],
        [
          "Sleep need",
          hoursMinutesHtml(n.need),
          "",
          n.asleep >= n.need ? "You got it" : plainMinutes(n.need - n.asleep) + " short",
          "need",
        ],
        ["Fell asleep in", n.fall, "min"],
        [
          "Woke up",
          n.wakes,
          n.wakes === 1 ? "time" : "times",
          n.longWakes ? n.longWakes + " of them 5 minutes or more" : "All of them short",
        ],
        ["Small moves", n.stir, "", "Turning over without waking up"],
        ["Asleep while in bed", Math.round((n.asleep / n.inBed) * 100), "%", "85 and up is good"],
        n.nap ? ["Nap", n.nap, "min", "During the day"] : null,
      ],
      "The night in numbers"
    ) +
    statList(
      [
        ["Resting heart rate", bandDay(d).day.rest, "bpm", "", "rest"],
        ["HRV", n.hrv, "ms", "", "hrv"],
        ["Breathing rate", round1(n.br), "a min", "", "breath"],
        ["Blood oxygen", round0(n.ox), "%", "", "ox"],
        ["Skin temperature", signed1(n.temp), "°C", "", "temp"],
      ],
      "Your body that night"
    )
  );
}
const shareOfNight = (id, r) => {
  const s = BAND_MEASURES[id].share,
    ds = daysInRangeOf(r),
    v = bandMean(ds, x => (x.night.min[s] / x.night.inBed) * 100),
    u = bandMean(daysBefore(shiftDay(TODAY, 1), 90), x => (x.night.min[s] / x.night.inBed) * 100);
  return v == null
    ? ""
    : statList([
        ["Part of the night", round0(v), "%", LIST_TITLES[r]],
        ["Your last 3 months", round0(u), "%"],
      ]);
};
const daysInRangeOf = r =>
  (r === "W"
    ? thisWeekDays()
    : r === "M"
      ? rangeBuckets(0).month
      : r === "6M"
        ? rangeBuckets(0).six.g.flat()
        : rangeBuckets(0).yr.flatMap(monthDays)
  ).filter(d => d <= TODAY);
function sleepBank() {
  const ds = daysBefore(shiftDay(newestBandDay(), 1), 7),
    got = bandMean(ds, r => r.night.asleep) * 7,
    need = bandMean(ds, r => r.night.need) * 7,
    x = need - got;
  return statList(
    [
      ["You needed", hoursMinutesHtml(need), ""],
      ["You slept", hoursMinutesHtml(got), "", "", "sleep"],
      [x > 0 ? "Missing" : "More than you needed", hoursMinutesHtml(Math.abs(x)), ""],
    ],
    "Last 7 nights"
  );
}

// ---------- Heart ----------
const zoneText = (max, i) => Math.round(max * (0.5 + i * 0.1)) + " to " + (i === 4 ? max : Math.round(max * (0.6 + i * 0.1)) - 1) + " bpm";
const ZONE_NAMES = ["Zone 1, very easy", "Zone 2, easy", "Zone 3, medium", "Zone 4, hard", "Zone 5, all out"];
function zoneList(Z, max, title) {
  const all = Z.reduce((a, b) => a + b, 0) || 1;
  return partList(ZONE_NAMES.map((n, i) => [n, Z[i], Z[i] / all, zoneText(max, i), 0, "s-z" + (i + 1)]).reverse(), title);
}
const zoneRows = (ds, title) => {
  const L = ds.map(d => bandDay(d)).filter(Boolean);
  return L.length
    ? zoneList(
        [0, 1, 2, 3, 4].map(i => L.reduce((a, r) => a + r.day.zones[i], 0)),
        L[L.length - 1].day.maxHeart,
        title
      )
    : "";
};
function heartRows(d) {
  const r = bandDay(d),
    V = r.day.heart,
    i0 = Math.round(((r.night.up % 24) * 60) / 5),
    awake = V.slice(i0),
    top = V.indexOf(Math.max(...V));
  return (
    statList([
      ["Resting", r.day.rest, "bpm", "", "rest"],
      ["Asleep", round0(r.night.hr), "bpm", "Average of the night"],
      awake.length ? ["Awake", round0(meanOf(awake)), "bpm", "Average of the day"] : null,
      ["Highest", V[top], "bpm", "At " + minuteClock(top * 5)],
      ["Lowest", Math.min(...V), "bpm", "At " + minuteClock(V.indexOf(Math.min(...V)) * 5)],
    ]) +
    zoneList(r.day.zones, r.day.maxHeart, "Time in each zone") +
    (r.day.workouts.length
      ? bodyHeading("Workouts that day") +
        '<div class="n4-list">' +
        r.day.workouts.map((w, i) => bandWorkoutRow(d, i, w)).join("") +
        "</div>"
      : "")
  );
}
const ZONE_GOAL = 150;
function zoneGoal() {
  const ds = thisWeekDays().filter(d => d <= TODAY),
    v = ds.reduce((a, d) => a + (bandValue(d, r => r.day.zoneMin) || 0), 0),
    hard = ds.reduce((a, d) => a + (bandValue(d, r => r.day.zones[3] + r.day.zones[4]) || 0), 0),
    f = Math.min(1, v / ZONE_GOAL);
  return (
    bodyHeading("This week's goal") +
    '<div class="n6-hw b-goal"><p><b class="n4-cc">' +
    v +
    "</b><q>of " +
    ZONE_GOAL +
    ' minutes</q></p><div class="n6-pb"><i style="width:' +
    (f * 100).toFixed(1) +
    '%"></i></div><div class="n6-px"><span>' +
    (v >= ZONE_GOAL ? "Done" : ZONE_GOAL - v + " to go") +
    "</span><span>" +
    hard +
    " hard minutes, counted twice</span></div></div>"
  );
}
function loadNumbers(d) {
  const of = BAND_MEASURES.load.of,
    wk = (bandMean(daysBefore(shiftDay(d, 1), 7), of) || 0) * 7,
    mo = (bandMean(daysBefore(shiftDay(d, 1), 28), of) || 0) * 7;
  return { wk, mo, lo: mo * 0.8, hi: mo * 1.3, q: mo ? wk / mo : 1 };
}
const loadWord = L => (L.wk > L.hi ? "A lot more than usual" : L.wk < L.lo ? "Less than usual" : "In your usual range");
// the last seven days on a line, his usual range is the lit part
const loadLine = L => {
  const top = Math.max(L.hi * 1.35, L.wk * 1.08),
    x = v => ((v / top) * 100).toFixed(1);
  return (
    '<div class="b-load"><i style="left:' +
    x(L.lo) +
    "%;width:" +
    x(L.hi - L.lo) +
    '%"></i><b style="left:' +
    x(L.wk) +
    '%"></b></div><div class="b-loadx"><span style="left:' +
    x(L.lo) +
    '%">' +
    round0(L.lo) +
    '</span><span style="left:' +
    x(L.hi) +
    '%">' +
    round0(L.hi) +
    "</span></div>"
  );
};
function loadRows() {
  const d = newestBandDay(),
    L = loadNumbers(d),
    F = [0, 0, 0],
    ds = daysBefore(shiftDay(d, 1), 28);
  ds.forEach(x => {
    const r = bandDay(x);
    if (!r) return;
    const z = r.day.zones;
    F[0] += z[0] * 0.35 + z[1] * 0.75 + z[2] * 0.7;
    F[1] += z[2] * 0.8 + z[3] * 2.6;
    F[2] += z[4] * 4 + r.day.workouts.reduce((a, w) => a + w.anaerobic * 6, 0);
  });
  const all = F[0] + F[1] + F[2] || 1;
  return (
    bodyHeading("Last 7 days") +
    '<div class="n6-hw b-goal"><p><b class="n4-cc">' +
    round0(L.wk) +
    "</b><q>" +
    loadWord(L) +
    "</q></p>" +
    loadLine(L) +
    "</div>" +
    bodyHeading("What kind, last 4 weeks") +
    '<div class="n4-list b-parts">' +
    [
      ["Easy", F[0], "Walking and easy training", 0.45],
      ["Hard", F[1], "Out of breath", 0.72],
      ["Very hard", F[2], "Short and all out", 1],
    ]
      .map(
        x =>
          '<div class="n4-li b-li"><div class="n4-m"><b>' +
          x[0] +
          "<q>" +
          x[2] +
          '</q></b><div class="b-tr"><i style="opacity:' +
          x[3] +
          ";width:" +
          ((x[1] / Math.max(...F)) * 100).toFixed(1) +
          '%"></i></div></div><em>' +
          Math.round((x[1] / all) * 100) +
          "<small>%</small></em></div>"
      )
      .join("") +
    "</div>"
  );
}
function movedHours(d) {
  const r = bandDay(d),
    a = Math.floor(r.night.up % 24),
    H = r.day.hours;
  return (
    bodyHeading("Hours you moved, " + dayWordOf(d).toLowerCase()) +
    '<div class="n6-hw b-hrs"><div>' +
    H.map((v, h) => '<i class="' + (h < a ? "z" : v >= 250 ? "y" : "") + '"></i>').join("") +
    '</div><p><span>12 AM</span><span>6 AM</span><span>12 PM</span><span>6 PM</span><span></span></p></div><p class="hx3-no">An hour is lit when you took 250 steps or more in it.</p>'
  );
}

// ---------- Workouts the band saw. They never go into his log ----------
const WORKOUT_ICONS = {
  Strength:
    '<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M10 14h8M7.5 8.5v11M4 11v6M20.500 8.500v11M24 11v6"/></svg>',
  Run: '<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="17.500" cy="5.200" r="2.100" fill="currentColor" stroke="none"/><path d="M9 11.500l4-2.500 3.500 2-3 5 3.500 3-1 5.500M13.500 16l-2 3.500H7M16.500 11l2 2.500h3.500"/></svg>',
  Walk: '<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="14.500" cy="4.800" r="2.100" fill="currentColor" stroke="none"/><path d="M14 9.500l-1 7 3.500 3 1 5M13 16.500l-1.500 4-2.500 4M10 14.500l.8-3.500 3.200-1.500 2.500 3.500 2.500 1"/></svg>',
};
const bandWorkoutRow = (d, i, w, long) =>
  '<button class="n4-li b-li b-wo bk-load" data-a="bandWorkout" data-d="' +
  d +
  '" data-i="' +
  i +
  '"><span class="b-ic">' +
  WORKOUT_ICONS[w.kind] +
  '</span><div class="n4-m"><b>' +
  w.kind +
  "</b><span>" +
  (long ? dateLine(d) + ", " : "") +
  minuteClock(w.at) +
  ", " +
  w.avg +
  ' bpm</span></div><em class="n4-cc">' +
  w.min +
  "<small>min</small></em>" +
  ROW_ARROW +
  "</button>";
function bandWorkouts(n) {
  const L = [];
  for (let i = 0; i < 120 && L.length < n; i++) {
    const d = shiftDay(TODAY, -i),
      r = bandDay(d);
    if (r) r.day.workouts.forEach((w, j) => L.push({ d, i: j, w }));
  }
  return L;
}
ACT.bandWorkout = el => openPage({ kind: "n4b_one", day: el.dataset.d, i: +el.dataset.i });
const bodyPage = (k, title, cls, body) =>
  wrapHomePage(
    k,
    pageShell(title, "n4-glow b-pg bk-" + cls, body + '<div style="height:50px"></div>', bandIsExample() ? EXAMPLE_PILL : NO_PILL)
  );
PAGE_VIEWS.n4b_wos = () => {
  const L = bandWorkouts(60),
    by = {};
  L.forEach(x => (by[x.d.slice(0, 7)] = by[x.d.slice(0, 7)] || []).push(x));
  const wk = L.filter(x => x.d >= weekStartOf(TODAY));
  return bodyPage(
    "n4b_wos",
    "Workouts",
    "load",
    '<div class="n4-hd"><div class="n4-hd2"><span>Time</span><b>' +
      hoursMinutesHtml(wk.reduce((a, x) => a + x.w.min, 0)) +
      "</b></div><span>This week</span><b>" +
      wk.length +
      '</b></div><p class="hx3-no b-note">What your band saw. It stays apart from the workouts you log in NitFit.</p>' +
      Object.keys(by)
        .map(
          m =>
            bodyHeading(MONTHS[+m.slice(5) - 1]) +
            '<div class="n4-list">' +
            by[m].map(x => bandWorkoutRow(x.d, x.i, x.w, 1)).join("") +
            "</div>"
        )
        .join("")
  );
};
PAGE_VIEWS.n4b_one = () => {
  const r = bandDay(PAGE.day),
    w = r && r.day.workouts[PAGE.i];
  if (!w) return bodyPage("n4b_one", "Workout", "load", "");
  const n = w.heart.length,
    sc = fairScale(Math.min(...w.heart), w.max),
    g = {
      line: 1,
      fill: 1,
      bars: w.heart,
      min: sc.min,
      max: sc.max,
      ticks: sc.ticks,
      vl: [0, 0.25, 0.5, 0.75, 1],
      xl: [0, 0.25, 0.5, 0.75].map(x => ({ x, t: minuteClock(w.at + x * w.min) })),
      xs: w.heart.map((_, i) => (n > 1 ? i / (n - 1) : 0)),
      cls: "b-one",
    };
  return bodyPage(
    "n4b_one",
    w.kind,
    "load",
    '<div class="n4-hd"><div class="n4-hd2"><span>Average heart rate</span><b>' +
      w.avg +
      "<small>bpm</small></b></div><span>" +
      dateLine(PAGE.day) +
      ", " +
      minuteClock(w.at) +
      "</span><b>" +
      w.min +
      "<small>min</small></b></div>" +
      barGraph(g, false, null) +
      statList([
        ["Highest heart rate", w.max, "bpm"],
        ["Calories", w.kcal, "kcal"],
        w.km ? ["Distance", w.km.toFixed(1), "km"] : null,
        w.km && w.kind === "Run"
          ? ["Pace", Math.floor(w.min / w.km) + ":" + pad2(Math.round(((w.min / w.km) % 1) * 60) % 60), "a km"]
          : null,
        w.reps ? ["Reps it counted", w.reps, "", "Garmin only, and it can miss some"] : null,
        ["Training load", w.load, "", "What it added to your week", "load"],
      ]) +
      zoneList(w.zones, r.day.maxHeart, "Time in each zone") +
      statList(
        [
          ["For your stamina", w.aerobic.toFixed(1), "of 5"],
          ["For short, hard efforts", w.anaerobic.toFixed(1), "of 5"],
          ["Rest before the next hard one", w.recover, "hours", "A guess by the band"],
        ],
        "What it did for you"
      )
  );
};

// ---------- Heart alerts ----------
const ALERT_KINDS = [
  ["High heart rate", "While you sat still for 10 minutes"],
  ["Low heart rate", "While you sat still for 10 minutes"],
  ["Uneven heartbeat", "Fitbit Air looks for it while you rest"],
];
PAGE_VIEWS.n4b_alerts = () => {
  const ds = rangeBuckets(0).month.filter(d => bandDay(d)),
    n = ds.reduce((a, d) => a + bandDay(d).day.alerts.length, 0);
  return bodyPage(
    "n4b_alerts",
    "Heart alerts",
    "heart",
    '<div class="n4-hd"><div class="n4-hd2"><span>Days worn</span><b>' +
      ds.length +
      "<q>of 30</q></b></div><span>Last 30 days</span><b" +
      (n ? "" : ' class="b-none"') +
      ">" +
      (n || "None") +
      "</b></div>" +
      statList(
        ALERT_KINDS.map((x, i) => [
          x[0],
          ds.reduce((a, d) => a + bandDay(d).day.alerts.filter(z => z === i).length, 0) || "None",
          "",
          x[1],
        ]),
        "What the band watches for"
      ) +
      bodyHeading("What it means") +
      '<div class="n6-hw b-say"><p>No alert does not mean that everything is fine. A band can miss things, and it can be wrong. If your chest hurts, you faint or your heart races for no reason, get medical help. Don\'t wait for the band.</p></div>'
  );
};

// ---------- Which band gives what ----------
// [id, name, Fitbit Air, Garmin CIRQA]. in: NitFit can read it. own: NitFit works it out from the rest. app: it stays in the band's own app.
// ask: not sure yet. no: the band doesn't measure it. Checked on 25 Dec 2026 on the makers' pages: notes/progress-bands.md in the project folder
const GIVES_WORDS = {
  in: "Can come in",
  own: "NitFit works it out",
  app: "Only in its own app",
  ask: "Not sure yet",
  no: "Doesn't measure it",
};
const BAND_GIVES = [
  ["sleep", "Sleep and its stages", "in", "in"],
  ["bed", "Bedtime and naps", "in", "in"],
  ["sscore", "Sleep score", "app", "in"],
  ["need", "Sleep need", "no", "in"],
  ["hrv", "HRV", "in", "in"],
  ["rest", "Resting heart rate", "in", "in"],
  ["heart", "Heart rate all day", "in", "in"],
  ["zones", "Heart zones", "in", "in"],
  ["zmin", "Zone minutes", "in", "in"],
  ["alerts", "Heart alerts", "in", "app"],
  ["vo2", "VO2 max", "in", "in"],
  ["breath", "Breathing rate", "in", "in"],
  ["ox", "Blood oxygen", "in", "in"],
  ["breaks", "Breathing shifts", "no", "in"],
  ["temp", "Skin temperature", "in", "ask"],
  ["energy", "Energy", "no", "in"],
  ["stress", "Stress", "app", "in"],
  ["ready", "Readiness", "own", "own"],
  ["load", "Training load", "own", "own"],
  ["steps", "Steps", "in", "in"],
  ["km", "Distance", "in", "in"],
  ["kcal", "Calories", "in", "in"],
  ["still", "Sitting still", "in", "ask"],
  ["wos", "Workouts", "in", "in"],
];
PAGE_VIEWS.n4b_band = () => {
  const g = PAGE.g || 0,
    c = w => BAND_GIVES.filter(x => x[2 + g] === w),
    group = (t, w) => {
      const L = c(w);
      return L.length
        ? bodyHeading(t) +
            '<div class="n4-list">' +
            L.map(x => '<div class="n4-li b-li"><div class="n4-m"><b>' + x[1] + "</b></div></div>").join("") +
            "</div>"
        : "";
    };
  return wrapHomePage(
    "n4b_band",
    pageShell(
      "Your band",
      "b-pg bk-app",
      '<div class="n4-seg" style="grid-template-columns:1fr 1fr"><i class="n4-th" style="width:calc((100% - 4px) / 2);transform:translateX(' +
        g * 100 +
        '%)"></i>' +
        ["Fitbit Air", "Garmin CIRQA"]
          .map((n, i) => '<button data-a="bandPick" data-i="' + i + '" class="' + (i === g ? "on" : "") + '">' + n + "</button>")
          .join("") +
        '</div><div class="n4-hd"><span>NitFit can fill</span><b>' +
        (c("in").length + c("own").length) +
        "<small>of " +
        BAND_GIVES.length +
        "</small></b></div>" +
        '<div class="n6-hw b-say"><p>' +
        [
          "Google lets NitFit read these from your account after you sign in. You sign in again often, about once an hour while you use the page. That link still has to be finished and tried with a real band.",
          "Garmin gives you a personal key for your own numbers. NitFit needs a small helper on the internet to use it, and that still has to be built. The key runs out after a year at the latest.",
        ][g] +
        "</p></div>" +
        group("Can come in", "in") +
        group("NitFit works these out", "own") +
        group("Not sure yet", "ask") +
        group("Stay in the band's own app", "app") +
        group("It doesn't measure these", "no") +
        '<div style="height:50px"></div>',
      NO_PILL
    )
  );
};
ACT.bandPick = el => {
  if ((PAGE.g || 0) === +el.dataset.i) return;
  PAGE.g = +el.dataset.i;
  haptic();
  renderPage();
};
ACT.bandInfo = () =>
  openSheet(
    "Example numbers",
    "",
    '<div class="n4 n4-shc b-sheet"><p>These numbers are made up, so you can see how the page looks. They are not yours.</p><p>They are never saved, and they never touch your workouts, your weight or your Training score.</p><p>Once your band is linked, its numbers take their place.</p><button class="n4-pill n4-c" data-a="bandPage">What each band can fill</button></div>',
    { name: "bandinfo" }
  );
ACT.bandPage = () => {
  closeSheet();
  openPage({ kind: "n4b_band" });
};
