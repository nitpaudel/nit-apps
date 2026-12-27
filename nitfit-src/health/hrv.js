// HRV: how much the gaps between his heartbeats change. A dial of thin lines, from low to high for him: the long bright lines in the middle are
// where he usually is, and the wave stands where he is now. Longer times are a line that runs over and under his usual.

const HRV_LOW = [139, 108, 255],
  HRV_MID = [92, 170, 255],
  HRV_HIGH = [88, 240, 190];
const hrvColour = f =>
  mixColour(
    [
      [0, HRV_LOW],
      [0.5, HRV_MID],
      [1, HRV_HIGH],
    ],
    f
  );
// pieces that keep the real highest and lowest reading, so the graph and the numbers under it say the same
const inGroups = (V, n) =>
  [...Array(n)].map((_, i) => meanOf(V.slice(Math.floor((i * V.length) / n), Math.floor(((i + 1) * V.length) / n))));
const truePieces = (C, n) => {
  const hi = C.indexOf(Math.max(...C)),
    lo = C.indexOf(Math.min(...C)),
    V = inGroups(C, n),
    of = i => [...Array(n)].findIndex((_, k) => i < Math.floor(((k + 1) * C.length) / n));
  V[of(hi)] = C[hi];
  V[of(lo)] = C[lo];
  return V;
};
const hrvOf = r => r.night.hrv;
const hrvUsual = d => usualFor("hrv", hrvOf, d);
const TWO_WEEKS = [
  [0, "2 weeks ago"],
  [1, "Last night"],
];
// where a number stands on his dial: 0 far under his usual, 0.5 in the middle of it, 1 far over it
const DIAL_ROOM = 5.2; // how many of his usual steps up and down fit on the whole dial
const dialPlace = (v, u) => between(0.5 + (v - u.mid) / (u.sd * DIAL_ROOM), 0.02, 0.98);
const DIAL_LINES = 72;
// f: where he is. size: how wide the dial is. The lines near him are long and bright, the ones in his usual range are lit too
function dialLines(f, size, key) {
  const c = size / 2,
    R = c - 2,
    usual = 1.5 / DIAL_ROOM,
    here = Math.round(f * DIAL_LINES);
  let h = "";
  for (let i = 0; i <= DIAL_LINES; i++) {
    const q = i / DIAL_LINES,
      a = Math.PI * (1 - q),
      near = Math.exp(-Math.pow((q - f) / 0.03, 2)),
      calm = 1 / (1 + Math.exp((Math.abs(q - 0.5) - usual) * 90)), // 1 inside of his usual range, soft at its ends
      long = size * (0.06 + 0.045 * calm + 0.13 * near),
      r0 = R - size * 0.13,
      r1 = r0 - size * 0.045 + long,
      x = Math.cos(a),
      y = -Math.sin(a);
    h +=
      '<path d="M' +
      [c + x * (r0 - size * 0.045), c + y * (r0 - size * 0.045)].map(twoDigits).join(" ") +
      "L" +
      [c + x * r1, c + y * r1].map(twoDigits).join(" ") +
      '" stroke="' +
      (i === here ? "#fff" : hrvColour(q)) +
      '" stroke-opacity="' +
      twoDigits(i === here ? 1 : Math.max(0.2 + 0.4 * calm, near * 0.8)) +
      '" stroke-width="' +
      twoDigits(size > 250 ? 2 + near : 1.75 + near * 0.75) +
      '"/>';
  }
  // the light of the dial stands under the place where he is
  const a = Math.PI * (1 - f),
    lx = twoDigits(c + Math.cos(a) * R * 0.62),
    ly = twoDigits(c - Math.sin(a) * R * 0.62);
  return (
    '<defs><radialGradient id="' +
    key +
    '" gradientUnits="userSpaceOnUse" cx="' +
    lx +
    '" cy="' +
    ly +
    '" r="' +
    twoDigits(R * 0.8) +
    '"><stop offset="0" stop-color="' +
    hrvColour(f) +
    '" stop-opacity=".22"/><stop offset=".5" stop-color="' +
    hrvColour(f) +
    '" stop-opacity=".08"/><stop offset="1" stop-color="' +
    hrvColour(f) +
    '" stop-opacity="0"/></radialGradient></defs><circle cx="' +
    lx +
    '" cy="' +
    ly +
    '" r="' +
    twoDigits(R * 0.8) +
    '" fill="url(#' +
    key +
    ')"/><g stroke-linecap="round">' +
    h +
    "</g>"
  );
}
const hrvWord = (v, u) => (v > u.hi ? "Higher" : v < u.lo ? "Lower" : "Normal");
const hrvDial = (v, u, size, key) =>
  '<div class="h-dial" style="width:' +
  size +
  'px">' +
  graphSvg(size, size / 2 + 6, dialLines(dialPlace(v, u), size, key)) +
  '<p class="h-dw"><b>' +
  hrvWord(v, u) +
  "</b><span>for you</span></p><p class=\"h-de\"><span>Low</span><span>High</span></p></div>";
const hrvCard = d => {
  const v = bandValue(d, hrvOf),
    u = hrvUsual(d);
  if (v == null) return "";
  return healthCard(
    "hrv",
    "HRV",
    Math.round(v),
    "ms",
    u ? hrvDial(v, u, Math.min(300, cardGraphWidth() - 6), "hvc") : '<p class="h-two">A week more, then you see your usual</p>'
  );
};
// a line over and under his usual: green light over it, violet under it. y0: the height of his usual
const overUnder = (P, w, h, y0, key, thick) => {
  const over = P.map(p => [p[0], Math.min(p[1], y0)]),
    under = P.map(p => [p[0], Math.max(p[1], y0)]),
    rgb = c => "rgb(" + c + ")",
    top = Math.min(...P.map(p => p[1]), y0 - 8),
    low = Math.max(...P.map(p => p[1]), y0 + 8);
  return (
    "<defs>" +
    upDownColour(key, h, [
      [top, rgb(HRV_HIGH)],
      [y0, rgb(HRV_MID)],
      [low, rgb(HRV_LOW)],
    ]) +
    upDownColour(key + "a", h, [
      [top, rgb(HRV_HIGH), 0.42],
      [y0, rgb(HRV_MID), 0.03],
    ]) +
    upDownColour(key + "b", h, [
      [y0, rgb(HRV_MID), 0.03],
      [low, rgb(HRV_LOW), 0.5],
    ]) +
    '</defs><path d="' +
    linePath(over) +
    "L" +
    twoDigits(P[P.length - 1][0]) +
    " " +
    twoDigits(y0) +
    "L" +
    twoDigits(P[0][0]) +
    " " +
    twoDigits(y0) +
    'Z" fill="url(#' +
    key +
    'a)"/><path d="' +
    linePath(under) +
    "L" +
    twoDigits(P[P.length - 1][0]) +
    " " +
    twoDigits(y0) +
    "L" +
    twoDigits(P[0][0]) +
    " " +
    twoDigits(y0) +
    'Z" fill="url(#' +
    key +
    'b)"/><path d="M0 ' +
    twoDigits(y0) +
    "H" +
    w +
    '" class="h-mid"/>' +
    strokePath(linePath(P), "url(#" + key + ")", thick ? 'style="stroke-width:' + thick + '"' : "")
  );
};
// a smooth line as many small points, so what lies over and under a height can be cut exactly there
function manyPoints(P) {
  const O = [];
  const n = P.length,
    s = [],
    m = [];
  for (let i = 0; i < n - 1; i++) s.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0] || 1));
  for (let i = 0; i < n; i++) {
    const a = s[i - 1],
      b = s[i];
    m.push(a == null ? b || 0 : b == null ? a : a * b <= 0 ? 0 : (2 * a * b) / (a + b));
  }
  for (let i = 0; i < n - 1; i++) {
    const d = P[i + 1][0] - P[i][0],
      k = Math.max(2, Math.ceil(d / 2.5));
    for (let j = 0; j < k; j++) {
      const t = j / k,
        t2 = t * t,
        t3 = t2 * t;
      O.push([
        P[i][0] + d * t,
        (2 * t3 - 3 * t2 + 1) * P[i][1] + (t3 - 2 * t2 + t) * d * m[i] + (3 * t2 - 2 * t3) * P[i + 1][1] + (t3 - t2) * d * m[i + 1],
      ]);
    }
  }
  O.push(P[n - 1]);
  return O;
}
addHealthPage("hrv", {
  title: "HRV",
  day(d) {
    const v = bandValue(d, hrvOf),
      n = bandDay(d).night,
      w = pageGraphWidth(),
      u = hrvUsual(d),
      C = n.curves && n.curves.hrv,
      size = Math.min(w, 330),
      h = 120;
    let night = "";
    if (C && u) {
      const V = truePieces(C, 26),
        a = Math.min(...V, u.lo) - 4,
        b = Math.max(...V, u.hi) + 4,
        y = q => h - ((q - a) / (b - a)) * h,
        P = manyPoints(V.map((q, i) => [(i / (V.length - 1)) * w, y(q)]));
      night =
        '<div class="h-night">' +
        graphSvg(w, h, overUnder(P, w, h, y(u.mid), "hvn")) +
        '<i class="h-cur h-own"></i></div>' +
        nightWords(n);
      // the finger goes through the night, and the dial goes with it
      healthGlides.hrvD = {
        xs: V.map((_, i) => i / (V.length - 1)),
        head: i =>
          headOf(hourClock(n.bed + (i / (V.length - 1)) * (n.inBed / 60)).join(" "), Math.round(V[i]), "ms", [
            "Usual",
            Math.round(u.mid) + smallUnit("ms"),
          ]),
        live(i, box) {
          const g = $(".h-dial .h-g", box),
            now = i == null ? v : V[i];
          runTo(box, dialPlace(now, u), dialPlace(v, u), f => (g.innerHTML = dialLines(f, size, "hvp")));
          $(".h-dw b", box).textContent = hrvWord(now, u);
        },
      };
    }
    return {
      label: "Last night",
      value: String(Math.round(v)),
      unit: "ms",
      side: u && ["Usual", Math.round(u.mid) + smallUnit("ms")],
      html: !u
        ? ""
        : night
          ? '<div class="h-plot h-whole">' + glideBox("hrvD", hrvDial(v, u, size, "hvp") + night) + "</div>"
          : '<div class="h-plot h-whole">' + hrvDial(v, u, size, "hvp") + "</div>",
      below:
        '<p class="h-say">How much the gaps between your heartbeats change. Rested is often higher, tired is often lower.</p>' +
        simpleRows([
          u && ["Your usual range", Math.round(u.lo) + "<q>to</q>" + Math.round(u.hi) + smallUnit("ms")],
          n.hrvDeep != null && ["In deep sleep", n.hrvDeep + smallUnit("ms")],
          C && ["Highest", Math.round(Math.max(...C)) + smallUnit("ms")],
          C && ["Lowest", Math.round(Math.min(...C)) + smallUnit("ms")],
        ]),
    };
  },
  range(r) {
    const u = hrvUsual(r === "W" || r === "M" ? periodAt(r) && periodAt(r) < TODAY ? periodAt(r) : newestBandDay() : newestBandDay());
    return measureRange("hrv", r, {
      of: hrvOf,
      show: v => Math.round(v) + smallUnit("ms"),
      h: 270,
      calm: true,
      edge: r !== "W",
      also: () => (u ? u.mid : null),
      beside: () => u && ["Usual", Math.round(u.mid) + smallUnit("ms")],
      draw(P, F) {
        return overUnder(manyPoints(P.map(p => [p.x, p.y])), F.w, F.h, u ? F.y(u.mid) : F.h, F.key);
      },
    });
  },
});
