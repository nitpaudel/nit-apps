// Skin temperature: nothing but colour. Dark is his normal, blue is cooler, red is warmer.

const tempOf = r => r.night.temp;
const HEAT = [
  [-0.7, [70, 150, 255]],
  [-0.3, [44, 84, 190]],
  [0, [44, 40, 66]],
  [0.3, [190, 48, 62]],
  [0.7, [255, 104, 84]],
];
const heatText = v => (v > 0.04 ? "+" : "") + (Math.abs(v) < 0.05 ? "0.0" : v.toFixed(1));
// P: [x, temperature]. One strip, the colours run into each other
function heatStrip(P, w, h, key, far) {
  const f = 0.7 / (far || 0.7),
    end = P[P.length - 1][0];
  return (
    '<defs><linearGradient id="' +
    key +
    '" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="' +
    w +
    '" y2="0">' +
    P.map(p => '<stop offset="' + twoDigits((p[0] / w) * 100) + '%" stop-color="' + mixColour(HEAT, p[1] * f) + '"/>').join("") +
    "</linearGradient>" +
    softEnd(key + "m", Math.min(w, end), w, h, 24)[0] +
    '</defs><rect width="' +
    w +
    '" height="' +
    h +
    '" rx="16" fill="url(#' +
    key +
    ')"' +
    softEnd(key + "m", Math.min(w, end), w, h, 24)[1] +
    "/>"
  );
}
const HEAT_KEY = '<div class="h-heat"><span>Cooler</span><i></i><span>Warmer</span></div>';
const twoWeeks = (d, of) => daysBefore(shiftDay(d, 1), 14).filter(x => bandValue(x, of) != null);
const skinCard = d => {
  const v = bandValue(d, tempOf);
  if (v == null) return "";
  const w = cardGraphWidth(),
    ds = twoWeeks(d, tempOf);
  return healthCard(
    "skin",
    "Skin temperature",
    heatText(v),
    "°C",
    '<div class="h-in">' +
      graphSvg(
        w,
        72,
        heatStrip(
          ds.map((x, i) => [(w * i) / Math.max(1, ds.length - 1), bandValue(x, tempOf)]),
          w,
          72,
          "hkc"
        )
      ) +
      axisWords(HRV_WORDS) +
      "</div>"
  );
};
addHealthPage("skin", {
  title: "Skin temperature",
  day(d) {
    const ds = twoWeeks(d, tempOf),
      w = pageGraphWidth(),
      h = 190;
    healthGlides.skinD = {
      xs: ds.map((_, i) => i / Math.max(1, ds.length - 1)),
      head: i => headOf(dayName(ds[i]), heatText(bandValue(ds[i], tempOf)), "°C"),
    };
    return {
      label: "Against your normal",
      value: heatText(bandValue(d, tempOf)),
      unit: "°C",
      html:
        '<div class="h-plot h-whole">' +
        glideBox(
          "skinD",
          graphSvg(
            w,
            h,
            heatStrip(
              ds.map((x, i) => [(w * i) / Math.max(1, ds.length - 1), bandValue(x, tempOf)]),
              w,
              h,
              "hkp"
            )
          )
        ) +
        axisWords([
          [0, "2 weeks before"],
          [1, dayName(d)],
        ]) +
        HEAT_KEY +
        "</div>",
      below: "",
    };
  },
  range(r) {
    return measureRange("skin", r, {
      of: tempOf,
      show: v => heatText(v) + smallUnit("°C"),
      label: "Against your normal",
      h: 190,
      foot: HEAT_KEY,
      mark: false,
      grid: false,
      edge: true,
      draw: (P, F) =>
        heatStrip(
          calmed(
            P.map(p => p.v),
            r === "Y" ? 2 : r === "6M" ? 1 : 0
          ).map((v, i) => [P[i].x, v]),
          F.w,
          F.h,
          F.key,
          Math.max(0.42, ...P.map(p => Math.abs(p.v)))
        ),
    });
  },
});
