// How the Health tab draws: smooth thin lines, soft light under them, hairlines behind them, and a finger that glides along.
// Every graph is one SVG in real pixels, so a line of 2 is 2 everywhere and nothing is stretched.

const twoDigits = v => Math.round(v * 100) / 100;
const healthWidth = () => Math.min(($("#main") && $("#main").clientWidth) || innerWidth, 640);
const cardGraphWidth = () => healthWidth() - 72; // a card stands 20 from the edge and its graph 16 inside of it
const pageGraphWidth = () => healthWidth() - 32;

// a smooth line through points [x, y], from left to right. It never swings over or under a point, so a hill is as high as the number is
function smoothLine(P, start) {
  const n = P.length;
  if (!n) return "";
  let h = (start || "M") + twoDigits(P[0][0]) + " " + twoDigits(P[0][1]);
  if (n < 3)
    return (
      h +
      P.slice(1)
        .map(p => "L" + twoDigits(p[0]) + " " + twoDigits(p[1]))
        .join("")
    );
  const s = [],
    m = [];
  for (let i = 0; i < n - 1; i++) s.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0] || 1));
  for (let i = 0; i < n; i++) {
    const a = s[i - 1],
      b = s[i];
    m.push(a == null ? b : b == null ? a : a * b <= 0 ? 0 : (2 * a * b) / (a + b));
  }
  for (let i = 0; i < n - 1; i++) {
    const d = (P[i + 1][0] - P[i][0]) / 3;
    h +=
      "C" +
      [P[i][0] + d, P[i][1] + m[i] * d, P[i + 1][0] - d, P[i + 1][1] - m[i + 1] * d, P[i + 1][0], P[i + 1][1]].map(twoDigits).join(" ");
  }
  return h;
}
// the room between two lines, or between a line and the floor
const areaUnder = (P, floor) =>
  smoothLine(P) + "L" + twoDigits(P[P.length - 1][0]) + " " + floor + "L" + twoDigits(P[0][0]) + " " + floor + "Z";
const areaBetween = (A, B) => smoothLine(A) + smoothLine(B.slice().reverse(), "L") + "Z";
// a calmer row of numbers: each one with a little of its neighbours. times: how often
function calmed(V, times) {
  for (let t = 0; t < (times || 1); t++) V = V.map((v, i) => (i && i < V.length - 1 ? (V[i - 1] + 2 * v + V[i + 1]) / 4 : v));
  return V;
}

// a colour that changes from top to bottom of a graph. stops: [y, colour, how clear]
const upDownColour = (id, h, stops) =>
  '<linearGradient id="' +
  id +
  '" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="' +
  h +
  '">' +
  stops
    .slice()
    .sort((a, b) => a[0] - b[0])
    .map(
      s =>
        '<stop offset="' +
        twoDigits(between(s[0] / h, 0, 1) * 100) +
        '%" stop-color="' +
        s[1] +
        '"' +
        (s[2] == null ? "" : ' stop-opacity="' + twoDigits(s[2]) + '"') +
        "/>"
    )
    .join("") +
  "</linearGradient>";
// the soft light under a line: the colours of the line, clear at the floor. y1: where the light starts
const lightUnder = (id, h, stops, y1, strong) => {
  const at = y => strong * Math.pow(1 - between((y - y1) / (h - y1), 0, 1), 1.35),
    colourAt = y => {
      const S = stops.slice().sort((a, b) => a[0] - b[0]);
      return (S.find(s => s[0] >= y) || S[S.length - 1])[1];
    },
    ys = [...new Set(stops.map(s => s[0]).concat([0.25, 0.5, 0.75, 1].map(f => y1 + (h - y1) * f)))].filter(y => y >= 0 && y <= h);
  return upDownColour(
    id,
    h,
    ys.map(y => [y, colourAt(y), at(y)])
  );
};
const graphSvg = (w, h, body, cls) =>
  '<svg class="h-g' +
  (cls ? " " + cls : "") +
  '" width="' +
  w +
  '" height="' +
  h +
  '" viewBox="0 0 ' +
  w +
  " " +
  h +
  '" aria-hidden="true">' +
  body +
  "</svg>";
// hairlines: up and down at the parts X (0 to 1), and across at the heights Y
// a line close to the edge is left out, two lines side by side look like a mistake
const hairlines = (w, h, X, Y) =>
  '<path class="h-hair" d="' +
  X.filter(x => x === 0 || x === 1 || (x * w > 14 && x * w < w - 14))
    .map(x => "M" + twoDigits(between(x * w, 0.25, w - 0.25)) + " 0V" + h)
    .join("") +
  (Y || []).map(y => "M0 " + twoDigits(y) + "H" + w).join("") +
  '"/>';
// the words under a graph: [part from 0 to 1, text]. The first and the last stay inside
const axisWords = L =>
  '<div class="h-ax">' +
  L.map(
    x =>
      '<span class="' + (x[0] <= 0.03 ? "a" : x[0] >= 0.97 ? "z" : "") + '" style="left:' + twoDigits(x[0] * 100) + '%">' + x[1] + "</span>"
  ).join("") +
  "</div>";
const DAY_WORDS = [
  [0, "12 AM"],
  [0.25, "6 AM"],
  [0.5, "12 PM"],
  [0.75, "6 PM"],
  [1, "12 AM"],
];
const DAY_LINES = [0, 0.25, 0.5, 0.75, 1];

// ---------- The big number over a graph ----------
const headOf = (label, value, unit, right) =>
  (right
    ? '<div class="n4-hd2"><span>' + right[0] + "</span><b" + (right[2] ? ' class="' + right[2] + '"' : "") + ">" + right[1] + "</b></div>"
    : "") +
  "<span>" +
  label +
  "</span><b>" +
  value +
  (unit ? "<small>" + unit + "</small>" : "") +
  "</b>";

// ---------- A finger along a graph ----------
// A graph that can be read with a finger puts this in healthGlides: { xs: where each point is (0 to 1), head(i): the number over the graph }
const healthGlides = {};
const glideBox = (key, html) => '<div class="h-gl" data-g="' + key + '">' + html + '<i class="h-cur"></i></div>';
let healthGlide = null;
function showHealthPoint(box, i) {
  const G = healthGlides[box.dataset.g],
    hd = $("#n4in .n4-hd"),
    cur = $(".h-cur", box);
  if (!G || !hd) return;
  if (box.__hd == null) box.__hd = hd.innerHTML;
  box.classList.toggle("on", i != null);
  hd.innerHTML = i == null ? box.__hd : G.head(i);
  if (i != null) cur.style.transform = "translateX(" + twoDigits(G.xs[i] * box.clientWidth) + "px)";
  $$("[data-i]", box).forEach(e => e.classList.toggle("sel", i != null && +e.dataset.i === i));
}
const healthPointAt = (box, x) => {
  const G = healthGlides[box.dataset.g],
    r = box.getBoundingClientRect(),
    p = (x - r.left) / r.width;
  let k = 0;
  G.xs.forEach((q, i) => {
    if (Math.abs(q - p) < Math.abs(G.xs[k] - p)) k = i;
  });
  return k;
};
document.addEventListener("pointerdown", e => {
  const box = e.target.closest && e.target.closest(".h-gl"),
    held = $(".h-gl.on");
  if (held && held !== box && !(e.target.closest && e.target.closest(".n4-seg"))) showHealthPoint(held, null);
  if (!box || e.button > 0 || healthGlide || !healthGlides[box.dataset.g]) return;
  const i = healthPointAt(box, e.clientX);
  healthGlide = { id: e.pointerId, box, i, x: e.clientX, t: Date.now(), was: box.classList.contains("on") ? box.__i : null };
  showHealthPoint(box, i);
});
document.addEventListener("pointermove", e => {
  const G = healthGlide;
  if (!G || G.id !== e.pointerId || !G.box.isConnected) return;
  if (Math.abs(e.clientX - G.x) > 6) G.moved = true;
  const i = healthPointAt(G.box, e.clientX);
  if (i !== G.i) showHealthPoint(G.box, (G.i = i));
});
const endHealthGlide = e => {
  const G = healthGlide;
  if (!G || G.id !== e.pointerId) return;
  healthGlide = null;
  if (!G.box.isConnected) return;
  // a quick tap keeps the point until the next tap, a glide lets go
  const keep = e.type === "pointerup" && !G.moved && Date.now() - G.t < 350 && G.was !== G.i;
  G.box.__i = keep ? G.i : null;
  if (!keep) showHealthPoint(G.box, null);
};
document.addEventListener("pointerup", endHealthGlide);
document.addEventListener("pointercancel", endHealthGlide);

// ---------- Days, weeks and months ----------
const plainMinutes = m => (m >= 60 ? Math.floor(Math.round(m) / 60) + "h " : "") + (Math.round(m) % 60) + "m";
const shortDay = d => DAYS_SHORT[dateOf(d).getDay()] + " " + dateOf(d).getDate() + " " + MONTHS_SHORT[dateOf(d).getMonth()];
const dayName = d => (d === TODAY ? "Today" : d === shiftDay(TODAY, -1) ? "Yesterday" : shortDay(d));
// the days of a range in the pieces its graph shows, with where each piece stands and the words under it
function rangePieces(r) {
  if (r === "W") {
    const D = thisWeekDays();
    return {
      g: D.map(d => [d]),
      xs: D.map((_, i) => (i + 0.5) / 7),
      lines: [...Array(8)].map((_, i) => i / 7),
      words: D.map((d, i) => [(i + 0.5) / 7, DAYS_SHORT[dateOf(d).getDay()]]),
    };
  }
  if (r === "M") {
    const D = daysBefore(shiftDay(TODAY, 1), 30);
    return {
      g: D.map(d => [d]),
      xs: D.map((_, i) => (i + 0.5) / 30),
      lines: [0, 0.2, 0.4, 0.6, 0.8, 1],
      words: [0, 6, 12, 18, 24].map(i => [
        (i + 0.5) / 30,
        dateOf(D[i]).getDate() + (i === 0 || dateOf(D[i]).getDate() < 7 ? " " + MONTHS_SHORT[dateOf(D[i]).getMonth()] : ""),
      ]),
    };
  }
  // whole weeks up to today
  const n = r === "Y" ? 52 : 26,
    first = shiftDay(TODAY, 1 - n * 7),
    g = [...Array(n)].map((_, i) => [...Array(7)].map((_, j) => shiftDay(first, i * 7 + j))),
    words = [],
    lines = [0, 1];
  g.flat().forEach((d, i) => {
    if (dateOf(d).getDate() !== 1) return;
    const x = i / (n * 7),
      m = MONTHS_SHORT[dateOf(d).getMonth()];
    lines.push(x);
    words.push([x + (r === "Y" ? 0.5 / 12 : 0.5 / 6), r === "Y" ? m[0] : m]);
  });
  return { g, xs: g.map((_, i) => (i + 0.5) / n), lines, words: words.filter(w => w[0] < 0.985) };
}
const pieceName = (q, r) =>
  r === "W" || r === "M"
    ? dayName(q[0])
    : dateOf(q[0]).getDate() +
      " " +
      MONTHS_SHORT[dateOf(q[0]).getMonth()] +
      " to " +
      dateOf(q[6]).getDate() +
      " " +
      MONTHS_SHORT[dateOf(q[6]).getMonth()];

// the rows under a graph: every day of the week, the weeks of the month, the months of the year. text(days): what stands on the right
function pieceRows(id, r, text) {
  const row = (name, ds, go) => {
    const t = text(ds.filter(d => d <= TODAY));
    if (!t) return "";
    const h = '<div class="n4-m"><b>' + name + "</b></div><em>" + t + "</em>";
    return go
      ? '<button class="n4-li h-li" data-a="healthDay" data-k="' + id + '" data-d="' + go + '">' + h + ROW_ARROW + "</button>"
      : '<div class="n4-li h-li">' + h + "</div>";
  };
  let L;
  if (r === "W")
    L = thisWeekDays()
      .filter(d => d <= TODAY)
      .reverse()
      .map(d => row(d === TODAY ? "Today" : WEEKDAY_NAMES[dateOf(d).getDay()], [d], d));
  else if (r === "M") L = fourWeeks().map((ds, i) => row("Week " + (i + 1), ds));
  else {
    const T = dateOf(TODAY);
    L = [...Array(r === "Y" ? 12 : 6)].map((_, i) => {
      const a = new Date(T.getFullYear(), T.getMonth() - i, 1, 12),
        ds = [...Array(new Date(a.getFullYear(), a.getMonth() + 1, 0).getDate())].map((_, j) => shiftDay(dstr(a), j));
      return row(MONTHS[a.getMonth()], ds);
    });
  }
  return L.join("") ? '<div class="n4-list h-rows">' + L.join("") + "</div>" : "";
}
ACT.healthDay = el => {
  const k = "n4b_" + el.dataset.k,
    st = graphState(k);
  haptic();
  st.r = "D";
  if (PAGE && PAGE.kind === k) {
    PAGE.day = el.dataset.d;
    $("#page").scrollTop = 0;
    return redrawGraph();
  }
  openPage({ kind: k, day: el.dataset.d });
};

// ---------- The day over a graph, with a step back and on ----------
const STEP_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
function dayStepper(id, d) {
  const step = (n, w) =>
    '<button data-a="healthDay" data-k="' +
    id +
    '" data-d="' +
    shiftDay(d, n) +
    '" aria-label="' +
    w +
    '"' +
    (bandDay(shiftDay(d, n)) ? "" : " disabled") +
    ">" +
    STEP_ICON +
    "</button>";
  return '<div class="h-day">' + step(-1, "The day before") + "<b>" + dayName(d) + "</b>" + step(1, "The next day") + "</div>";
}

// ---------- The pages ----------
// HEALTH_PAGES[id] = { title, day(d): the graph of one day, range(r): the graph of W M 6M Y }. Each gives { label, value, unit, side, html, below }
const HEALTH_PAGES = {};
function addHealthPage(id, P) {
  HEALTH_PAGES[id] = P;
  HOME_PAGES["n4b_" + id] = graphPage(P.title, "h-pg h-" + id, "", {
    def: "D",
    dayR: d => healthRange(id, "D", d),
    dayBelow: d => healthRange(id, "D", d).below,
    top: r => (r === "D" ? dayStepper(id, (PAGE && PAGE.day) || newestBandDay()) : ""),
  });
}
const healthRange = (id, r, d) => {
  const P = HEALTH_PAGES[id];
  return Object.assign({ kind: "html", unit: "" }, r === "D" ? P.day(d || newestBandDay()) : P.range(r));
};
// each range is worked out when it is opened
function fillBandPage(k) {
  const id = k.slice(4),
    i = HOME_PAGES[k].i;
  if (!HEALTH_PAGES[id]) return;
  i.ranges = {};
  i.below = {};
  ["D", "W", "M", "6M", "Y"].forEach(r => {
    lazyField(i.ranges, r, () => healthRange(id, r));
    lazyField(i.below, r, () => i.ranges[r].below || "");
  });
}
