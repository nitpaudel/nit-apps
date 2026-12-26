// Fitness (VO2 max): a mountain seen from above, like on a hiking map. Every line is one point higher, so more lines is fitter.

const vo2Of = r => r.day.vo2;
const LAND = [
  [0, [98, 88, 70]],
  [0.35, [232, 214, 160]],
  [0.7, [120, 214, 170]],
  [1, [60, 220, 220]],
];
function mountain(v, w, h) {
  const n = between(Math.round(v - 36), 4, 24),
    R = Math.min(w, h) / 2 - 3,
    wide = w / h,
    ring = k => {
      const f = 1 - (k + (v % 1) * 0.6) / (n + 0.8), // from the foot, 1, to the top, 0
        P = [],
        cx = w / 2 + (1 - f) * w * 0.1,
        cy = h / 2 - (1 - f) * h * 0.09;
      for (let i = 0; i < 44; i++) {
        const a = (i / 44) * 2 * Math.PI,
          bump = 1 + 0.15 * Math.sin(2 * a + 0.7 + f) + 0.1 * Math.sin(3 * a - 1.1 + 1.6 * f) + 0.045 * Math.sin(5 * a + 2 * f);
        const r = (R * Math.pow(f, 0.9) * bump) / 1.27;
        P.push([cx + Math.cos(a) * r * wide, cy + Math.sin(a) * r]);
      }
      // smooth and closed
      let d = "M" + P[0].map(twoDigits).join(" ");
      P.forEach((b, i) => {
        const a0 = P[(i + 43) % 44],
          e = P[(i + 1) % 44],
          g = P[(i + 2) % 44];
        d +=
          "C" +
          [b[0] + (e[0] - a0[0]) / 6, b[1] + (e[1] - a0[1]) / 6, e[0] - (g[0] - b[0]) / 6, e[1] - (g[1] - b[1]) / 6, e[0], e[1]]
            .map(twoDigits)
            .join(" ");
      });
      return (
        '<path d="' +
        d +
        'Z" fill="' +
        mixColour(LAND, 1 - f) +
        '" fill-opacity=".055" stroke="' +
        mixColour(LAND, 1 - f) +
        '" stroke-width="' +
        (k % 5 ? 1 : 1.75) +
        '"/>'
      );
    };
  return [...Array(n)].map((_, k) => ring(k)).join("");
}
const vo2Card = d => {
  const D = bandDay(d).day;
  if (D.vo2 == null) return "";
  const w = cardGraphWidth();
  return healthCard(
    "vo2",
    "Fitness",
    D.vo2.toFixed(1),
    "VO2 max",
    '<div class="h-in">' + graphSvg(w, 196, mountain(D.vo2, w, 196)) + "</div>"
  );
};
addHealthPage("vo2", {
  title: "Fitness",
  day(d) {
    const D = bandDay(d).day,
      w = pageGraphWidth();
    return {
      label: "VO2 max",
      value: D.vo2.toFixed(1),
      side: D.fitAge != null && ["Fitness age", D.fitAge],
      html: '<div class="h-plot h-whole">' + graphSvg(w, 310, mountain(D.vo2, w, 310)) + "</div>",
      below: simpleRows(
        [30, 90, 180, 365].map(k => {
          const v = bandValue(shiftDay(d, -k), vo2Of);
          return v == null
            ? null
            : [{ 30: "A month before", 90: "3 months before", 180: "6 months before", 365: "A year before" }[k], v.toFixed(1)];
        })
      ),
    };
  },
  range(r) {
    return measureRange("vo2", r, {
      of: vo2Of,
      show: v => v.toFixed(1),
      markText: v => v.toFixed(1).replace(".0", ""),
      edge: true,
      calm: true,
      pad: [2.4, 0.4],
      // the line of the way up, and its echo down the mountain
      draw: (P, F) => {
        const L = P.map(p => [p.x, p.y]),
          n = 15;
        return [...Array(n)]
          .map((_, i) => {
            const k = n - 1 - i,
              drop = k * 5 + k * k * 0.55,
              flat = Math.max(0.3, 1 - k * 0.05),
              mid = meanOf(L.map(p => p[1]));
            return strokePath(
              smoothLine(L.map(p => [p[0], mid + (p[1] - mid) * flat + drop])),
              mixColour(LAND, 1 - k / n),
              'opacity="' + twoDigits(k ? 0.62 * (1 - k / n) : 1) + '"' + (k ? ' style="stroke-width:1.1"' : "")
            );
          })
          .join("");
      },
    });
  },
});
