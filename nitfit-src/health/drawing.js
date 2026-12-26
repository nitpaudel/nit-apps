// How the Health tab draws: smooth thin lines, soft light under them, hairlines behind them, and a finger that glides along.
// Every graph is one SVG in real pixels, so a line of 2 is 2 everywhere and nothing is stretched.

const twoDigits = v => Math.round(v * 100) / 100;
// a tab that is drawn before it is shown has no width yet; the app is never wider than 600
const healthWidth = () => Math.min(($("#main") && $("#main").clientWidth) || innerWidth, 600);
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
// light that ends before the edge fades out sideways, so it has no wall. x: where it ends. Gives [what goes in defs, what goes on the light]
const softEnd = (id, x, w, h, room) =>
  x > w - 2 || x < 3
    ? ["", ""]
    : [
        '<linearGradient id="' +
          id +
          'g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="' +
          twoDigits(x) +
          '" y2="0">' +
          [0, 0.25, 0.5, 0.75, 1]
            .map(f => {
              const long = Math.min(x, room || 30);
              return (
                '<stop offset="' +
                twoDigits(((x - long * (1 - f)) / x) * 100) +
                '%" stop-color="#fff" stop-opacity="' +
                twoDigits(0.5 + Math.cos(Math.PI * f) / 2) +
                '"/>'
              );
            })
            .join("") +
          '</linearGradient><mask id="' +
          id +
          '" maskUnits="userSpaceOnUse" x="0" y="0" width="' +
          w +
          '" height="' +
          h +
          '"><rect width="' +
          w +
          '" height="' +
          h +
          '" fill="url(#' +
          id +
          'g)"/></mask>',
        ' mask="url(#' + id + ')"',
      ];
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
  if (i != null && G.xs) cur.style.transform = "translateX(" + twoDigits(G.xs[i] * box.clientWidth) + "px)";
  $$("[data-i]", box).forEach(e => e.classList.toggle("sel", i != null && +e.dataset.i === i));
}
const healthPointAt = (box, x, cy) => {
  const G = healthGlides[box.dataset.g],
    r = box.getBoundingClientRect(),
    p = (x - r.left) / r.width;
  if (G.pick) return G.pick(x - r.left, cy - r.top); // a round graph finds its own point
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
  const i = healthPointAt(box, e.clientX, e.clientY);
  healthGlide = { id: e.pointerId, box, i, x: e.clientX, t: Date.now(), was: box.classList.contains("on") ? box.__i : null };
  showHealthPoint(box, i);
});
document.addEventListener("pointermove", e => {
  const G = healthGlide;
  if (!G || G.id !== e.pointerId || !G.box.isConnected) return;
  if (Math.abs(e.clientX - G.x) > 6) G.moved = true;
  const i = healthPointAt(G.box, e.clientX, e.clientY);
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
const healthWeeks = () => [3, 2, 1, 0].map(k => [...Array(7)].map((_, i) => shiftDay(TODAY, i - 6 - k * 7)));
// the week is the last seven days, so it is never empty on a Sunday morning
const healthWeek = () => {
  const d = newestBandDay();
  return [...Array(7)].map((_, i) => shiftDay(d, i - 6));
};
function rangePieces(r) {
  if (r === "W") {
    const D = healthWeek();
    return {
      g: D.map(d => [d]),
      xs: D.map((_, i) => (i + 0.5) / 7),
      end: 1,
      lines: [...Array(8)].map((_, i) => i / 7),
      words: D.map((d, i) => [(i + 0.5) / 7, DAYS_SHORT[dateOf(d).getDay()]]),
    };
  }
  if (r === "M") {
    // four whole weeks, each with its middle day under it
    const W = healthWeeks(),
      D = W.flat();
    return {
      g: D.map(d => [d]),
      xs: D.map((_, i) => (i + 0.5) / 28),
      end: 1,
      lines: [0, 0.25, 0.5, 0.75, 1],
      words: W.map((q, i) => [(i + 0.5) / 4, dateOf(q[3]).getDate() + " " + MONTHS_SHORT[dateOf(q[3]).getMonth()]]),
    };
  }
  // whole months, every month as wide as the next one. The days that are still to come stay empty, as on the graph of a day
  const n = r === "Y" ? 12 : 6,
    T = dateOf(TODAY),
    months = [...Array(n)].map((_, i) => new Date(T.getFullYear(), T.getMonth() - n + 1 + i, 1, 12)),
    at = d => {
      const c = dateOf(d),
        i = months.findIndex(m => m.getMonth() === c.getMonth());
      return (i + (c.getDate() - 1) / new Date(c.getFullYear(), c.getMonth() + 1, 0).getDate()) / n;
    },
    g = [];
  // pieces of seven days up to today
  for (let d = dstr(months[0]); d <= TODAY; d = shiftDay(d, 1)) {
    const q = g[g.length - 1];
    if (q && q.length < 7) q.push(d);
    else g.push([d]);
  }
  if (g.length > 1 && g[g.length - 1].length < 4) g[g.length - 2] = g[g.length - 2].concat(g.pop());
  return {
    g,
    xs: g.map(q => (at(q[0]) + at(q[q.length - 1])) / 2),
    end: Math.min(1, at(TODAY) + 1 / 31 / n),
    lines: [...Array(n + 1)].map((_, i) => i / n),
    words: months.map((m, i) => [(i + 0.5) / n, r === "Y" ? MONTHS_SHORT[m.getMonth()][0] : MONTHS_SHORT[m.getMonth()]]),
  };
}
// a line goes from the edge up to today
const pieceXs = (P, keep, w) => keep.map((i, j) => (j === 0 ? 0 : j === keep.length - 1 ? P.end * w : P.xs[i] * w));
// the last months as pieces, for graphs that would be too fine with 52 weeks
function monthPieces(n) {
  const T = dateOf(TODAY),
    M = [...Array(n)].map((_, i) => new Date(T.getFullYear(), T.getMonth() - n + 1 + i, 1, 12));
  return {
    g: M.map(m =>
      [...Array(new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate())].map((_, j) => shiftDay(dstr(m), j)).filter(d => d <= TODAY)
    ),
    xs: M.map((_, i) => (i + 0.5) / n),
    end: 1,
    lines: [...Array(n + 1)].map((_, i) => i / n),
    words: M.map((m, i) => [(i + 0.5) / n, n > 6 ? MONTHS_SHORT[m.getMonth()][0] : MONTHS_SHORT[m.getMonth()]]),
    months: true,
  };
}
const pieceName = (q, r) =>
  r === "months"
    ? MONTHS[dateOf(q[0]).getMonth()]
    : r === "W" || r === "M"
      ? dayName(q[0])
      : dateOf(q[0]).getDate() +
        " " +
        MONTHS_SHORT[dateOf(q[0]).getMonth()] +
        " to " +
        dateOf(q[q.length - 1]).getDate() +
        " " +
        MONTHS_SHORT[dateOf(q[q.length - 1]).getMonth()];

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
    L = healthWeek()
      .filter(d => d <= TODAY)
      .reverse()
      .map(d => row(d === TODAY ? "Today" : WEEKDAY_NAMES[dateOf(d).getDay()], [d], d));
  else if (r === "M") L = healthWeeks().map((ds, i) => row("Week " + (i + 1), ds));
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

// ---------- A measure over a week, a month, half a year or a year ----------
const linePath = P => "M" + P.map(p => twoDigits(p[0]) + " " + twoDigits(p[1])).join("L");
const strokePath = (d, colour, more) =>
  '<path d="' +
  d +
  '" fill="none" stroke="' +
  colour +
  '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ' +
  (more || "") +
  "/>";
// round numbers for the side of a graph, two to five of them
function sideMarks(a, b) {
  const step = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000, 2000].find(s => (b - a) / s <= 4.5) || 5000,
    L = [];
  for (let v = Math.ceil((a + (b - a) * 0.04) / step) * step; v < b - (b - a) * 0.02; v += step) L.push(Math.round(v * 10) / 10);
  return L;
}
// the plain rows of a page: [name, value]
const simpleRows = L => {
  const H = L.filter(Boolean)
    .map(x => '<div class="n4-li h-li"><div class="n4-m"><b>' + x[0] + "</b></div><em>" + x[1] + "</em></div>")
    .join("");
  return H ? '<div class="n4-list h-rows">' + H + "</div>" : "";
};
// The frame for every measure: the points, the scale at the side, the days below, the finger and the rows. How it looks is the measure's own:
// M.draw(points { x, y, v }, { w, h, r, end, key, y }) gives what is inside the SVG.
//   M.of(day) the number, M.show(v) how it is written, M.label over the big number, M.h height, M.pad room over and under in parts of the
//   scale, M.from and M.to a fixed scale, M.also(days) another number the scale has to hold, M.edge the graph goes from edge to edge,
//   M.calm smooths long ranges, M.mark false: no numbers at the side, M.grid false: no hairlines, M.months the ranges shown in months instead of weeks,
//   M.grows it grows through the day, so an unfinished today counts only in the week, M.foot under the graph
function measureRange(id, r, M) {
  const P = (M.months || "").split(" ").includes(r) ? monthPieces(r === "Y" ? 12 : 6) : rangePieces(r),
    w = pageGraphWidth() - (M.mark === false ? 0 : 34),
    h = M.h || 280,
    done = q => (M.grows && r !== "W" ? q.filter(d => d < TODAY) : q),
    V = P.g.map(q => bandMean(done(q), M.of)),
    keep = V.map((_, i) => i).filter(i => V[i] != null),
    L = calmed(
      keep.map(i => V[i]),
      M.calm && r !== "W" && !P.months ? (r === "Y" ? 2 : 1) : 0
    ),
    also = M.also ? keep.map(i => M.also(P.g[i])).filter(v => v != null) : [],
    lo = Math.min(...L, ...also),
    hi = Math.max(...L, ...also),
    span = hi - lo || Math.abs(hi) * 0.1 || 1,
    a = M.from != null ? (typeof M.from === "function" ? M.from(lo) : M.from) : lo - span * (M.pad ? M.pad[0] : 0.25),
    b = M.to != null ? (typeof M.to === "function" ? M.to(hi) : M.to) : hi + span * (M.pad ? M.pad[1] : 0.18),
    y = v => h - ((v - a) / (b - a)) * h,
    xs = M.edge ? pieceXs(P, keep, w) : keep.map(i => P.xs[i] * w),
    pts = keep.map((i, j) => ({ x: xs[j], y: y(L[j]), v: V[i], ds: P.g[i] })),
    marks = M.mark === false ? [] : sideMarks(a, b),
    key = id + r,
    all = bandMean(done(P.g.flat()), M.of);
  if (pts.length === 1) pts.push(Object.assign({}, pts[0], { x: Math.min(w, pts[0].x + 14) })); // the very first day
  healthGlides[key] = {
    xs: xs.map(x => x / w),
    head: j => headOf(pieceName(P.g[keep[j]], P.months ? "months" : r), M.show(V[keep[j]]), "", M.beside && M.beside(P.g[keep[j]])),
  };
  return {
    label: M.label || "Average",
    value: all == null ? "" : M.show(all),
    side: M.beside && M.beside(P.g.flat()),
    html: !keep.length
      ? ""
      : '<div class="h-plot' +
        (M.mark === false ? " h-whole" : "") +
        '">' +
        glideBox(
          key,
          graphSvg(
            w,
            h,
            (M.grid === false ? "" : hairlines(w, h, P.lines, marks.map(y))) +
              M.draw(pts, { w, h, r, y, end: P.end == null ? 1 : P.end, key: "g" + key })
          )
        ) +
        (marks.length
          ? '<div class="h-side">' +
            marks
              .map(v => '<span style="top:' + twoDigits(y(v)) + 'px">' + (M.markText ? M.markText(v) : settingNumber(v)) + "</span>")
              .join("") +
            "</div>"
          : "") +
        axisWords(P.words) +
        (M.foot || "") +
        "</div>",
    below: pieceRows(id, r, ds => {
      const v = bandMean(done(ds), M.of);
      return v == null ? "" : M.show(v);
    }),
  };
}
// a soft colour between a row of colours. stops: [value, [r, g, b]]
function mixColour(stops, v) {
  let i = stops.findIndex(s => s[0] >= v);
  if (i === 0 || v == null) return "rgb(" + stops[0][1] + ")";
  if (i < 0) return "rgb(" + stops[stops.length - 1][1] + ")";
  const a = stops[i - 1],
    b = stops[i],
    f = (v - a[0]) / (b[0] - a[0]);
  return "rgb(" + a[1].map((c, k) => Math.round(c + (b[1][k] - c) * f)) + ")";
}
// the day's own hours: how much of the day has passed, 0 to 1
const dayPart = d => (d === TODAY ? (new Date().getHours() * 60 + new Date().getMinutes()) / 1440 : 1);
const smallUnit = u => "<small>" + u + "</small>";
