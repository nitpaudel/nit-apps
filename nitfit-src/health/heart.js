// Heart rate: blue is calm, red is hard. The day as one thin line with the room it moved in, and longer times as two lines, awake and asleep.

const BEAT_COLOURS = [
  [48, "#3f9bff"],
  [62, "#7d86ff"],
  [78, "#ff5f74"],
  [110, "#ff4a62"],
  [170, "#ff2f4c"],
];
const beatStops = y => BEAT_COLOURS.map(c => [y(c[0]), c[1]]);
const AWAKE_RED = "#ff4a62",
  ASLEEP_BLUE = "#4a9dff";
const awakeBeats = r => {
  if (!r.day.heart) return r.day.heartAvg;
  const V = r.day.heart.slice(Math.ceil((r.night.up % 24) * 12));
  return V.length ? meanOf(V) : null;
};
const asleepBeats = r => (r.night.hr != null ? r.night.hr : r.day.rest);

// did the band send nothing at that minute?
const offAt = (D, m) => (D.off || []).some(q => m >= q[0] && m < q[1]);
// numbers of every five minutes in pieces of n, each with its middle, lowest and highest
const inPieces = (V, n) =>
  [...Array(Math.ceil(V.length / n))].map((_, i) => {
    const q = V.slice(i * n, i * n + n);
    return [meanOf(q), Math.min(...q), Math.max(...q)];
  });
// the line of the heart. V: every five minutes, all: how many of them the whole width holds
function heartLine(V, all, w, h, key, o) {
  const B = inPieces(V, o.n),
    mid = calmed(
      B.map(b => b[0]),
      2
    ),
    lo = calmed(
      B.map(b => b[1]),
      2
    ),
    hi = calmed(
      B.map(b => b[2]),
      2
    ),
    y = v => h - ((v - o.a) / (o.b - o.a)) * h,
    // the calm edge still reaches the one highest and the one lowest beat, as the numbers under the graph say
    // (a week: of every day)
    reach = (E, k, f) => {
      const day = Math.round(288 / o.n);
      for (let s = 0; s < B.length; s += day) {
        const q = B.slice(s, s + day).map(b => b[k]),
          v = f(...q),
          at = s + q.indexOf(v);
        [-1, 0, 1].forEach(j => {
          if (E[at + j] != null) E[at + j] = f(E[at + j], j ? (E[at + j] + v) / 2 : v);
        });
      }
    },
    x = i => Math.min(((i + 0.5) * o.n) / all, V.length / all) * w,
    P = mid.map((v, i) => [i ? x(i) : 0, y(v)]),
    stops = beatStops(y);
  reach(hi, 2, Math.max);
  reach(lo, 1, Math.min);
  // where the band sent nothing (o.off, in minutes) there is no line: it goes on after it
  const runs = [[]];
  P.forEach((_, i) => {
    const t = (i + 0.5) * o.n * 5;
    if ((o.off || []).some(q => t >= q[0] && t < q[1])) return runs[runs.length - 1].length && runs.push([]);
    runs[runs.length - 1].push(i);
  });
  const part = runs.filter(q => q.length > 1);
  const soft = softEnd(key + "m", (V.length / all) * w, w, h);
  return {
    y,
    P,
    hi: hi.map(y),
    lo: lo.map(y),
    svg: graphSvg(
      w,
      h,
      "<defs>" +
        upDownColour(key + "l", h, stops) +
        lightUnder(key + "f", h, stops, Math.min(...P.map(p => p[1])), 0.34) +
        soft[0] +
        "</defs>" +
        hairlines(w, h, o.lines, (o.marks || []).map(y)) +
        "<g" +
        soft[1] +
        '><path d="' +
        part
          .map(q =>
            areaUnder(
              q.map(i => P[i]),
              h
            )
          )
          .join("") +
        '" fill="url(#' +
        key +
        'f)"/><path d="' +
        part
          .map(q =>
            areaBetween(
              q.map(i => [P[i][0], y(hi[i])]),
              q.map(i => [P[i][0], y(lo[i])])
            )
          )
          .join("") +
        '" fill="url(#' +
        key +
        'l)" opacity=".2"/></g><path d="' +
        part.map(q => smoothLine(q.map(i => P[i]))).join("") +
        '" fill="none" stroke="url(#' +
        key +
        'l)" stroke-width="' +
        (o.thick || 2) +
        '" stroke-linecap="round" stroke-linejoin="round"/>'
    ),
  };
}
// the highest and the lowest beat of the day, written where they happened
function beatWords(V, w, G, n) {
  const at = v => V.indexOf(v),
    hi = Math.max(...V),
    lo = Math.min(...V),
    word = (v, cls, Y, end) =>
      '<b class="' +
      cls +
      '" style="left:' +
      twoDigits(between((at(v) / 288) * w, 14, w - 14)) +
      "px;top:" +
      twoDigits(end(...Y.slice(Math.max(0, Math.floor(at(v) / n) - 2), Math.floor(at(v) / n) + 3))) +
      'px">' +
      v +
      "</b>";
  return word(hi, "hi", G.hi, Math.min) + word(lo, "lo", G.lo, Math.max);
}
const beatScale = V => {
  const a = Math.min(...V),
    b = Math.max(...V);
  return { a: Math.floor((a - 8) / 10) * 10, b: Math.max(110, Math.ceil((b + 4) / 10) * 10) };
};

const heartCard = d => {
  const D = bandDay(d).day,
    V = D.heart;
  if (D.heartAvg != null && !V)
    return healthCard(
      "heart",
      "Heart rate",
      D.heartAvg,
      "bpm",
      '<p class="h-two">Highest <b style="color:' + AWAKE_RED + '">' + D.heartTop + "</b></p>"
    );
  if (!V) return "";
  const w = cardGraphWidth(),
    L = heartLine(V, 288, w, CARD_PLOT.hours, "hhc", Object.assign({ n: 3, lines: DAY_LINES, off: D.off }, beatScale(V)));
  return healthCard(
    "heart",
    "Heart rate",
    d === TODAY ? V[V.length - 1] : Math.round(meanOf(V)),
    "bpm",
    '<div class="h-in h-hr">' + L.svg + beatWords(V, w, L, 3) + axisWords(DAY_WORDS) + "</div>"
  );
};

// ---------- The page ----------
const sideNumbers = (marks, y) =>
  '<div class="h-side">' + marks.map(v => '<span style="top:' + twoDigits(y(v)) + 'px">' + v + "</span>").join("") + "</div>";
const marksIn = (a, b, step) => {
  const L = [];
  for (let v = Math.ceil((a + 1) / step) * step; v < b; v += step) L.push(v);
  return L;
};
function heartWeek() {
  const D = healthWeek(),
    past = D.filter(d => d <= TODAY && bandDay(d) && bandDay(d).day.heart),
    w = pageGraphWidth() - 34,
    h = 300,
    V = past.flatMap(d => bandDay(d).day.heart),
    off = past.flatMap((d, k) => (bandDay(d).day.off || []).map(q => [q[0] + k * 1440, q[1] + k * 1440])),
    S = beatScale(V),
    marks = marksIn(S.a, S.b, 30),
    P = rangePieces("W"),
    L = heartLine(V, 288 * 7, w, h, "hhw", Object.assign({ n: 18, lines: P.lines, marks, thick: 1.75, off }, S));
  healthGlides.heartW = {
    xs: L.P.map(p => p[0] / w),
    head: i => {
      const at = Math.min(i * 18 + 9, V.length - 1),
        q = V.slice(i * 18, i * 18 + 18);
      return headOf(
        shortDay(D[Math.floor(at / 288)]) + ", " + hourClock(Math.floor((i * 18) % 288) / 12).join(" "),
        Math.round(meanOf(q)),
        "bpm"
      );
    },
  };
  return '<div class="h-plot">' + glideBox("heartW", L.svg) + sideNumbers(marks, L.y) + axisWords(P.words) + "</div>";
}
// awake and asleep, day by day or week by week. Each has its own half of the graph and its own scale, so a small change can be seen
function heartTwoLines(r) {
  const P = rangePieces(r),
    w = pageGraphWidth() - 34,
    h = 300,
    A = P.g.map(q => bandMean(q, awakeBeats)),
    S = P.g.map(q => bandMean(q, asleepBeats)),
    keep = A.map((_, i) => i).filter(i => A[i] != null && S[i] != null),
    X = pieceXs(P, keep, w),
    half = (V, c, id, y0, y1) => {
      const L = calmed(
          keep.map(i => V[i]),
          r === "Y" ? 2 : r === "W" ? 0 : 1
        ),
        lo = Math.min(...L),
        hi = Math.max(...L),
        step = hi - lo > 9 ? 5 : 2,
        a = Math.floor(lo - 1.5),
        b = Math.ceil(hi + 1),
        y = v => y1 - ((v - a) / (b - a)) * (y1 - y0),
        Q = L.map((v, j) => [X[j], y(v)]);
      const soft = softEnd(id + "m", X[X.length - 1], w, h);
      return {
        y,
        marks: marksIn(a, b, step),
        svg:
          "<defs>" +
          upDownColour(id, h, [
            [Math.min(...Q.map(p => p[1])), c, 0.42],
            [y1, c, 0],
          ]) +
          soft[0] +
          "</defs><path" +
          soft[1] +
          ' d="' +
          areaUnder(Q, y1) +
          '" fill="url(#' +
          id +
          ')"/><path d="' +
          smoothLine(Q) +
          '" fill="none" stroke="' +
          c +
          '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
      };
    },
    up = half(A, AWAKE_RED, "hhu" + r, 0, 142),
    down = half(S, ASLEEP_BLUE, "hhd" + r, 158, h);
  healthGlides["heart" + r] = { xs: X.map(x => x / w), head: j => twoBeats(pieceName(P.g[keep[j]], r), A[keep[j]], S[keep[j]]) };
  return (
    '<div class="h-plot">' +
    glideBox("heart" + r, graphSvg(w, h, hairlines(w, h, P.lines, up.marks.map(up.y).concat(down.marks.map(down.y))) + up.svg + down.svg)) +
    sideNumbers(up.marks, up.y) +
    sideNumbers(down.marks, down.y) +
    axisWords(P.words) +
    "</div>"
  );
}
const beats = v => Math.round(v) + "<small>bpm</small>";
const twoBeats = (name, a, s) => headOf(name, '<span class="h-red">' + beats(a) + "</span>", "", ["Asleep", beats(s), "h-calm"]);

const fourNumbers = L =>
  '<div class="h-four">' +
  L.filter(Boolean)
    .map(
      x =>
        "<div><span>" +
        x[0] +
        "</span><b" +
        (x[2] ? ' style="color:' + x[2] + '"' : "") +
        ">" +
        x[1] +
        "</b>" +
        (x[3] ? "<i>" + x[3] + "</i>" : "") +
        "</div>"
    )
    .join("") +
  "</div>";

const heartAlerts = d => daysBefore(shiftDay(d, 1), 30).reduce((a, x) => a + (bandValue(x, r => (r.day.alerts || []).length) || 0), 0);
addHealthPage("heart", {
  title: "Heart rate",
  day(d) {
    const R = bandDay(d),
      V = R.day.heart;
    // a band that sends only the average, or only the top, of the day
    if (!V && R.day.heartAvg == null && R.day.heartTop == null) return null;
    if (!V)
      return {
        label: R.day.heartAvg == null ? "Highest" : "Average",
        value: String(R.day.heartAvg == null ? R.day.heartTop : R.day.heartAvg),
        unit: "bpm",
        side:
          R.day.heartAvg == null
            ? R.day.rest != null && ["At rest", '<span class="h-calm">' + beats(R.day.rest) + "</span>"]
            : ["Highest", '<span class="h-red">' + beats(R.day.heartTop) + "</span>"],
        html: heartTwoLines("M"),
        below: "",
      };
    const w = pageGraphWidth() - 34,
      S = beatScale(V),
      marks = marksIn(S.a, S.b, 20),
      L = heartLine(V, 288, w, 300, "hhp", Object.assign({ n: 3, lines: DAY_LINES, marks, off: R.day.off }, S)),
      when = v => minuteClock(V.indexOf(v) * 5),
      hi = Math.max(...V),
      lo = Math.min(...V);
    healthGlides.heartD = {
      xs: V.map((_, i) => (i + 0.5) / 288),
      head: i => (offAt(R.day, i * 5) ? headOf(minuteClock(i * 5), "No numbers") : headOf(minuteClock(i * 5), V[i], "bpm")),
    };
    return {
      label: d === TODAY ? "Now" : "Average",
      value: String(d === TODAY ? V[V.length - 1] : Math.round(meanOf(V))),
      unit: "bpm",
      html: '<div class="h-plot">' + glideBox("heartD", L.svg) + sideNumbers(marks, L.y) + axisWords(DAY_WORDS) + "</div>",
      below:
        fourNumbers([
          ["Highest", beats(hi), AWAKE_RED, when(hi)],
          ["Lowest", beats(lo), ASLEEP_BLUE, when(lo)],
          ["Awake", beats(awakeBeats(R))],
          ["Asleep", beats(asleepBeats(R))],
        ]) + (R.day.alerts ? simpleRows([["Heart alerts, 30 days", heartAlerts(d)]]) : ""),
    };
  },
  range(r) {
    const days = rangePieces(r).g.flat(),
      a = bandMean(days, awakeBeats),
      s = bandMean(days, asleepBeats),
      rows = pieceRows("heart", r, ds => {
        const L = ds.map(d => bandValue(d, x => x.day.heart && [Math.min(...x.day.heart), Math.max(...x.day.heart)])).filter(Boolean);
        return L.length ? Math.min(...L.map(x => x[0])) + "<q>to</q>" + Math.max(...L.map(x => x[1])) : "";
      });
    return {
      label: "Awake",
      value: '<span class="h-red">' + beats(a) + "</span>",
      side: ["Asleep", '<span class="h-calm">' + beats(s) + "</span>"],
      html: r === "W" && bandMean(days, x => x.day.heart && 1) ? heartWeek() : heartTwoLines(r),
      below: rows,
    };
  },
});
