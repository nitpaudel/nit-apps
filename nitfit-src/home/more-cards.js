// The cards from the + list. CARDS[name] draws one.

const smallCard = (k, act, t, sub, inner, more) =>
  '<a class="n4-card n4-mini n4-ins ' +
  k +
  '" ' +
  act +
  '><b class="n4-ct">' +
  t +
  "</b>" +
  CARD_ARROW +
  '<span class="n4-cs">' +
  sub +
  "</span>" +
  inner +
  (more || "") +
  "</a>";
const bigNumber = (v, u) => '<b class="n4-big n4-cc">' + v + (u ? "<small>" + u + "</small>" : "") + "</b>";
const hoursMinutes = h => {
  const m = Math.round(h * 60);
  return Math.floor(m / 60) + "<small>h</small> " + (m % 60) + "<small>m</small>";
};
const emptyNote = t => bigNumber("--") + '<span class="n6-no">' + t + "</span>";
const opensPage = k => 'data-a="n4go" data-k="' + k + '"';
const SAMPLE_WEEK = [7420, 5210, 8130, 6890, 6240, 7010, 5830],
  SAMPLE_SLEEP = [7.4, 6.8, 7.9, 6.5, 7.2, 7.6, 7];
const weekBars = f => {
  const wk = thisWeekDays(),
    ti = wk.indexOf(TODAY);
  return weekBarsMini(
    wk.map((d, i) => (i > ti ? 0 : f(d, i))),
    ti
  );
};

// the workout that comes next, and when: today until it is done
function nextWorkout() {
  const T = TODAY,
    q = brainQueue(T, 9),
    done = (dayRecords[T] || {}).s > 0;
  for (let i = done ? 1 : 0; i < q.length; i++)
    if (q[i] && DAYS[q[i]])
      return { dk: q[i], when: i === 0 ? "Today" : i === 1 ? "Tomorrow" : WEEKDAY_NAMES[dateOf(shiftDay(T, i)).getDay()] };
  return null;
}

// one lift's heaviest set, workout by workout: the same numbers as the Strength card
const bestLifts = () => {
  const L = weekStats().lifts || {};
  return Object.keys(L)
    .filter(id => L[id] > 1)
    .sort((a, b) => ((getEx(b) || {}).kind === "c") - ((getEx(a) || {}).kind === "c") || L[b] - L[a]);
}; // the big lifts first
function liftPoints(c) {
  const all = bestLifts();
  return c.lift && all.includes(c.lift) ? c.lift : all[0] || null;
}
let lineGradientId = 0;
function miniLine(V) {
  const gid = "n6lg" + lineGradientId++;
  const lo = Math.min(...V),
    hi = Math.max(...V),
    d = Math.max(hi - lo, hi * 0.04, 1),
    P = V.map((v, i) => [2 + (i * 134) / (V.length - 1), hi - lo < 1e-6 ? 30 : 52 - ((v - lo) / d) * 44]),
    p = smoothPath(P);
  return (
    '<svg class="n6-ln" viewBox="0 0 138 64" preserveAspectRatio="none"><defs><linearGradient id="' +
    gid +
    '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--c)" stop-opacity=".26"/><stop offset="1" stop-color="var(--c)" stop-opacity="0"/></linearGradient></defs><path d="' +
    p +
    ' L136 64 L2 64 Z" fill="url(#' +
    gid +
    ')"/><path d="' +
    p +
    '" fill="none" stroke="var(--c)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>'
  );
}
const CARDS = {
  score: () => scoreCard(),
  sets: () => dayCard("sets"),
  ex: () => dayCard("ex"),
  scale: () => scaleCard(),
  work: () =>
    '<div class="n4-card n4-mini n4-ins n4-k-work n4-wkcard" data-a="n4wkcard"><b class="n4-ct">Workouts</b>' +
    CARD_ARROW.replace('">', '" data-a="n4go" data-k="n4workouts">') +
    workoutsCardBody(showSamples || drawingPictures) +
    "</div>",
  weighin() {
    // the sky is drawn in home/weigh-in-sky.js
    const w = weightByDay()[TODAY],
      on = w != null || showSamples;
    return (
      '<a class="n4-card n4-mini n4-ins n4-k-weigh n6-wi" data-a="n4go" data-k="n4weighin">' +
      skyHtml("card", on) +
      '<b class="n4-ct">Weigh-in</b>' +
      CARD_ARROW +
      '<span class="n4-cs">Today</span>' +
      (on ? bigNumber((w == null ? 60.9 : w).toFixed(1), "kg") : '<b class="n4-big n6-ny">Not yet</b>') +
      "</a>"
    );
  },
  steps() {
    const st = d => (dayRecords[d] || {}).st || 0,
      has = Object.keys(dayRecords).some(d => dayRecords[d].st > 0),
      k = "n4-k-steps",
      a = opensPage("n4steps");
    if (!has && showSamples)
      return smallCard(
        k,
        a,
        "Steps",
        "Today",
        bigNumber("6,240"),
        weekBars((d, i) => SAMPLE_WEEK[i])
      );
    return has
      ? smallCard(k, a, "Steps", "Today", bigNumber(settingNumber(st(TODAY))), weekBars(st))
      : smallCard(k, a, "Steps", "Today", emptyNote("Shows up here once your steps are linked"));
  },
  sleep() {
    const k = "n4-k-sleep",
      a = opensPage("n4sleep"),
      wk = thisWeekDays(),
      v = sleepHours(TODAY),
      has = v > 0 || wk.some(d => sleepHours(d) > 0);
    if (!has && showSamples)
      return smallCard(
        k,
        a,
        "Sleep",
        "Last night",
        bigNumber(hoursMinutes(7.2)),
        weekBars((d, i) => SAMPLE_SLEEP[i])
      );
    return has
      ? smallCard(k, a, "Sleep", "Last night", bigNumber(v ? hoursMinutes(v) : "--"), weekBars(sleepHours))
      : smallCard(k, a, "Sleep", "Last night", emptyNote("Shows up here once your Fitbit is linked"));
  },
  next() {
    const q = nextWorkout(),
      k = "n4-k-work";
    if (!q) return smallCard(k, opensPage("n4workouts"), "Next up", "Plan", emptyNote("Your next workout shows up here"));
    const P = [DAYS[q.dk].name].concat(DAYS[q.dk].full ? DAYS[q.dk].full.split(" + ").map(x => x.replace(/ [ABC]$/, "")) : []),
      it = planFor(q.dk),
      sets = it.reduce((a, x) => a + (x.n || x.sets || 0), 0),
      pic = { c: "chest", b: "lats", l: "quads" }[dayKindOf(q.dk)] || "chest";
    return smallCard(
      k,
      'data-a="n6next"',
      "Next up",
      q.when,
      bigNumber(esc(P[0])) + (P.length > 1 ? '<span class="n6-nx">' + esc(P.slice(1).join(", ")) + "</span>" : ""),
      '<img class="n4-bodyc n6-nb" src="pictures/cards/' +
        pic +
        '.webp" alt=""><span class="n6-ft">' +
        plural(it.length, "exercise") +
        "<br>" +
        plural(sets, "set") +
        "</span>"
    );
  },
  strength(c) {
    const id = liftPoints(c),
      k = "n4-k-rec";
    if (!id)
      return showSamples
        ? smallCard(k, "", "Strength", "Back squat", bigNumber("92", "kg"), miniLine([80, 81, 84, 84, 87, 86, 90, 92]))
        : smallCard(k, opensPage("n4workouts"), "Strength", "Heaviest set", emptyNote("Do a lift twice and its line starts here"));
    const H = oneRowPerDay(histFor(id)).filter(x => x.d <= TODAY && x.sets.length),
      bw = hasNoWeights(getEx(id), H),
      all = H.map(x => ({ d: x.d, e: Math.max(...x.sets.map(z => (bw ? z.reps || 0 : z.kg || 0))) })),
      L = all.slice(-10),
      nm = exerciseName(id);
    const R30 = all.filter(x => x.d > shiftDay(TODAY, -30)),
      top = Math.max(...(R30.length ? R30 : L.slice(-1)).map(x => x.e)); // the best of 30 days, the same number its page opens on
    return smallCard(
      k,
      'data-a="n4exd" data-k="p" data-i="' + esc(id) + '" data-x="' + esc(nm) + '"',
      "Strength",
      esc(nm),
      bw ? bigNumber(Math.round(top), "reps") : bigNumber(fmtNumber(top), "kg"),
      miniLine(L.map(x => x.e))
    );
  },
  goal(c) {
    const m = weightByDay(),
      ks = Object.keys(m)
        .filter(d => d <= TODAY)
        .sort(),
      now = ks.length ? m[ks[ks.length - 1]] : null,
      g = +c.body.wg,
      w0 = goalStartWeight(c),
      k = "n4-k-scale";
    if ((now == null || !g) && !showSamples)
      return smallCard(
        k,
        opensPage(g ? "n4scale" : "n4body"),
        "Goal weight",
        "Now",
        emptyNote(g ? "Weigh in once and the way to " + fmtNumber(g) + " kg starts" : "Set your goal in Body details")
      );
    const N = now == null ? 65.4 : now,
      G = g || 72,
      W = w0 || 63,
      f = G === W ? 1 : Math.max(0, Math.min(1, (N - W) / (G - W))),
      left = Math.abs(Math.round((G - N) * 10) / 10);
    return smallCard(
      k,
      opensPage("n4scale"),
      "Goal weight",
      "Now",
      bigNumber(N.toFixed(1), "kg"),
      '<span class="n6-lf">' +
        (f >= 1 || !left ? "You made it" : fmtNumber(left) + " kg to go") +
        '</span><div class="n6-pb"><i style="width:' +
        Math.max(4, f * 100).toFixed(1) +
        '%"></i></div><div class="n6-px"><span>' +
        fmtNumber(W) +
        "</span><span>" +
        fmtNumber(G) +
        "</span></div>"
    );
  },
};
ACT.n6next = () => {
  const q = nextWorkout();
  if (q) openPage({ kind: "preview", dayKey: q.dk, tone: "l" });
};

// The newer cards of the + list
// A card can have looks: "b-waist:tape" is the Waist card with its tape look. The look he picks is kept in settings, n4.look = { "b-waist": "tape" }.
// Example numbers only on the add screens (showSamples). Without his own data a card says in one line when it fills in. Nothing here writes to the log.
let forcedLook = null; // draws cards in these looks instead of his own (the + list)
const cardLook = (id, c) => (forcedLook || c.look || {})[id] || "";
const shortHoursMinutes = m =>
  (m >= 60 ? Math.floor(m / 60) + "<small>h</small> " : "") + Math.round(m % 60) + "<small>" + (m >= 60 ? "m" : "min") + "</small>";
const whenText = d =>
  d === TODAY
    ? "Today"
    : d === shiftDay(TODAY, -1)
      ? "Yesterday"
      : d > shiftDay(TODAY, -7)
        ? WEEKDAY_NAMES[dateOf(d).getDay()]
        : dateText(d);
const cardRows = (L, k) =>
  '<div class="n7-rw' + (k ? " " + k : "") + '">' + L.map(x => "<span><i>" + x[0] + "</i><b>" + x[1] + "</b></span>").join("") + "</div>";
const FLAME_ICON =
  '<svg class="n7-fl" viewBox="0 0 64 80"><defs><linearGradient id="n7f1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="color-mix(in oklab,var(--c) 70%,#fff)"/><stop offset=".45" stop-color="var(--c)"/><stop offset="1" stop-color="color-mix(in oklab,var(--c) 74%,#000)"/></linearGradient><linearGradient id="n7f2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE3B8"/><stop offset="1" stop-color="#FFB05A"/></linearGradient></defs>' +
  '<path fill="url(#n7f1)" d="M34 1.5C36 15 51 23 56.5 41C62 61.5 50.5 78.5 32 78.5C13.5 78.5 2.5 64 6.5 45.5C8.8 35 15 30 18 20.5C21.5 26 22.5 31 24.5 34.5C31.5 27 35 14 34 1.5Z"/><path fill="url(#n7f2)" d="M33.5 41C35.5 49 45 53 45 63C45 71.5 39 76 32 76C24.5 76 18.5 70.5 19.5 62C20.3 55.5 25 52.5 27 47C29 49.5 29.3 51.5 30.6 53.6C33 50 34.2 45.5 33.5 41Z"/></svg>';

// a weight plate, seen from the front, in the colour of the card
const PLATE_ICON =
  '<svg class="n7-pl" viewBox="0 0 120 120"><defs><linearGradient id="n7p1" x1=".15" y1="0" x2=".85" y2="1"><stop offset="0" stop-color="color-mix(in oklab,var(--c) 70%,#fff)"/><stop offset=".5" stop-color="var(--c)"/><stop offset="1" stop-color="color-mix(in oklab,var(--c) 52%,#000)"/></linearGradient><linearGradient id="n7p2" x1=".85" y1="1" x2=".15" y2="0"><stop offset="0" stop-color="color-mix(in oklab,var(--c) 66%,#1c1408)"/><stop offset="1" stop-color="color-mix(in oklab,var(--c) 40%,#1c1408)"/></linearGradient></defs>' +
  '<circle cx="60" cy="60" r="59" fill="url(#n7p1)"/><circle cx="60" cy="60" r="49.5" fill="url(#n7p2)"/>' +
  [0, 1, 2]
    .map(
      i =>
        '<path transform="rotate(' +
        (i * 120 - 90) +
        ' 60 60)" d="M82.5 47.5A8 8 0 0 1 95 43.6A39 39 0 0 1 95 76.4A8 8 0 0 1 82.5 72.5A26 26 0 0 0 82.5 47.5Z" fill="#1F1F21"/>'
    )
    .join("") +
  '<circle cx="60" cy="60" r="19.5" fill="url(#n7p1)"/><circle cx="60" cy="60" r="9.5" fill="#1F1F21"/></svg>';

// one measuring tape with the line on the number
function tapeSvg(v, unit) {
  const per = unit === "cm" ? 11 : 28,
    sub = unit === "cm" ? 2 : 4,
    W = 170,
    a = Math.floor(v - W / 2 / per) - 1,
    b = Math.ceil(v + W / 2 / per) + 1;
  let s = "";
  for (let i = a * sub; i <= b * sub; i++) {
    const q = i / sub,
      x = W / 2 + (q - v) * per,
      whole = i % sub === 0,
      half = i % sub === sub / 2,
      big = whole && (unit !== "cm" || q % 5 === 0);
    if (x < -6 || x > W + 6) continue;
    s +=
      '<path d="M' +
      x.toFixed(1) +
      " 0v" +
      (big ? 19 : whole || half ? 13 : 8.5) +
      '" stroke-width="' +
      (big ? 1.7 : 1.2) +
      '"/>' +
      (big ? '<text x="' + x.toFixed(1) + '" y="34">' + q + "</text>" : "");
  }
  return '<div class="n7-tp"><svg viewBox="0 0 170 44"><g stroke="currentColor">' + s + "</g></svg><i></i></div>";
}
const SAMPLE_ROWS = {
  // example numbers
  wt: [0, 66, 0, 58, 71, 0, 0],
  pr: [
    ["Romanian deadlift", 42.5],
    ["Lat pulldown", 47.5],
    ["Chest press", 52.5],
  ],
  st: [
    ["Deep", 72, 0.18],
    ["REM", 98, 0.24],
    ["Light", 252, 0.58],
  ],
  bed: [
    [23.4, 6.7],
    [23.9, 6.6],
    [22.9, 7.1],
    [24.3, 6.9],
    [23.2, 6.6],
    [23.6, 7.4],
    [23.1, 6.8],
  ],
};
Object.assign(CARDS, {
  streak() {
    const w = weekStats(),
      n = !w.streak && showSamples ? 8 : w.streak,
      W = w.weeks || [];
    let st = null,
      left = w.streak;
    for (let i = W.length - 1; i >= 0 && left; i--)
      if (W[i].n >= brainStreakNeed()) {
        st = W[i];
        left--;
      }
    const since = st
      ? (dateText(st.s).length > 6 ? "Since " : "Since<br>") + dateText(st.s)
      : showSamples
        ? "Since<br>1 Nov"
        : "Finish your week to light it";
    return smallCard(
      "n4-k-work",
      opensPage("n4workouts"),
      "Streak",
      "Full weeks",
      bigNumber(n),
      FLAME_ICON + '<span class="n6-ft n7-w">' + since + "</span>"
    );
  },
  last() {
    const s = sessionsOn([...Array(120)].map((_, i) => shiftDay(TODAY, -i))).find(s => sessionSets(s.id).length),
      k = "n4-k-work";
    if (!s && !showSamples)
      return smallCard(k, opensPage("n4workouts"), "Last workout", "Newest", emptyNote("Your first workout shows up here"));
    const nm = s ? sessionName(s) : "Push A",
      m = s ? sessionMinutes(s, sessionSets(s.id)) : 58,
      d = s ? whenText(s.d) : "Yesterday";
    return (
      '<a class="n4-card n4-mini n4-ins ' +
      k +
      '" ' +
      (s ? 'data-a="n7last" data-id="' + esc(s.id) + '"' : "") +
      '><b class="n4-ct">Last workout</b>' +
      CARD_ARROW +
      '<span class="n4-cs n7-nm">' +
      esc(nm) +
      "</span>" +
      '<b class="n4-big n4-cc">' +
      shortHoursMinutes(m || 0) +
      '</b><span class="n6-ft">' +
      d +
      "</span></a>"
    );
  },
  time() {
    const k = "n4-k-work",
      f = d => sessionsOn([d]).reduce((a, s) => a + sessionMinutes(s, sessionSets(s.id)), 0),
      sum = thisWeekDays().reduce((a, d) => a + (d > TODAY ? 0 : f(d)), 0),
      smp = !sum && showSamples;
    return smallCard(
      k,
      opensPage("n4workouts"),
      "Workout time",
      "This week",
      bigNumber(sum || smp ? shortHoursMinutes(smp ? 195 : sum) : "0<small>min</small>"),
      weekBars((d, i) => (smp ? SAMPLE_ROWS.wt[i] : f(d)))
    );
  },
  wdays() {
    const m = weightByDay(),
      w0 = thisWeekDays()[0],
      D = [...Array(28)].map((_, i) => shiftDay(w0, i - 21)),
      past = D.filter(d => d <= TODAY),
      got = past.filter(d => m[d] != null).length,
      smp = !got && showSamples,
      on = d => (smp ? ![3, 11, 12].includes(D.indexOf(d)) : m[d] != null);
    return smallCard(
      "n4-k-weigh",
      opensPage("n4weighin"),
      "Weigh-in days",
      "Last 4 weeks",
      bigNumber(smp ? past.filter(on).length : got, "<q>of " + past.length + "</q>"),
      '<div class="n7-dy">' +
        D.map(d => '<i class="' + (d > TODAY ? "f" : on(d) ? "y" : d === TODAY ? "t" : "") + '"></i>').join("") +
        "</div>"
    );
  },
  records(c) {
    const R = newestRecords().slice(0, 3),
      k = "n4-k-rec",
      list = cardLook("records", c) === "list",
      a = 'data-a="n6recs"';
    if (!R.length && !showSamples)
      return smallCard(k, opensPage("n4workouts"), "PRs", "Newest", emptyNote("Your first record shows up here"));
    if (list)
      return smallCard(
        k,
        a,
        "PRs",
        "Newest",
        cardRows(
          R.length
            ? R.map(r => [esc(r.n), fmtNumber(r.kg) + "<small>kg</small>"])
            : SAMPLE_ROWS.pr.map(x => [x[0], fmtNumber(x[1]) + "<small>kg</small>"]),
          "l3"
        )
      );
    const r = R[0];
    let pv = 0;
    if (r)
      (setsByExercise[r.n] || []).forEach(([d, s]) => {
        if (d < r.d)
          s.split(",").forEach(x => {
            pv = Math.max(pv, +x.split("x")[0]);
          });
      });
    return smallCard(
      k,
      a,
      "PRs",
      r ? whenText(r.d) : "Today",
      bigNumber(r ? fmtNumber(r.kg) : "42.5", "kg"),
      PLATE_ICON +
        '<div class="n7-pt"><b>' +
        (r ? (pv && r.kg > pv ? "+" + fmtNumber(r.kg - pv) + " kg" : "First one") : "+2.5 kg") +
        "</b><span>" +
        esc(r ? r.n : "Romanian deadlift") +
        "</span></div>"
    );
  },
  sizes(c) {
    const M = c.meas.slice(0, 4),
      k = "n4-k-body",
      smp = { waist: 30.7, chest: 39.5, arms: 14.2, shoulders: 47, thighs: 22.4, calves: 14.6 };
    if (!M.length) return smallCard(k, opensPage("n4body"), "Body size", "Latest", emptyNote("Add a body part in Body details"));
    return smallCard(
      k,
      opensPage("n4body"),
      "Body size",
      "Latest",
      cardRows(
        M.map(m => [
          esc(m.n),
          (m.v ? (+m.v).toFixed(1) : showSamples ? (smp[m.id] || 31).toFixed(1) : "--") + '<small class="lo">' + c.body.unit + "</small>",
        ]),
        M.length > 3 ? "l4" : ""
      )
    );
  },
  stepgoal() {
    const st = (dayRecords[TODAY] || {}).st || 0,
      has = Object.keys(dayRecords).some(d => dayRecords[d].st > 0),
      k = "n4-k-steps",
      a = opensPage("n4steps"),
      G = 8000;
    if (!has && !showSamples) return smallCard(k, a, "Step goal", "Today", emptyNote("Shows up here once your steps are linked"));
    const v = has ? st : 6240,
      f = Math.min(1, v / G),
      L = 2 * Math.PI * 42;
    return smallCard(
      k,
      a,
      "Step goal",
      "Today",
      "",
      '<div class="n7-rg"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" class="t"/>' +
        (f > 0.01 ? '<circle cx="50" cy="50" r="42" class="v" stroke-dasharray="' + (L * f).toFixed(1) + " " + L.toFixed(1) + '"/>' : "") +
        "</svg><p><b>" +
        settingNumber(v) +
        "</b><span>of " +
        settingNumber(G) +
        "</span></p></div>"
    );
  },
  dist() {
    const di = d => (dayRecords[d] || {}).di || 0,
      has = Object.keys(dayRecords).some(d => dayRecords[d].st > 0),
      k = "n4-k-steps",
      a = opensPage("n4steps");
    if (!has && !showSamples) return smallCard(k, a, "Distance", "This week", emptyNote("Shows up here once your steps are linked"));
    const wk = thisWeekDays(),
      V = [...Array(7)].map((_, i) => (has ? di(shiftDay(TODAY, i - 6)) : [5.4, 3.8, 5.9, 5, 4.5, 5.1, 4.6][i]));
    return smallCard(
      k,
      a,
      "Distance",
      "This week",
      bigNumber(has ? wk.reduce((s, d) => s + (d > TODAY ? 0 : di(d)), 0).toFixed(1) : "34.3", "km"),
      miniLine(V)
    );
  },
  bedtime() {
    const k = "n4-k-sleep",
      a = opensPage("n4sleep");
    if (!showSamples) return smallCard(k, a, "Bedtime", "Last night", emptyNote("Shows up here once your Fitbit is linked"));
    const lo = 22,
      hi = 32.2;
    return smallCard(
      k,
      a,
      "Bedtime",
      "Last night",
      '<b class="n4-big n4-cc">11:06<small>pm</small></b>',
      '<div class="n7-bd">' +
        SAMPLE_ROWS.bed
          .map((b, i, _, ti = thisWeekDays().indexOf(TODAY)) =>
            i > ti
              ? ""
              : '<i style="top:' +
                (((b[0] - lo) / (hi - lo)) * 100).toFixed(1) +
                "%;height:" +
                (((24 + b[1] - b[0]) / (hi - lo)) * 100).toFixed(1) +
                '%"' +
                (i === ti ? ' class="on"' : "") +
                "></i>"
          )
          .map(x => "<span>" + x + "</span>")
          .join("") +
        '</div><div class="n4-wk n7-wx"><div class="n4-wx">' +
        weekLetters()
          .split("")
          .map((l, i) => {
            const ti = thisWeekDays().indexOf(TODAY);
            return '<span class="' + (i === ti ? "n4-on" : i > ti ? "n4-ft" : "") + '">' + l + "</span>";
          })
          .join("") +
        "</div></div>"
    );
  },
  stages() {
    const k = "n4-k-sleep",
      a = opensPage("n4sleep");
    if (!showSamples) return smallCard(k, a, "Sleep stages", "Last night", emptyNote("Shows up here once your Fitbit is linked"));
    return smallCard(
      k,
      a,
      "Sleep stages",
      "Last night",
      "",
      '<div class="n7-sg">' +
        SAMPLE_ROWS.st
          .map(
            (x, i) =>
              "<span><i>" +
              x[0] +
              "</i><b>" +
              Math.floor(x[1] / 60) +
              "h " +
              (x[1] % 60) +
              'm</b><em style="width:' +
              (x[2] * 160).toFixed(0) +
              "%;opacity:" +
              [1, 0.68, 0.42][i] +
              '"></em></span>'
          )
          .join("") +
        "</div>"
    );
  },
});

// a body part: the figure (the number clear of it, a small "in") or the tape
ACT.n7last = el => openPage({ kind: "wlog", id: el.dataset.id, tone: "l" });
