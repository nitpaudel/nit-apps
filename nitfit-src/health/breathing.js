// Breathing: one minute of his sleep, drawn with exactly as many waves as he took breaths.

const breathOf = r => r.night.br;
const AIR = "#e8fff4",
  AIR_LOW = "#7fc7b0";
// one breath from 0 to 1 and back: in goes quicker than out, like in sleep
const breathWave = q => {
  const f = q - Math.floor(q);
  return f < 0.4 ? (1 - Math.cos((Math.PI * f) / 0.4)) / 2 : (1 + Math.cos((Math.PI * (f - 0.4)) / 0.6)) / 2;
};
function breathMinute(n, w, h, key) {
  const line = (part, more) => {
    const P = [];
    for (let x = 0; x <= w + 0.01; x += 1.5) P.push([x, h - 3 - breathWave((x / w) * n) * (h - 8) * part]);
    return strokePath(linePath(P), "url(#" + key + ")", 'opacity="' + more + '"');
  };
  return (
    "<defs>" +
    upDownColour(key, h, [
      [0, AIR],
      [h, AIR_LOW],
    ]) +
    "</defs>" +
    line(0.34, 0.16) +
    line(0.56, 0.26) +
    line(0.78, 0.42) +
    line(1, 1)
  );
}
const MINUTE_WORDS = [
  [0, "0"],
  [0.25, "15"],
  [0.5, "30"],
  [0.75, "45"],
  [1, "60 seconds"],
];
const breathCard = d => {
  const v = bandValue(d, breathOf);
  if (v == null) return "";
  const w = cardGraphWidth();
  return healthCard(
    "breath",
    "Breathing",
    v.toFixed(1),
    "a minute",
    '<div class="h-in">' + graphSvg(w, 84, breathMinute(v, w, 84, "hbm")) + axisWords(MINUTE_WORDS) + "</div>"
  );
};
const SHIFT_WORDS = ["", "Few", "Some", "Many"];
addHealthPage("breath", {
  title: "Breathing",
  day(d) {
    const n = bandDay(d).night,
      w = pageGraphWidth(),
      u = usualFor("c-breath", breathOf, d);
    // the finger breathes along: which breath it is, and in or out
    healthGlides.breathD = {
      xs: [...Array(121)].map((_, i) => i / 120),
      head(i) {
        const q = Math.min((i / 120) * n.br, n.br - 0.001);
        return headOf("Second " + Math.floor(i / 2), q % 1 < 0.4 ? "Breathing in" : "Breathing out", "", [
          "Breath",
          Math.floor(q) + 1 + smallUnit("of " + Math.ceil(n.br)),
        ]);
      },
    };
    return {
      label: "Breaths a minute",
      value: n.br.toFixed(1),
      side: u && ["Usual", u.mid.toFixed(1)],
      html:
        '<div class="h-plot h-whole h-low">' +
        glideBox("breathD", graphSvg(w, 170, breathMinute(n.br, w, 170, "hbo"))) +
        axisWords(MINUTE_WORDS) +
        "</div>",
      below: simpleRows([
        n.brBy && ["In deep sleep", n.brBy.deep.toFixed(1)],
        n.brBy && ["In light sleep", n.brBy.light.toFixed(1)],
        n.brBy && ["While dreaming", n.brBy.rem.toFixed(1)],
        bandDay(d).day.brAwake != null && ["Awake", bandDay(d).day.brAwake.toFixed(1)],
        n.breaks && ["Changes in your breathing", SHIFT_WORDS[n.breaks]],
      ]),
    };
  },
  // many nights: every line is a minute of one of them, with as many waves as he took breaths. All start together, so a night with more
  // breaths runs ahead of the others towards the right, and by no more than it really did
  range(r) {
    const M = measureRange("breath", r, { of: breathOf, show: v => v.toFixed(1), months: "Y", draw: () => "" }),
      Q = r === "Y" ? monthPieces(12) : rangePieces(r),
      w = pageGraphWidth() - 46,
      h = r === "W" ? 300 : r === "Y" ? 336 : 340,
      L = Q.g.map((ds, i) => ({ ds, v: bandMean(ds, breathOf), y: Q.xs[i] * h })).filter(q => q.v != null),
      room = h / (r === "6M" ? Q.g.length / Q.end : Q.g.length),
      tall = Math.min(24, room * 0.66),
      key = "breath" + r;
    healthGlides[key] = {
      pick: (x, y) => L.reduce((best, q, i) => (Math.abs(q.y - y) < Math.abs(L[best].y - y) ? i : best), 0),
      head: i => headOf(pieceName(L[i].ds, r === "Y" ? "months" : r), L[i].v.toFixed(1), "a minute"),
    };
    if (!L.length) return M;
    M.html =
      '<div class="h-plot h-ridge h-names">' +
      glideBox(
        key,
        graphSvg(
          w,
          h,
          L.map((q, i) => {
            const P = [],
              n = Math.round(q.v * 12);
            for (let k = 0; k <= n; k++) P.push([(k / n) * w, q.y + tall / 2 - breathWave((k / n) * q.v) * tall]);
            return strokePath(
              smoothLine(P),
              mixColour(
                [
                  [0, [62, 118, 104]],
                  [0.6, [127, 199, 176]],
                  [1, [232, 255, 244]],
                ],
                (i + 1) / L.length
              ),
              'data-i="' + i + '" style="stroke-width:' + (r === "W" || r === "Y" ? 1.75 : 1.25) + '"'
            );
          }).join("")
        )
      ) +
      '<div class="h-side">' +
      (r === "Y" ? monthPieces(12).g.map((ds, i) => [(i + 0.5) / 12, MONTHS_SHORT[dateOf(ds[0]).getMonth()]]) : Q.words)
        .map(x => '<span style="top:' + twoDigits(x[0] * h) + 'px">' + x[1] + "</span>")
        .join("") +
      "</div>" +
      axisWords(MINUTE_WORDS) +
      "</div>";
    return M;
  },
});
