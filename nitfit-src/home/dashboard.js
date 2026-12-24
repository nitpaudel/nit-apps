// Home. dashboardHtml() draws the page, cardHtml(id) one card. Which cards are on it, and in what order, is part of his saved settings
// (homeSettings, checked by readLayout): a plain name, "m-lats" for the sets of a muscle, "b-waist" for a body size.

// Only Training score is fixed on top. Under it Sets and Exercises, then Workouts and Weigh-in, and every one of them moves.
const FIXED_CARDS = ["score"],
  FIRST_CARDS = FIXED_CARDS.concat(["sets", "ex", "work", "weighin", "m-lats", "m-sidedelts", "scale"]),
  LAYOUT_VERSION = 2;
const CARD_IDS = [
  "work",
  "ex",
  "sets",
  "weighin",
  "scale",
  "steps",
  "sleep",
  "records",
  "next",
  "streak",
  "strength",
  "goal",
  "last",
  "time",
  "wdays",
  "sizes",
  "stepgoal",
  "dist",
  "bedtime",
  "stages",
];

// Any saved layout, also an old or a broken one, becomes a good one when it is read: the fixed cards on top, then his own cards
// in his own order, each once. The old Morning weigh-in row and the section titles are gone; if the row was his only way to log
// a weight, the Weigh-in card takes its place.
// lay = which order the layout was saved in. In layouts without it, Workouts and Exercises were always on top. Such a layout moves over
// once: Sets, Exercises, Workouts, Weigh-in, then the rest as he has it. Nothing is lost, and a card he had taken off stays off.
function readLayout(L, meas, lay) {
  if (!Array.isArray(L)) return FIRST_CARDS.slice();
  const has = L.includes("weighin"),
    ok = id =>
      CARD_IDS.includes(id) ||
      (id.startsWith("m-") && MUSCLE_NAMES[id.slice(2)]) ||
      (id.startsWith("b-") && (meas || []).some(m => m && "b-" + m.id === id)),
    out = [];
  L.forEach(id => {
    if (typeof id !== "string") return;
    if (id === "weigh" && !has) id = "weighin";
    if (ok(id) && !out.includes(id)) out.push(id);
  });
  if (lay !== LAYOUT_VERSION) {
    const top = ["sets", "ex", "work", "weighin"].filter(id => id === "ex" || id === "work" || out.includes(id));
    return FIXED_CARDS.concat(
      top,
      out.filter(id => !top.includes(id))
    );
  }
  return FIXED_CARDS.concat(out);
}

// muscles you can track with a "sets this week" card
const MUSCLE_NAMES = {
  lats: "Lats",
  sidedelts: "Side Delts",
  chest: "Chest",
  biceps: "Biceps",
  triceps: "Triceps",
  frontdelts: "Front Delts",
  reardelts: "Rear Delts",
  upperback: "Upper Back",
  traps: "Traps",
  abs: "Abs",
  forearms: "Forearms",
  quads: "Quads",
  hams: "Hamstrings",
  glutes: "Glutes",
  calves: "Calves",
};

// body parts a measurement card can show (its picture)
const cardPicture = p => "pictures/cards/" + p + ".webp";
const BODY_PARTS = {
  waist: "Waist",
  chest: "Chest",
  arms: "Arms",
  shoulders: "Shoulders",
  thighs: "Thighs",
  calves: "Calves",
  neck: "Neck",
  forearms: "Forearms",
  glutes: "Hips",
};
const FIRST_MEASURES = [
  { id: "waist", n: "Waist", p: "waist", v: DEMO ? 30.7 : 0 },
  { id: "chest", n: "Chest", p: "chest", v: DEMO ? 39.5 : 0 },
  { id: "arms", n: "Arms", p: "arms", v: DEMO ? 14.2 : 0 },
  { id: "shoulders", n: "Shoulders", p: "shoulders", v: DEMO ? 47 : 0 },
  { id: "thighs", n: "Thighs", p: "thighs", v: DEMO ? 22.4 : 0 },
  { id: "calves", n: "Calves", p: "calves", v: DEMO ? 14.6 : 0 },
];
const CONNECTIONS = [
  ["apple", "Apple Health"],
  ["fitbit", "Fitbit"],
  ["whoop", "WHOOP"],
  ["garmin", "Garmin"],
  ["oura", "Oura Ring"],
  ["polar", "Polar"],
  ["samsung", "Samsung Health"],
  ["amazfit", "Amazfit"],
];
const FIRST_NOTIFICATIONS = {
  all: true,
  wo: true,
  woT: "6:30 AM",
  woD: "Mon to Sat",
  wi: true,
  wiT: "7:00 AM",
  rest: true,
  pb: true,
  wk: true,
  wkT: "Sunday, 8:00 PM",
};

function homeSettings() {
  // Everything Settings keeps, with defaults filled in
  const c = (S.settings && S.settings.n4) || {};
  return {
    prof: Object.assign({ name: "Nit Paudel", user: "nit", goal: "V-taper by July 2027" }, c.prof || {}),
    dash: readLayout(c.dash, c.meas || FIRST_MEASURES, c.lay),
    lay: LAYOUT_VERSION,
    lift: c.lift || "",
    look: c.look && typeof c.look === "object" ? c.look : {},
    pause: Array.isArray(c.pause) ? c.pause : [],
    mus: c.mus || ["lats", "sidedelts"],
    musAsked: !!c.musAsked,
    body: Object.assign({ h: 176, bd: "", sex: "", w0: 0, wg: 72, unit: "in" }, c.body || {}),
    meas: c.meas || FIRST_MEASURES.map(x => Object.assign({}, x)),
    notif: Object.assign({}, FIRST_NOTIFICATIONS, c.notif || {}),
    conn: c.conn || {},
    goal: c.goal || 6,
    split: c.split || 6,
    rest: c.rest || 2,
    wkStart: c.wkStart || "sun",
    fb: c.fb || [],
    app: Object.assign({ start: "dashboard", ask: false, recap: false, calm: false }, c.app || {}), // Settings, When NitFit opens and Less motion
  };
}

// where the way to the goal starts. The app once put 63.4 in here by itself, a number he never picked, and saved it
// together with other settings. So 63.4 only counts when he typed it (w0t). Otherwise it's his first weigh-in. Nothing saved is changed.
function goalStartWeight(c) {
  const b = c.body,
    m = weightByDay(),
    d = Object.keys(m)
      .filter(x => x <= TODAY)
      .sort()[0];
  return +b.w0 > 0 && (b.w0t || +b.w0 !== 63.4) ? +b.w0 : d ? m[d] : 0;
}
function saveHomeSettings(patch) {
  const c = homeSettings();
  Object.assign(c, patch);
  addEvent("settings.upserted", { n4: c });
  homeStillSame = false;
}
const settingNumber = v => Number(v).toLocaleString("en-US");

function dashboardHtml() {
  syncDayRecords();
  const c = homeSettings();
  return wrapHomePage(
    "n4dash",
    '<div class="n4-dhead"><h1 class="n4-lt">Dashboard</h1><a class="n4-avatar" data-a="n4acct" aria-label="Profile">' +
      avatarFace() +
      '</a></div><div class="n4-dpad">' +
      (storageBroken ? '<div class="n4-live"><div class="d2bk"><i></i>' + esc(storageBroken) + "</div></div>" : "") +
      '<div class="n4-dg">' +
      cardsHtml(c.dash, c) +
      '</div><button class="n7-ed" data-a="n4edit">Edit Dashboard</button></div>'
  ); // the button is like Apple's "Edit Summary"
}

// the Training score card follows this week's real days, so on a day with no training yet it reads 0
function weekScore(t) {
  const d = thisWeekDays(t || TODAY).filter(
    x => x <= TODAY && !isPausedDay(x) && ((dayRecords[x] || {}).s || (x === TODAY ? brainQueue(x, 1)[0] : dayKeyFor(x)))
  );
  return d.length ? d.reduce((a, x) => a + ((dayRecords[x] || {}).f || 0), 0) / d.length : 0;
} // rest days don't pull the week down
function scoreCard() {
  const f = weekScore(),
    p = currentPause(),
    day = p && p.b === TODAY; // p: the score is paused
  return (
    '<a class="n4-card n4-ring n4-k-score n4-w2" data-a="n4go" data-k="n4score"><b class="n4-ct">Training score</b>' +
    CARD_ARROW +
    '<div class="n4-rw"><div class="n4-rd">' +
    (p ? grayRing(108, 21) : ringDial(108, 21, f, "n4-k-score", true)) +
    "</div>" +
    (p
      ? '<div class="n4-rm n7-pz"><span>' +
        (day ? "Paused" : "Paused until") +
        "</span><b>" +
        (day ? "Today" : dateText(dayAfterPause(p))) +
        "</b></div>"
      : '<div class="n4-rm"><span>This week</span><b class="n4-cc">' + Math.round(f * 100) + "<i>/100</i></b></div>") +
    "</div></a>"
  );
}

// Sets and Exercises cards are drawn live, so the week follows "Week starts on" and a tap on a day shows that day
const pickedCardDay = { sets: null, ex: null };
function dayCardBody(kind, still) {
  const days = thisWeekDays(TODAY),
    recs = days.map(d => dayRecords[d]),
    sel = pickedCardDay[kind];
  const val = (r, d) => (!r || d > TODAY ? 0 : kind === "sets" ? r.s || 0 : (r.x || []).length);
  const vals = days.map((d, i) => val(recs[i], d)),
    mx = Math.max(1, ...vals) * 1.1,
    ti = days.indexOf(TODAY);
  let top;
  if (sel == null) top = '<span class="n4-cs">This week</span><b class="n4-big n4-cc">' + vals.reduce((a, b) => a + b, 0) + "</b>";
  else {
    const d = dateOf(days[sel]);
    top =
      '<span class="n4-cs">' +
      WEEKDAY_NAMES[d.getDay()].slice(0, 3) +
      " " +
      d.getDate() +
      " " +
      MONTHS[d.getMonth()].slice(0, 3) +
      '</span><b class="n4-big n4-cc">' +
      (vals[sel] || "Rest") +
      "</b>";
  }
  const cols = vals
    .map(
      (v, i) =>
        '<i data-a="n4dbar" data-c="' +
        kind +
        '" data-i="' +
        i +
        '" class="' +
        (sel != null && sel !== i ? "n4-dim" : "") +
        '">' +
        (v ? '<em style="height:' + Math.round((v / mx) * 100) + '%"></em>' : "") +
        "</i>"
    )
    .join("");
  const lab = weekLetters()
    .split("")
    .map(
      (l, i) => '<span class="' + (i === sel ? "n4-sel" : i === ti && sel == null ? "n4-on" : i > ti ? "n4-ft" : "") + '">' + l + "</span>"
    )
    .join("");
  return (
    top +
    '<div class="n4-wk n4-wkw' +
    (still ? " n4-still" : "") +
    '"><div class="n4-wp">' +
    cols +
    '</div><div class="n4-wx">' +
    lab +
    "</div></div>"
  );
}
function dayCard(kind) {
  const t = kind === "sets" ? "Sets" : "Exercises",
    k = kind === "sets" ? "n4-k-sets" : "n4-k-ex";
  return (
    '<div class="n4-card n4-mini ' +
    k +
    ' n4-dcard" data-a="n4dcard" data-c="' +
    kind +
    '"><b class="n4-ct">' +
    t +
    "</b>" +
    CARD_ARROW.replace('<span class="n4-chev">', '<span class="n4-chev" data-a="n4go" data-k="n4' + kind + '">') +
    '<div class="n4-dcb">' +
    dayCardBody(kind) +
    "</div></div>"
  );
}
function redrawDayCard(kind) {
  $$('.n4-dcard[data-c="' + kind + '"] .n4-dcb').forEach(b => {
    b.innerHTML = dayCardBody(kind, true);
  });
} // bars rise on open, not on a tap
ACT.n4dbar = el => {
  const k = el.dataset.c,
    i = +el.dataset.i;
  pickedCardDay[k] = pickedCardDay[k] === i ? null : i;
  haptic();
  redrawDayCard(k);
};
ACT.n4dcard = el => {
  const k = el.dataset.c;
  if (pickedCardDay[k] != null) {
    pickedCardDay[k] = null;
    haptic();
    redrawDayCard(k);
    return;
  }
  openPage({ kind: "n4" + k });
};

// the cards of Home, in his order. readLayout() makes that order from what is saved
const cardsHtml = (ids, c) => ids.map(id => cardHtml(id, c).replace(/^(\s*<(?:a|div)\b)/, '$1 data-cid="' + id + '"')).join("");
function weekBarsMini(vals, ti) {
  const mx = Math.max(1, ...vals) * 1.1;
  return (
    '<div class="n4-wk"><div class="n4-wp">' +
    vals.map(v => "<i>" + (v ? '<em style="height:' + Math.round((v / mx) * 100) + '%"></em>' : "") + "</i>").join("") +
    '</div><div class="n4-wx">' +
    weekLetters()
      .split("")
      .map((l, k) => "<span" + (k === ti ? ' class="n4-on"' : k > ti ? ' class="n4-ft"' : "") + ">" + l + "</span>")
      .join("") +
    "</div></div>"
  );
}
function thisWeekDays(t) {
  const m0 = weekStartOf(t || TODAY);
  return [...Array(7)].map((_, k) => shiftDay(m0, k));
}
function sleepHours(d) {
  if (d > TODAY) return 0;
  const gs = n4ghDay(d);
  if (gs && gs.sl) return gs.sl / 60;
  if (!DEMO) return 0; // hours; only a Fitbit knows them
  let a = (+d.replace(/-/g, "") * 7919) >>> 0;
  a = (a * 1664525 + 1013904223) >>> 0;
  return 6.1 + (a / 4294967296) * 2.1;
}

// the card's number is read from the page it opens, so the two can't differ
function muscleSetsThisWeek(k) {
  const P = HOME_PAGES["n4m_" + k],
    R = P && P.i.ranges;
  return R ? +(R[homeSettings().wkStart === "mon" ? "W_m" : "W"] || {}).value || 0 : 0;
}

// One card, by its id: "m-lats" sets for a muscle, "b-waist" a body size, anything else is drawn by CARDS (home/more-cards.js).
// showSamples: on the add screens a card without data shows an example number
const SAMPLE_SIZES = { waist: 30.7, chest: 39.5, arms: 14.2, shoulders: 47, thighs: 22.4, calves: 14.6 };
function cardHtml(id, c) {
  if (CARDS[id]) return CARDS[id](c);
  const card = (act, title, sub, inner) =>
    '<a class="n4-card n4-mini n4-ins n4-k-body" ' +
    act +
    '><b class="n4-ct">' +
    title +
    "</b>" +
    CARD_ARROW +
    '<span class="n4-cs">' +
    sub +
    "</span>" +
    inner +
    "</a>";
  const pic = src => '<img class="n4-bodyc" src="' + src + '" alt="">',
    big = v => '<b class="n4-big n4-cc">' + v + "</b>";
  if (id.startsWith("m-")) {
    const k = id.slice(2),
      n = muscleSetsThisWeek(k);
    return card(opensPage("n4m_" + k), MUSCLE_NAMES[k] || k, "This week", pic(cardPicture(k)) + big(!n && showSamples ? 9 : fmtNumber(n)));
  }
  const m = c.meas.find(x => "b-" + x.id === id);
  if (!m) return "";
  const v = +m.v || 0,
    smp = !v && showSamples ? SAMPLE_SIZES[m.id] || 31 : 0,
    num = big((v ? v.toFixed(1) : smp || "--") + (v || smp ? '<small class="lo">' + c.body.unit + "</small>" : ""));
  return card(
    opensPage("n4body"),
    esc(m.n),
    "Latest",
    (v || smp) && cardLook(id, c) === "tape"
      ? num + tapeSvg(v || smp, c.body.unit)
      : pic(cardPicture(BODY_PARTS[m.p] ? m.p : "waist")) + num
  );
}

let scaleMonth = null;

// the Scale weight card on Home: the last 30 days, drawn from the same numbers as its page
// two small cards and the gap high (370), so the graph is drawn 220 high, not stretched
function scaleCard() {
  const r = scaleMonth,
    card = (label, value, avg, svg) =>
      '<a class="n4-card n4-w2 n4-scw n4-k-scale" data-a="n4go" data-k="n4scale"><b class="n4-ct">Scale weight</b>' +
      CARD_ARROW +
      '<span class="n4-cs">Last 30 days</span><div class="n4-scs">' +
      '<div><span><i class="n4-dot"></i>' +
      label +
      '</span><b class="n4-cc">' +
      value +
      '<small>kg</small></b></div><div><span><i class="n4-dot n4-g"></i>Average</span><b>' +
      avg +
      "<small>kg</small></b></div></div>" +
      svg +
      "</a>";
  const nz = r.bars.concat(r.av || []).filter(Boolean),
    mid = nz.length ? (Math.min(...nz) + Math.max(...nz)) / 2 : 60,
    half = nz.length ? Math.max(0.6, (Math.max(...nz) - Math.min(...nz)) / 2) * 1.12 : 1; // the line uses the whole card
  const X = i => 4 + (i * 310) / 29,
    Y = v => 96 - ((v - mid) / half) * 84,
    pts = [],
    apts = [];
  let prev = null;
  r.bars.forEach((v, i) => {
    const u = v || prev;
    if (u) {
      pts.push([X(i), Y(u)]);
      apts.push([X(i), Y(r.av[i] || u)]);
      prev = u;
    }
  });
  if (pts.length < 2) {
    // fewer than two weigh-ins, an empty graph with only the date axis
    const mo0 = [...Array(30)].map((_, i) => shiftDay(TODAY, i - 29)),
      lab0 = i => dateOf(mo0[i]).getDate() + " " + MONTHS_SHORT[dateOf(mo0[i]).getMonth()];
    let tk0 = "";
    for (let i = 0; i < 30; i++)
      tk0 +=
        i === 0 || i === 15 || i === 29
          ? '<line x1="' +
            X(i).toFixed(1) +
            '" x2="' +
            X(i).toFixed(1) +
            '" y1="193" y2="200" stroke="rgba(235,235,245,.45)" stroke-width="1" stroke-linecap="round"/>'
          : '<circle cx="' + X(i).toFixed(1) + '" cy="196.5" r=".9" fill="rgba(235,235,245,.32)"/>';
    const one = pts.length
      ? '<line x1="' +
        Math.max(4, pts[0][0] - 12).toFixed(1) +
        '" x2="' +
        pts[0][0].toFixed(1) +
        '" y1="' +
        pts[0][1].toFixed(1) +
        '" y2="' +
        pts[0][1].toFixed(1) +
        '" stroke="var(--c)" stroke-width="2.3" stroke-linecap="round"/>'
      : "";
    const svg0 =
      '<svg class="n4-scg" viewBox="0 0 318 220" preserveAspectRatio="none" width="100%" height="220">' +
      one +
      tk0 +
      '<text x="3.0" y="215" class="n4-sct">' +
      lab0(0) +
      '</text><text x="164.3" y="215" class="n4-sct" text-anchor="middle">' +
      lab0(15) +
      '</text><text x="315.0" y="215" class="n4-sct" text-anchor="end">' +
      lab0(29) +
      "</text></svg>";
    return card(pts.length ? r.label : "Today", r.value, pts.length ? r.value : "--", svg0);
  }
  const d = smoothPath(pts),
    da = smoothPath(apts),
    avg = Math.round((r.bars.filter(Boolean).reduce((a, b) => a + b, 0) / Math.max(1, r.bars.filter(Boolean).length)) * 10) / 10;
  const l = pts[pts.length - 1],
    mo = [...Array(30)].map((_, i) => shiftDay(TODAY, i - 29)),
    lab = i => dateOf(mo[i]).getDate() + " " + MONTHS_SHORT[dateOf(mo[i]).getMonth()];
  let tk = "";
  for (let i = 0; i < 30; i++)
    tk +=
      i === 0 || i === 15 || i === 29
        ? '<line x1="' +
          X(i).toFixed(1) +
          '" x2="' +
          X(i).toFixed(1) +
          '" y1="193" y2="200" stroke="rgba(235,235,245,.45)" stroke-width="1" stroke-linecap="round"/>'
        : '<circle cx="' + X(i).toFixed(1) + '" cy="196.5" r=".9" fill="rgba(235,235,245,.32)"/>';
  const svg =
    '<svg class="n4-scg" viewBox="0 0 318 220" preserveAspectRatio="none" width="100%" height="220"><defs><linearGradient id="n4scf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--c)" stop-opacity=".26"/><stop offset="1" stop-color="var(--c)" stop-opacity="0"/></linearGradient></defs>' +
    '<path d="' +
    d +
    " L" +
    l[0].toFixed(1) +
    " 192 L" +
    pts[0][0].toFixed(1) +
    ' 192 Z" fill="url(#n4scf)"/><path d="' +
    da +
    '" fill="none" stroke="rgba(235,235,245,.42)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="' +
    d +
    '" fill="none" stroke="var(--c)" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>' +
    tk +
    '<text x="3.0" y="215" class="n4-sct">' +
    lab(0) +
    '</text><text x="164.3" y="215" class="n4-sct" text-anchor="middle">' +
    lab(15) +
    '</text><text x="315.0" y="215" class="n4-sct" text-anchor="end">' +
    lab(29) +
    "</text></svg>";
  return card(r.label, r.value, avg.toFixed(1), svg);
}

// ---------- The Workouts card ----------
// dashboard Workouts card: "Workouts this week". A bar per day, Monday to Sunday;
// a full bar is 100 and each bar is that day's Training score. Tap a day: how long you trained that day.
// Tap the card again: back to the week, with the number of workouts and the average training time a week.
// The tap on the arrow, or on the card while it shows the week, opens the Workouts page.
let pickedWorkoutDay = null;
function workoutsCardBody(still) {
  // the same thin bars as the Sets and Exercises cards, no average line, the normal card size.
  // The number sits on one line with "this week" (or the day's time with the day), so the bars keep their full length.
  const days = [...Array(7)].map((_, i) => shiftDay(weekStartOf(TODAY), i)),
    recs = days.map(d => dayRecords[d]);
  const n = sessionsOn(days.filter(d => d <= TODAY)).length,
    sel = pickedWorkoutDay,
    sr = sel != null ? recs[sel] : null;
  let top;
  // the same order as every other card: a white label, then the number. saved workouts, not days, the same count as the page behind it
  if (sel == null) top = '<span class="n4-cs">This week</span><b class="n4-big n4-cc">' + n + "</b>";
  else {
    const d = dateOf(days[sel]);
    top =
      '<span class="n4-cs">' +
      WEEKDAY_NAMES[d.getDay()].slice(0, 3) +
      " " +
      d.getDate() +
      " " +
      MONTHS[d.getMonth()].slice(0, 3) +
      '</span><b class="n4-big n4-cc">' +
      (sr && sr.s ? Math.max(1, sr.m) + "<small>min</small>" : "Rest") +
      "</b>";
  }
  const ti = days.indexOf(TODAY);
  const cols = recs
    .map((r, i) => {
      const v = r && r.m && days[i] <= TODAY ? Math.round(r.f * 100) : 0; // rest day = empty
      return (
        '<i data-a="n4wkbar" data-i="' +
        i +
        '" class="' +
        (sel != null && sel !== i ? "n4-dim" : "") +
        (sel === i ? " n4-on" : "") +
        '">' +
        (v ? '<em style="height:' + v + '%"></em>' : "") +
        "</i>"
      );
    })
    .join("");
  const lab = weekLetters()
    .split("")
    .map(
      (l, i) => '<span class="' + (i === sel ? "n4-sel" : i === ti && sel == null ? "n4-on" : i > ti ? "n4-ft" : "") + '">' + l + "</span>"
    )
    .join("");
  return (
    top +
    '<div class="n4-wk n4-wkw' +
    (still ? " n4-still" : "") +
    '"><div class="n4-wp">' +
    cols +
    '</div><div class="n4-wx">' +
    lab +
    "</div></div>"
  );
}
function redrawWorkoutsCard() {
  $$(".n4-wkcard").forEach(c => {
    const chev = c.querySelector(".n4-chev"),
      ct = c.querySelector(".n4-ct");
    c.innerHTML = "";
    c.append(ct, chev);
    c.insertAdjacentHTML("beforeend", workoutsCardBody(true));
  });
}
ACT.n4wkbar = el => {
  const i = +el.dataset.i;
  pickedWorkoutDay = pickedWorkoutDay === i ? null : i;
  haptic();
  redrawWorkoutsCard();
};
ACT.n4wkcard = () => {
  if (pickedWorkoutDay != null) {
    pickedWorkoutDay = null;
    haptic();
    redrawWorkoutsCard();
    return;
  }
  openPage({ kind: "n4workouts" });
};

// once when NitFit has read its log (app/boot.js), before the first screen
function applyStartSettings() {
  const a = homeSettings().app;
  applyLessMotion();
  if (START_TABS.some(x => x[0] === a.start)) TAB = a.start;
  setTimeout(greetOnOpen, 1100);
}

// the ruler in the morning, or last week's recap, each at most once
function greetOnOpen() {
  if (
    document.visibilityState !== "visible" ||
    PAGE ||
    openSheetName ||
    profileViews ||
    $("#n4cal") ||
    $("#e6") ||
    $("#e6h") ||
    $("#e6a") ||
    activeSession()
  )
    return;
  const a = homeSettings().app,
    t = today(),
    h = new Date().getHours(),
    was = k => {
      try {
        return localStorage.getItem(k);
      } catch (_) {
        return t;
      }
    },
    now = (k, v) => {
      try {
        localStorage.setItem(k, v);
      } catch (_) {}
    };
  if (a.ask && h >= 4 && h < 12 && !S.weights[t] && was("nitfit:asked") !== t) {
    now("nitfit:asked", t);
    return ACT.n4wlog();
  }
  const w = weekStartOf(t);
  if (a.recap && was("nitfit:recap") !== w && finishedWorkouts(sessionsOn(weekOf(1))).length) {
    now("nitfit:recap", w);
    openProfile(["root", "week"]);
  }
}
