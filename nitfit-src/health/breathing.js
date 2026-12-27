// Breathing: a face, and the air that flows from it. As many streams as he took breaths in a minute; half a breath is a stream half as bright.
// Over a night, a week or a year the same air blows along as a graph: its upper edge is his quickest breathing, its lower edge the slowest.

const breathOf = r => r.night.br;
const AIR_COLOURS = [
  [0, "#4fb79f"],
  [0.4, "#8fe6cf"],
  [1, "#f4fffb"],
];
// The side of a face that looks to the left, in a box of 80 by 200: from the forehead over the nose, the lips and the chin to the neck
const FACE =
  "M70 5C44 7 27 27 25 53C24.5 61 24 67 21 74C17 83 10 91 8 96.5C6.5 100.5 10 103 17 103.500C17.5 107 16 109.5 13.5 112C16 114 18.5 115 18.5 117C17 119.5 15.5 121.5 17.5 125C20.5 129.5 18.5 133 18.5 138C19 149 30 153 43 150.5C52 149 57 154.5 59.5 164C62 174 60.5 185 56 196";
// a picture of w by h. n: breaths a minute
function airFlow(n, w, h, key) {
  const s = h / 200,
    left = w - 72 * s, // where the face stands
    x0 = left + 11 * s, // the tip of the nose, a little under it
    y0 = 105 * s,
    all = Math.ceil(n - 0.02),
    part = n - Math.floor(n) || 1,
    far = x0 - 4;
  const D = ["", ""]; // the whole breaths, and the part of one
  for (let i = 0; i < all; i++) {
    const f = all > 1 ? i / (all - 1) - 0.5 : 0,
      P = [];
    for (let k = 0; k <= 26; k++) {
      const g = k / 26,
        open = 1 - Math.pow(1 - Math.min(1, g * 1.02), 2.1); // it opens quickly and then blows straight on
      P.push([x0 - 4 * s - g * far, y0 + f * open * h * 0.94 + open * h * -0.02 + Math.sin(g * 7.4 + f * 2.4) * 8 * s * g]);
    }
    D[i === all - 1 && part < 0.98 ? 1 : 0] += smoothLine(P.reverse());
  }
  return (
    '<defs><linearGradient id="' +
    key +
    '" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="' +
    twoDigits(x0) +
    '" y2="0"><stop offset="0" stop-color="#4fb79f" stop-opacity="0"/>' +
    AIR_COLOURS.map(q => '<stop offset="' + (18 + q[0] * 82) + '%" stop-color="' + q[1] + '"/>').join("") +
    "</linearGradient></defs>" +
    D.map(
      (d, i) =>
        d &&
        '<path d="' +
          d +
          '" fill="none" stroke="url(#' +
          key +
          ')" stroke-width="1.6" stroke-linecap="round"' +
          (i ? ' opacity="' + twoDigits(0.15 + part * 0.6) + '"' : "") +
          "/>"
    ).join("") +
    '<path d="' +
    FACE +
    '" transform="translate(' +
    twoDigits(left) +
    " 0) scale(" +
    twoDigits(s * 1000) / 1000 +
    ')" fill="none" stroke="#f2f4f8" stroke-width="' +
    twoDigits(1.9 / s) +
    '" stroke-linecap="round" stroke-linejoin="round"/>'
  );
}
// the wind as a graph. L: points { x, lo, hi, mid } in pixels
function wind(L, key, h) {
  const n = 11,
    line = f => smoothLine(L.map(p => [p.x, f < 0.5 ? p.lo + (p.mid - p.lo) * f * 2 : p.mid + (p.hi - p.mid) * (f - 0.5) * 2]));
  return (
    "<defs>" +
    upDownColour(key, h, [
      [0, "#f4fffb"],
      [h * 0.55, "#8fe6cf"],
      [h, "#4fb79f"],
    ]) +
    "</defs>" +
    [...Array(n)]
      .map((_, k) => {
        const mid = k === (n - 1) / 2;
        return (
          '<path d="' +
          line(k / (n - 1)) +
          '" fill="none" stroke="url(#' +
          key +
          ')" stroke-width="' +
          (mid ? 2 : 1.1) +
          '" stroke-linecap="round" opacity="' +
          (mid ? 1 : twoDigits(0.72 - Math.abs(k / (n - 1) - 0.5) * 0.9)) +
          '"/>'
        );
      })
      .join("")
  );
}
const breathCard = d => {
  const v = bandValue(d, breathOf);
  if (v == null) return "";
  const w = cardGraphWidth();
  return healthCard(
    "breath",
    "Breathing",
    v.toFixed(1),
    "a minute",
    '<div class="h-in h-air2">' + graphSvg(w, 150, airFlow(v, w, 150, "hbm")) + "</div>"
  );
};
const SHIFT_WORDS = ["", "Few", "Some", "Many"];
// the quickest and the slowest of a night, without its few wild moments
const breathEdges = new WeakMap();
const breathEdge = (r, k) => {
  const C = r.night.curves && r.night.curves.br;
  if (!C) return null;
  if (!breathEdges.has(C))
    breathEdges.set(
      C,
      C.slice().sort((a, b) => a - b)
    );
  const V = breathEdges.get(C);
  return V[Math.round((V.length - 1) * k)];
};
addHealthPage("breath", {
  title: "Breathing",
  day(d) {
    const n = bandDay(d).night,
      w = pageGraphWidth(),
      h = 250,
      u = usualFor("c-breath", breathOf, d),
      C = n.curves && n.curves.br,
      V = C && calmed(truePieces(C, 30), 1);
    let night = "";
    if (V) {
      const a = Math.min(...V) - 0.5,
        b = Math.max(...V) + 0.5,
        nh = 84,
        y = v => nh - ((v - a) / (b - a)) * nh;
      night =
        '<div class="h-night">' +
        graphSvg(
          w,
          nh,
          wind(
            V.map((v, i) => ({ x: (i / (V.length - 1)) * w, lo: y(v - 0.42), mid: y(v), hi: y(v + 0.42) })),
            "hbn",
            nh
          )
        ) +
        '<i class="h-cur h-own"></i></div>' +
        nightWords(n);
      // the finger goes through the night, and the streams go with it
      healthGlides.breathD = {
        xs: V.map((_, i) => i / (V.length - 1)),
        head: i => headOf(hourClock(n.bed + (i / (V.length - 1)) * (n.inBed / 60)).join(" "), V[i].toFixed(1), "a minute"),
        live(i, box) {
          runTo(box, i == null ? n.br : V[i], n.br, v => ($(".h-face svg", box).innerHTML = airFlow(v, w, h, "hbo")));
        },
      };
    }
    const face = '<div class="h-face">' + graphSvg(w, h, airFlow(n.br, w, h, "hbo")) + "</div>";
    return {
      label: "Breaths a minute",
      value: n.br.toFixed(1),
      side: u && ["Usual", u.mid.toFixed(1)],
      html: '<div class="h-plot h-whole">' + (night ? glideBox("breathD", face + night) : face) + "</div>",
      below: simpleRows([
        n.brBy && ["In deep sleep", n.brBy.deep.toFixed(1)],
        n.brBy && ["In light sleep", n.brBy.light.toFixed(1)],
        n.brBy && ["While dreaming", n.brBy.rem.toFixed(1)],
        bandDay(d).day.brAwake != null && ["Awake", bandDay(d).day.brAwake.toFixed(1)],
        n.breaks && ["Changes in your breathing", SHIFT_WORDS[n.breaks]],
      ]),
    };
  },
  range(r) {
    const low = x => breathEdge(x, 0.12),
      high = x => breathEdge(x, 0.88);
    return measureRange("breath", r, {
      of: breathOf,
      show: v => v.toFixed(1),
      h: 260,
      months: "Y",
      edge: r !== "W",
      calm: true,
      from: a => a - 1.1,
      to: b => b + 1.1,
      beside: ds => {
        const a = bandMean(ds, low),
          b = bandMean(ds, high);
        return a == null ? null : ["From slow to quick", a.toFixed(1) + "<q>to</q>" + b.toFixed(1)];
      },
      draw(P, F) {
        const soft = of =>
          calmed(
            P.map(p => bandMean(p.ds, of)),
            1
          );
        const A = soft(low),
          B = soft(high);
        const L = P.map((p, i) => ({
          x: p.x,
          mid: p.y,
          lo: F.y(A[i] == null ? p.v - 0.4 : Math.min(A[i], p.v - 0.1)),
          hi: F.y(B[i] == null ? p.v + 0.4 : Math.max(B[i], p.v + 0.1)),
        }));
        // the wind blows from edge to edge
        if (L.length > 1) (L.unshift({ ...L[0], x: 0 }), L.push({ ...L[L.length - 1], x: F.w }));
        return wind(L, F.key, F.h);
      },
    });
  },
});
