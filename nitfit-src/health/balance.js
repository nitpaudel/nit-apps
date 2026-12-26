// Training balance: a seesaw. On the left the training of the last seven days, on the right his usual week. The heavier side goes down.

const WEEK_NOW = "#4db2ff",
  WEEK_USUAL = "#ffd35c";
const loadWeek = d => {
  const L = daysBefore(shiftDay(d, 1), 7)
    .map(x => bandValue(x, dayEffort))
    .filter(v => v != null);
  return L.length < 4 ? null : meanOf(L) * 7;
};
const loadUsual = d => {
  const L = daysBefore(shiftDay(d, 1), 28)
    .map(x => bandValue(x, dayEffort))
    .filter(v => v != null);
  return L.length < 14 ? null : meanOf(L) * 7;
};
function seesaw(a, b, w, h, key) {
  const tilt = between((a / b - 1) * 34, -13, 13),
    c = w / 2,
    long = Math.min(w * 0.36, 170),
    most = Math.max(a, b),
    big = Math.min(h * 0.24, w * 0.13),
    ra = big * Math.sqrt(a / most),
    rb = big * Math.sqrt(b / most),
    foot = h - 6,
    top = h * 0.7,
    rad = (tilt * Math.PI) / 180, // the left end goes down when this week is heavier
    lx = c - long * Math.cos(rad),
    ly = top + long * Math.sin(rad),
    rx = c + long * Math.cos(rad),
    ry = top - long * Math.sin(rad),
    up = r => r + 3,
    ball = (x, y, r, col, k, v) => {
      const X = twoDigits(x - Math.sin(rad) * up(r)),
        Y = twoDigits(y - Math.cos(rad) * up(r));
      return (
        '<radialGradient id="' +
        key +
        k +
        '" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="' +
        col +
        '" stop-opacity=".55"/><stop offset="1" stop-color="' +
        col +
        '" stop-opacity=".1"/></radialGradient><circle cx="' +
        X +
        '" cy="' +
        Y +
        '" r="' +
        twoDigits(r) +
        '" fill="url(#' +
        key +
        k +
        ')" stroke="' +
        col +
        '" stroke-width="1.75"/><text class="h-tn" x="' +
        X +
        '" y="' +
        twoDigits(+Y + 6) +
        '">' +
        Math.round(v) +
        "</text>"
      );
    };
  return (
    '<path d="M' +
    twoDigits(c - 13) +
    " " +
    foot +
    "L" +
    c +
    " " +
    twoDigits(top + 3) +
    "L" +
    twoDigits(c + 13) +
    " " +
    foot +
    'Z" fill="rgba(235,235,245,.1)" stroke="rgba(235,235,245,.5)" stroke-width="1.5" stroke-linejoin="round"/><linearGradient id="' +
    key +
    'b" gradientUnits="userSpaceOnUse" x1="' +
    twoDigits(lx) +
    '" y1="0" x2="' +
    twoDigits(rx) +
    '" y2="0"><stop offset="0" stop-color="' +
    WEEK_NOW +
    '"/><stop offset=".5" stop-color="#f2f3f7"/><stop offset="1" stop-color="' +
    WEEK_USUAL +
    '"/></linearGradient><path d="M' +
    [lx - big, ly + big * Math.sin(rad)].map(twoDigits).join(" ") +
    "L" +
    [rx + big, ry - big * Math.sin(rad)].map(twoDigits).join(" ") +
    '" stroke="url(#' +
    key +
    'b)" stroke-width="2.5" stroke-linecap="round"/>' +
    ball(lx, ly, ra, WEEK_NOW, "l", a) +
    ball(rx, ry, rb, WEEK_USUAL, "r", b)
  );
}
const againstWeek = (a, b) => Math.round((a / b - 1) * 100);
const signed = v => (v > 0 ? "+" : "") + v;
const BALANCE_WORDS =
  '<div class="h-sides"><span style="color:' +
  WEEK_NOW +
  '">Last 7 days</span><span style="color:' +
  WEEK_USUAL +
  '">Your usual week</span></div>';
const balanceCard = d => {
  const a = loadWeek(d),
    b = loadUsual(d);
  if (a == null || !b) return "";
  const w = cardGraphWidth();
  return healthCard(
    "load",
    "Training balance",
    signed(againstWeek(a, b)),
    "%",
    '<div class="h-in">' + graphSvg(w, 150, seesaw(a, b, w, 150, "hsc2")) + "</div>" + BALANCE_WORDS
  );
};
addHealthPage("load", {
  title: "Training balance",
  day(d) {
    const a = loadWeek(d),
      b = loadUsual(d),
      w = pageGraphWidth(),
      P = effortParts(bandDay(d));
    return {
      label: againstWeek(a, b) < 0 ? "Less than your usual week" : "More than your usual week",
      value: String(Math.abs(againstWeek(a, b))),
      unit: "%",
      html: '<div class="h-plot h-whole">' + graphSvg(w, 230, seesaw(a, b, w, 230, "hsp2")) + BALANCE_WORDS + "</div>",
      below: simpleRows([
        [dayName(d), Math.round(P.workouts + P.heart + P.steps) + smallUnit("points")],
        ["Last 7 days", Math.round(a) + smallUnit("points")],
        ["Your usual week", Math.round(b) + smallUnit("points")],
      ]),
    };
  },
  range(r) {
    const now = (x, d) => loadWeek(d),
      M = measureRange("load", r, {
        of: now,
        show: v => String(Math.round(v)),
        label: "Average, 7 days",
        edge: true,
        pad: [0.5, 0.35],
        also: ds => bandMean(ds, (x, d) => loadUsual(d)),
        beside: ds => {
          const b = bandMean(ds, (x, d) => loadUsual(d));
          return b == null ? null : ["Usual week", '<span style="color:' + WEEK_USUAL + '">' + Math.round(b) + "</span>"];
        },
        // two lines that cross: the room between them has the colour of the one on top
        draw(P, F) {
          const A = P.map(p => [p.x, p.y]),
            B = P.map(p => [p.x, F.y(bandMean(p.ds, (x, d) => loadUsual(d)) || p.v)]),
            over = (L, y) => smoothLine(L) + "L" + twoDigits(L[L.length - 1][0]) + " " + y + "L" + twoDigits(L[0][0]) + " " + y + "Z",
            room = areaBetween(A, B),
            clip = (k, L) => '<clipPath id="' + F.key + k + '"><path d="' + over(L, -20) + '"/></clipPath>';
          return (
            "<defs>" +
            clip("a", B) +
            clip("b", A) +
            '</defs><path d="' +
            room +
            '" clip-path="url(#' +
            F.key +
            'a)" fill="' +
            WEEK_NOW +
            '" opacity=".3"/><path d="' +
            room +
            '" clip-path="url(#' +
            F.key +
            'b)" fill="' +
            WEEK_USUAL +
            '" opacity=".22"/>' +
            strokePath(smoothLine(B), WEEK_USUAL) +
            strokePath(smoothLine(A), WEEK_NOW)
          );
        },
      });
    if (M.side) M.side = ["Average, usual week", M.side[1]];
    return M;
  },
});
