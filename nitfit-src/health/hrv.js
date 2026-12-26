// HRV: how much the time between two heartbeats changes. Two strands that braid: the loops are wide when it changes a lot, narrow when it doesn't.

const HRV_MINT = "#5ff2c2",
  HRV_VIOLET = "#9b86ff";
// L: how wide each loop is, 0 to 1. The strands cross between two loops. x0 and x1: where the braid starts and ends
function braid(L, x0, x1, h, key) {
  const loop = (x1 - x0) / L.length,
    mid = h / 2,
    A = L.map(v => v * (mid - 2)),
    // how steep a strand runs through each crossing: the same on both sides, so it has no corner there
    steep = [...Array(L.length + 1)].map((_, i) => {
      const a = A[Math.max(0, i - 1)],
        b = A[Math.min(L.length - 1, i)];
      return (Math.sqrt(a * b) / loop) * 3.4;
    }),
    // one strand. Every loop is one plain round arch, first up (side 1) or first down (side -1)
    strand = side =>
      A.map((a, i) => {
        const x = x0 + i * loop,
          up = (i % 2 ? -1 : 1) * side,
          top = mid - up * a,
          foot = m => Math.min(loop * 0.2, (a * 0.55) / m), // the handle at a crossing
          l = foot(steep[i]),
          r = foot(steep[i + 1]);
        return (
          "C" +
          [x + l, mid - up * steep[i] * l, x + loop * 0.24, top, x + loop / 2, top].map(twoDigits).join(" ") +
          "C" +
          [x + loop * 0.76, top, x + loop - r, mid - up * steep[i + 1] * r, x + loop, mid].map(twoDigits).join(" ")
        );
      }).join(""),
    from = "M" + twoDigits(x0) + " " + twoDigits(mid),
    one = from + strand(1),
    two = from + strand(-1);
  return (
    '<defs><linearGradient id="' +
    key +
    '" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="' +
    h +
    '"><stop offset="0" stop-color="' +
    HRV_MINT +
    '" stop-opacity=".34"/><stop offset=".5" stop-color="' +
    HRV_VIOLET +
    '" stop-opacity=".05"/><stop offset="1" stop-color="' +
    HRV_VIOLET +
    '" stop-opacity=".36"/></linearGradient></defs><path d="' +
    one +
    two +
    '" fill="url(#' +
    key +
    ')"/>' +
    strokePath(two, HRV_VIOLET) +
    strokePath(one, HRV_MINT)
  );
}
const loopsOf = (V, least) => {
  const a = Math.min(...V),
    b = Math.max(...V);
  return V.map(v => least + (0.98 - least) * between((v - a) / (b - a || 1), 0, 1));
};
const inGroups = (V, n) =>
  [...Array(n)].map((_, i) => meanOf(V.slice(Math.floor((i * V.length) / n), Math.floor(((i + 1) * V.length) / n))));
// pieces that keep the real highest and lowest reading, so the graph and the numbers under it say the same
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
// the night in pieces, or the last two weeks when the band sends one number a night
function hrvDay(d) {
  const n = bandDay(d).night,
    C = n.curves && n.curves.hrv;
  if (C) return { V: truePieces(C, 11), night: n };
  const ds = daysBefore(shiftDay(d, 1), 14).filter(x => bandValue(x, hrvOf) != null);
  return { V: ds.map(x => bandValue(x, hrvOf)), ds };
}
const HRV_WORDS = [
  [0, "2 weeks ago"],
  [1, "Last night"],
];
const hrvCard = d => {
  const v = bandValue(d, hrvOf);
  if (v == null) return "";
  const w = cardGraphWidth(),
    D = hrvDay(d);
  return healthCard(
    "hrv",
    "HRV",
    Math.round(v),
    "ms",
    '<div class="h-in">' +
      graphSvg(w, 120, braid(loopsOf(D.V, 0.24), 0, w, 120, "hvc")) +
      (D.night ? nightWords(D.night) : axisWords(HRV_WORDS)) +
      "</div>"
  );
};
addHealthPage("hrv", {
  title: "HRV",
  day(d) {
    const v = bandValue(d, hrvOf),
      n = bandDay(d).night,
      w = pageGraphWidth(),
      D = hrvDay(d),
      N = D.V.length,
      u = hrvUsual(d);
    healthGlides.hrvD = {
      xs: D.V.map((_, i) => (i + 0.5) / N),
      head: i => headOf(D.night ? hourClock(n.bed + ((i + 0.5) * n.inBed) / N / 60).join(" ") : dayName(D.ds[i]), Math.round(D.V[i]), "ms"),
    };
    return {
      label: "Your beats vary by",
      value: String(Math.round(v)),
      unit: "ms",
      side: u && ["Usual", Math.round(u.mid) + smallUnit("ms")],
      html:
        '<div class="h-plot h-whole">' +
        glideBox("hrvD", graphSvg(w, 240, braid(loopsOf(D.V, 0.2), 0, w, 240, "hvp"))) +
        (D.night ? nightWords(D.night) : axisWords(HRV_WORDS)) +
        "</div>",
      below: simpleRows([
        n.hrvDeep != null && ["In deep sleep", n.hrvDeep + smallUnit("ms")],
        D.night && ["Highest", Math.round(Math.max(...n.curves.hrv)) + smallUnit("ms")],
        D.night && ["Lowest", Math.round(Math.min(...n.curves.hrv)) + smallUnit("ms")],
      ]),
    };
  },
  range(r) {
    return measureRange("hrv", r, {
      of: hrvOf,
      show: v => Math.round(v) + smallUnit("ms"),
      mark: false,
      grid: false,
      h: 260,
      calm: true,
      months: "Y",
      draw(P, F) {
        const loop = P.length > 1 ? (P[P.length - 1].x - P[0].x) / (P.length - 1) : F.w;
        return braid(
          loopsOf(
            P.map(p => p.v),
            0.18
          ),
          Math.max(0, P[0].x - loop / 2),
          Math.min(F.w, P[P.length - 1].x + loop / 2),
          F.h,
          F.key
        );
      },
    });
  },
});
