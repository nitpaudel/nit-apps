// Training balance: the last seven days against his usual week, as a stream between two banks. Up at the upper bank he does too much,
// down at the lower one too little, and in the clear water between them his training is steady. The stream gets clearer towards today.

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
const againstWeek = (a, b) => Math.round((a / b - 1) * 100);
const signed = v => (v > 0 ? "+" : "") + v;
const TOO_FAR = 30; // so many percent over or under his usual week is a bank
const balanceOf = (d, week, usual) => {
  const a = (week || loadWeek)(d),
    b = (usual || loadUsual)(d);
  return a == null || !b ? null : (a / b - 1) * 100;
};
const balanceWord = v => (v > TOO_FAR ? "Too much" : v < -TOO_FAR ? "Too little" : "Steady");
// L: points { x, v (percent) }. A picture of w by h
function balanceStream(L, w, h, key) {
  const c = h / 2,
    bank = h * 0.18,
    y = v => c - between((v / TOO_FAR) * bank, -c + 14, c - 14),
    now = L[L.length - 1].v,
    big = h > 230,
    n = 13;
  // the land on both sides: lines that lie closest at the water. They end softly around the word that stands in them
  let land = "";
  for (const s of [-1, 1])
    for (let k = 0; k < n; k++) {
      const f = k / (n - 1),
        P = [...Array(13)].map((_, i) => {
          const q = i * 2.25;
          return [
            (i / 12) * w,
            c +
              s *
                (bank +
                  (f * f * 23 + k * 1.9 + f * (Math.sin(q * 0.52 + k * 0.16 + s * 2) * 6 + Math.sin(q * 0.21 - k * 0.1) * 5)) * (h / 190)),
          ];
        });
      land +=
        '<path d="' +
        (k ? smoothRun(P) : "M0 " + twoDigits(c + s * bank) + "H" + w) +
        '" stroke-width="' +
        (k ? 0.9 : 1.5) +
        '" opacity="' +
        twoDigits(k ? 0.85 - 0.62 * f : 1) +
        '"/>';
    }
  const over = s => (s < 0 ? now > TOO_FAR : now < -TOO_FAR), // the stream ends in that bank: the word makes room for it on the card
    wordY = s => c + s * (bank + (big ? 30 : over(s) ? 46 : 23)),
    word = (s, t, on) =>
      '<text x="' + w + '" y="' + twoDigits(wordY(s) + 4.5) + '" class="h-tx h-bank' + (on ? " on" : "") + '">' + t + "</text>",
    hole = s => '<ellipse cx="' + (w - 30) + '" cy="' + twoDigits(wordY(s)) + '" rx="74" ry="22" fill="url(#' + key + 'h)"/>';
  let water = "";
  for (let k = -8; k <= 8; k++) {
    const u = k / 8;
    water +=
      '<path d="' +
      smoothRun(
        L.map((p, i) => {
          const t = (i / Math.max(1, L.length - 1)) * 27;
          return [p.x, y(p.v) + (h / 190) * (15 * (1 - t / 27) + 3.2) * (u * 0.9 + (1 - u * u) * 0.55 * Math.sin(t * 0.55 + u * 2.6))];
        })
      ) +
      '" stroke-width="' +
      (k ? 1 : 2) +
      '" opacity="' +
      twoDigits(k ? 0.76 - 0.3 * Math.abs(u) : 1) +
      '"/>';
  }
  const across = (id, stops) =>
    '<linearGradient id="' +
    key +
    id +
    '" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="' +
    w +
    '" y2="0">' +
    stops.map(q => '<stop offset="' + q[0] + '" stop-color="' + q[1] + '" stop-opacity="' + q[2] + '"/>').join("") +
    "</linearGradient>";
  return (
    "<defs>" +
    across("l", [
      [0, "#7f8bd0", 0],
      [0.14, "#7f8bd0", 1],
      [0.86, "#7f8bd0", 1],
      [1, "#7f8bd0", 0.25],
    ]) +
    across("w", [
      [0, "#3557ff", 0.05],
      [0.12, "#3557ff", 0.6],
      [0.55, "#4fa3ff", 1],
      [1, "#e4faff", 1],
    ]) +
    '<radialGradient id="' +
    key +
    'h"><stop offset=".62"/><stop offset="1" stop-opacity="0"/></radialGradient><mask id="' +
    key +
    'm" maskUnits="userSpaceOnUse" x="0" y="0" width="' +
    w +
    '" height="' +
    h +
    '"><rect width="' +
    w +
    '" height="' +
    h +
    '" fill="#fff"/>' +
    hole(-1) +
    hole(1) +
    '</mask></defs><g fill="none" stroke="url(#' +
    key +
    'l)" mask="url(#' +
    key +
    'm)">' +
    land +
    '</g><g fill="none" stroke="url(#' +
    key +
    'w)" stroke-linecap="round">' +
    water +
    "</g>" +
    word(-1, "Too much", now > TOO_FAR) +
    word(1, "Too little", now < -TOO_FAR)
  );
}
// the four weeks up to d. Gives { ds, L } with a point for every day that has one
function balanceWeeks(d, w) {
  const ds = daysBefore(shiftDay(d, 1), 28).filter(x => balanceOf(x) != null),
    V = calmed(
      ds.map(x => balanceOf(x)),
      1
    );
  return { ds, L: V.map((v, i) => ({ x: ds.length < 2 ? w : (i / (ds.length - 1)) * w, v })) };
}
const dayOfYear = d => (d === TODAY ? "Today" : dateOf(d).getDate() + " " + MONTHS_SHORT[dateOf(d).getMonth()]);
const balanceTimes = ds => threeTimes(...[ds[0], ds[Math.floor((ds.length - 1) / 2)], ds[ds.length - 1]].map(dayOfYear));
const balanceCard = d => {
  const v = balanceOf(d);
  if (v == null) return "";
  const w = cardGraphWidth(),
    B = balanceWeeks(d, w);
  if (B.L.length < 2) return "";
  return healthCard(
    "load",
    "Training balance",
    balanceWord(v),
    "",
    '<div class="h-in">' + graphSvg(w, CARD_PLOT.ruler, balanceStream(B.L, w, CARD_PLOT.ruler, "hsb")) + "</div>" + balanceTimes(B.ds)
  );
};
addHealthPage("load", {
  title: "Training balance",
  day(d) {
    const v = balanceOf(d),
      a = loadWeek(d),
      b = loadUsual(d),
      w = pageGraphWidth(),
      B = balanceWeeks(d, w),
      points = x => Math.round(x) + smallUnit("points");
    if (v == null || B.L.length < 2) return { label: "Training balance", value: "Not yet", html: "" };
    const against = x => ["Against your usual week", signed(Math.round(x)) + smallUnit("%")];
    healthGlides.loadD = {
      xs: B.L.map(p => p.x / w),
      head: i => headOf(dayName(B.ds[i]), balanceWord(balanceOf(B.ds[i])), "", against(balanceOf(B.ds[i]))),
    };
    return {
      label: "Last 7 days",
      value: balanceWord(v),
      side: against(v),
      html:
        '<div class="h-plot h-whole">' +
        glideBox("loadD", graphSvg(w, 280, balanceStream(B.L, w, 280, "hpb"))) +
        balanceTimes(B.ds) +
        "</div>",
      below: simpleRows([
        ["Last 7 days", points(a)],
        ["Your usual week", points(b)],
        [dayName(d), points(bandValue(d, dayEffort) || 0)],
      ]).replace("h-rows", "h-rows h-under"),
    };
  },
  // Longer times: the same stream over a week, a month or a year
  range(r) {
    // a year asks for the same weeks again and again, so each is counted once
    const once = f => {
        const M = {};
        return d => (d in M ? M[d] : (M[d] = f(d)));
      },
      now = once(loadWeek),
      usual = once(loadUsual),
      of = once(d => balanceOf(d, now, usual));
    return measureRange("load", r, {
      of: (x, d) => of(d),
      show: v => signed(Math.round(v)) + smallUnit("%"),
      label: "Against your usual",
      beside: ds => {
        const v = bandMean(ds, (x, d) => of(d));
        return v == null ? null : ["Your training", balanceWord(v)];
      },
      h: 280,
      mark: false,
      grid: false,
      edge: true,
      draw(P, F) {
        const V = calmed(
          P.map(p => p.v),
          r === "W" ? 0 : 1
        );
        return balanceStream(
          P.map((p, i) => ({ x: p.x, v: V[i] })),
          F.w,
          F.h,
          F.key
        );
      },
    });
  },
});
