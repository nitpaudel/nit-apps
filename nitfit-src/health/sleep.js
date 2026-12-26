// Sleep: the night as one line that sinks into deep sleep and comes up again, on the card and on its page.

// from the top down: awake, dreaming (the bands call it REM), light and deep
const STAGES = [
  ["awake", "Awake", "#ffdc7c"],
  ["rem", "Dream", "#54d5ff"],
  ["light", "Light", "#4f8dff"],
  ["deep", "Deep", "#7a5cff"],
];
const STAGE_AT = { awake: 0.07, rem: 0.36, light: 0.63, deep: 0.9 };
const stageColour = id => STAGES.find(s => s[0] === id)[2];
const hoursAsleep = r => r.night.asleep;

// the hours on the clock inside a night: [part from 0 to 1, hour]
function nightHours(n, step) {
  const L = [];
  for (let h = Math.ceil(n.bed); h < n.up; h++) if (h % (step || 2) === 0) L.push([(h - n.bed) / (n.up - n.bed), h]);
  return L;
}
const nightWords = n =>
  axisWords(
    [[0, hourClock(n.bed).join(" ")]]
      .concat(
        nightHours(n)
          .filter(x => x[0] > 0.2 && x[0] < 0.8)
          .map(x => [x[0], String(((x[1] + 11) % 12) + 1)])
      )
      .concat([[1, hourClock(n.up).join(" ")]])
  );

// the line of a night: a wave that sinks and rises. A change of stage is a soft bend, never a corner or a wall. A piece of a few minutes
// would be thinner than the line itself, so it gets a little of the room of its neighbours; the finger still reads the real minutes
function nightPieces(n, w) {
  const W = n.seg.map(s => (s[2] / n.inBed) * w),
    least = Math.min(13, (w / W.length) * 0.8),
    more = W.map(v => Math.max(0, least - v)),
    give = W.map(v => Math.max(0, v - least)),
    part = more.reduce((q, v) => q + v, 0) / (give.reduce((q, v) => q + v, 0) || 1);
  let x = 0;
  return W.map((v, i) => {
    const from = x;
    x += v + more[i] - give[i] * part;
    return [from, x];
  });
}
function nightLine(n, w, h, key) {
  const y = s => STAGE_AT[s] * h,
    S = nightPieces(n, w).map((q, i) => ({ y: y(n.seg[i][0]), a: q[0], b: q[1] })),
    last = S.length - 1,
    P = [[0, S[0].y]];
  // A turn (a top or a floor) keeps the length of its piece, round at both ends. A stage that is only passed on the way up or down gets one
  // point, put there inside its own piece where the slope before and after it is the same. So the line runs through it without a step
  S.forEach((s, i) => {
    const mid = (s.a + s.b) / 2,
      p = S[i - 1],
      t = S[i + 1];
    if (!p || !t) {
      if (s.b - s.a > 26) P.push([p ? s.a + 13 : s.b - 13, s.y]);
      return;
    }
    if ((s.y - p.y) * (t.y - s.y) <= 0) {
      const flat = (s.b - s.a) / 2 - 15;
      if (flat > 6) P.push([mid - flat, s.y], [mid + flat, s.y]);
      else P.push([mid, s.y]);
      return;
    }
    const from = P[P.length - 1],
      to = t.b - t.a > 42 ? t.a + 15 : (t.a + t.b) / 2;
    P.push([between(from[0] + ((to - from[0]) * (s.y - from[1])) / (t.y - from[1]), s.a + 1, s.b - 1), s.y]);
  });
  P.push([w, S[last].y]);
  const p = smoothLine(P);
  const stops = STAGES.flatMap(s => [
    [y(s[0]) - h * 0.03, s[2]],
    [y(s[0]) + h * 0.03, s[2]],
  ]);
  return graphSvg(
    w,
    h,
    "<defs>" +
      upDownColour(key + "l", h, stops) +
      lightUnder(key + "f", h, stops, 0, 0.5) +
      "</defs>" +
      hairlines(
        w,
        h,
        [0].concat(
          nightHours(n).map(x => x[0]),
          [1]
        )
      ) +
      '<path d="' +
      p +
      "L" +
      w +
      " " +
      h +
      "L0 " +
      h +
      'Z" fill="url(#' +
      key +
      'f)"/><path d="' +
      p +
      '" fill="none" stroke="url(#' +
      key +
      'l)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
  );
}
const stageTimes = (M, cls) =>
  '<div class="h-st ' +
  (cls || "") +
  '">' +
  STAGES.slice()
    .reverse()
    .map(s => '<div><span style="color:' + s[2] + '">' + s[1] + "</span><b>" + hoursMinutesHtml(M[s[0]]) + "</b></div>")
    .join("") +
  "</div>";

const sleepCard = d => {
  const n = bandDay(d).night,
    w = cardGraphWidth();
  return healthCard(
    "sleep",
    "Sleep",
    hoursMinutesHtml(n.asleep),
    "",
    n.seg
      ? '<div class="h-in">' + nightLine(n, w, 196, "hsc") + nightWords(n) + "</div>" + stageTimes(n.min)
      : sleepThreads("W", { w: w - 34, h: 190 }) + (n.min ? stageTimes(n.min) : "")
  );
};

// ---------- The page ----------
// a night as a thin thread from bed to morning, in the colours of its stages. y(hour): where that hour is
// calm: without the stages, from the blue of the evening to the light of the morning (30 nights with all their stages are only noise)
function nightThread(n, x, w, y, id, i, calm) {
  const a = y(n.bed),
    b = y(n.up),
    stops =
      n.seg && !calm
        ? n.seg.flatMap(s => {
            const c = stageColour(s[0]),
              p = s[1] / n.inBed,
              q = (s[1] + s[2]) / n.inBed,
              soft = Math.min(0.012, (q - p) / 3);
            return [
              [p + soft, c],
              [q - soft, c],
            ];
          })
        : [
            [0, stageColour("deep")],
            [0.55, stageColour("light")],
            [1, stageColour("rem")],
          ];
  return (
    '<linearGradient id="' +
    id +
    '" x1="0" y1="0" x2="0" y2="1">' +
    stops.map(s => '<stop offset="' + twoDigits(s[0] * 100) + '%" stop-color="' + s[1] + '"/>').join("") +
    '</linearGradient><rect data-i="' +
    i +
    '" x="' +
    twoDigits(x - w / 2) +
    '" y="' +
    twoDigits(a) +
    '" width="' +
    w +
    '" height="' +
    twoDigits(b - a) +
    '" rx="' +
    w / 2 +
    '" fill="url(#' +
    id +
    ')"/>'
  );
}
const clockSide = (H, y) =>
  '<div class="h-side">' +
  H.map(v => '<span style="top:' + twoDigits(y(v)) + 'px">' + hourClock(v)[0].replace(":00", "") + " " + hourClock(v)[1] + "</span>").join(
    ""
  ) +
  "</div>";
// when he was in bed: small, under the graph, and it follows the finger
const inBedLine = (bed, up) => "In bed " + hourClock(bed).join(" ") + " to " + hourClock(up).join(" ");
const inBedFoot = ds => {
  const bed = bandMean(ds, x => x.night.bed);
  return bed == null
    ? ""
    : inBedLine(
        bed,
        bandMean(ds, x => x.night.up)
      );
};
const footLine = t => '<p class="h-foot">' + t + "</p>";
// at: { w, h, key, still } for a card
function sleepThreads(r, at) {
  const P = rangePieces(r),
    w = at ? at.w : pageGraphWidth() - 34,
    h = at ? at.h : 300,
    N = P.g.map(q => bandDay(q[0]) && bandDay(q[0]).night),
    L = N.filter(Boolean),
    a = Math.floor(Math.min(...L.map(n => n.bed)) - 0.2),
    b = Math.ceil(Math.max(...L.map(n => n.up)) + 0.2),
    y = v => ((v - a) / (b - a)) * h,
    hours = [...Array(b - a + 1)].map((_, i) => a + i).filter(v => v % 2 === 0),
    keep = P.g.map((_, i) => i).filter(i => N[i]);
  healthGlides["sleep" + r] = {
    xs: keep.map(i => P.xs[i]),
    head: i => headOf(dayName(P.g[keep[i]][0]), hoursMinutesHtml(N[keep[i]].asleep)),
    foot: i => inBedFoot(P.g[keep[i]]),
  };
  return (
    '<div class="' +
    (at ? "h-in h-part" : "h-plot") +
    '">' +
    (at ? (k, x) => x : glideBox)(
      "sleep" + r,
      graphSvg(
        w,
        h,
        hairlines(w, h, P.lines, hours.map(y)) +
          keep.map((i, j) => nightThread(N[i], P.xs[i] * w, r === "W" ? 7 : 4, y, (at ? "hsk" : "hsn") + r + i, j, r !== "W")).join("")
      )
    ) +
    clockSide(hours, y) +
    axisWords(P.words) +
    (at ? "" : footLine(inBedFoot(P.g.flat()))) +
    "</div>"
  );
}
// many weeks: how long he slept. The line is the average night of each week, the soft room around it goes from the shortest night to the
// longest one. Long nights are light blue, short ones violet
function sleepWeeks(r) {
  const P = rangePieces(r),
    w = pageGraphWidth() - 34,
    h = 300,
    W = P.g.map(q => q.map(d => bandValue(d, hoursAsleep)).filter(v => v != null)),
    keep = W.map((_, i) => i).filter(i => W[i].length),
    of = (f, k) =>
      calmed(
        keep.map(i => f(W[i]) / 60),
        r === "Y" ? k + 1 : k
      ),
    mid = of(meanOf, 1),
    lo = of(L => Math.min(...L), 2),
    hi = of(L => Math.max(...L), 2),
    a = Math.min(...lo) - 0.35,
    b = Math.max(...hi) + 0.35,
    y = v => h - ((v - a) / (b - a)) * h,
    X = pieceXs(P, keep, w),
    line = V => V.map((v, j) => [X[j], y(v)]),
    marks = [...Array(24)].map((_, i) => (i + 1) / 2).filter(v => v > a + 0.1 && v < b - 0.1 && (b - a < 2 || v % 1 === 0)),
    y0 = y(Math.max(...hi)),
    y1 = y(Math.min(...lo)),
    soft = softEnd("hsm" + r, X[X.length - 1], w, h),
    path = (d, more) => '<path d="' + d + '" ' + more + "/>";
  healthGlides["sleep" + r] = {
    xs: X.map(x => x / w),
    head: j => {
      const q = W[keep[j]];
      return headOf(pieceName(P.g[keep[j]], r), hoursMinutesHtml(meanOf(q)), "", ["Longest night", hoursMinutesHtml(Math.max(...q))]);
    },
    foot: j => inBedFoot(P.g[keep[j]]),
  };
  return (
    '<div class="h-plot">' +
    glideBox(
      "sleep" + r,
      graphSvg(
        w,
        h,
        "<defs>" +
          upDownColour("hsw" + r, h, [
            [y0, stageColour("rem"), 0.42],
            [(y0 + y1) / 2, stageColour("light"), 0.3],
            [y1, stageColour("deep"), 0.12],
          ]) +
          upDownColour("hsl" + r, h, [
            [y(Math.max(...mid)), "#7fe0ff"],
            [y(Math.min(...mid)), "#7d8cff"],
          ]) +
          soft[0] +
          "</defs>" +
          hairlines(w, h, P.lines, marks.map(y)) +
          path(areaBetween(line(hi), line(lo)), 'fill="url(#hsw' + r + ')"' + soft[1]) +
          path(
            smoothLine(line(mid)),
            'fill="none" stroke="url(#hsl' + r + ')" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'
          )
      )
    ) +
    '<div class="h-side">' +
    marks.map(v => '<span style="top:' + twoDigits(y(v)) + 'px">' + v + "h</span>").join("") +
    "</div>" +
    axisWords(P.words) +
    footLine(inBedFoot(P.g.flat())) +
    "</div>"
  );
}

// how much he slept under his need in the last seven nights together
const sleepMissing = d =>
  daysBefore(shiftDay(d, 1), 7).reduce((a, x) => a + Math.max(0, bandValue(x, r => needOf(r) - r.night.asleep) || 0), 0);
// The last seven nights against the sleep he needs. The line across is the need; a thread goes up from it for what he slept on top, and
// down for what was missing
function needGraph(d, w, h, key) {
  const D = daysBefore(shiftDay(d, 1), 7),
    V = D.map(x => bandValue(x, r => (r.night.need ? r.night.asleep - r.night.need : null))),
    most = Math.max(60, ...V.map(v => Math.abs(v || 0))),
    mid = h * 0.4,
    y = v => mid - (v / most) * (v > 0 ? mid - 6 : h - mid - 6);
  return (
    graphSvg(
      w,
      h,
      "<defs>" +
        upDownColour(key, h, [
          [0, stageColour("rem")],
          [mid, stageColour("light")],
          [h, "#a06bff"],
        ]) +
        "</defs>" +
        '<path class="h-hair" d="M0 ' +
        mid +
        "H" +
        w +
        '"/>' +
        V.map((v, i) => {
          if (v == null) return "";
          const x = twoDigits(((i + 0.5) / 7) * w);
          return (
            '<path d="M' +
            x +
            " " +
            twoDigits(mid) +
            "V" +
            twoDigits(Math.abs(y(v) - mid) < 2 ? mid + 0.1 : y(v)) +
            'h.01" stroke="url(#' +
            key +
            ')" stroke-width="' +
            (D[i] === d ? 7 : 5) +
            '" stroke-linecap="round" opacity="' +
            (D[i] === d ? 1 : 0.55) +
            '" fill="none"/>'
          );
        }).join("")
    ) + axisWords(D.map((x, i) => [(i + 0.5) / 7, DAYS_SHORT[dateOf(x).getDay()]]))
  );
}
const moreOrLess = m => hoursMinutesHtml(Math.abs(m)) + "<q>" + (m < 0 ? "less" : "more") + "</q>";
// facts in one quiet row: [name, value]
const smallFacts = L =>
  '<div class="h-st h-facts">' +
  L.filter(Boolean)
    .map(x => "<div><span>" + x[0] + "</span><b>" + x[1] + "</b></div>")
    .join("") +
  "</div>";
addHealthPage("sleep", {
  title: "Sleep",
  day(d) {
    const n = bandDay(d).night,
      w = pageGraphWidth();
    if (n.seg)
      // the finger steps from one piece of the night to the next
      healthGlides.sleepD = {
        xs: nightPieces(n, w).map(q => (q[0] + q[1]) / 2 / w),
        head: i => {
          const q = n.seg[i],
            c = m => hourClock(n.bed + m / 60)[0];
          return headOf(
            c(q[1]) + " to " + c(q[1] + q[2]),
            '<span style="color:' + stageColour(q[0]) + '">' + STAGES.find(z => z[0] === q[0])[1] + "</span>",
            "",
            ["For", hoursMinutesHtml(q[2])]
          );
        },
      };
    return {
      label: "Asleep",
      value: hoursMinutesHtml(n.asleep),
      side: ["Score", Math.round(sleepScore(bandDay(d), d))],
      html: n.seg
        ? '<div class="h-plot h-whole">' + glideBox("sleepD", nightLine(n, w, 300, "hsp")) + nightWords(n) + "</div>"
        : sleepThreads("W"),
      below:
        (n.min ? stageTimes(n.min, "h-big") : "") +
        (n.need == null
          ? ""
          : '<div class="n4-card h-box"><div class="h-duo"><div><span>Against what you need</span><b>' +
            moreOrLess(n.asleep - n.need) +
            "</b></div><div><span>Missing, 7 nights</span><b>" +
            hoursMinutesHtml(sleepMissing(d)) +
            "</b></div></div>" +
            needGraph(d, w - 32, 96, "hsd") +
            "</div>") +
        smallFacts([
          ["In bed", clockHtml(n.bed)],
          n.fall != null && ["Asleep", clockHtml(n.bed + n.fall / 60)],
          ["Up", clockHtml(n.up)],
          n.wakes != null && ["Woke up", n.wakes + "<small>" + (n.wakes === 1 ? "time" : "times") + "</small>"],
          n.nap ? ["Nap", hoursMinutesHtml(n.nap)] : null,
        ]),
    };
  },
  range(r) {
    const days = rangePieces(r).g.flat(),
      few = r === "W" || r === "M";
    return {
      label: "Average night",
      value: hoursMinutesHtml(bandMean(days, hoursAsleep)),
      html: few ? sleepThreads(r) : sleepWeeks(r),
      below:
        (bandMean(days, x => x.night.min && x.night.min.deep) == null
          ? ""
          : stageTimes(Object.fromEntries(STAGES.map(s => [s[0], bandMean(days, x => x.night.min && x.night.min[s[0]])])), "h-big")) +
        pieceRows("sleep", r, ds => {
          const v = bandMean(ds, hoursAsleep);
          return v == null ? "" : hoursMinutesHtml(v);
        }),
    };
  },
});
