// Workouts the band saw. A week is one line that climbs: every workout lifts it, as high as it took, and on the days without one it stays
// level. So at its end stands the time of the week. The dotted line is how his weeks usually go. A month climbs the same way. Half a year
// or a year is a row of hills, one for each month, with its kinds of workouts lying in it like layers. One workout is his heart minute by minute, in the five colours of its zones.

const workoutsOn = d => ((bandDay(d) || { day: {} }).day.workouts || []).map((w, i) => ({ w, d, i }));
const workoutsIn = ds =>
  ds
    .filter(d => d <= TODAY)
    .flatMap(workoutsOn)
    .sort((a, b) => (a.d === b.d ? b.w.at - a.w.at : a.d < b.d ? 1 : -1));
// a workout has the colour of its kind everywhere: on the card, on its page, in the lists and in At a glance
const KIND_COLOURS = { Strength: "#a57bff", Run: "#ff5a6e", Walk: "#3fd0ff", Hike: "#3ddc97" };
const kindColour = k => KIND_COLOURS[k] || "#a57bff";
// the same colour from light to deep, for a line that goes up and down between two heights
const KIND_ENDS = {
  Strength: ["#d8c8ff", "#7a5cf5"],
  Run: ["#ffb9ae", "#c93650"],
  Walk: ["#b9eeff", "#2b9fe0"],
  Hike: ["#bdf6d6", "#1f9c86"],
};
// y1: the highest point of the line. The light end lies over it, so a calm line has the plain colour of its kind
const kindStops = (kind, y1, y2) => {
  y1 -= (y2 - y1) * 0.3;
  const e = KIND_ENDS[kind] || KIND_ENDS.Strength;
  return [
    [y1, e[0]],
    [y1 + (y2 - y1) * 0.45, kindColour(kind)],
    [y2, e[1]],
  ];
};
const MOST_HEART = 196; // until the band says how high his heart can go
const mostHeart = d => bandValue(d, r => r.day.maxHeart) || MOST_HEART;
const heartZone = (v, most) => between(Math.floor((v / most) * 10) - 5, 0, 4);
const timeOf = L => L.reduce((t, x) => t + x.w.min, 0);
const kindTimes = L =>
  Object.keys(KIND_COLOURS)
    .map(k => [k, timeOf(L.filter(x => x.w.kind === k))])
    .filter(x => x[1]);
// the dots of the usual line, for the word that says what it is
const USUAL_DOTS = '<svg class="h-dots" viewBox="0 0 20 8" aria-hidden="true"><path class="h-usual" d="M1 4H19"/></svg>';
// with only one kind it would say the big number again, so then there is nothing
const kindWords = (L, usual) =>
  kindTimes(L).length < 2 && !usual
    ? ""
    : '<div class="h-st h-kinds">' +
      kindTimes(L)
        .map(x => '<div><span style="color:' + kindColour(x[0]) + '">' + x[0] + "</span><b>" + hoursMinutesHtml(x[1]) + "</b></div>")
        .join("") +
      (usual ? '<div><span class="h-quiet">' + USUAL_DOTS + "Usual</span><b>" + hoursMinutesHtml(usual) + "</b></div>" : "") +
      "</div>";

// when each set of a workout was done, in minutes from its start, in the order of his log. Sets he ticked in the same minute, all at the end,
// were done before it: they get the free time up to that tick, one after the other. Only worked out, nothing in the log changes
function setMinutes(sid, from) {
  const L = sessionSets(sid)
    .map(q => ({ id: q.exId, t: Date.parse(q.ts) / 60000 - from }))
    .filter(q => q.t >= 0)
    .sort((a, b) => a.t - b.t);
  let last = 0;
  for (let i = 0; i < L.length;) {
    let n = i + 1;
    while (n < L.length && L[n].t - L[i].t < 0.6) n++;
    const end = L[n - 1].t,
      step = Math.min(2.4, Math.max(0, end - last) / (n - i));
    for (let k = i; k < n; k++) L[k].m = n - i === 1 ? L[k].t : end - (n - 1 - k) * step;
    last = end;
    i = n;
  }
  return L;
}
// what he did in it, from his own log: his exercises in their order, each with its sets, the minutes it ran and the heart in them.
// Only read, and only for lifting on a day he logged
function exercisesIn(x) {
  const W = x.w;
  if (W.kind !== "Strength" || !W.heart) return [];
  const G = {},
    day = dateOf(x.d).getTime() / 60000,
    H = m => W.heart[between(Math.round(m), 0, W.heart.length - 1)];
  sessionsOn([x.d]).forEach(s =>
    setMinutes(s.id, day + W.at).forEach(q => {
      if (q.m > W.min + 1) return;
      const g = G[q.id] || (G[q.id] = { name: exerciseName(q.id), a: q.m, b: q.m, sets: 0, top: 0 });
      g.a = Math.min(g.a, q.m);
      g.b = Math.max(g.b, q.m);
      g.top = Math.max(g.top, H(q.m), H(q.m + 0.5));
      g.sets++;
    })
  );
  return Object.values(G)
    .sort((a, b) => a.a - b.a)
    .map(g => {
      // from just before its first set to just after its last one, so the next exercise is not in it
      const heart = W.heart.slice(Math.max(0, Math.round(g.a - 1)), Math.round(g.b) + 2);
      return heart.length > 1 ? Object.assign(g, { heart }) : null;
    })
    .filter(Boolean);
}
// the name of a workout: the one from his log, or its kind
const workoutName = x => {
  const s = x.w.kind === "Strength" && sessionsOn([x.d]).pop();
  return s ? sessionName(s) : x.w.kind;
};
// his heart in each exercise, small, and how high it went
const exercisesDone = x => {
  const L = exercisesIn(x);
  if (L.length < 2) return "";
  const most = Math.max(...L.map(g => g.top)),
    least = Math.min(...L.map(g => Math.min(...g.heart))),
    c = kindColour(x.w.kind);
  return (
    '<div class="n4-list h-rows">' +
    L.map(g => {
      const n = g.heart.length,
        P = g.heart.map((v, i) => [(i / (n - 1)) * 52, 31 - ((v - least) / Math.max(1, most - least)) * 28]);
      return (
        '<div class="n4-li h-li h-wo">' +
        graphSvg(
          52,
          34,
          '<path d="' + areaUnder(P, 34) + '" fill="' + c + '" opacity=".16"/>' + strokePath(smoothLine(P), c, 'style="stroke-width:1.75"')
        ) +
        '<div class="n4-m"><b>' +
        g.name +
        "</b><span>" +
        g.sets +
        (g.sets === 1 ? " set" : " sets") +
        "</span></div><em>" +
        beats(g.top) +
        "</em></div>"
      );
    }).join("") +
    "</div>"
  );
};

// ---------- The climb ----------
// L: its workouts from first to last, each [where from 0 to 1, minutes, kind]. o: { w, y(minutes), step: how wide one step is, far: where it ends }
function climbPoints(L, o) {
  const P = [[0, o.y(0)]],
    C = [];
  let sum = 0;
  L.forEach(q => {
    // every workout has the same soft step, so a long one is steeper
    const a = Math.max(P[P.length - 1][0], o.w * q[0] - o.step / 2),
      b = Math.max(a + 1, o.w * q[0] + o.step / 2);
    for (let i = 0; i <= 10; i++) {
      const f = i / 10;
      P.push([a + (b - a) * f, o.y(sum + (q[1] * (1 - Math.cos(Math.PI * f))) / 2)]);
    }
    C.push([a, b, kindColour(q[2])]);
    sum += q[1];
  });
  if (P[P.length - 1][0] < o.w * o.far) P.push([o.w * o.far, o.y(sum)]);
  return { P, C, sum };
}
// the line and its light. It takes the colour of each workout where that one lifts it, and runs softly from one to the next
function climbDrawing({ P, C }, w, h, key, plain) {
  const far = P[P.length - 1][0],
    top = Math.min(...P.map(p => p[1])),
    stops = C.flatMap(c => [
      [c[0] + (c[1] - c[0]) * 0.3, c[2]],
      [c[1], c[2]],
    ]),
    soft = softEnd(key + "e", far, w, h, 46);
  if (!C.length) return strokePath(linePath(P), "rgba(235,235,245,.3)");
  return (
    '<defs><linearGradient id="' +
    key +
    '" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="' +
    w +
    '" y2="0">' +
    stops.map(s => '<stop offset="' + twoDigits(between(s[0] / w, 0, 1) * 100) + '%" stop-color="' + s[1] + '"/>').join("") +
    "</linearGradient>" +
    upDownColour(key + "v", h, [
      [top, "#fff", 0.5],
      [top + (h - top) * 0.45, "#fff", 0.17],
      [h, "#fff", 0],
    ]) +
    '<mask id="' +
    key +
    'm" maskUnits="userSpaceOnUse" x="0" y="0" width="' +
    w +
    '" height="' +
    h +
    '"><rect width="' +
    w +
    '" height="' +
    h +
    '" fill="url(#' +
    key +
    'v)"/></mask>' +
    soft[0] +
    "</defs><g" +
    soft[1] +
    '><path mask="url(#' +
    key +
    'm)" fill="' +
    (plain ? kindColour() : "url(#" + key + ")") +
    '" d="' +
    linePath(P) +
    "L" +
    twoDigits(far) +
    " " +
    h +
    "L" +
    twoDigits(P[0][0]) +
    " " +
    h +
    'Z"/></g>' +
    strokePath(linePath(P), "url(#" + key + ")")
  );
}
const daysClimb = ds => {
  let s = 0;
  return ds.map(d => (s += timeOf(workoutsOn(d))));
};
// the days ds as one climb. With it, dotted, how it usually goes: the times before, as many days long, day by day
function climbOf(ds, w, h, key, room) {
  const n = ds.length,
    now = ds.filter(d => d <= TODAY),
    L = workoutsIn(now).reverse(),
    before = (n > 7 ? [1, 2, 3] : [1, 2, 3, 4])
      .map(k => ds.map(d => shiftDay(d, -n * k)))
      .filter(q => bandDay(q[0]))
      .map(daysClimb),
    usual = before.length ? ds.map((_, i) => meanOf(before.map(q => q[i]))) : null,
    sum = timeOf(L),
    most = Math.max(60, sum, usual ? usual[n - 1] : 0),
    y = v => h - 2 - (v / most) * (h - room),
    slot = w / n,
    line = usual && [[0, y(0)]].concat(usual.map((v, i) => [(i + 1) * slot, y(v)]));
  return {
    y,
    most,
    sum,
    usual: usual && usual[n - 1],
    svg:
      (usual ? '<path class="h-usual" d="' + smoothLine(line) + '"/>' : "") +
      climbDrawing(
        climbPoints(
          L.map(x => [(ds.indexOf(x.d) + 0.5) / n, x.w.min, x.w.kind]),
          { w, y, step: slot * (n > 7 ? 1.3 : 0.86), far: now.length / n }
        ),
        w,
        h,
        key,
        n > 7 // many small steps: one light under all of them, or it looks like stripes
      ),
  };
}
// the months as hills, as high as their time. From the ground up each hill has the colours of its kinds, as thick as they took
function monthHills(G, w, h, key) {
  const T = G.map(q => timeOf(workoutsIn(q))),
    most = Math.max(60, ...T),
    y = v => h - 1 - (v / most) * (h - 22),
    slot = w / G.length,
    half = slot * 0.5, // each one comes down to the floor before the next one starts
    hill = (x, top) => {
      const P = [];
      for (let i = -14; i <= 14; i++) P.push([x + (i / 14) * half, h - 1 - (h - 1 - top) * Math.pow(Math.cos((Math.PI * i) / 28), 1.9)]);
      return P;
    };
  return {
    y,
    most,
    svg:
      "<defs>" +
      G.map((q, i) => {
        let s = 0;
        const L = kindTimes(workoutsIn(q)),
          stops = L.flatMap(k => {
            const from = s;
            s += k[1];
            const soft = Math.min(k[1] * 0.3, most * 0.05);
            return [
              [y(from + soft), kindColour(k[0])],
              [y(s - soft), kindColour(k[0])],
            ];
          });
        return stops.length ? upDownColour(key + "l" + i, h, stops) + lightUnder(key + "f" + i, h, stops, y(T[i]), 0.42) : "";
      }).join("") +
      "</defs>" +
      G.map((q, i) => {
        if (!T[i]) return "";
        const P = hill((i + 0.5) * slot, y(T[i]));
        return (
          '<g data-i="' +
          i +
          '"><path d="' +
          areaUnder(P, h - 1) +
          '" fill="url(#' +
          key +
          "f" +
          i +
          ')"/>' +
          strokePath(smoothLine(P), "url(#" + key + "l" + i + ")") +
          "</g>"
        );
      }).join(""),
  };
}
// ---------- One workout ----------
// a calm line through the heart of its minutes. n: how many points
function workoutLine(W, n) {
  const L = (W.heart || []).length > 2 ? W.heart : [W.avg, W.max || W.avg, W.avg],
    k = Math.min(n, L.length);
  return k === L.length ? L.slice() : truePieces(L, k);
}
function workoutGraph(x, key) {
  const W = x.w,
    w = pageGraphWidth() - 34,
    h = 270,
    most = mostHeart(x.d),
    V = workoutLine(W, 90),
    a = Math.min(most * 0.44, Math.min(...V) - 6),
    b = Math.max(most * 0.68, Math.max(...V) + 12),
    y = v => h - ((v - a) / (b - a)) * h,
    P = V.map((v, i) => [(i / (V.length - 1)) * w, y(v)]),
    stops = kindStops(W.kind, y(Math.max(...V)), h),
    lines = ZONES.map((_, i) => most * (0.5 + i / 10)).filter(v => v > a + 4 && v < b - 4),
    c = t => hourClock(t).join(" "),
    does = exercisesIn(x),
    end = (W.at + W.min) / 60;
  healthGlides[key] = {
    xs: P.map(p => p[0] / w),
    head: i => {
      const z = ZONES[heartZone(V[i], most)],
        m = (i / (V.length - 1)) * W.min,
        g = does.filter(q => q.a - 2 <= m).pop();
      return headOf(c((W.at + (i / (V.length - 1)) * W.min) / 60), Math.round(V[i]), "bpm", [
        g ? g.name : "Zone",
        '<span style="color:' + z[1] + '">' + z[0] + "</span>",
      ]);
    },
  };
  return (
    '<div class="h-plot">' +
    glideBox(
      key,
      graphSvg(
        w,
        h,
        "<defs>" +
          upDownColour(key + "l", h, stops) +
          lightUnder(key + "f", h, [[h, kindColour(W.kind)]], Math.min(...P.map(p => p[1])), 0.5) +
          "</defs>" +
          hairlines(w, h, [], lines.map(y)) +
          '<path d="' +
          areaUnder(P, h) +
          '" fill="url(#' +
          key +
          'f)"/>' +
          strokePath(smoothLine(P), "url(#" + key + "l)")
      )
    ) +
    '<div class="h-side">' +
    lines.map(v => '<span style="top:' + twoDigits(y(v)) + 'px">' + Math.round(v) + "</span>").join("") +
    "</div>" +
    threeTimes(c(W.at / 60), c((W.at + W.min / 2) / 60), c(end)) +
    "</div>"
  );
}
// The card: the workout of today, with the same line as on its page. Before it, and on a rest day, there is nothing to draw
const restWord = d => (d === TODAY && dayPart(d) < 0.875 ? "Not yet" : "Rest day");
const wosCard = d => {
  const x = workoutsOn(d)[0];
  if (!x) {
    if (!workoutsIn(daysBefore(shiftDay(d, 1), 35)).length) return "";
    return healthCard("wos", "Workouts", restWord(d), "", '<div class="h-in h-calm"></div>', true).replace(
      'class="h-n"',
      'class="h-n h-none"'
    );
  }
  const W = x.w,
    w = cardGraphWidth(),
    h = CARD_PLOT.ruler,
    V = workoutLine(W, 70),
    b = Math.max(...V) + 14,
    a = Math.min(Math.min(...V) - 10, b - 56), // a calm walk stays a calm line
    y = v => h - ((v - a) / (b - a)) * h,
    P = V.map((v, i) => [(i / (V.length - 1)) * w, y(v)]),
    stops = kindStops(W.kind, y(Math.max(...V)), h),
    soft = softEnd("hwcm", w - 2.5, w, h, w * 0.6); // his heart is still high at the end: the light under it has no wall there
  return healthCard(
    "wos",
    "Workouts",
    hoursMinutesHtml(W.min),
    workoutName(x),
    '<div class="h-in">' +
      graphSvg(
        w,
        h,
        "<defs>" +
          upDownColour("hwcl", h, stops) +
          lightUnder("hwcf", h, [[h, kindColour(W.kind)]], Math.min(...P.map(p => p[1])), 0.5) +
          soft[0] +
          '</defs><path d="' +
          areaUnder(P, h) +
          '" fill="url(#hwcf)"' +
          soft[1] +
          "/>" +
          strokePath(smoothLine(P), "url(#hwcl)")
      ) +
      threeTimes(...[W.at, W.at + W.min / 2, W.at + W.min].map(minuteClock)) +
      "</div>"
  ).replace("<a ", '<a style="--g:' + kindColour(W.kind) + '1c" ');
};
const outOfFive = v => v.toFixed(1) + smallUnit("of 5");
function workoutBelow(x) {
  const W = x.w;
  return (
    fourNumbers([
      ["Average heart", beats(W.avg)],
      W.max && ["Highest heart", beats(W.max)],
      W.kcal && ["Calories", settingNumber(W.kcal)],
      W.km ? ["Distance", W.km.toFixed(1) + smallUnit("km")] : W.reps ? ["Reps", W.reps] : null,
    ]) +
    exercisesDone(x) +
    (W.zones && W.zones.some(Boolean)
      ? '<div class="n4-card h-box"><span class="h-label">Heart zones</span><div class="h-band">' +
        zoneBand(W.zones, pageGraphWidth() - 32) +
        "</div>" +
        zoneWords(W.zones) +
        "</div>"
      : "") +
    simpleRows([
      W.aerobic != null && ["Good for your stamina", outOfFive(W.aerobic)],
      W.anaerobic != null && ["Good for your power", outOfFive(W.anaerobic)],
      W.recover != null && ["Rest until the next hard one", W.recover + smallUnit("hours")],
    ])
  );
}
// a row: the workout's own line, small, and what it was
const workoutRow = x => {
  const V = workoutLine(x.w, 26),
    most = mostHeart(x.d),
    P = V.map((v, i) => [(i / (V.length - 1)) * 52, 31 - between((v / most - 0.42) / 0.5, 0, 1) * 28]),
    c = kindColour(x.w.kind);
  return (
    '<button class="n4-li h-li h-wo" data-a="healthWorkout" data-d="' +
    x.d +
    '" data-i="' +
    x.i +
    '">' +
    graphSvg(
      52,
      34,
      '<path d="' + areaUnder(P, 34) + '" fill="' + c + '" opacity=".16"/>' + strokePath(smoothLine(P), c, 'style="stroke-width:1.75"')
    ) +
    '<div class="n4-m"><b>' +
    workoutName(x) +
    "</b><span>" +
    dayName(x.d) +
    "</span></div><em>" +
    hoursMinutesHtml(x.w.min) +
    "</em>" +
    ROW_ARROW +
    "</button>"
  );
};
ACT.healthWorkout = el => {
  haptic();
  openPage({ kind: "n4b_workout", d: el.dataset.d, i: +el.dataset.i });
};
PAGE_VIEWS.n4b_workout = () => {
  const x = workoutsOn(PAGE.d)[PAGE.i];
  return wrapHomePage(
    "n4b_workout",
    pageShell(
      workoutName(x),
      "h-pg n4-glow h-wos",
      '<div class="n4-hd"><span>' +
        dayName(x.d) +
        "</span><b>" +
        hoursMinutesHtml(x.w.min) +
        "</b></div>" +
        workoutGraph(x, "wosOne") +
        workoutBelow(x) +
        '<div style="height:40px"></div>',
      '<span class="n4-sp"></span>'
    )
  );
};
addHealthPage("wos", {
  title: "Workouts",
  day(d) {
    const L = workoutsOn(d);
    if (!L.length) {
      const last = workoutsIn(daysBefore(d, 30)).slice(0, 6);
      return {
        label: dayName(d),
        value: restWord(d),
        html: "",
        below: last.length ? '<div class="n4-list h-rows">' + last.map(workoutRow).join("") + "</div>" : "",
      };
    }
    const x = L[0];
    return {
      label: workoutName(x),
      value: hoursMinutesHtml(x.w.min),
      html: workoutGraph(x, "wosD"),
      below: workoutBelow(x) + (L.length > 1 ? '<div class="n4-list h-rows">' + L.slice(1).map(workoutRow).join("") + "</div>" : ""),
    };
  },
  range(r) {
    const w = pageGraphWidth() - 34,
      h = 280,
      key = "wos" + r,
      frame = (K, words, lines, L) => {
        const step = [15, 30, 60, 120, 180, 300, 600, 1200].find(v => K.most / v <= 4.2) || 2400,
          marks = [1, 2, 3, 4].map(k => k * step).filter(v => v < K.most * 0.99);
        return (
          '<div class="h-plot">' +
          glideBox(key, graphSvg(w, h, hairlines(w, h, lines, marks.map(K.y)) + K.svg)) +
          '<div class="h-side">' +
          marks.map(v => '<span style="top:' + twoDigits(K.y(v)) + 'px">' + (v % 60 ? v + "m" : v / 60 + "h") + "</span>").join("") +
          "</div>" +
          axisWords(words) +
          "</div>" +
          kindWords(L)
        );
      };
    if (r === "W" || r === "M") {
      const P = rangePieces(r),
        ds = P.g.flat(),
        all = workoutsIn(ds),
        K = climbOf(ds, w, h, "hw" + key, 20);
      healthGlides[key] = {
        xs: ds.filter(d => d <= TODAY).map((_, i) => (i + 0.5) / ds.length),
        head: i => {
          const L = workoutsOn(ds[i]);
          return L.length
            ? headOf(dayName(ds[i]), hoursMinutesHtml(timeOf(L)), "", [
                hourClock(L[0].w.at / 60).join(" "),
                '<span style="color:' + kindColour(L[0].w.kind) + '">' + L[0].w.kind + "</span>",
              ])
            : headOf(dayName(ds[i]), "Rest day", "");
        },
      };
      return {
        label: workoutCount(all),
        value: hoursMinutesHtml(K.sum),
        side: K.usual ? [USUAL_DOTS + (r === "W" ? "Usual week" : "Usual month"), hoursMinutesHtml(K.usual)] : null,
        html: frame(K, P.words, P.lines, all),
        below: r === "W" ? (all.length ? '<div class="n4-list h-rows">' + all.map(workoutRow).join("") + "</div>" : "") : workoutRows(r),
      };
    }
    const Q = monthPieces(r === "Y" ? 12 : 6),
      G = Q.g,
      all = workoutsIn(G.flat()),
      full = G.filter(q => q.length === daysOfMonth(q[0]).length && workoutsIn(q).length),
      K = monthHills(G, w, h, "hw" + key);
    healthGlides[key] = {
      xs: Q.xs,
      head: i => {
        const L = workoutsIn(G[i]);
        return headOf(pieceName(G[i], "months"), hoursMinutesHtml(timeOf(L)), "", ["Workouts", L.length]);
      },
    };
    return {
      label: workoutCount(all),
      value: hoursMinutesHtml(timeOf(all)),
      side: full.length ? ["Usual month", hoursMinutesHtml(meanOf(full.map(q => timeOf(workoutsIn(q)))))] : null,
      html: all.length ? frame(K, Q.words, [], all) : "",
      below: workoutRows(r),
    };
  },
});
const workoutSum = ds => {
  const L = workoutsIn(ds);
  return L.length ? hoursMinutesHtml(timeOf(L)) : "";
};
const workoutCount = L => L.length + (L.length === 1 ? " workout" : " workouts");
const workoutRows = r => pieceRows("wos", r, workoutSum, ds => workoutCount(workoutsIn(ds))).replace("h-rows", "h-rows h-under");
