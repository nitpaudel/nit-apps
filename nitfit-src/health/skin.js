// Skin temperature: a curtain of fine threads. It lifts and turns red where he was warmer than normal, sinks and turns blue where he was cooler.
// A day goes from 12 AM to 12 PM. The band only measures it while he sleeps: the hours after waking up say Awake, and sleep before midnight is
// not drawn, the page says how much that was.

const tempOf = r => r.night.temp;
const HEAT = [
  [-1, [92, 178, 255]],
  [-0.45, [82, 122, 246]],
  [0, [136, 124, 178]],
  [0.45, [238, 82, 104]],
  [1, [255, 118, 88]],
];
const heatText = v => (v >= 0.05 ? "+" : "") + (Math.abs(v) < 0.05 ? "0.0" : v.toFixed(1));
// P: [x, temperature]. Every point has one bright thread, the finer ones beside it lead over to the next point
function heatThreads(P, w, h) {
  const n = P.length,
    room = n > 1 ? (P[n - 1][0] - P[0][0]) / (n - 1) : 24,
    k = Math.max(1, Math.round(room / 9)), // fine threads on each side of a point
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
const MORNING_WORDS = [
  [0, "12 AM"],
  [0.25, "3 AM"],
  [0.5, "6 AM"],
  [0.75, "9 AM"],
  [1, "12 PM"],
];
// the threads of one night from midnight to noon: a bright one about every 18 minutes. [where, temperature, hour]
function nightHeat(d, w) {
  const n = bandDay(d).night,
    T = n.curves.temp,
    a = Math.max(24, n.bed),
    b = Math.min(36, n.up),
    N = b > a ? Math.max(3, Math.round((((b - a) / 12) * w) / 9)) : 0;
  return Array.from({ length: N }, (_, i) => {
    const t = a + ((b - a) * (i + 0.5)) / N;
    return [((t - 24) / 12) * w, T[between(Math.floor(((t - n.bed) / (n.up - n.bed)) * T.length), 0, T.length - 1)], t];
  });
}
// the word on the hours after he woke up, when there is room for it
const awakeWord = (d, h) => {
  const from = between((bandDay(d).night.up - 24) / 12, 0, 1);
  return from > 0.76 ? "" : '<span class="h-awake" style="left:' + twoDigits(50 + from * 50) + "%;top:" + (h / 2 - 26) + 'px">Awake</span>';
};
const skinNight = (P, w, h) => graphSvg(w, h, heatThreads(P, w, h));
const skinCard = d => {
  const v = bandValue(d, tempOf);
  if (v == null) return "";
  const w = cardGraphWidth();
  return healthCard(
    "skin",
    "Skin temperature",
    heatText(v),
    "°C",
    '<div class="h-in">' +
      skinNight(nightHeat(d, w), w, CARD_PLOT.hours) +
      awakeWord(d, CARD_PLOT.hours) +
      axisWords(MORNING_WORDS) +
      "</div>"
  );
};
addHealthPage("skin", {
  title: "Skin temperature",
  day(d) {
    const C = bandDay(d).night.curves;
    if (!C || !C.temp) return null;
    const w = pageGraphWidth(),
      P = nightHeat(d, w),
      early = Math.round((Math.min(24, bandDay(d).night.up) - bandDay(d).night.bed) * 60);
    healthGlides.skinD = { xs: P.map(p => p[0] / w), head: i => headOf(hourClock(P[i][2]).join(" "), heatText(P[i][1]), "°C") };
    return {
      label: "Against your normal",
      value: heatText(bandValue(d, tempOf)),
      unit: "°C",
      html:
        '<div class="h-plot h-whole">' +
        glideBox("skinD", skinNight(P, w, 190)) +
        awakeWord(d, 190) +
        axisWords(MORNING_WORDS) +
        HEAT_KEY +
        "</div>",
      below: simpleRows([early > 0 && ["Asleep before midnight", plainMinutes(early) + ", not shown"]]),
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
            r === "W" ? 0 : 1
          ).map((v, i) => [P[i].x, v]),
          F.w,
          F.h
        ),
    });
  },
});
