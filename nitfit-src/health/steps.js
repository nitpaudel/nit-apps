// Steps: the day as a skyline, one thin line for every quarter of an hour.

const STEP_LOW = "#0fae6e",
  STEP_HIGH = "#c4ff57";
function stepsLine(V, w, h) {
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
      hairlines(w, h, DAY_LINES, [h - 0.25]) +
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
    V ? '<div class="h-in">' + stepsLine(V, cardGraphWidth(), 196) + axisWords(DAY_WORDS) + "</div>" : ""
  );
};
