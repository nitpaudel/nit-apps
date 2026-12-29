// At a glance, behind the lines on the profile: yesterday, last week and last month, one strong drawing on each card.
// Violet is the sets, pink his weight, all other numbers are white.

const HILL_INK = "#a98bff",
  GLANCE_WEIGHT = "#ff6482";
// a soft hill over every day: how high the ground is at x, 0 to 1
const hillsOf = (V, st, wide) => {
  const top = Math.max(...V, 1);
  return x =>
    Math.min(
      1,
      V.reduce((a, v, i) => {
        const d = (x - st * (i + 0.5)) / (st * wide);
        return v && Math.abs(d) < 4 ? a + (v / top) * Math.exp((-d * d) / 2) : a;
      }, 0)
    );
};
const hillLine = (ground, w, n, y, high) =>
  smoothLine([...Array(n + 1)].map((_, i) => [twoDigits((i / n) * w), twoDigits(y - ground((i / n) * w) * high)]));
// his weight as a thin line over the hills, from one weigh-in to the next
function weightOver(ds, st, y, high, wide) {
  const m = weightByDay(),
    K = ds.map((d, i) => [twoDigits(st * (i + 0.5)), m[d]]).filter(q => q[1] != null);
  if (K.length < 2) return "";
  const V = softened(
      K.map(q => q[1]),
      wide
    ),
    lo = Math.min(...V),
    room = Math.max(0.3, Math.max(...V) - lo);
  return (
    '<path fill="none" stroke="' +
    GLANCE_WEIGHT +
    '" stroke-width="2" stroke-linecap="round" d="' +
    smoothLine(K.map((q, i) => [q[0], twoDigits(y + high - ((V[i] - lo) / room) * high)])) +
    '"/>'
  );
}
const glanceWord = (x, y, t, left) =>
  '<text x="' + twoDigits(x) + '" y="' + y + '"' + (left ? "" : ' text-anchor="middle"') + ' class="pf-t">' + t + "</text>";
const setsOnDays = ds => {
  const T = trainingYears();
  return ds.map(d => (T[+d.slice(0, 4)] || { days: {} }).days[d] || 0);
};

// last week: a mountain for each day he trained, with its height lines
function weekHills(ds, w) {
  const H = 150,
    st = w / 7,
    ground = hillsOf(setsOnDays(ds), st, 0.31),
    N = 9,
    line = k => hillLine(ground, w, 112, H, k * (H - 40));
  return graphSvg(
    w,
    H + 26,
    "<defs>" +
      fadeInk("pfgw", 40, H, [
        [0, HILL_INK, 0.42],
        [1, HILL_INK, 0],
      ]) +
      '</defs><path d="' +
      line(1) +
      "V" +
      H +
      "H0Z" +
      '" fill="url(#pfgw)"/>' +
      [...Array(N)]
        .map((_, k) =>
          k === N - 1
            ? '<path fill="none" stroke="#cdbcff" stroke-width="2" stroke-linecap="round" d="' + line(1) + '"/>'
            : '<path fill="none" stroke="' +
              HILL_INK +
              '" stroke-width=".9" stroke-opacity="' +
              twoDigits(0.16 + k * 0.05) +
              '" d="' +
              line((k + 1) / N) +
              '"/>'
        )
        .join("") +
      weightOver(ds, st, 4, 16, 0.5) +
      ds.map((d, i) => glanceWord(st * (i + 0.5), H + 21, DAYS_SHORT[dateOf(d).getDay()])).join("")
  );
}
// last month: its weeks one behind the other, the newest in front
function fiveWeekHills(ds, w) {
  const a = weekStartOf(ds[0]),
    rows = Math.floor((dayNum(ds[ds.length - 1]) - dayNum(a)) / 7) + 1,
    V = setsOnDays(ds),
    top = Math.max(...V, 1),
    side = 50,
    st = (w - side) / 7,
    high = 60,
    gap = 38,
    H = high + 6 + gap * (rows - 1) + 4;
  let ink = "",
    out = "";
  for (let r = 0; r < rows; r++) {
    const week = [...Array(7)].map((_, j) => ds.indexOf(shiftDay(a, r * 7 + j))),
      j0 = week.findIndex(i => i >= 0),
      j1 =
        7 -
        week
          .slice()
          .reverse()
          .findIndex(i => i >= 0),
      y = high + 6 + r * gap,
      x0 = side + st * j0,
      wide = st * (j1 - j0),
      D = week.slice(j0, j1).map(i => V[i]),
      ground = hillsOf(D, st, 0.29),
      share = Math.max(...D) / top,
      n = 12 * (j1 - j0),
      line = smoothLine(
        [...Array(n + 1)].map((_, i) => [twoDigits(x0 + (i / n) * wide), twoDigits(y - ground((i / n) * wide) * share * high)])
      ),
      first = ds[week[j0]];
    ink += fadeInk("pfgm" + r, y - high, y, [
      [0, "#54448c"],
      [0.55, "#2f2a44"],
      [1, "#1d1d20"],
    ]);
    out +=
      '<path d="' +
      line +
      "V" +
      (y + 3) +
      "H" +
      twoDigits(x0) +
      'Z" fill="url(#pfgm' +
      r +
      ')"/><path fill="none" stroke="#b79fff" stroke-width="1.7" stroke-linecap="round" stroke-opacity="' +
      twoDigits(0.45 + (0.55 * (r + 1)) / rows) +
      '" d="' +
      line +
      '"/>' +
      glanceWord(0, y + 1, +first.slice(8) + " " + MONTHS_SHORT[+first.slice(5, 7) - 1], true);
  }
  return graphSvg(
    w,
    H + 24,
    "<defs>" +
      ink +
      "</defs>" +
      out +
      [...Array(7)]
        .map((_, j) => glanceWord(side + st * (j + 0.5), H + 20, DAYS_SHORT[dateOf(shiftDay(a, j)).getDay()].slice(0, 1)))
        .join("")
  );
}
// ---------- The three cards ----------
const glanceNumber = (l, v, u, cls) =>
  '<div class="pf-n"><span>' + l + '</span><b class="' + (cls || "") + '">' + v + (u ? "<small>" + u + "</small>" : "") + "</b></div>";
const meanKg = ds => {
  const m = weightByDay(),
    L = ds.map(d => m[d]).filter(v => v != null);
  return L.length ? (L.reduce((a, v) => a + v, 0) / L.length).toFixed(1) : null;
};
const minutesOf = ses => ses.reduce((a, s) => a + sessionMinutes(s), 0);
const lastMonthDays = () => daysOfMonth(shiftDay(TODAY.slice(0, 8) + "01", -1).slice(0, 8) + "01");
function yesterdayCard() {
  const d = shiftDay(TODAY, -1),
    ses = finSessions().filter(s => s.d === d),
    kg = meanKg([d]);
  if (!ses.length)
    return (
      '<div class="pf-c pf-day"><em>Yesterday</em><h3>Rest day</h3>' +
      (kg ? '<div class="pf-g2">' + glanceNumber("Weight", kg, "kg", "kg") + "</div>" : "") +
      "</div>"
    );
  const s = ses.slice().sort((a, b) => sessionSets(b.id).length - sessionSets(a.id).length)[0], // two workouts: the big one gives the name and the picture
    Q = ses.flatMap(x => sessionSets(x.id)),
    reps = Q.reduce((a, x) => a + (x.reps || 0), 0),
    most = Math.max(...Q.map(x => x.kg || 0)),
    lifted = Q.reduce((a, x) => a + (x.kg || 0) * (x.reps || 0), 0),
    pic = pictureKindOf(s.dayKey) !== "rest";
  return (
    '<button class="pf-c pf-day" data-a="n4psSes" data-id="' +
    esc(s.id) +
    '">' +
    (pic ? '<img src="' + dayPictureSrc(s.dayKey) + '" alt="">' : "") +
    "<em>Yesterday</em><h3>" +
    esc(sessionName(s)) +
    '</h3><div class="pf-g2">' +
    glanceNumber("Sets", Q.length, "", "sets") +
    (reps ? glanceNumber("Reps", settingNumber(reps)) : "") +
    (most ? glanceNumber("Heaviest", fmtNumber(most), "kg") : "") +
    (lifted ? glanceNumber("Lifted", niceNumber(lifted), "kg") : "") +
    glanceNumber("Exercises", new Set(Q.map(x => x.exId)).size) +
    glanceNumber("Time", hoursText(minutesOf(ses))) +
    "</div></button>"
  );
}
function spanCard(name, ds, picture, act) {
  const ses = finSessions().filter(s => s.d >= ds[0] && s.d <= ds[ds.length - 1]),
    kg = meanKg(ds),
    n = setsOnDays(ds).reduce((a, v) => a + v, 0),
    tag = act ? "button" : "div";
  return (
    "<" +
    tag +
    ' class="pf-c"' +
    (act || "") +
    "><em>" +
    name +
    '</em><p class="pf-h">' +
    settingNumber(n) +
    "<small>" +
    (n === 1 ? "set" : "sets") +
    "</small></p>" +
    (n ? picture(ds, profileWidth() - 40 - 36) : "") +
    '<div class="pf-g3">' +
    glanceNumber("Workouts", ses.length) +
    glanceNumber("Time", hoursText(minutesOf(ses))) +
    (kg ? glanceNumber("Weight", kg, "kg", "kg") : "") +
    "</div></" +
    tag +
    ">"
  );
}
const profileGlance = () =>
  '<div class="pf-cards">' +
  yesterdayCard() +
  spanCard("Last week", weekOf(1), weekHills, ' data-a="n4psGo" data-v="week"') +
  spanCard("Last month", lastMonthDays(), fiveWeekHills) +
  "</div>";
