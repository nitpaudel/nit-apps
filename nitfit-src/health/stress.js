// Stress: northern lights over the day. Low and green while he is calm, tall and violet when he is tense.

const AURORA = h => [
  [0, "#c06bff"],
  [h * 0.38, "#7d7bff"],
  [h * 0.68, "#33d6c0"],
  [h, "#2ee58f"],
];
// P: [x, how strong 0 to 1], from left to right. Thin rays close together; each is brighter at its foot
function auroraRays(P, w, h, key) {
  const x0 = P[0][0],
    x1 = P[P.length - 1][0],
    at = x => {
      let i = 1;
      while (i < P.length - 1 && P[i][0] < x) i++;
      const f = between((x - P[i - 1][0]) / (P[i][0] - P[i - 1][0] || 1), 0, 1),
        s = (1 - Math.cos(Math.PI * f)) / 2;
      return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * s;
    },
    foot = x => h - 9 - 7 * Math.sin(x / 31) - 4 * Math.sin(x / 13 + 1),
    layer = (part, more) => {
      let d = "";
      for (let x = x0 + 1.5, i = 0; x < x1; x += 3.5, i++) {
        const y = foot(x),
          wave = 0.86 + 0.14 * Math.sin(i * 1.7) * Math.sin(i * 0.43);
        d += "M" + twoDigits(x) + " " + twoDigits(y) + "V" + twoDigits(y - (8 + at(x) * (h - 26)) * wave * part);
      }
      return '<path d="' + d + '" stroke="url(#' + key + ')" stroke-width="2" stroke-linecap="round" opacity="' + more + '"/>';
    };
  return "<defs>" + upDownColour(key, h, AURORA(h)) + "</defs>" + layer(1, 0.5) + layer(0.8, 0.5) + layer(0.55, 0.7) + layer(0.25, 1);
}
// a half hour in which he moved has no stress number: the lights go on as they were
const stressPoints = (V, w, all) => {
  const L = V.map((v, i) => [((i + 0.5) / all) * w, v]).filter(p => p[1]);
  if (!L.length) return [];
  calmed(
    L.map(p => p[1]),
    1
  ).forEach((v, i) => (L[i][1] = v));
  L.unshift([0, L[0][1]]);
  L.push([(V.length / all) * w, L[L.length - 1][1]]);
  const top = Math.max(58, ...L.map(p => p[1]));
  return L.map(p => [Math.min(w, p[0]), Math.pow(between((p[1] - 6) / (top - 6), 0, 1), 1.15)]);
};
const stressAverage = r => r.day.stressAvg;
const stressCard = d => {
  const D = bandDay(d).day,
    V = D.stress;
  if (D.stressAvg == null) return "";
  const w = cardGraphWidth(),
    h = 170,
    P = V && stressPoints(V, w, 48);
  return healthCard(
    "stress",
    "Stress",
    D.stressAvg,
    "",
    P && P.length ? '<div class="h-in">' + graphSvg(w, h, auroraRays(P, w, h, "hac")) + axisWords(DAY_WORDS) + "</div>" : ""
  );
};
const STRESS_LEVELS = ["Calm", "A little", "Tense", "Very tense"];
addHealthPage("stress", {
  title: "Stress",
  day(d) {
    const D = bandDay(d).day,
      V = D.stress,
      w = pageGraphWidth(),
      h = 280,
      hi = Math.max(...V),
      lo = Math.min(...V.filter(Boolean));
    healthGlides.stressD = { xs: V.map((_, i) => (i + 0.5) / 48), head: i => headOf(minuteClock(i * 30), V[i] ? String(V[i]) : "Moving") };
    return {
      label: "Average",
      value: String(D.stressAvg),
      html:
        '<div class="h-plot h-whole">' +
        glideBox("stressD", graphSvg(w, h, auroraRays(stressPoints(V, w, 48), w, h, "hap"))) +
        axisWords(DAY_WORDS) +
        "</div>",
      below:
        fourNumbers([
          ["Highest", hi, "#c06bff", minuteClock(V.indexOf(hi) * 30)],
          ["Lowest", lo, "#2ee58f", minuteClock(V.indexOf(lo) * 30)],
        ]) + (D.stressSplit ? simpleRows(D.stressSplit.map((m, i) => [STRESS_LEVELS[i], hoursMinutesHtml(m)])) : ""),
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
