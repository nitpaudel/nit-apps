// Energy: what is left in him, as light in a body. Full, it is lit from his feet to his head. As he uses it up the light sinks,
// and what is empty is grey. With a finger he goes through the day and the light goes up and down.
// The body is a picture of lines (tools/pictures/make_energy_body.py): only a mask, the light behind it is a colour that runs up.

const ENERGY_COLOURS = [
  [0, [31, 199, 164]],
  [30, [98, 217, 128]],
  [62, [255, 220, 58]],
  [100, [255, 246, 160]],
];
const energyColour = v => mixColour(ENERGY_COLOURS, between(v, 0, 100));
// The light in the body: v, 0 to 100, is how high it stands. It is brightest at its top
const BODY_LIGHT = [
  [0, "#128a78"],
  [35, "#35c487"],
  [66, "#a2e25c"],
  [90, "#ffdf45"],
  [100, "#fffbd8"],
];
const bodyLight = v =>
  "linear-gradient(0deg," +
  BODY_LIGHT.map(q => q[1] + " " + twoDigits((q[0] * v) / 100) + "%").join() +
  ",rgba(222,232,238,.3) " +
  twoDigits(v + 1.4) +
  "%,rgba(222,232,238,.42))";
const BODY_WIDE = 0.474; // how wide the body is for its height
// a body of h high, lit up to v
const bodyOf = (h, v) =>
  '<i class="h-body" style="width:' + twoDigits(h * BODY_WIDE) + "px;height:" + h + "px;background:" + bodyLight(v) + '"></i>';
const energyNow = r => (r.day.energy && r.day.energy.length ? r.day.energy[r.day.energy.length - 1] : null);
const energyTop = r => (r.day.energy && r.day.energy.length ? Math.max(...r.day.energy) : null);
const energyLow = r => (r.day.energy && r.day.energy.length ? Math.min(...r.day.energy) : null);
const energyCard = d => {
  const r = bandDay(d),
    V = r.day.energy;
  if (!V || V.length < 2) return "";
  return healthCard(
    "energy",
    "Energy",
    energyNow(r),
    "",
    '<p class="h-two">Highest <b>' + energyTop(r) + '</b></p><div class="h-right">' + bodyOf(322, energyNow(r)) + "</div>"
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
    const V = bandDay(d).day.energy;
    if (!V || !V.length) return null;
    const w = pageGraphWidth(),
      now = V[V.length - 1],
      hi = Math.max(...V),
      lo = Math.min(...V),
      when = v => minuteClock(V.indexOf(v) * 30);
    healthGlides.energyD = {
      xs: V.map((_, i) => (i + 0.5) / 48),
      head: i => headOf(minuteClock(i * 30), V[i]),
      live(i, box) {
        runTo(box, i == null ? now : V[i], now, v => ($(".h-body", box).style.background = bodyLight(v)));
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
            bodyOf(338, now) +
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
  // many days: a body for each day or month, lit as high as his energy was at its highest
  range(r) {
    return measureCells("energy", r, {
      of: energyTop,
      show: v => String(Math.round(v)),
      label: "Average high",
      beside: ds => [ds.length > 1 ? "Average low" : "Lowest", Math.round(bandMean(ds, energyLow))],
      cells: { W: 104, M: 66, "6M": 190, Y: 128 },
      box: (v, h) => bodyOf(h, v).replace("h-body", "h-body small"),
    });
  },
});
