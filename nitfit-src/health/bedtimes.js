// Bedtimes: a clock face for the whole day, midnight on top. Every night is one thin arc from going to bed to getting up, the newest outside.

const CLOCK_WORDS = [
  [0, "12 AM"],
  [6, "6 AM"],
  [12, "12 PM"],
  [18, "6 PM"],
];
// N: nights from old to new, size: how wide the face is, words: write the hours
function clockFace(N, size, key, words) {
  const c = size / 2,
    R = c - (words ? 34 : 8),
    at = (hour, r) => {
      const a = ((hour % 24) / 24) * 2 * Math.PI;
      return twoDigits(c + Math.sin(a) * r) + " " + twoDigits(c - Math.cos(a) * r);
    },
    first = R - 9,
    gap = Math.min(words ? 15 : 8.5, (first - R * 0.26) / Math.max(1, N.length - 1)),
    thick = Math.min(3, Math.max(1, gap * 0.5));
  let ticks = "";
  for (let i = 0; i < 48; i++) ticks += "M" + at(i / 2, R) + "L" + at(i / 2, R - (i % 12 ? (i % 2 ? 2.5 : 4) : 7));
  const G = N.map((n, i) => ({ r: first - (N.length - 1 - i) * gap, i }));
  healthClocks[key] = { c, first, gap, n: N.length };
  return graphSvg(
    size,
    size,
    '<defs><linearGradient id="' +
      key +
      '" gradientUnits="userSpaceOnUse" x1="' +
      c * 0.72 +
      '" y1="0" x2="' +
      size * 0.94 +
      '" y2="' +
      size * 0.5 +
      '"><stop offset="0" stop-color="#ffd98a"/><stop offset=".35" stop-color="#f6e7ff"/><stop offset="1" stop-color="#6fb4ff"/></linearGradient></defs><path d="' +
      ticks +
      '" stroke="rgba(235,235,245,.28)" stroke-width="1" stroke-linecap="round"/>' +
      G.map(g => {
        const n = N[g.i],
          long = n.up - n.bed > 12 ? 1 : 0;
        return (
          '<path data-i="' +
          g.i +
          '" d="M' +
          at(n.bed + 24, g.r) +
          "A" +
          twoDigits(g.r) +
          " " +
          twoDigits(g.r) +
          " 0 " +
          long +
          " 1 " +
          at(n.up + 24, g.r) +
          '" fill="none" stroke="url(#' +
          key +
          ')" stroke-width="' +
          twoDigits(g.i === N.length - 1 ? thick * 1.4 : thick) +
          '" stroke-linecap="round" opacity="' +
          twoDigits(N.length > 8 ? 0.45 + (0.55 * (g.i + 1)) / N.length : g.i === N.length - 1 ? 1 : 0.66) +
          '"/>'
        );
      }).join("") +
      (words
        ? CLOCK_WORDS.map(
            x =>
              '<text class="h-tx" x="' +
              at(x[0], R + (x[0] % 12 ? 19 : 14)).split(" ")[0] +
              '" y="' +
              (+at(x[0], R + 14).split(" ")[1] + 4) +
              '">' +
              x[1] +
              "</text>"
          ).join("")
        : "")
  );
}
const healthClocks = {};
// which arc is under the finger: the one as far from the middle
const arcUnder = key => (x, y) => {
  const C = healthClocks[key],
    r = Math.hypot(x - C.c, y - C.c);
  return Math.round(between(C.n - 1 - (C.first - r) / C.gap, 0, C.n - 1));
};
const bedAndUp = n => clockHtml(n.bed) + "<q>to</q>" + clockHtml(n.up);
const lastNights = (d, k) =>
  daysBefore(shiftDay(d, 1), k)
    .map(x => bandDay(x) && bandDay(x).night)
    .filter(n => n && n.bed != null);
const bedCard = d => {
  const n = bandDay(d).night;
  if (n.bed == null) return "";
  return healthCard(
    "bed",
    "Bedtimes",
    hourClock(n.bed)[0],
    hourClock(n.bed)[1],
    '<p class="h-two">Up at <b>' +
      hourClock(n.up).join(" ") +
      '</b></p><div class="h-right">' +
      clockFace(lastNights(d, 7), Math.min(152, cardGraphWidth() - 168), "hbc") +
      "</div>"
  );
};
const sameHoursRow = v => v != null && ["Same hours every night", Math.round(v) + smallUnit("of 100")];
addHealthPage("bed", {
  title: "Bedtimes",
  day(d) {
    const n = bandDay(d).night,
      size = Math.min(320, pageGraphWidth()),
      ds = daysBefore(shiftDay(d, 1), 7).filter(x => bandDay(x)),
      N = ds.map(x => bandDay(x).night);
    healthGlides.bedD = { pick: arcUnder("hbp"), head: i => headOf(dayName(ds[i]), bedAndUp(N[i])) };
    return {
      label: "In bed",
      value: bedAndUp(n),
      html: '<div class="h-plot h-round">' + glideBox("bedD", clockFace(N, size, "hbp", true)) + "</div>",
      below: simpleRows([["Time in bed", hoursMinutesHtml(n.inBed || (n.up - n.bed) * 60)], sameHoursRow(rhythmOf(d))]),
    };
  },
  range(r) {
    const P = rangePieces(r),
      size = Math.min(330, pageGraphWidth()),
      L = P.g
        .map(q => ({ q, N: q.map(d => bandDay(d) && bandDay(d).night).filter(n => n && n.bed != null) }))
        .filter(x => x.N.length)
        .map(x => ({ q: x.q, bed: meanOf(x.N.map(n => n.bed)), up: meanOf(x.N.map(n => n.up)) })),
      key = "hb" + r,
      days = P.g.flat(),
      bed = bandMean(days, x => x.night.bed),
      up = bandMean(days, x => x.night.up);
    healthGlides["bed" + r] = { pick: arcUnder(key), head: i => headOf(pieceName(L[i].q, r), bedAndUp(L[i])) };
    return {
      label: "Average",
      value: bedAndUp({ bed, up }),
      html: '<div class="h-plot h-round">' + glideBox("bed" + r, clockFace(L, size, key, true)) + "</div>",
      below: pieceRows("bed", r, ds => {
        const a = bandMean(ds, x => x.night.bed);
        return a == null ? "" : bedAndUp({ bed: a, up: bandMean(ds, x => x.night.up) });
      }),
    };
  },
});
