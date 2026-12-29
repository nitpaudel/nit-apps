// The years on the profile: one year with its days, sets, hours and weight under each other, and the wall of ten years behind its name.
// Everything is read from his own log. A year without training stays empty.

// where a day stands in its year: a column is a week. A year touches 53 weeks, now and then 54
const weekInYear = (y, d) => Math.floor((dayNum(d) - dayNum(weekStartOf(y + "-01-01"))) / 7);
const weeksInYear = y => weekInYear(y, y + "-12-31") + 1;
// all years in one walk through the log: { 2026: { n: workouts, days: { day: sets }, sets: [per week], mins: [per week] } }
const trainingYears = () =>
  makeMemo("pfYears" + TODAY, () => {
    const out = {};
    finSessions().forEach(s => {
      if (s.d > TODAY) return;
      const y = +s.d.slice(0, 4),
        Y = (out[y] = out[y] || { n: 0, days: {}, sets: [], mins: [] }),
        k = weekInYear(y, s.d),
        n = sessionSets(s.id).length;
      Y.n++;
      Y.days[s.d] = (Y.days[s.d] || 0) + n;
      Y.sets[k] = (Y.sets[k] || 0) + n;
      Y.mins[k] = (Y.mins[k] || 0) + sessionMinutes(s);
    });
    return out;
  });
const thisYear = () => +TODAY.slice(0, 4);
// this year and the ten before it. Years with training never fall off the list
const profileYearList = () => {
  const to = thisYear(),
    from = Math.min(to - 10, ...Object.keys(trainingYears()).map(Number));
  return [...Array(to - from + 1)].map((_, i) => to - i);
};
// How much of his weekly goal he reached, 0 to 100. A week belongs to the year of its middle day. The week that still runs doesn't count
// (only when there is no other yet), and neither does a week with a pause in it
const yearConsistency = y =>
  makeMemo("pfScore" + y + TODAY + homeSettings().goal, () => {
    const T = trainingYears(),
      D = Object.assign({}, ...Object.values(T).map(q => q.days)),
      first = Object.keys(D).sort()[0];
    if (!T[y]) return 0;
    const goal = homeSettings().goal,
      now = weekStartOf(TODAY),
      done = w => Math.min(goal, [...Array(7)].filter((_, i) => D[shiftDay(w, i)]).length);
    let got = 0,
      all = 0;
    for (let w = weekStartOf(first > y + "-01-01" ? first : y + "-01-01"); w < now && w <= y + "-12-31"; w = shiftDay(w, 7)) {
      if (shiftDay(w, 3).slice(0, 4) !== String(y) || weekHasPause(w)) continue;
      got += done(w);
      all += goal;
    }
    if (!all && y === thisYear()) {
      got = done(now);
      all = goal;
    }
    return all ? Math.round((got / all) * 100) : 0;
  });

// The days of a year as small squares, a column a week. The more sets, the lighter the blue. One path for each blue, so eleven years cost nothing
const YEAR_BLUES = ["#1c3f69", "#2a68b2", "#4a99f2", "#a9d4ff"];
function yearGrid(y, w, gap) {
  const D = (trainingYears()[y] || { days: {} }).days,
    V = Object.values(D).sort((a, b) => a - b),
    cut = V.length < 6 ? [0, 0] : [0.18, 0.5, 0.85].map(f => V[Math.floor((V.length - 1) * f)]),
    n = weeksInYear(y),
    c = (w - gap * (n - 1)) / n,
    st = c + gap,
    r = twoDigits(Math.min(1.4, c * 0.26)),
    s = twoDigits(c - 2 * r),
    q = (a, b, x, z) => "q" + a + " " + b + " " + x + " " + z,
    square = "h" + s + q(r, 0, r, r) + "v" + s + q(0, r, -r, r) + "h-" + s + q(-r, 0, -r, -r) + "v-" + s + q(0, -r, r, -r) + "z",
    a = weekStartOf(y + "-01-01"),
    P = {};
  for (let k = 0; k < n; k++)
    for (let j = 0; j < 7; j++) {
      const d = shiftDay(a, k * 7 + j);
      if (d.slice(0, 4) !== String(y)) continue;
      const key = D[d] ? cut.filter(v => D[d] > v).length : d > TODAY ? "later" : "rest";
      P[key] = (P[key] || "") + "M" + twoDigits(k * st + r) + " " + twoDigits(j * st) + square;
    }
  return graphSvg(
    w,
    twoDigits(7 * st - gap),
    Object.keys(P)
      .map(
        k =>
          '<path d="' +
          P[k] +
          '" fill="' +
          (YEAR_BLUES[k] || "#fff") +
          '"' +
          (YEAR_BLUES[k] ? "" : ' opacity="' + (k === "rest" ? ".08" : ".035") + '"') +
          "/>"
      )
      .join("")
  );
}
const fadeInk = (id, y0, y1, stops) =>
  '<linearGradient id="' +
  id +
  '" gradientUnits="userSpaceOnUse" x1="0" y1="' +
  y0 +
  '" x2="0" y2="' +
  y1 +
  '">' +
  stops.map(q => '<stop offset="' + q[0] + '" stop-color="' + q[1] + '" stop-opacity="' + (q[2] == null ? 1 : q[2]) + '"/>').join("") +
  "</linearGradient>";
const YEAR_STRIP = 58; // how high the drawings of a year are

// ---------- The three drawings: a line for the sets of each week, a band as wide as the week was long, and his weight ----------
function yearStrips(y, w) {
  const T = trainingYears()[y],
    H = YEAR_STRIP,
    n = weeksInYear(y),
    st = w / n,
    end = y === thisYear() ? weekInYear(y, TODAY) + 1 : n,
    full = V => [...Array(end)].map((_, i) => V[i] || 0),
    sets = full(T.sets),
    mins = full(T.mins),
    X = i => twoDigits((i + 0.5) * st),
    // from the first week to the last, and out to the edge of the outer bars, so all drawings begin and end at the same place
    span = (V, from, f) => {
      const P = V.map((v, i) => [X(from + i), twoDigits(f(v))]);
      P.unshift([twoDigits(P[0][0] - 1.5), P[0][1]]);
      P.push([twoDigits(P[P.length - 1][0] + 1.5), P[P.length - 1][1]]);
      return P;
    },
    most = Math.max(...sets),
    from = sets.findIndex(v => v),
    bars =
      "<defs>" +
      fadeInk("pfs", 0, H, [
        [0, "#cdbcff"],
        [0.5, "#a98bff"],
        [1, "#43346f"],
      ]) +
      '</defs><path fill="none" stroke="url(#pfs)" stroke-width="3" stroke-linecap="round" d="' +
      sets.map((v, i) => (v ? "M" + X(i) + " " + (H - 1.5) + "v-" + twoDigits(Math.max(0.1, (v / most) * (H - 3))) : "")).join("") +
      '"/>',
    soft = softened(mins.slice(from), 0.9),
    wide = Math.max(...soft, 1),
    side = k => span(soft, from, v => H / 2 - k * Math.max(0.03, v / wide) * (H / 2 - 1)),
    band =
      '<path d="' +
      smoothLine(side(1)) +
      smoothLine(side(-1).reverse(), "L") +
      'Z" fill="#c9ced9" fill-opacity=".13"/>' +
      [1, 0.5, 0, -0.5, -1]
        .map(
          k =>
            '<path fill="none" stroke-linecap="round" d="' +
            smoothLine(side(k)) +
            '" stroke="' +
            (Math.abs(k) === 1 ? "#e3e6ec" : "#c9ced9") +
            '" stroke-width="' +
            (Math.abs(k) === 1 ? 1.8 : 1) +
            '" stroke-opacity="' +
            (Math.abs(k) === 1 ? 1 : 0.42) +
            '"/>'
        )
        .join("");
  // his weight: the middle of each week, and a week without a weigh-in keeps the one before
  const m = weightByDay(),
    sum = [];
  Object.keys(m)
    .filter(d => d.slice(0, 4) === String(y) && d <= TODAY)
    .forEach(d => (sum[weekInYear(y, d)] = sum[weekInYear(y, d)] || []).push(m[d]));
  const kg = [...Array(end)].map((_, i) => (sum[i] ? sum[i].reduce((a, v) => a + v, 0) / sum[i].length : null)),
    k0 = kg.findIndex(v => v != null);
  let hill = "",
    last = null;
  if (k0 >= 0) {
    const seen = [];
    for (let i = k0; i < end; i++) seen.push((last = kg[i] == null ? last : kg[i]));
    if (seen.length > 1) {
      const V = softened(seen, 0.9),
        lo = Math.min(...V),
        room = Math.max(0.3, Math.max(...V) - lo),
        P = span(V, k0, v => H - 4 - ((v - lo) / room) * (H - 8)),
        line = smoothLine(P);
      hill =
        "<defs>" +
        fadeInk("pfw", 0, H, [
          [0, "#ff6482", 0.34],
          [1, "#ff6482", 0],
        ]) +
        '</defs><path d="' +
        line +
        "L" +
        P[P.length - 1][0] +
        " " +
        H +
        "L" +
        P[0][0] +
        " " +
        H +
        'Z" fill="url(#pfw)"/><path fill="none" stroke="#ff6482" stroke-width="2" stroke-linecap="round" d="' +
        line +
        '"/>';
    }
  }
  return { n, end, sets, mins, kg, last, bars, band, hill };
}
const yearFigure = (l, v, u, cls) =>
  '<div class="pf-f"><span>' + l + '</span><b class="' + cls + '">' + v + (u ? "<small>" + u + "</small>" : "") + "</b></div>";
const hoursText = m =>
  m < 60 ? Math.round(m) + "<small>m</small>" : Math.floor(m / 60) + "<small>h</small> " + (Math.round(m) % 60) + "<small>m</small>";

function yearBody(y) {
  const w = profileWidth() - 40,
    T = trainingYears()[y],
    n = weeksInYear(y),
    at = m => twoDigits((weekInYear(y, y + "-" + m + "-01") / n) * w),
    words =
      '<div class="pf-mo">' +
      [
        ["01", 0],
        ["04", 3],
        ["07", 6],
        ["10", 9],
      ]
        .map(q => '<span style="left:' + at(q[0]) + 'px">' + MONTHS_SHORT[q[1]] + "</span>")
        .join("") +
      "</div>",
    top =
      '<div class="pf-two">' +
      yearFigure("Workouts", T ? settingNumber(T.n) : 0, "", "work") +
      yearFigure("Consistency", yearConsistency(y), "%", "app") +
      "</div>";
  if (!T) return top + '<div class="pf-gl">' + yearGrid(y, w, 1.7) + words + "</div>";
  const D = yearStrips(y, w),
    all = V => V.reduce((a, v) => a + v, 0),
    strip = (name, v, cls, svg) =>
      '<div class="pf-s"><span>' +
      name +
      '</span><b class="' +
      cls +
      '">' +
      v +
      "</b>" +
      (svg ? graphSvg(w, YEAR_STRIP, svg) : "") +
      "</div>",
    hours = all(D.mins) < 600 ? hoursText(all(D.mins)) : settingNumber(Math.round(all(D.mins) / 60)) + "<small>h</small>";
  // a year he only just began: its numbers are enough, there is nothing to draw yet
  if (D.sets.filter(v => v).length < 4)
    return (
      top +
      '<div class="pf-two more">' +
      yearFigure("Sets", settingNumber(all(D.sets)), "", "sets") +
      yearFigure("Time", hours, "", "time") +
      (D.last == null ? "" : yearFigure("Weight", D.last.toFixed(1), "kg", "kg")) +
      '</div><div class="pf-gl">' +
      yearGrid(y, w, 1.7) +
      words +
      "</div>"
    );
  // the finger on the year: every number becomes the one of that week, and the week stands where the year was
  healthGlides.pfYear = {
    xs: [...Array(D.end)].map((_, i) => (i + 0.5) / n),
    live(i, box) {
      const root = box.closest(".pf-yr"),
        name = $(".pf-y span", root),
        B = $$(".pf-f b, .pf-s b", root);
      if (!box.__all) box.__all = B.map(b => b.innerHTML);
      if (i == null) {
        name.textContent = y;
        B.forEach((b, k) => (b.innerHTML = box.__all[k]));
        return;
      }
      const a = shiftDay(weekStartOf(y + "-01-01"), i * 7),
        ds = [...Array(7)].map((_, k) => shiftDay(a, k)),
        got = ds.filter(d => Object.values(trainingYears()).some(q => q.days[d])).length;
      name.textContent = daySpan(ds);
      [
        sessionsOn(ds.filter(d => d.slice(0, 4) === String(y))).filter(s => s.endTs && sessionSets(s.id).length).length,
        Math.min(100, Math.round((got / homeSettings().goal) * 100)) + "<small>%</small>",
        D.sets[i],
        hoursText(D.mins[i]),
        D.kg[i] == null ? "–" : D.kg[i].toFixed(1) + "<small>kg</small>",
      ].forEach((t, k) => B[k] && (B[k].innerHTML = t));
    },
  };
  return (
    top +
    '<div class="pf-gl"><div class="pf-v">' +
    ["04", "07", "10"].map(m => '<i style="left:' + at(m) + 'px"></i>').join("") +
    "</div>" +
    glideBox(
      "pfYear",
      yearGrid(y, w, 1.7) +
        strip("Sets", settingNumber(all(D.sets)), "sets", D.bars) +
        strip("Time", hours, "time", D.band) +
        (D.last == null ? "" : strip("Weight", D.last.toFixed(1) + "<small>kg</small>", "kg", D.hill))
    ) +
    words +
    "</div>"
  );
}

// ---------- One year at a time: an arrow on each side, and all of them behind its name ----------
let profileYear = null; // the year he looks at, null = this one
const yearStepper = y => {
  const L = profileYearList(),
    arrow = (d, on, cls, name) =>
      '<button class="' +
      cls +
      (on ? "" : " off") +
      '"' +
      (on ? ' data-a="pfYear" data-d="' + d + '"' : "") +
      ' aria-label="' +
      name +
      '">' +
      BACK_ICON +
      "</button>";
  return (
    arrow(-1, y > L[L.length - 1], "", "Year before") +
    '<button class="pf-y" data-a="n4psGo" data-v="years"><span>' +
    y +
    '</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9.5l6 6 6-6"/></svg></button>' +
    arrow(1, y < L[0], "r", "Next year")
  );
};
const yearPart = () => {
  const y = profileYear || thisYear();
  return '<div class="pf-yr"><div class="pf-step">' + yearStepper(y) + '</div><div class="pf-yb">' + yearBody(y) + "</div></div>";
};
ACT.pfYear = el => {
  const box = $("#n4ps .pf-yb");
  if (!box) return;
  const d = +el.dataset.d;
  profileYear = (profileYear || thisYear()) + d;
  haptic();
  box.style.minHeight = box.offsetHeight + "px"; // an empty year is short: the page keeps its place under his finger
  $("#n4ps .pf-step").innerHTML = yearStepper(profileYear);
  box.innerHTML = yearBody(profileYear);
  if (box.animate && !wantsNoMotion())
    box.animate(
      [
        { transform: "translateX(" + d * 26 + "px)", opacity: 0 },
        { transform: "none", opacity: 1 },
      ],
      { duration: 300, easing: "cubic-bezier(.32,.72,0,1)" }
    );
};
// the wall: every year with its days. A tap opens the profile on that year
const yearWall = () => {
  const w = profileWidth() - 40 - 52,
    T = trainingYears();
  return (
    '<div class="pf-wall">' +
    profileYearList()
      .map(
        y =>
          '<button data-a="pfPick" data-y="' +
          y +
          '"' +
          (T[y] ? "" : ' class="no"') +
          "><span><b>" +
          y +
          "</b>" +
          (T[y] ? "<em>" + settingNumber(T[y].n) + "</em>" : "") +
          "</span>" +
          yearGrid(y, w, 1.2) +
          "</button>"
      )
      .join("") +
    "</div>"
  );
};
ACT.pfPick = el => {
  profileYear = +el.dataset.y;
  ACT.n4psBack();
};
