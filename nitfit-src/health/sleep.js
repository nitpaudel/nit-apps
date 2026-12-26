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
    S = nightPieces(n, w).map((q, i) => ({ y: y(n.seg[i][0]), a: q[0], b: q[1] }));
  let p = "M0 " + twoDigits(S[0].y);
  S.forEach((s, i) => {
    const t = S[i + 1];
    if (!t) {
      p += "L" + w + " " + twoDigits(s.y);
      return;
    }
    const ra = Math.min(15, (s.b - s.a) / 2),
      rb = Math.min(15, (t.b - t.a) / 2);
    p +=
      "L" +
      [s.b - ra, s.y].map(twoDigits).join(" ") +
      "C" +
      [s.b - ra * 0.1, s.y, s.b + rb * 0.1, t.y, s.b + rb, t.y].map(twoDigits).join(" ");
  });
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
    n.seg ? '<div class="h-in">' + nightLine(n, w, 196, "hsc") + nightWords(n) + "</div>" + stageTimes(n.min) : ""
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
const nightHeadOf = (d, name) => {
  const n = bandDay(d).night;
  return headOf(name, hoursMinutesHtml(n.asleep), "", ["In bed", hourClock(n.bed)[0] + "<q>to</q>" + hourClock(n.up)[0]]);
};
function sleepThreads(r) {
  const P = rangePieces(r),
    w = pageGraphWidth() - 34,
    h = 300,
    N = P.g.map(q => bandDay(q[0]) && bandDay(q[0]).night),
    L = N.filter(Boolean),
    a = Math.floor(Math.min(...L.map(n => n.bed)) - 0.2),
    b = Math.ceil(Math.max(...L.map(n => n.up)) + 0.2),
    y = v => ((v - a) / (b - a)) * h,
    hours = [...Array(b - a + 1)].map((_, i) => a + i).filter(v => v % 2 === 0),
    keep = P.g.map((_, i) => i).filter(i => N[i]);
  healthGlides["sleep" + r] = { xs: keep.map(i => P.xs[i]), head: i => nightHeadOf(P.g[keep[i]][0], dayName(P.g[keep[i]][0])) };
  return (
    '<div class="h-plot">' +
    glideBox(
      "sleep" + r,
      graphSvg(
        w,
        h,
        hairlines(w, h, P.lines, hours.map(y)) +
          keep.map((i, j) => nightThread(N[i], P.xs[i] * w, r === "W" ? 7 : 4, y, "hsn" + r + i, j, r !== "W")).join("")
      )
    ) +
    clockSide(hours, y) +
    axisWords(P.words) +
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
    X = keep.map((i, j) => (j === 0 ? 0 : j === keep.length - 1 ? w : P.xs[i] * w)),
    line = V => V.map((v, j) => [X[j], y(v)]),
    marks = [...Array(24)].map((_, i) => (i + 1) / 2).filter(v => v > a + 0.1 && v < b - 0.1 && (b - a < 2 || v % 1 === 0)),
    y0 = y(Math.max(...hi)),
    y1 = y(Math.min(...lo)),
    path = (d, more) => '<path d="' + d + '" ' + more + "/>";
  healthGlides["sleep" + r] = {
    xs: X.map(x => x / w),
    head: j => {
      const q = W[keep[j]];
      return headOf(pieceName(P.g[keep[j]], r), hoursMinutesHtml(meanOf(q)), "", ["Longest night", hoursMinutesHtml(Math.max(...q))]);
    },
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
          "</defs>" +
          hairlines(w, h, P.lines, marks.map(y)) +
          path(areaBetween(line(hi), line(lo)), 'fill="url(#hsw' + r + ')"') +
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
    "</div>"
  );
}

const simpleRows = L =>
  '<div class="n4-list h-rows">' +
  L.filter(Boolean)
    .map(x => '<div class="n4-li h-li"><div class="n4-m"><b>' + x[0] + "</b></div><em>" + x[1] + "</em></div>")
    .join("") +
  "</div>";

addHealthPage("sleep", {
  title: "Sleep",
  day(d) {
    const n = bandDay(d).night,
      w = pageGraphWidth(),
      at = m => (n.seg.filter(s => s[1] <= m).pop() || n.seg[0])[0],
      N = Math.floor(n.inBed / 3);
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
      html: '<div class="h-plot h-whole">' + glideBox("sleepD", nightLine(n, w, 300, "hsp")) + nightWords(n) + "</div>",
      below:
        stageTimes(n.min, "h-big") +
        simpleRows([
          ["Went to bed", clockHtml(n.bed)],
          n.fall != null && ["Fell asleep", clockHtml(n.bed + n.fall / 60)],
          ["Got up", clockHtml(n.up)],
          n.wakes != null && ["Woke up in the night", n.wakes + '<small class="lo">' + (n.wakes === 1 ? "time" : "times") + "</small>"],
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
        stageTimes(Object.fromEntries(STAGES.map(s => [s[0], bandMean(days, x => x.night.min && x.night.min[s[0]])])), "h-big") +
        pieceRows("sleep", r, ds => {
          const v = bandMean(ds, hoursAsleep);
          return v == null ? "" : hoursMinutesHtml(v);
        }),
    };
  },
});
