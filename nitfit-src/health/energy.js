// Energy: what is left in him, as a bolt of lightning made of thin lines. It lights up from its tip to as high as his energy is. What he had this
// morning and has used since stays in it as a faint light. With a finger he goes through the day and the bolt fills and empties.

const ENERGY_COLOURS = [
  [0, [31, 199, 164]],
  [30, [98, 217, 128]],
  [62, [255, 220, 58]],
  [100, [255, 246, 160]],
];
const energyColour = v => mixColour(ENERGY_COLOURS, between(v, 0, 100));
// the corners of the bolt in a box of 100 by 160: down its left side and down its right side, both to the same tip
const BOLT_LEFT = [
    [60, 0],
    [10, 92],
    [43, 92],
    [26, 160],
  ],
  BOLT_RIGHT = [
    [80, 0],
    [52, 64],
    [92, 64],
    [26, 160],
  ];
// Its lines: each one is a small bolt itself, somewhere between the left side and the right side. x: where it stands
function boltLines(x, w, h, n) {
  let d = "";
  for (let k = 0; k < n; k++) {
    const f = n < 2 ? 0.5 : k / (n - 1);
    d +=
      "M" +
      BOLT_LEFT.map((p, i) =>
        [x + ((p[0] + (BOLT_RIGHT[i][0] - p[0]) * f) * w) / 100, ((p[1] + (BOLT_RIGHT[i][1] - p[1]) * f) * h) / 160]
          .map(twoDigits)
          .join(" ")
      ).join("L");
  }
  return d;
}
const boltShape = (x, w, h) =>
  "M" +
  BOLT_LEFT.concat(BOLT_RIGHT.slice(0, 3).reverse())
    .map(p => [x + (p[0] * w) / 100, (p[1] * h) / 160].map(twoDigits).join(" "))
    .join("L") +
  "Z";
// How it is lit, from the tip up: from low to high it shines. Under low and up to top it is faint, over top it is dark
function boltLight(h, low, high, top) {
  const y = v => h * (1 - v / 100),
    soft = Math.min(3, (high - low) / 3),
    look = v => {
      const shine = between((v - low + soft) / (2 * soft), 0, 1) * between((high + soft - v) / (2 * soft), 0, 1),
        faint = 0.3 * between((top + soft - v) / (2 * soft), 0, 1);
      return Math.max(shine, faint);
    },
    marks = [low - soft, low + soft, high - soft, high, high + soft, top - soft, top + soft, 0, 15, 30, 46, 62, 80, 100];
  return [...new Set(marks.map(v => Math.round(between(v, 0, 100) * 10) / 10))]
    .sort((a, b) => b - a)
    .map(v => {
      const l = look(v);
      return (
        '<stop offset="' +
        twoDigits((y(v) / h) * 100) +
        '%" stop-color="' +
        (l < 0.02 ? "#ebebf5" : energyColour(v)) +
        '" stop-opacity="' +
        twoDigits(Math.max(0.13, l)) +
        '"/>'
      );
    })
    .join("");
}
// one bolt with its light. thick: of its lines
const boltOf = (x, w, h, key, light, n, thick, more) =>
  '<g class="h-bolt"' +
  (more || "") +
  '><linearGradient id="' +
  key +
  '" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="' +
  h +
  '">' +
  light +
  "</linearGradient>" +
  (n > 3 ? '<path d="' + boltShape(x, w, h) + '" fill="url(#' + key + ')" opacity=".2"/>' : "") +
  '<path d="' +
  boltLines(x, w, h, n) +
  '" fill="none" stroke="url(#' +
  key +
  ')" stroke-width="' +
  thick +
  '" stroke-linejoin="round" stroke-linecap="round"/></g>';
const energyNow = r => (r.day.energy && r.day.energy.length ? r.day.energy[r.day.energy.length - 1] : null);
const energyTop = r => (r.day.energy && r.day.energy.length ? Math.max(...r.day.energy) : null);
const energyLow = r => (r.day.energy && r.day.energy.length ? Math.min(...r.day.energy) : null);
const energyCard = d => {
  const r = bandDay(d),
    V = r.day.energy;
  if (!V || V.length < 2) return "";
  const now = energyNow(r),
    top = energyTop(r);
  return healthCard(
    "energy",
    "Energy",
    now,
    "",
    '<p class="h-two">Highest <b>' +
      top +
      '</b></p><div class="h-right">' +
      graphSvg(124, 190, boltOf(0, 124, 190, "hec", boltLight(190, 0, now, top), 11, 1.6)) +
      "</div>"
  );
};
// the day as a row of short lines, one for every half hour, each in the colour of its energy. The hours to come are dark
const energyRow = (V, w) =>
  graphSvg(
    w,
    18,
    [...Array(48)]
      .map(
        (_, i) =>
          '<path d="M' +
          twoDigits(((i + 0.5) / 48) * w) +
          ' 2V16" stroke="' +
          (i < V.length ? energyColour(V[i]) : "rgba(235,235,245,.16)") +
          '" stroke-width="2.5" stroke-linecap="round"/>'
      )
      .join("")
  );
addHealthPage("energy", {
  title: "Energy",
  day(d) {
    const V = bandDay(d).day.energy,
      w = pageGraphWidth(),
      h = 300,
      wide = 194,
      now = V[V.length - 1],
      hi = Math.max(...V),
      lo = Math.min(...V),
      at = V.indexOf(hi),
      when = v => minuteClock(V.indexOf(v) * 30);
    healthGlides.energyD = {
      xs: V.map((_, i) => (i + 0.5) / 48),
      head: i => headOf(minuteClock(i * 30), V[i]),
      live(i, box) {
        const filling = i != null && i < at; // before the highest there is nothing used yet
        runTo(box, i == null ? now : V[i], now, v => {
          $(".h-bolt linearGradient", box).innerHTML = boltLight(h, 0, v, filling ? v : hi);
        });
      },
    };
    return {
      label: d === TODAY ? "Now" : "At the end of the day",
      value: String(now),
      html:
        '<div class="h-plot h-whole">' +
        glideBox(
          "energyD",
          '<div class="h-mid-box">' +
            graphSvg(wide, h, boltOf(0, wide, h, "hep", boltLight(h, 0, now, hi), 17, 1.75)) +
            '</div><div class="h-night">' +
            energyRow(V, w) +
            '<i class="h-cur h-own"></i></div>'
        ) +
        threeTimes("12 AM", "12 PM", "12 AM") +
        "</div>",
      below: simpleRows([
        ["Highest<i>" + when(hi) + "</i>", hi],
        ["Lowest<i>" + when(lo) + "</i>", lo],
        ["Filled in the night", "+" + Math.max(0, hi - V[0])],
        ["Used since then", Math.max(0, hi - now)],
      ]).replace("h-rows", "h-rows h-under"),
    };
  },
  // many days: a bolt for each day or month. It shines from where the day ended up to where the morning began
  range(r) {
    return measureCells("energy", r, {
      of: energyTop,
      show: v => String(Math.round(v)),
      label: "Average high",
      beside: ds => [ds.length > 1 ? "Average low" : "Lowest", Math.round(bandMean(ds, energyLow))],
      cells: { W: 120, M: 62, "6M": 150, Y: 108 },
      cell(ds, v, w, h, key) {
        const wide = Math.min(w * 0.94, h * 0.62);
        return boltOf(
          (w - wide * 1.02) / 2,
          wide,
          h,
          key,
          boltLight(h, bandMean(ds, energyLow), v, v),
          between(Math.round(wide / 9), 4, 9),
          h > 100 ? 1.5 : 1.25
        );
      },
    });
  },
});
