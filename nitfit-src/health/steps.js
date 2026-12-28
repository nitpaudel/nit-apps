// Steps: the day as a skyline, one thin line for every quarter of an hour.

const STEP_LOW = "#0fae6e",
  STEP_HIGH = "#c4ff57";
function stepsLine(V, w, h, across) {
  const n = V.length,
    top = Math.max(300, ...V) * 1.06,
    y = v => h - (v / top) * h,
    bar = 2;
  return graphSvg(
    w,
    h,
    "<defs>" +
      upDownColour("hstl", h, [
        [0, STEP_HIGH],
        [h * 0.55, "#4fe07a"],
        [h, STEP_LOW],
      ]) +
      "</defs>" +
      hairlines(w, h, DAY_LINES, (across || []).concat(h - 0.25)) +
      '<path d="' +
      V.map((v, i) => (v ? "M" + twoDigits(((i + 0.5) / n) * w) + " " + h + "V" + twoDigits(Math.min(h - 2, y(v))) : "")).join("") +
      '" fill="none" stroke="url(#hstl)" stroke-width="' +
      bar +
      '" stroke-linecap="round"/>'
  );
}
const stepsCard = d => {
  const D = bandDay(d).day,
    V = D.quarters || D.hours;
  return healthCard(
    "steps",
    "Steps",
    settingNumber(D.steps),
    "",
    V ? '<div class="h-in">' + stepsLine(V, cardGraphWidth(), CARD_PLOT.hours) + axisWords(DAY_WORDS) + "</div>" : ""
  );
};
const stepsOf = r => r.day.steps;
const km = v => v.toFixed(1) + smallUnit("km");
addHealthPage("steps", {
  title: "Steps",
  day(d) {
    const D = bandDay(d).day,
      V = D.quarters || D.hours,
      w = pageGraphWidth() - 34,
      h = 300,
      side = D.km != null && ["Distance", km(D.km)];
    if (!V) return { label: dayName(d), value: settingNumber(D.steps), side, html: "", below: "" };
    const top = Math.max(300, ...V) * 1.06,
      y = v => h - (v / top) * h,
      marks = sideMarks(0, top).slice(-3),
      best = D.hours ? D.hours.indexOf(Math.max(...D.hours)) : -1,
      step = 1440 / V.length;
    healthGlides.stepsD = {
      xs: V.map((_, i) => (i + 0.5) / V.length),
      head: i => headOf(minuteClock(i * step) + " to " + minuteClock((i + 1) * step), settingNumber(V[i])),
    };
    return {
      label: "Total",
      value: settingNumber(D.steps),
      side,
      html:
        '<div class="h-plot">' +
        glideBox("stepsD", stepsLine(V, w, h, marks.map(y))) +
        sideNumbers(marks, y) +
        axisWords(DAY_WORDS) +
        "</div>",
      below: simpleRows([
        best >= 0 && ["Most in one hour", settingNumber(D.hours[best])],
        best >= 0 && ["That was from", minuteClock(best * 60) + "<q>to</q>" + minuteClock(best * 60 + 60)],
      ]),
    };
  },
  range(r) {
    return measureRange("steps", r, {
      of: stepsOf,
      show: v => settingNumber(Math.round(v)),
      label: "Average a day",
      from: lo => (r === "W" ? 0 : lo * 0.5),
      pad: [0, 0.35],
      grows: true,
      markText: v => (v >= 1000 ? v / 1000 + "k" : v),
      beside: ds => {
        const v = bandMean(ds, x => x.day.km);
        return v == null ? null : ["Distance", km(v)];
      },
      draw: (P, F) =>
        "<defs>" +
        upDownColour(F.key, F.h, [
          [0, STEP_HIGH],
          [F.h * 0.55, "#4fe07a"],
          [F.h, STEP_LOW],
        ]) +
        "</defs>" +
        P.map(
          (p, i) =>
            '<path data-i="' +
            i +
            '" d="M' +
            twoDigits(p.x) +
            " " +
            F.h +
            "V" +
            twoDigits(p.y) +
            '" stroke="url(#' +
            F.key +
            ')" stroke-width="' +
            (r === "W" ? 5 : r === "Y" ? 2 : 3.5) +
            '" stroke-linecap="round"/>'
        ).join(""),
    });
  },
});
