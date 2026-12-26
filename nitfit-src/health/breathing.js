// Breathing: one minute of his sleep, drawn with exactly as many waves as he took breaths.

const breathOf = r => r.night.br;
const AIR = "#e8fff4",
  AIR_LOW = "#7fc7b0";
function breathMinute(n, w, h, key) {
  // in goes quicker than out, like a sleeping breath
  const wave = q => {
      const f = q - Math.floor(q);
      return f < 0.4 ? (1 - Math.cos((Math.PI * f) / 0.4)) / 2 : (1 + Math.cos((Math.PI * (f - 0.4)) / 0.6)) / 2;
    },
    line = (part, more) => {
      const P = [];
      for (let x = 0; x <= w + 0.01; x += 1.5) P.push([x, h - 3 - wave((x / w) * n) * (h - 8) * part]);
      return strokePath(linePath(P), "url(#" + key + ")", 'opacity="' + more + '"');
    };
  return (
    "<defs>" +
    upDownColour(key, h, [
      [0, AIR],
      [h, AIR_LOW],
    ]) +
    "</defs>" +
    line(0.34, 0.16) +
    line(0.56, 0.26) +
    line(0.78, 0.42) +
    line(1, 1)
  );
}
const MINUTE_WORDS = [
  [0, "0"],
  [0.25, "15"],
  [0.5, "30"],
  [0.75, "45"],
  [1, "60 seconds"],
];
const breathCard = d => {
  const v = bandValue(d, breathOf);
  if (v == null) return "";
  const w = cardGraphWidth();
  return healthCard(
    "breath",
    "Breathing",
    v.toFixed(1),
    "a minute",
    '<div class="h-in">' + graphSvg(w, 84, breathMinute(v, w, 84, "hbm")) + axisWords(MINUTE_WORDS) + "</div>"
  );
};
const SHIFT_WORDS = ["", "Few", "Some", "Many"];
addHealthPage("breath", {
  title: "Breathing",
  day(d) {
    const n = bandDay(d).night,
      w = pageGraphWidth(),
      u = usualFor("c-breath", breathOf, d);
    return {
      label: "Breaths a minute",
      value: n.br.toFixed(1),
      side: u && ["Usual", u.mid.toFixed(1)],
      html: '<div class="h-plot h-whole h-low">' + graphSvg(w, 170, breathMinute(n.br, w, 170, "hbo")) + axisWords(MINUTE_WORDS) + "</div>",
      below: simpleRows([
        n.brBy && ["In deep sleep", n.brBy.deep.toFixed(1)],
        n.brBy && ["In light sleep", n.brBy.light.toFixed(1)],
        n.brBy && ["While dreaming", n.brBy.rem.toFixed(1)],
        bandDay(d).day.brAwake != null && ["Awake", bandDay(d).day.brAwake.toFixed(1)],
        n.breaks && ["Changes in your breathing", SHIFT_WORDS[n.breaks]],
      ]),
    };
  },
  range(r) {
    return measureRange("breath", r, {
      of: breathOf,
      show: v => v.toFixed(1),
      markText: v => String(v),
      pad: [1.1, 0.3],
      months: "Y",
      // leaves: they stand as high as the number and open wider with it
      draw(P, F) {
        const room = F.w / Math.max(P.length, 7);
        return (
          "<defs>" +
          upDownColour(F.key, F.h, [
            [0, AIR, 0.5],
            [F.h, AIR_LOW, 0.08],
          ]) +
          upDownColour(F.key + "l", F.h, [
            [0, AIR],
            [F.h, AIR_LOW, 0.5],
          ]) +
          "</defs>" +
          P.map((p, i) => {
            const half = Math.min(17, room * 0.42) * (0.55 + 0.45 * between(1 - p.y / F.h, 0, 1)) * 2,
              m = (p.y + F.h) / 2;
            return (
              '<path data-i="' +
              i +
              '" d="M' +
              twoDigits(p.x) +
              " " +
              twoDigits(p.y) +
              "Q" +
              twoDigits(p.x + half) +
              " " +
              twoDigits(m) +
              " " +
              twoDigits(p.x) +
              " " +
              F.h +
              "Q" +
              twoDigits(p.x - half) +
              " " +
              twoDigits(m) +
              " " +
              twoDigits(p.x) +
              " " +
              twoDigits(p.y) +
              'Z" fill="url(#' +
              F.key +
              ')" stroke="url(#' +
              F.key +
              'l)" stroke-width="1.25" stroke-linejoin="round"/>'
            );
          }).join("")
        );
      },
    });
  },
});
