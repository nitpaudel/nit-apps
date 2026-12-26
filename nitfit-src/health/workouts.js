// Workouts the band saw. Each one has its own print: his heart, minute by minute, once round a circle. No two are the same.

const workoutsOn = d => ((bandDay(d) || { day: {} }).day.workouts || []).map((w, i) => ({ w, d, i }));
const workoutsIn = ds =>
  ds
    .filter(d => d <= TODAY)
    .flatMap(workoutsOn)
    .sort((a, b) => (a.d === b.d ? b.w.at - a.w.at : a.d < b.d ? 1 : -1));
// further from the middle is a quicker heart: blue inside, red outside
function heartPrint(W, size, key) {
  const c = size / 2,
    L = W.heart || [],
    V = L.length > 5 ? calmed([L[1]].concat(L.slice(1, -1), L[L.length - 2]), size < 100 ? 2 : 1) : null,
    lo = 70,
    hi = 185,
    R = v => c * (0.2 + 0.76 * between((v - lo) / (hi - lo), 0, 1)),
    at = (f, r) => [c + Math.sin(f * 2 * Math.PI) * r, c - Math.cos(f * 2 * Math.PI) * r],
    colours =
      '<radialGradient id="' +
      key +
      '" gradientUnits="userSpaceOnUse" cx="' +
      c +
      '" cy="' +
      c +
      '" r="' +
      c +
      '"><stop offset=".25" stop-color="#5a8bff"/><stop offset=".55" stop-color="#b56cf0"/><stop offset=".85" stop-color="#ff4a5c"/></radialGradient>',
    wide = size < 100 ? 1.6 : 2;
  if (!V) {
    // the band sent only the average and the top: two plain rings
    const ring = (v, o) =>
      '<circle cx="' +
      c +
      '" cy="' +
      c +
      '" r="' +
      twoDigits(R(v)) +
      '" fill="none" stroke="url(#' +
      key +
      ')" stroke-width="' +
      wide +
      '" opacity="' +
      o +
      '"/>';
    return graphSvg(size, size, "<defs>" + colours + "</defs>" + ring(W.avg, 1) + (W.max ? ring(W.max, 0.5) : ""));
  }
  const n = V.length,
    P = V.map((v, i) => at(0.02 + (0.96 * i) / (n - 1), R(v)));
  let d = "M" + P[0].map(twoDigits).join(" ");
  for (let i = 0; i < n - 1; i++) {
    const a = P[Math.max(0, i - 1)],
      b = P[i],
      e = P[i + 1],
      f = P[Math.min(n - 1, i + 2)];
    d +=
      "C" +
      [b[0] + (e[0] - a[0]) / 6, b[1] + (e[1] - a[1]) / 6, e[0] - (f[0] - b[0]) / 6, e[1] - (f[1] - b[1]) / 6, e[0], e[1]]
        .map(twoDigits)
        .join(" ");
  }
  return graphSvg(
    size,
    size,
    "<defs>" +
      colours +
      '</defs><path d="' +
      d +
      'Z" fill="url(#' +
      key +
      ')" opacity=".16"/><path d="' +
      d +
      '" fill="none" stroke="url(#' +
      key +
      ')" stroke-width="' +
      wide +
      '" stroke-linecap="round" stroke-linejoin="round"/>'
  );
}
const workoutRow = (x, key) =>
  '<button class="n4-li h-li h-wo" data-a="healthWorkout" data-d="' +
  x.d +
  '" data-i="' +
  x.i +
  '">' +
  heartPrint(x.w, 46, key) +
  '<div class="n4-m"><b>' +
  x.w.kind +
  "</b><span>" +
  dayName(x.d) +
  "</span></div><em>" +
  hoursMinutesHtml(x.w.min) +
  "</em>" +
  ROW_ARROW +
  "</button>";
const wosCard = d => {
  const L = workoutsIn(daysBefore(shiftDay(d, 1), 21)).slice(0, 3);
  if (!L.length) return "";
  const s = Math.floor((cardGraphWidth() - 28) / 3);
  return healthCard(
    "wos",
    "Workouts",
    workoutsIn(daysBefore(shiftDay(d, 1), 7)).length,
    "in 7 days",
    '<div class="h-prints">' +
      L.map((x, i) => "<div>" + heartPrint(x.w, s, "hwc" + i) + "<b>" + x.w.kind + "</b><span>" + dayName(x.d) + "</span></div>").join("") +
      "</div>"
  );
};
const outOfFive = v => v.toFixed(1) + smallUnit("of 5");
function workoutBelow(x) {
  const W = x.w;
  return (
    fourNumbers([
      ["Average", beats(W.avg)],
      W.max && ["Highest", beats(W.max), AWAKE_RED],
      ["Time", hoursMinutesHtml(W.min)],
      W.kcal && ["Calories", settingNumber(W.kcal)],
    ]) +
    simpleRows([
      ["Started", clockHtml(W.at / 60)],
      W.km ? ["Distance", W.km.toFixed(1) + smallUnit("km")] : null,
      W.reps ? ["Reps your band counted", W.reps] : null,
      W.aerobic != null && ["Good for your stamina", outOfFive(W.aerobic)],
      W.anaerobic != null && ["Good for your power", outOfFive(W.anaerobic)],
      W.recover != null && ["Rest your band asks for", W.recover + smallUnit("hours")],
    ]) +
    (W.zones ? zoneRows(W.zones) : "")
  );
}
ACT.healthWorkout = el => {
  haptic();
  openPage({ kind: "n4b_workout", d: el.dataset.d, i: +el.dataset.i });
};
PAGE_VIEWS.n4b_workout = () => {
  const x = workoutsOn(PAGE.d)[PAGE.i];
  return wrapHomePage(
    "n4b_workout",
    pageShell(
      x.w.kind,
      "h-pg n4-glow h-wos",
      '<div class="n4-hd"><span>' +
        dayName(x.d) +
        "</span><b>" +
        hoursMinutesHtml(x.w.min) +
        '</b></div><div class="h-plot h-round">' +
        heartPrint(x.w, 280, "hwp") +
        "</div>" +
        workoutBelow(x) +
        '<div style="height:40px"></div>',
      '<span class="n4-sp"></span>'
    )
  );
};
addHealthPage("wos", {
  title: "Workouts",
  day(d) {
    const L = workoutsOn(d);
    if (!L.length)
      return {
        label: dayName(d),
        value: "No workout",
        html: "",
        below:
          '<div class="n4-list h-rows">' +
          workoutsIn(daysBefore(d, 30))
            .slice(0, 6)
            .map((q, i) => workoutRow(q, "hwn" + i))
            .join("") +
          "</div>",
      };
    const x = L[0];
    return {
      label: "Moving",
      value: hoursMinutesHtml(L.reduce((a, q) => a + q.w.min, 0)),
      html: '<div class="h-plot h-round">' + heartPrint(x.w, 260, "hwd") + '</div><p class="h-under">' + x.w.kind + "</p>",
      below:
        workoutBelow(x) +
        (L.length > 1
          ? '<div class="n4-list h-rows">' +
            L.slice(1)
              .map((q, i) => workoutRow(q, "hwe" + i))
              .join("") +
            "</div>"
          : ""),
    };
  },
  // when he trained: the days go across, the hours of the day go down, each workout is as long as it took
  range(r) {
    const P = rangePieces(r),
      days = P.g.flat(),
      L = workoutsIn(days).reverse(),
      w = pageGraphWidth() - 34,
      h = 300,
      H = L.map(x => x.w.at / 60),
      a = Math.floor(Math.min(6, ...H) / 3) * 3,
      b = Math.ceil(Math.max(21, ...L.map(x => (x.w.at + x.w.min) / 60)) / 3) * 3,
      y = v => ((v - a) / (b - a)) * h,
      first = days[0],
      pos = x => {
        const i = P.g.findIndex(q => q.includes(x.d)),
          q = P.g[i],
          next = P.xs[i + 1] != null ? P.xs[i + 1] - P.xs[i] : P.xs[i] - (P.xs[i - 1] || 0);
        return P.xs[i] + ((q.indexOf(x.d) - (q.length - 1) / 2) / q.length) * next;
      },
      marks = [6, 12, 18].filter(v => v >= a && v <= b),
      thick = r === "W" ? 7 : r === "M" ? 5 : r === "6M" ? 3 : 2,
      col = k => ({ Strength: "#b56cf0", Run: "#ff4a5c", Walk: "#4dc3ff" })[k] || "#b56cf0",
      kinds = [...new Set(L.map(x => x.w.kind))];
    if (L.length)
      healthGlides["wos" + r] = {
        xs: L.map(pos),
        head: i => headOf(dayName(L[i].d), hoursMinutesHtml(L[i].w.min), "", [L[i].w.kind, hourClock(L[i].w.at / 60).join(" ")]),
      };
    return {
      label: first && "Workouts",
      value: String(L.length),
      side: ["Time", hoursMinutesHtml(L.reduce((t, x) => t + x.w.min, 0))],
      html:
        '<div class="h-plot">' +
        glideBox(
          "wos" + r,
          graphSvg(
            w,
            h,
            hairlines(w, h, P.lines, marks.map(y)) +
              L.map(
                (x, i) =>
                  '<path data-i="' +
                  i +
                  '" d="M' +
                  twoDigits(pos(x) * w) +
                  " " +
                  twoDigits(y(x.w.at / 60) + thick / 2) +
                  "V" +
                  twoDigits(Math.max(y(x.w.at / 60) + thick / 2 + 0.1, y((x.w.at + x.w.min) / 60) - thick / 2)) +
                  '" stroke="' +
                  col(x.w.kind) +
                  '" stroke-width="' +
                  thick +
                  '" stroke-linecap="round"/>'
              ).join("")
          )
        ) +
        clockSide(marks, y) +
        axisWords(P.words) +
        "</div>" +
        '<div class="h-sides h-kinds">' +
        kinds.map(k => '<span style="color:' + col(k) + '">' + k + "</span>").join("") +
        "</div>",
      below:
        r === "W" || r === "M"
          ? '<div class="n4-list h-rows">' +
            L.slice()
              .reverse()
              .map((x, i) => workoutRow(x, "hwr" + i))
              .join("") +
            "</div>"
          : pieceRows("wos", r, ds => {
              const n = workoutsIn(ds).length;
              return n ? String(n) : "";
            }),
    };
  },
});
