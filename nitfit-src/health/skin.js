// Skin temperature: a curtain of fine threads. It lifts and turns red where he was warmer than normal, sinks and turns blue where he was cooler.

const tempOf = r => r.night.temp;
const HEAT = [
  [-1, [92, 178, 255]],
  [-0.45, [82, 122, 246]],
  [0, [136, 124, 178]],
  [0.45, [238, 82, 104]],
  [1, [255, 118, 88]],
];
const heatText = v => (v > 0.04 ? "+" : "") + (Math.abs(v) < 0.05 ? "0.0" : v.toFixed(1));
// P: [x, temperature]. Every night has one bright thread, the finer ones beside it lead over to the next night
function heatThreads(P, w, h) {
  const n = P.length,
    room = n > 1 ? (P[n - 1][0] - P[0][0]) / (n - 1) : 24,
    k = Math.max(1, Math.round(room / 9)), // fine threads on each side of a night
    far = Math.max(0.3, ...P.map(p => Math.abs(p[1]))),
    at = q => {
      const i = between(Math.floor(q), 0, n - 1),
        j = Math.min(n - 1, i + 1),
        s = (1 - Math.cos(Math.PI * between(q - i, 0, 1))) / 2;
      return P[i][1] + (P[j][1] - P[i][1]) * s;
    },
    thread = (x, t, own, i) => {
      const mid = h / 2 - (t / far) * h * 0.2,
        tall = h * 0.29 * (own ? 1 : 0.9 + 0.1 * Math.sin(i * 1.9)),
        line = (part, wide, more) =>
          '<path d="M' +
          twoDigits(x) +
          " " +
          twoDigits(mid - tall * part) +
          "V" +
          twoDigits(mid + tall * part) +
          '" stroke-width="' +
          wide +
          '" opacity="' +
          more +
          '"/>';
      return (
        '<g stroke="' +
        mixColour(HEAT, t / far) +
        '" stroke-linecap="round">' +
        (own ? line(1, 2, 1) : line(1, 1, 0.3) + line(0.55, 1.25, 0.75)) +
        "</g>"
      );
    };
  return (
    '<path class="h-hair" d="M0 ' +
    h / 2 +
    "H" +
    w +
    '"/>' +
    P.map((p, i) => {
      let g = thread(p[0], p[1], true, i);
      for (let q = -k; q <= k; q++) {
        const f = q / (2 * k + 1),
          x = p[0] + f * room;
        if (q && x > 0.5 && x < w - 0.5) g += thread(x, at(i + f), false, i * 9 + q);
      }
      return '<g data-i="' + i + '">' + g + "</g>";
    }).join("")
  );
}
const HEAT_KEY = '<div class="h-heat"><span>Cooler</span><i></i><span>Warmer</span></div>';
const twoWeeks = (d, of) => daysBefore(shiftDay(d, 1), 14).filter(x => bandValue(x, of) != null);
const skinPoints = (ds, w) => ds.map((x, i) => [((i + 0.5) / ds.length) * w, bandValue(x, tempOf)]);
const skinCard = d => {
  const v = bandValue(d, tempOf);
  if (v == null) return "";
  const w = cardGraphWidth(),
    ds = twoWeeks(d, tempOf);
  return healthCard(
    "skin",
    "Skin temperature",
    heatText(v),
    "°C",
    '<div class="h-in">' + graphSvg(w, 84, heatThreads(skinPoints(ds, w), w, 84)) + axisWords(HRV_WORDS) + "</div>"
  );
};
addHealthPage("skin", {
  title: "Skin temperature",
  day(d) {
    const ds = twoWeeks(d, tempOf),
      w = pageGraphWidth(),
      h = 190;
    healthGlides.skinD = {
      xs: ds.map((_, i) => (i + 0.5) / ds.length),
      head: i => headOf(dayName(ds[i]), heatText(bandValue(ds[i], tempOf)), "°C"),
    };
    return {
      label: "Against your normal",
      value: heatText(bandValue(d, tempOf)),
      unit: "°C",
      html:
        '<div class="h-plot h-whole">' +
        glideBox("skinD", graphSvg(w, h, heatThreads(skinPoints(ds, w), w, h))) +
        axisWords([
          [0, "2 weeks before"],
          [1, dayName(d)],
        ]) +
        HEAT_KEY +
        "</div>",
      below: "",
    };
  },
  range(r) {
    return measureRange("skin", r, {
      of: tempOf,
      show: v => heatText(v) + smallUnit("°C"),
      label: "Against your normal",
      h: 190,
      foot: HEAT_KEY,
      mark: false,
      grid: false,
      draw: (P, F) =>
        heatThreads(
          calmed(
            P.map(p => p.v),
            r === "Y" || r === "6M" ? 1 : 0
          ).map((v, i) => [P[i].x, v]),
          F.w,
          F.h
        ),
    });
  },
});
