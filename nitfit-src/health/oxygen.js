// Blood oxygen: bubbles that rise. Each one is a moment of the night, and it floats as high as the number.

const OX_MARKS = a => (a > 92 ? [100, 98, 96, 94] : [100, 95, 90]).filter(v => v > a);
const oxOf = r => r.night.ox;
const BUBBLE = ["#d8fbff", "#4fdcf5", "#1787c9"];
function bubbles(P, h, key, size) {
  return (
    '<defs><radialGradient id="' +
    key +
    '" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="' +
    BUBBLE[0] +
    '" stop-opacity=".5"/><stop offset=".5" stop-color="' +
    BUBBLE[1] +
    '" stop-opacity=".16"/><stop offset="1" stop-color="' +
    BUBBLE[1] +
    '" stop-opacity=".34"/></radialGradient>' +
    upDownColour(key + "l", h, [
      [0, BUBBLE[0]],
      [h * 0.45, BUBBLE[1]],
      [h, BUBBLE[2]],
    ]) +
    "</defs>" +
    P.map((p, i) => {
      const r = size * (0.62 + 0.38 * Math.abs(Math.sin(i * 2.4 + 0.6)));
      return (
        '<circle data-i="' +
        i +
        '" cx="' +
        twoDigits(p[0]) +
        '" cy="' +
        twoDigits(p[1]) +
        '" r="' +
        twoDigits(r) +
        '" fill="url(#' +
        key +
        ')" stroke="url(#' +
        key +
        'l)" stroke-width="1.25"/>'
      );
    }).join("")
  );
}
function oxygenDay(d) {
  const n = bandDay(d).night,
    C = n.curves && n.curves.ox;
  if (C) return { V: truePieces(C, 34), night: n };
  const ds = daysBefore(shiftDay(d, 1), 14).filter(x => bandValue(x, oxOf) != null);
  return { V: ds.map(x => bandValue(x, oxOf)), ds };
}
const oxygenPoints = (V, w, h, size) => {
  const a = Math.min(94, ...V) - 0.4;
  return V.map((v, i) => [
    size + ((w - 2 * size) * i) / Math.max(1, V.length - 1),
    size + 2 + ((100 - v) / (100 - a)) * (h - 2 * size - 4),
  ]);
};
const oxCard = d => {
  const v = bandValue(d, oxOf);
  if (v == null) return "";
  const w = cardGraphWidth(),
    h = 120,
    D = oxygenDay(d);
  return healthCard(
    "ox",
    "Blood oxygen",
    Math.round(v),
    "%",
    '<div class="h-in">' +
      graphSvg(w, h, bubbles(oxygenPoints(D.V, w, h, 10), h, "hoc", 10)) +
      (D.night ? nightWords(D.night) : axisWords(HRV_WORDS)) +
      "</div>"
  );
};
addHealthPage("ox", {
  title: "Blood oxygen",
  day(d) {
    const D = oxygenDay(d),
      w = pageGraphWidth() - 34,
      h = 280,
      size = 11,
      P = oxygenPoints(D.V, w, h, size),
      a = Math.min(94, ...D.V) - 0.4,
      y = v => size + 2 + ((100 - v) / (100 - a)) * (h - 2 * size - 4),
      C = D.night && D.night.curves.ox;
    healthGlides.oxD = {
      xs: P.map(p => p[0] / w),
      head: i =>
        headOf(
          D.night ? hourClock(D.night.bed + ((i + 0.5) * D.night.inBed) / D.V.length / 60).join(" ") : dayName(D.ds[i]),
          Math.round(D.V[i]),
          "%"
        ),
    };
    return {
      label: "Last night",
      value: String(Math.round(bandValue(d, oxOf))),
      unit: "%",
      html:
        '<div class="h-plot">' +
        glideBox("oxD", graphSvg(w, h, hairlines(w, h, [], OX_MARKS(a).map(y)) + bubbles(P, h, "hop", size))) +
        '<div class="h-side">' +
        OX_MARKS(a)
          .map(v => '<span style="top:' + twoDigits(y(v)) + 'px">' + v + "%</span>")
          .join("") +
        "</div>" +
        (D.night ? nightWords(D.night) : axisWords(HRV_WORDS)) +
        "</div>",
      below: C
        ? simpleRows([
            ["Highest", Math.max(...C) + smallUnit("%")],
            ["Lowest", Math.min(...C) + smallUnit("%")],
          ])
        : "",
    };
  },
  range(r) {
    return measureRange("ox", r, {
      of: oxOf,
      show: v => (Math.round(v * 10) / 10).toFixed(r === "W" ? 0 : 1) + smallUnit("%"),
      markText: v => v + "%",
      from: lo => Math.floor(lo - 0.6),
      to: hi => Math.min(100.4, hi + 1.2),
      months: "Y",
      draw: (P, F) =>
        bubbles(
          P.map(p => [p.x, p.y]),
          F.h,
          F.key,
          r === "W" ? 17 : r === "Y" ? 13 : 10
        ),
    });
  },
});
