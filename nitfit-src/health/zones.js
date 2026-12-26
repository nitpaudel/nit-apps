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
// L: columns [x, five amounts 0 to 1 of the height]. Every layer is a few thin lines; they lie close where the layer is thin
function layers(L, w, h) {
  const edge = k => L.map(c => h - c[1].slice(0, k).reduce((a, b) => a + b, 0) * (h - 4) - 2);
  return ZONES.map((z, k) => {
    const low = edge(k),
      top = edge(k + 1),
      thick = Math.max(...low.map((v, i) => v - top[i]));
    if (thick < 1.5) return "";
    const n = Math.max(2, Math.round(thick / 8));
    let d = "";
    for (let q = 0; q < n; q++) d += smoothLine(L.map((c, i) => [c[0], low[i] + (top[i] - low[i]) * ((q + 0.5) / n)]));
    return '<path d="' + d + '" fill="none" stroke="' + z[1] + '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>';
  }).join("");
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
    '<div class="h-in">' + graphSvg(w, 190, rock(V, w, 190).svg) + "</div>" + zoneWords(V)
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
      top = r.day.maxHeart,
      w = pageGraphWidth();
    return {
      label: "Heart at work",
      value: hoursMinutesHtml(zoneTime(r)),
      html: !zoneTime(r)
        ? ""
        : '<div class="h-plot h-whole">' +
          graphSvg(w, 250, rock(V, w, 250).svg) +
          '<p class="h-each">One line is ' +
          rock(V, w, 250).each +
          " min</p></div>",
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
      // the layers run on through the days, as thick as each day was
      draw(P, F) {
        const Z = ZONES.map((_, k) =>
            calmed(
              P.map(p => bandMean(p.ds, x => x.day.zones && x.day.zones[k]) || 0),
              r === "W" ? 0 : r === "M" ? 1 : 2
            )
          ),
          S = P.map((_, i) => Z.reduce((a, z) => a + z[i], 0)),
          top = Math.max(1, ...S) * 1.04;
        return layers(
          P.map((p, i) => [p.x, Z.map(z => z[i] / top)]),
          F.w,
          F.h
        );
      },
    });
    const V = zoneMean(rangePieces(r).g.flat());
    M.below = zoneRows(V) + M.below;
    return M;
  },
});
