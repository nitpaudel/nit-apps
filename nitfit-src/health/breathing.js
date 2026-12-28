// Breathing: a cloth in the wind. It has as many folds as he took breaths in a minute. With a finger he goes through the night and the folds
// get closer or wider. Over a night, a week or a year the same wind blows along as a graph: its upper edge is his quickest breathing, its
// lower edge the slowest.

const breathOf = r => r.night.br;
const CLOTH_COLOURS = [
  [0, [31, 127, 120]],
  [0.35, [54, 184, 156]],
  [0.7, [168, 245, 226]],
  [1, [255, 255, 255]],
];
// One thread of the cloth, w wide. f: 0 at the top to 1 at the lower edge, v: folds, more: how much further than w it goes.
// Between two turns of a fold it is one curve, so a thread needs very few points
function clothThread(f, v, w, h, more) {
  const turn = x => x * v * 2 * Math.PI + f * 3.1 + 0.7 * Math.sin(x * 6 + f * 2),
    rest = x => h * (0.3 + f * 0.5 + Math.sin(x * 4.6 + f * 1.7) * 0.075),
    deep = x => ((5 + 15 * f) * (0.8 + 0.2 * Math.sin(x * 5 + 1)) * h) / 260,
    P = [],
    step = 0.004;
  let k = Math.ceil(turn(-0.09) / Math.PI - 0.5),
    x = -0.09;
  for (; x < more + 0.09; x += step) {
    const want = (k + 0.5) * Math.PI,
      b = turn(x + step);
    if (b < want) continue;
    const a = turn(x),
      at = x + (step * (want - a)) / (b - a || 1);
    P.push([at * w, rest(at) + deep(at) * (k % 2 ? -1 : 1)]);
    k++;
  }
  let d = "M" + P[0].map(twoDigits).join(" ");
  for (let i = 1; i < P.length; i++) {
    const p = P[i - 1],
      q = P[i],
      s = (q[0] - p[0]) * 0.37;
    d += (i > 1 ? "S" : "C" + twoDigits(p[0] + s) + " " + twoDigits(p[1]) + " ") + [q[0] - s, q[1], q[0], q[1]].map(twoDigits).join(" ");
  }
  return d;
}
// a cloth of w by h with v folds. n: threads
const clothOf = (v, w, h, n, more) =>
  '<g fill="none" stroke-linejoin="round">' +
  [...Array(n)]
    .map((_, k) => {
      const f = k / (n - 1);
      return (
        '<path d="' +
        clothThread(f, v, w, h, more || 1) +
        '" stroke="' +
        mixColour(CLOTH_COLOURS, f) +
        '" stroke-width="' +
        (k === n - 1 ? 2 : 0.85) +
        '" opacity="' +
        twoDigits(0.04 + 0.88 * Math.pow(f, 0.85)) +
        '"/>'
      );
    })
    .join("") +
  "</g>";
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
  const w = cardGraphWidth() + 32;
  return healthCard(
    "breath",
    "Breathing",
    v.toFixed(1),
    "a minute",
    '<div class="h-cloth">' + graphSvg(w, 262, clothOf(v, w, 262, 52)) + "</div>"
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
      h = 270,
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
      // the finger goes through the night, and the folds go with it
      healthGlides.breathD = {
        xs: V.map((_, i) => i / (V.length - 1)),
        head: i => headOf(hourClock(n.bed + (i / (V.length - 1)) * (n.inBed / 60)).join(" "), V[i].toFixed(1), "a minute"),
        live(i, box) {
          runTo(box, i == null ? n.br : V[i], n.br, v =>
            $(".h-cloth g", box).setAttribute("transform", "scale(" + twoDigits((n.br / v) * 100) / 100 + " 1)")
          );
        },
      };
    }
    const wide = w + 32,
      cloth = '<div class="h-cloth">' + graphSvg(wide, h, clothOf(n.br, wide, h, 50, 1.3)) + "</div>";
    return {
      label: "Breaths a minute",
      value: n.br.toFixed(1),
      side: u && ["Usual", u.mid.toFixed(1)],
      html: '<div class="h-plot h-whole">' + (night ? glideBox("breathD", cloth + night) : cloth) + "</div>",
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
