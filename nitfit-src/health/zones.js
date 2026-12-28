// Heart zones: how hard the heart worked, in five layers, like layers in rock. The longer he was in a zone, the thicker its layer.

const ZONES = [
  ["Very easy", "#4a7bff"],
  ["Easy", "#27c4e8"],
  ["Medium", "#35d58a"],
  ["Hard", "#ffd84a"],
  ["Very hard", "#ff4d5a"],
];
const zonesOf = r => (r.day.zones && r.day.zones.some(Boolean) ? r.day.zones : null);
const zoneTime = r => (r.day.zones ? r.day.zones.reduce((a, b) => a + b, 0) : null);
// how high each beat stands: from half of his highest heart up to a little over the highest beat of the day
const zoneHeights = (r, h) => {
  const top = r.day.maxHeart || 196,
    low = top * 0.5,
    high = Math.max(top * 0.72, Math.min(top, Math.max(...(r.day.heart || [0]), ...(r.day.workouts || []).map(x => x.max || 0)) + 6));
  return { y: v => h - 6 - ((v - low) / (high - low)) * (h - 12), at: y => low + ((h - 6 - y) / (h - 12)) * (high - low) };
};
// One day as a flame: every line across it is one height of the heart, from easy at the foot to its highest beat at the tip, and as wide as the
// time his heart was there. The colours are the five zones, running into each other
function zoneFlame(r, w, h, key) {
  const top = r.day.maxHeart || 196,
    low = top * 0.5,
    M = {},
    add = (b, m) => (M[Math.round(b)] = (M[Math.round(b)] || 0) + m),
    Q = r.day.workouts || [];
  (r.day.heart || []).forEach((b, i) => {
    if (b != null && !Q.some(x => i * 5 >= x.at && i * 5 < x.at + x.min)) add(b, 5);
  });
  Q.forEach(x => (x.heart || []).forEach(b => add(b, 1)));
  const soft = v => {
      let a = 0;
      for (let k = -20; k <= 20; k++) a += (M[Math.round(v) + k] || 0) * Math.exp((-k * k) / 90);
      return a / 16.8;
    },
    y = zoneHeights(r, h).y,
    gap = 6.2,
    N = Math.floor((h - 12) / gap),
    at = [...Array(N + 1)].map((_, i) => {
      const v = zoneHeights(r, h).at(h - 6 - i * gap);
      return { v, y: y(v), m: soft(v) };
    }),
    most = Math.max(1.6, ...at.map(p => p.m)),
    end = Math.max(...Object.keys(M).map(Number)),
    // its foot is narrow like the foot of a flame, and it ends softly over the highest beat
    half = p =>
      p.v > end + 4
        ? 0
        : Math.pow(p.m / most, 0.6) *
          w *
          0.45 *
          Math.pow(Math.sin(between((end + 5 - p.v) / 34, 0, 1) * (Math.PI / 2)), 0.9) *
          (0.3 + 0.7 * Math.sin(between((p.v - low) / 14, 0, 1) * (Math.PI / 2))),
    mid = p => w / 2 + Math.sin((h - p.y) / 46) * 5 * ((h - p.y) / h),
    tone = v =>
      mixColour(
        ZONES.map((z, i) => [top * (0.55 + i / 10), hexParts(z[1])]),
        v
      ),
    L = at.map(p => ({ p, a: half(p) })).filter(q => q.a > 0.8);
  if (!L.length) return "";
  const side = s => L.map(q => [mid(q.p) + s * (q.a + 1), q.p.y]),
    outline = side(-1).concat(side(1).reverse());
  return (
    "<defs>" +
    upDownColour(key, h, ZONES.map((z, i) => [y(top * (0.55 + i / 10)), z[1]]).reverse()) +
    '</defs><path d="' +
    linePath(outline) +
    'Z" fill="url(#' +
    key +
    ')" opacity=".13"/><g stroke-width="2.4" stroke-linecap="round">' +
    L.map(
      q =>
        '<path d="M' +
        twoDigits(mid(q.p) - q.a) +
        " " +
        twoDigits(q.p.y) +
        "H" +
        twoDigits(mid(q.p) + q.a) +
        '" stroke="' +
        tone(q.p.v) +
        '"/>'
    ).join("") +
    "</g>"
  );
}
// five pieces of one line, as long as the time in each zone
function zoneBand(V, w) {
  const L = V.map((v, i) => [v, i]).filter(x => x[0]),
    all = L.reduce((a, x) => a + x[0], 0) || 1,
    gap = 3,
    t = 12,
    room = w - gap * (L.length - 1) - t * L.length;
  let x = 0;
  return graphSvg(
    w,
    t,
    L.map(q => {
      const long = t + (q[0] / all) * room,
        s =
          '<rect x="' +
          twoDigits(x) +
          '" width="' +
          twoDigits(long) +
          '" height="' +
          t +
          '" rx="' +
          t / 2 +
          '" fill="' +
          ZONES[q[1]][1] +
          '"/>';
      x += long + gap;
      return s;
    }).join("")
  );
}
// one time: every thin line stands for the same number of minutes, folded like old rock. Gives the lines and how many minutes one is
function rock(V, w, h) {
  const sum = V.reduce((a, b) => a + b, 0),
    each = [1, 2, 5, 10, 15, 20, 30].find(m => sum / m <= h / 4.4) || 60,
    N = V.map(v => (v ? Math.max(1, Math.round(v / each)) : 0)),
    n = N.reduce((a, b) => a + b, 0),
    gap = Math.min(9, (h - 26) / Math.max(1, n + 3)), // a little air between two zones
    zones = N.filter(Boolean).length;
  let y = h - 12 - Math.max(0, (h - 26 - gap * (n + (zones - 1) * 0.9)) / 2),
    k = 0;
  const svg = ZONES.map((z, i) => {
    if (!N[i]) return "";
    let d = "";
    for (let q = 0; q < N[i]; q++, k++) {
      const P = [];
      for (let s = 0; s <= 10; s++) {
        const f = s / 10;
        P.push([f * w, y + 7 * Math.sin(f * 5 + 0.4 + k * 0.035) + 4 * Math.sin(f * 11 + k * 0.09) - 3 * Math.sin(f * 3 - k * 0.05)]);
      }
      d += smoothLine(P);
      y -= gap;
    }
    y -= gap * 0.9;
    return (
      '<path d="' +
      d +
      '" fill="none" stroke="' +
      z[1] +
      '" stroke-width="' +
      twoDigits(Math.min(2, Math.max(1.25, gap * 0.36))) +
      '" stroke-linecap="round"/>'
    );
  }).join("");
  return { svg, each };
}
const zoneWords = V =>
  '<div class="h-st h-five">' +
  ZONES.map((z, i) => '<div><span style="color:' + z[1] + '">' + z[0] + "</span><b>" + hoursMinutesHtml(V[i]) + "</b></div>").join("") +
  "</div>";
// top: how high his heart can go, then each zone says from which beat to which it is
const zoneRows = (V, top) =>
  simpleRows(
    ZONES.map((z, i) => [
      '<span style="color:' +
        z[1] +
        '">' +
        z[0] +
        "</span>" +
        (top ? "<i>" + Math.ceil(top * (0.5 + i / 10)) + " to " + (i === 4 ? top : Math.ceil(top * (0.6 + i / 10)) - 1) + " bpm</i>" : ""),
      hoursMinutesHtml(V[i]),
    ]).reverse()
  );
const zoneSum = ds => ZONES.map((_, i) => ds.reduce((a, d) => a + (bandValue(d, r => r.day.zones && r.day.zones[i]) || 0), 0));
const zonesCard = d => {
  if (!bandDay(d).day.zones) return "";
  const V = zoneSum(daysBefore(shiftDay(d, 1), 7)),
    all = V.reduce((a, b) => a + b, 0),
    w = cardGraphWidth();
  if (!all) return "";
  return healthCard(
    "zones",
    "Heart zones",
    hoursMinutesHtml(all),
    "in 7 days",
    '<div class="h-in">' + graphSvg(w, CARD_PLOT.words, rock(V, w, CARD_PLOT.words).svg) + "</div>" + zoneWords(V)
  );
};
const hardMinutes = r => r.day.zoneMin;
const weekSum = (ds, of) => ds.reduce((a, d) => a + (bandValue(d, of) || 0), 0);
const zoneMean = ds => ZONES.map((_, i) => bandMean(ds, r => r.day.zones && r.day.zones[i]) || 0);
addHealthPage("zones", {
  title: "Heart zones",
  day(d) {
    const r = bandDay(d),
      V = r.day.zones,
      top = r.day.maxHeart;
    const h = 320,
      x = pageGraphWidth() - 34,
      Y = i => zoneHeights(r, h).y((top || 196) * (0.5 + i / 10)),
      marks = [1, 2, 3, 4].filter(i => Y(i) > 4);
    return {
      label: "Heart at work",
      value: hoursMinutesHtml(zoneTime(r)),
      html: !zoneTime(r)
        ? ""
        : '<div class="h-plot">' +
          graphSvg(x, h, hairlines(x, h, [], marks.map(Y)) + zoneFlame(r, x, h, "hzf")) +
          '<div class="h-side">' +
          marks.map(i => '<span style="top:' + twoDigits(Y(i)) + 'px">' + Math.ceil((top || 196) * (0.5 + i / 10)) + "</span>").join("") +
          "</div></div>",
      below:
        zoneRows(V, top) +
        simpleRows([
          ["Hard minutes, 7 days", weekSum(daysBefore(shiftDay(d, 1), 7), hardMinutes) + smallUnit("min")],
          top && ["Highest your heart can go", beats(top)],
        ]),
    };
  },
  range(r) {
    const M = measureRange("zones", r, {
      of: zoneTime,
      show: v => hoursMinutesHtml(v),
      label: "Average a day",
      from: 0,
      mark: false,
      grid: false,
      edge: true,
      grows: true,
      h: 260,
      // the zones run on through the days, as thick as each day was
      draw(P, F) {
        const Z = ZONES.map((_, k) =>
            calmed(
              P.map(p => bandMean(p.ds, x => x.day.zones && x.day.zones[k]) || 0),
              r === "W" ? 0 : r === "M" ? 1 : 2
            )
          ),
          S = P.map((_, i) => Z.reduce((a, z) => a + z[i], 0)),
          most = Math.max(1, ...S) * 1.04;
        return layeredStreams(
          Z,
          ZONES.map(z => z[1]),
          P,
          F,
          v => F.h - 2 - (v / most) * (F.h - 6),
          0.42
        );
      },
    });
    const V = zoneMean(rangePieces(r).g.flat());
    M.below = zoneRows(V) + M.below;
    return M;
  },
});
