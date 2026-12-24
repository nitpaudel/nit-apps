// The cards from the + list. N6CARD[name] draws one.

const n6C = (k, act, t, sub, inner, more) =>
  '<a class="n4-card n4-mini n4-ins ' +
  k +
  '" ' +
  act +
  '><b class="n4-ct">' +
  t +
  "</b>" +
  N4CHV +
  '<span class="n4-cs">' +
  sub +
  "</span>" +
  inner +
  (more || "") +
  "</a>";
const n6n = (v, u) => '<b class="n4-big n4-cc">' + v + (u ? "<small>" + u + "</small>" : "") + "</b>";
const n6hm = h => {
  const m = Math.round(h * 60);
  return Math.floor(m / 60) + "<small>h</small> " + (m % 60) + "<small>m</small>";
};
const n6no = t => n6n("--") + '<span class="n6-no">' + t + "</span>";
const n6go = k => 'data-a="n4go" data-k="' + k + '"';
const N6SW = [7420, 5210, 8130, 6890, 6240, 7010, 5830],
  N6SL = [7.4, 6.8, 7.9, 6.5, 7.2, 7.6, 7];
const n6wk = f => {
  const wk = n4thisWeek(),
    ti = wk.indexOf(N4TODAY);
  return n4wkmini(
    wk.map((d, i) => (i > ti ? 0 : f(d, i))),
    ti
  );
};

// the workout that comes next, and when: today until it is done
function n6next() {
  const T = N4TODAY,
    q = brainQueue(T, 9),
    done = (N4DAY[T] || {}).s > 0;
  for (let i = done ? 1 : 0; i < q.length; i++)
    if (q[i] && DAYS[q[i]]) return { dk: q[i], when: i === 0 ? "Today" : i === 1 ? "Tomorrow" : N4WD[n4dt(n4add(T, i)).getDay()] };
  return null;
}

// one lift's heaviest set, workout by workout: the same numbers as the Strength card
const n6lifts = () => {
  const L = w5data().lifts || {};
  return Object.keys(L)
    .filter(id => L[id] > 1)
    .sort((a, b) => ((getEx(b) || {}).kind === "c") - ((getEx(a) || {}).kind === "c") || L[b] - L[a]);
}; // the big lifts first
function n6lift(c) {
  const all = n6lifts();
  return c.lift && all.includes(c.lift) ? c.lift : all[0] || null;
}
let N6LG = 0;
function n6line(V) {
  const gid = "n6lg" + N6LG++;
  const lo = Math.min(...V),
    hi = Math.max(...V),
    d = Math.max(hi - lo, hi * 0.04, 1),
    P = V.map((v, i) => [2 + (i * 134) / (V.length - 1), hi - lo < 1e-6 ? 30 : 52 - ((v - lo) / d) * 44]),
    p = n4smooth(P);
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
const N6CARD = {
  score: () => n4scoreCard(),
  sets: () => n4dayCard("sets"),
  ex: () => n4dayCard("ex"),
  scale: () => lvScaleCard(),
  work: () =>
    '<div class="n4-card n4-mini n4-ins n4-k-work n4-wkcard" data-a="n4wkcard"><b class="n4-ct">Workouts</b>' +
    N4CHV.replace('">', '" data-a="n4go" data-k="n4workouts">') +
    n4wkBody(N6SMP || N6PIC) +
    "</div>",
  weighin() {
    // the sky is drawn in home/weigh-in-sky.js
    const w = n4wmap()[N4TODAY],
      on = w != null || N6SMP;
    return (
      '<a class="n4-card n4-mini n4-ins n4-k-weigh n6-wi" data-a="n4go" data-k="n4weighin">' +
      n6sky("card", on) +
      '<b class="n4-ct">Weigh-in</b>' +
      N4CHV +
      '<span class="n4-cs">Today</span>' +
      (on ? n6n((w == null ? 60.9 : w).toFixed(1), "kg") : '<b class="n4-big n6-ny">Not yet</b>') +
      "</a>"
    );
  },
  steps() {
    const st = d => (N4DAY[d] || {}).st || 0,
      has = Object.keys(N4DAY).some(d => N4DAY[d].st > 0),
      k = "n4-k-steps",
      a = n6go("n4steps");
    if (!has && N6SMP)
      return n6C(
        k,
        a,
        "Steps",
        "Today",
        n6n("6,240"),
        n6wk((d, i) => N6SW[i])
      );
    return has
      ? n6C(k, a, "Steps", "Today", n6n(n4n(st(N4TODAY))), n6wk(st))
      : n6C(k, a, "Steps", "Today", n6no("Shows up here once your steps are linked"));
  },
  sleep() {
    const k = "n4-k-sleep",
      a = n6go("n4sleep"),
      wk = n4thisWeek(),
      v = n4sleep(N4TODAY),
      has = v > 0 || wk.some(d => n4sleep(d) > 0);
    if (!has && N6SMP)
      return n6C(
        k,
        a,
        "Sleep",
        "Last night",
        n6n(n6hm(7.2)),
        n6wk((d, i) => N6SL[i])
      );
    return has
      ? n6C(k, a, "Sleep", "Last night", n6n(v ? n6hm(v) : "--"), n6wk(n4sleep))
      : n6C(k, a, "Sleep", "Last night", n6no("Shows up here once your Fitbit is linked"));
  },
  next() {
    const q = n6next(),
      k = "n4-k-work";
    if (!q) return n6C(k, n6go("n4workouts"), "Next up", "Plan", n6no("Your next workout shows up here"));
    const P = [DAYS[q.dk].name].concat(DAYS[q.dk].full ? DAYS[q.dk].full.split(" + ").map(x => x.replace(/ [ABC]$/, "")) : []),
      it = planFor(q.dk),
      sets = it.reduce((a, x) => a + (x.n || x.sets || 0), 0),
      pic = { c: "chest", b: "lats", l: "quads" }[LV_KIND(q.dk)] || "chest";
    return n6C(
      k,
      'data-a="n6next"',
      "Next up",
      q.when,
      n6n(esc(P[0])) + (P.length > 1 ? '<span class="n6-nx">' + esc(P.slice(1).join(", ")) + "</span>" : ""),
      '<img class="n4-bodyc n6-nb" src="pictures/cards/' +
        pic +
        '.webp" alt=""><span class="n6-ft">' +
        lvPl(it.length, "exercise") +
        "<br>" +
        lvPl(sets, "set") +
        "</span>"
    );
  },
  strength(c) {
    const id = n6lift(c),
      k = "n4-k-rec";
    if (!id)
      return N6SMP
        ? n6C(k, "", "Strength", "Back squat", n6n("92", "kg"), n6line([80, 81, 84, 84, 87, 86, 90, 92]))
        : n6C(k, n6go("n4workouts"), "Strength", "Heaviest set", n6no("Do a lift twice and its line starts here"));
    const H = iwDays(histFor(id)).filter(x => x.d <= N4TODAY && x.sets.length),
      bw = iwNoKg(getEx(id), H),
      all = H.map(x => ({ d: x.d, e: Math.max(...x.sets.map(z => (bw ? z.reps || 0 : z.kg || 0))) })),
      L = all.slice(-10),
      nm = lvExName(id);
    const R30 = all.filter(x => x.d > n4add(N4TODAY, -30)),
      top = Math.max(...(R30.length ? R30 : L.slice(-1)).map(x => x.e)); // the best of 30 days, the same number its page opens on
    return n6C(
      k,
      'data-a="n4exd" data-k="p" data-i="' + esc(id) + '" data-x="' + esc(nm) + '"',
      "Strength",
      esc(nm),
      bw ? n6n(Math.round(top), "reps") : n6n(n4fmt(top), "kg"),
      n6line(L.map(x => x.e))
    );
  },
  goal(c) {
    const m = n4wmap(),
      ks = Object.keys(m)
        .filter(d => d <= N4TODAY)
        .sort(),
      now = ks.length ? m[ks[ks.length - 1]] : null,
      g = +c.body.wg,
      w0 = n4start(c),
      k = "n4-k-scale";
    if ((now == null || !g) && !N6SMP)
      return n6C(
        k,
        n6go(g ? "n4scale" : "n4body"),
        "Goal weight",
        "Now",
        n6no(g ? "Weigh in once and the way to " + n4fmt(g) + " kg starts" : "Set your goal in Body details")
      );
    const N = now == null ? 65.4 : now,
      G = g || 72,
      W = w0 || 63,
      f = G === W ? 1 : Math.max(0, Math.min(1, (N - W) / (G - W))),
      left = Math.abs(Math.round((G - N) * 10) / 10);
    return n6C(
      k,
      n6go("n4scale"),
      "Goal weight",
      "Now",
      n6n(N.toFixed(1), "kg"),
      '<span class="n6-lf">' +
        (f >= 1 || !left ? "You made it" : n4fmt(left) + " kg to go") +
        '</span><div class="n6-pb"><i style="width:' +
        Math.max(4, f * 100).toFixed(1) +
        '%"></i></div><div class="n6-px"><span>' +
        n4fmt(W) +
        "</span><span>" +
        n4fmt(G) +
        "</span></div>"
    );
  },
};
ACT.n6next = () => {
  const q = n6next();
  if (q) openPage({ kind: "preview", dayKey: q.dk, tone: "l" });
};

// The newer cards of the + list
// A card can have looks: "b-waist:tape" is the Waist card with its tape look. The look he picks is kept in settings, n4.look = { "b-waist": "tape" }.
// Example numbers only on the add screens (N6SMP). Without his own data a card says in one line when it fills in. Nothing here writes to the log.
let N7LK = null; // draws cards in these looks instead of his own (the + list)
const n7look = (id, c) => (N7LK || c.look || {})[id] || "";
const n7hm = m =>
  (m >= 60 ? Math.floor(m / 60) + "<small>h</small> " : "") + Math.round(m % 60) + "<small>" + (m >= 60 ? "m" : "min") + "</small>";
const n7when = d =>
  d === N4TODAY ? "Today" : d === n4add(N4TODAY, -1) ? "Yesterday" : d > n4add(N4TODAY, -7) ? N4WD[n4dt(d).getDay()] : n4dtxt(d);
const n7rows = (L, k) =>
  '<div class="n7-rw' + (k ? " " + k : "") + '">' + L.map(x => "<span><i>" + x[0] + "</i><b>" + x[1] + "</b></span>").join("") + "</div>";
const N7FL =
  '<svg class="n7-fl" viewBox="0 0 64 80"><defs><linearGradient id="n7f1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="color-mix(in oklab,var(--c) 70%,#fff)"/><stop offset=".45" stop-color="var(--c)"/><stop offset="1" stop-color="color-mix(in oklab,var(--c) 74%,#000)"/></linearGradient><linearGradient id="n7f2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE3B8"/><stop offset="1" stop-color="#FFB05A"/></linearGradient></defs>' +
  '<path fill="url(#n7f1)" d="M34 1.5C36 15 51 23 56.5 41C62 61.5 50.5 78.5 32 78.5C13.5 78.5 2.5 64 6.5 45.5C8.8 35 15 30 18 20.5C21.5 26 22.5 31 24.5 34.5C31.5 27 35 14 34 1.5Z"/><path fill="url(#n7f2)" d="M33.5 41C35.5 49 45 53 45 63C45 71.5 39 76 32 76C24.5 76 18.5 70.5 19.5 62C20.3 55.5 25 52.5 27 47C29 49.5 29.3 51.5 30.6 53.6C33 50 34.2 45.5 33.5 41Z"/></svg>';

// a weight plate, seen from the front, in the colour of the card
const N7PL =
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
function n7tape(v, unit) {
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
const N7X = {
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
Object.assign(N6CARD, {
  streak() {
    const w = w5data(),
      n = !w.streak && N6SMP ? 8 : w.streak,
      W = w.weeks || [];
    let st = null,
      left = w.streak;
    for (let i = W.length - 1; i >= 0 && left; i--)
      if (W[i].n >= brainStreakNeed()) {
        st = W[i];
        left--;
      }
    const since = st
      ? (n4dtxt(st.s).length > 6 ? "Since " : "Since<br>") + n4dtxt(st.s)
      : N6SMP
        ? "Since<br>1 Nov"
        : "Finish your week to light it";
    return n6C("n4-k-work", n6go("n4workouts"), "Streak", "Full weeks", n6n(n), N7FL + '<span class="n6-ft n7-w">' + since + "</span>");
  },
  last() {
    const s = lvSes([...Array(120)].map((_, i) => n4add(N4TODAY, -i))).find(s => sessionSets(s.id).length),
      k = "n4-k-work";
    if (!s && !N6SMP) return n6C(k, n6go("n4workouts"), "Last workout", "Newest", n6no("Your first workout shows up here"));
    const nm = s ? lvSesName(s) : "Push A",
      m = s ? lvMins(s, sessionSets(s.id)) : 58,
      d = s ? n7when(s.d) : "Yesterday";
    return (
      '<a class="n4-card n4-mini n4-ins ' +
      k +
      '" ' +
      (s ? 'data-a="n7last" data-id="' + esc(s.id) + '"' : "") +
      '><b class="n4-ct">Last workout</b>' +
      N4CHV +
      '<span class="n4-cs n7-nm">' +
      esc(nm) +
      "</span>" +
      '<b class="n4-big n4-cc">' +
      n7hm(m || 0) +
      '</b><span class="n6-ft">' +
      d +
      "</span></a>"
    );
  },
  time() {
    const k = "n4-k-work",
      f = d => lvSes([d]).reduce((a, s) => a + lvMins(s, sessionSets(s.id)), 0),
      sum = n4thisWeek().reduce((a, d) => a + (d > N4TODAY ? 0 : f(d)), 0),
      smp = !sum && N6SMP;
    return n6C(
      k,
      n6go("n4workouts"),
      "Workout time",
      "This week",
      n6n(sum || smp ? n7hm(smp ? 195 : sum) : "0<small>min</small>"),
      n6wk((d, i) => (smp ? N7X.wt[i] : f(d)))
    );
  },
  wdays() {
    const m = n4wmap(),
      w0 = n4thisWeek()[0],
      D = [...Array(28)].map((_, i) => n4add(w0, i - 21)),
      past = D.filter(d => d <= N4TODAY),
      got = past.filter(d => m[d] != null).length,
      smp = !got && N6SMP,
      on = d => (smp ? ![3, 11, 12].includes(D.indexOf(d)) : m[d] != null);
    return n6C(
      "n4-k-weigh",
      n6go("n4weighin"),
      "Weigh-in days",
      "Last 4 weeks",
      n6n(smp ? past.filter(on).length : got, "<q>of " + past.length + "</q>"),
      '<div class="n7-dy">' +
        D.map(d => '<i class="' + (d > N4TODAY ? "f" : on(d) ? "y" : d === N4TODAY ? "t" : "") + '"></i>').join("") +
        "</div>"
    );
  },
  records(c) {
    const R = n4recs().slice(0, 3),
      k = "n4-k-rec",
      list = n7look("records", c) === "list",
      a = 'data-a="n6recs"';
    if (!R.length && !N6SMP) return n6C(k, n6go("n4workouts"), "PRs", "Newest", n6no("Your first record shows up here"));
    if (list)
      return n6C(
        k,
        a,
        "PRs",
        "Newest",
        n7rows(
          R.length ? R.map(r => [esc(r.n), n4fmt(r.kg) + "<small>kg</small>"]) : N7X.pr.map(x => [x[0], n4fmt(x[1]) + "<small>kg</small>"]),
          "l3"
        )
      );
    const r = R[0];
    let pv = 0;
    if (r)
      (N4XH[r.n] || []).forEach(([d, s]) => {
        if (d < r.d)
          s.split(",").forEach(x => {
            pv = Math.max(pv, +x.split("x")[0]);
          });
      });
    return n6C(
      k,
      a,
      "PRs",
      r ? n7when(r.d) : "Today",
      n6n(r ? n4fmt(r.kg) : "42.5", "kg"),
      N7PL +
        '<div class="n7-pt"><b>' +
        (r ? (pv && r.kg > pv ? "+" + n4fmt(r.kg - pv) + " kg" : "First one") : "+2.5 kg") +
        "</b><span>" +
        esc(r ? r.n : "Romanian deadlift") +
        "</span></div>"
    );
  },
  sizes(c) {
    const M = c.meas.slice(0, 4),
      k = "n4-k-body",
      smp = { waist: 30.7, chest: 39.5, arms: 14.2, shoulders: 47, thighs: 22.4, calves: 14.6 };
    if (!M.length) return n6C(k, n6go("n4body"), "Body size", "Latest", n6no("Add a body part in Body details"));
    return n6C(
      k,
      n6go("n4body"),
      "Body size",
      "Latest",
      n7rows(
        M.map(m => [
          esc(m.n),
          (m.v ? (+m.v).toFixed(1) : N6SMP ? (smp[m.id] || 31).toFixed(1) : "--") + '<small class="lo">' + c.body.unit + "</small>",
        ]),
        M.length > 3 ? "l4" : ""
      )
    );
  },
  stepgoal() {
    const st = (N4DAY[N4TODAY] || {}).st || 0,
      has = Object.keys(N4DAY).some(d => N4DAY[d].st > 0),
      k = "n4-k-steps",
      a = n6go("n4steps"),
      G = 8000;
    if (!has && !N6SMP) return n6C(k, a, "Step goal", "Today", n6no("Shows up here once your steps are linked"));
    const v = has ? st : 6240,
      f = Math.min(1, v / G),
      L = 2 * Math.PI * 42;
    return n6C(
      k,
      a,
      "Step goal",
      "Today",
      "",
      '<div class="n7-rg"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" class="t"/>' +
        (f > 0.01 ? '<circle cx="50" cy="50" r="42" class="v" stroke-dasharray="' + (L * f).toFixed(1) + " " + L.toFixed(1) + '"/>' : "") +
        "</svg><p><b>" +
        n4n(v) +
        "</b><span>of " +
        n4n(G) +
        "</span></p></div>"
    );
  },
  dist() {
    const di = d => (N4DAY[d] || {}).di || 0,
      has = Object.keys(N4DAY).some(d => N4DAY[d].st > 0),
      k = "n4-k-steps",
      a = n6go("n4steps");
    if (!has && !N6SMP) return n6C(k, a, "Distance", "This week", n6no("Shows up here once your steps are linked"));
    const wk = n4thisWeek(),
      V = [...Array(7)].map((_, i) => (has ? di(n4add(N4TODAY, i - 6)) : [5.4, 3.8, 5.9, 5, 4.5, 5.1, 4.6][i]));
    return n6C(
      k,
      a,
      "Distance",
      "This week",
      n6n(has ? wk.reduce((s, d) => s + (d > N4TODAY ? 0 : di(d)), 0).toFixed(1) : "34.3", "km"),
      n6line(V)
    );
  },
  bedtime() {
    const k = "n4-k-sleep",
      a = n6go("n4sleep");
    if (!N6SMP) return n6C(k, a, "Bedtime", "Last night", n6no("Shows up here once your Fitbit is linked"));
    const lo = 22,
      hi = 32.2;
    return n6C(
      k,
      a,
      "Bedtime",
      "Last night",
      '<b class="n4-big n4-cc">11:06<small>pm</small></b>',
      '<div class="n7-bd">' +
        N7X.bed
          .map((b, i, _, ti = n4thisWeek().indexOf(N4TODAY)) =>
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
        n4wl()
          .split("")
          .map((l, i) => {
            const ti = n4thisWeek().indexOf(N4TODAY);
            return '<span class="' + (i === ti ? "n4-on" : i > ti ? "n4-ft" : "") + '">' + l + "</span>";
          })
          .join("") +
        "</div></div>"
    );
  },
  stages() {
    const k = "n4-k-sleep",
      a = n6go("n4sleep");
    if (!N6SMP) return n6C(k, a, "Sleep stages", "Last night", n6no("Shows up here once your Fitbit is linked"));
    return n6C(
      k,
      a,
      "Sleep stages",
      "Last night",
      "",
      '<div class="n7-sg">' +
        N7X.st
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
