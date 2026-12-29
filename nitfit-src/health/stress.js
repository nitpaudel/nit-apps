// Stress: northern lights over the day. Low and green while he is calm, tall and violet when he is tense.

const AURORA = h => [
  [0, "#c06bff"],
  [h * 0.38, "#7d7bff"],
  [h * 0.68, "#33d6c0"],
  [h, "#2ee58f"],
];
// P: [x, how strong 0 to 1], from left to right. even: they stand on a straight line and the strongest is as high as h. Thin rays close together; each is brighter at its foot
function auroraRays(P, w, h, key, even) {
  const x0 = P[0][0],
    x1 = P[P.length - 1][0],
    at = x => {
      let i = 1;
      while (i < P.length - 1 && P[i][0] < x) i++;
      const f = between((x - P[i - 1][0]) / (P[i][0] - P[i - 1][0] || 1), 0, 1),
        s = (1 - Math.cos(Math.PI * f)) / 2;
      return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * s;
    },
    foot = x => (even ? h - 1 : h - 7 - 4 * Math.sin(x / 31) - 2 * Math.sin(x / 13 + 1)),
    layer = (part, more) => {
      let d = "";
      for (let x = x0 + 1.5, i = 0; x < x1; x += 3.5, i++) {
        const y = foot(x),
          wave = even ? 1 : 0.97 + 0.03 * Math.sin(i * 1.7);
        d += "M" + twoDigits(x) + " " + twoDigits(y) + "V" + twoDigits(y - (8 + at(x) * (h - (even ? 10 : 22))) * wave * part);
      }
      return '<path d="' + d + '" stroke="url(#' + key + ')" stroke-width="2" stroke-linecap="round" opacity="' + more + '"/>';
    };
  return "<defs>" + upDownColour(key, h, AURORA(h)) + "</defs>" + layer(1, 0.5) + layer(0.8, 0.5) + layer(0.55, 0.7) + layer(0.25, 1);
}
// a half hour in which he moved has no stress number: the lights go on as they were
const stressPoints = (V, w, all) => {
  const L = V.map((v, i) => [((i + 0.5) / all) * w, v]).filter(p => p[1]);
  if (!L.length) return [];
  L.unshift([0, L[0][1]]);
  L.push([(V.length / all) * w, L[L.length - 1][1]]);
  const top = Math.max(58, ...L.map(p => p[1]));
  return L.map(p => [Math.min(w, p[0]), Math.pow(between((p[1] - 6) / (top - 6), 0, 1), 1.15)]);
};
const stressAverage = r => r.day.stressAvg;
// without the half hours: the lights of the last seven days, as strong as each day was on average
// Nothing is drawn over a day without a number
const stressWeek = (w, key) => (P, h) => {
  const V = P.map(p => p.v),
    a = Math.min(...V),
    b = Math.max(...V),
    half = w / 14,
    runs = [];
  P.forEach((p, i) => (i && p.x - P[i - 1].x < half * 2.5 ? runs[runs.length - 1].push(p) : runs.push([p])));
  return runs
    .map((q, i) => {
      const x0 = q[0].x - half,
        L = q.map(p => [p.x - x0, 0.16 + 0.8 * between((p.v - a) / (b - a || 1), 0, 1)]),
        end = L[L.length - 1];
      return (
        '<g transform="translate(' +
        twoDigits(x0) +
        ' 0)">' +
        auroraRays([[0, L[0][1]]].concat(L, [[end[0] + half, end[1]]]), end[0] + half, h, key + i) +
        "</g>"
      );
    })
    .join("");
};
const stressCard = d => {
  const D = bandDay(d).day,
    V = D.stress;
  if (D.stressAvg == null) return "";
  const w = cardGraphWidth(),
    h = CARD_PLOT.hours,
    P = V && stressPoints(V, w, 48);
  return healthCard(
    "stress",
    "Stress",
    D.stressAvg,
    "",
    '<div class="h-in">' +
      (P && P.length
        ? graphSvg(w, h, auroraRays(P, w, h, "hac")) + axisWords(DAY_WORDS)
        : weekOfTotals(d, stressAverage, w, h, stressWeek(w, "hac"))) +
      "</div>"
  );
};
// The four words for stress, each with the numbers it stands for
const STRESS_LEVELS = [
  ["Rest", "0 to 25", 25, "#2ee58f"],
  ["Low", "26 to 50", 50, "#33d6c0"],
  ["Medium", "51 to 75", 75, "#8d88ff"],
  ["High", "76 to 100", 100, "#c06bff"],
];
const stressLevel = v => STRESS_LEVELS.find(s => v <= s[2]) || STRESS_LEVELS[3];
const stressWord = v => '<span style="color:' + stressLevel(v)[3] + '">' + stressLevel(v)[0] + "</span>";
// how long he was on each level: the band's own times, or counted from its half hours
const stressTimes = D => D.stressSplit || STRESS_LEVELS.map(s => D.stress.filter(v => v && stressLevel(v) === s).length * 30);
addHealthPage("stress", {
  title: "Stress",
  day(d) {
    const D = bandDay(d).day,
      V = D.stress || [],
      w = pageGraphWidth(),
      h = 280,
      hi = Math.max(...V),
      lo = Math.min(...V.filter(Boolean)),
      T = D.stressSplit || (V.length ? stressTimes(D) : null);
    if (D.stressAvg == null) return null;
    healthGlides.stressD = {
      xs: V.map((_, i) => (i + 0.5) / 48),
      head: i => headOf(minuteClock(i * 30), V[i] ? String(V[i]) : "Moving", "", V[i] && ["Stress", stressWord(V[i])]),
    };
    return {
      label: "Average",
      value: String(D.stressAvg),
      side: T && ["Mostly", stressWord(STRESS_LEVELS[T.indexOf(Math.max(...T))][2])],
      html:
        '<div class="h-plot h-whole">' +
        (V.some(Boolean)
          ? glideBox("stressD", graphSvg(w, h, auroraRays(stressPoints(V, w, 48), w, h, "hap"))) + axisWords(DAY_WORDS)
          : weekOfTotals(d, stressAverage, w, h, stressWeek(w, "hap"))) +
        "</div>",
      below:
        (V.some(Boolean)
          ? fourNumbers([
              ["Highest", hi, "#c06bff", minuteClock(V.indexOf(hi) * 30)],
              ["Lowest", lo, "#2ee58f", minuteClock(V.indexOf(lo) * 30)],
            ])
          : "") +
        simpleRows(
          (T || []).map((m, i) => [
            '<span style="color:' + STRESS_LEVELS[i][3] + '">' + STRESS_LEVELS[i][0] + "</span><i>" + STRESS_LEVELS[i][1] + "</i>",
            hoursMinutesHtml(m),
          ])
        ),
    };
  },
  range(r) {
    return measureRange("stress", r, {
      of: stressAverage,
      show: v => String(Math.round(v)),
      mark: false,
      grid: false,
      edge: true,
      calm: true,
      draw(P, F) {
        const L = P.map(p => p.v),
          a = Math.min(...L),
          b = Math.max(...L);
        return auroraRays(
          P.map(p => [p.x, 0.16 + 0.8 * between((p.v - a) / (b - a || 1), 0, 1)]),
          F.w,
          F.h,
          F.key
        );
      },
    });
  },
});
