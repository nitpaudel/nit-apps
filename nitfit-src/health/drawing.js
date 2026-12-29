// How the Health tab draws: smooth thin lines, soft light under them, hairlines behind them, and a finger that glides along.
// Every graph is one SVG in real pixels, so a line of 2 is 2 everywhere and nothing is stretched.

const twoDigits = v => Math.round(v * 100) / 100;
// a tab that is drawn before it is shown has no width yet; the app is never wider than 600
const healthWidth = () => Math.min(($("#main") && $("#main").clientWidth) || innerWidth, 600);
const cardGraphWidth = () => healthWidth() - 72; // a card stands 20 from the edge and its graph 16 inside of it
const pageGraphWidth = () => healthWidth() - 32;
// A card on Summary has one of the two sizes of Home: 370 high, or 180 (SMALL_CARDS in summary.js). Two small ones and the gap between them are
// as high as a big one. In a big one every graph starts at the same height and ends where what stands under it begins:
const CARD_PLOT = { hours: 220, ruler: 208, words: 182 }; // hours (axisWords), a ruler with three times (threeTimes), a row of words
const CARD_PICTURE = 144; // the round picture in a small card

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
  for (let t = 0; t < (times == null ? 1 : times); t++)
    V = V.map((v, i) => (i && i < V.length - 1 ? (V[i - 1] + 2 * v + V[i + 1]) / 4 : v));
  return V;
}

// a soft line through points that stand close together, in as few letters as there are
function smoothRun(P) {
  let d = "M" + twoDigits(P[0][0]) + " " + twoDigits(P[0][1]);
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i - 1] || P[i],
      b = P[i],
      c = P[i + 1],
      e = P[i + 2] || c;
    d +=
      (i ? "S" : "C" + twoDigits(b[0] + (c[0] - a[0]) / 6) + " " + twoDigits(b[1] + (c[1] - a[1]) / 6) + " ") +
      [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map(twoDigits).join(" ");
  }
  return d;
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
// three times under a graph, written like the dates of Scale weight on Home: a small ruler with a line at the start, the middle and the end
const threeTimes = (a, b, c) =>
  '<div class="h-three"><div class="n4-ebt"><i></i><span></span><i></i><span></span><i></i></div><div class="n4-ebx n4-ebx3"><div><span>' +
  a +
  '</span><span style="left:50%">' +
  b +
  "</span><span>" +
  c +
  "</span></div></div></div>";
const DAY_WORDS = [
  [0, "12 AM"],
  [0.25, "6 AM"],
  [0.5, "12 PM"],
  [0.75, "6 PM"],
  [1, "12 AM"],
];
const DAY_LINES = [0, 0.25, 0.5, 0.75, 1];

// layers that lie on each other and run on through the days: each is soft light with one bright line on top. Z: the lowest layer first, its
// amounts at the points P; y(amount) how high; light: how strong their light is at the right end
function layeredStreams(Z, colours, P, F, y, light) {
  const edge = k => P.map((q, i) => [q.x, y(Z.slice(0, k).reduce((a, z) => a + z[i], 0))]);
  return Z.map((z, k) => {
    if (Math.max(...z) < 0.4) return "";
    const top = edge(k + 1).map(q => [q[0], q[1] + 2]), // a little dark between two of them
      low = edge(k).reverse(),
      g = F.key + k,
      side = (id, from, to) =>
        '<linearGradient id="' +
        id +
        '" gradientUnits="userSpaceOnUse" x1="0" x2="' +
        F.w +
        '" y1="0" y2="0"><stop offset="0" stop-color="' +
        colours[k] +
        '" stop-opacity="' +
        from +
        '"/><stop offset="1" stop-color="' +
        colours[k] +
        '" stop-opacity="' +
        to +
        '"/></linearGradient>';
    return (
      side(g, light ? 0.2 : 0.04, light || 0.24) +
      side(g + "l", light ? 0.7 : 0.4, 1) +
      '<path fill="url(#' +
      g +
      ')" d="' +
      smoothLine(top) +
      "L" +
      smoothLine(low).slice(1) +
      'Z"/>' +
      strokePath(smoothLine(top), "url(#" + g + "l)", 'style="stroke-width:1.75"')
    );
  }).join("");
}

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
// Every box keeps the one it was drawn with, so a page he comes back to still reads its own days
const healthGlides = {};
let glideCount = 0;
const glideBox = (key, html) => {
  const id = "#" + ++glideCount;
  healthGlides[id] = healthGlides[key];
  delete healthGlides["#" + (glideCount - 60)];
  return '<div class="h-gl" data-g="' + id + '">' + html + '<i class="h-cur"></i></div>';
};
let healthGlide = null;
function showHealthPoint(box, i) {
  const G = healthGlides[box.dataset.g],
    hd = G && G.head && $("#n4in .n4-hd"), // At a glance has no number over the graph: it has them beside it
    cur = $(".h-cur", box);
  if (!G || (G.head && !hd)) return;
  const foot = G.foot && $(".h-foot", box.parentNode); // a small line under the graph that follows the finger too
  if (hd && box.__hd == null) {
    box.__hd = hd.innerHTML;
    if (foot) box.__ft = foot.innerHTML;
  }
  box.classList.toggle("on", i != null);
  if (hd) hd.innerHTML = i == null ? box.__hd : G.head(i);
  if (foot) foot.innerHTML = i == null ? box.__ft : G.foot(i);
  if (i == null) flowOf(box, true);
  if (i != null && G.xs) ($(".h-own", box) || cur).style.transform = "translateX(" + twoDigits(G.xs[i] * box.clientWidth) + "px)";
  $$("[data-i]", box).forEach(e => e.classList.toggle("sel", i != null && +e.dataset.i === i));
  if (G.live) G.live(i, box); // a picture that changes with the finger. i is null when he lets go
}
// A number that runs softly to where it should be, and is drawn on the way: one spring for every picture that follows a finger.
// el: what it belongs to, v: where to, from: where it stands at first, draw(number)
function runTo(el, v, from, draw) {
  const R = el.__run || (el.__run = { v: from, s: 0 });
  R.to = v;
  R.draw = draw;
  if (R.on) return;
  if (wantsNoMotion()) return draw((R.v = v));
  R.on = true;
  let last = performance.now();
  const step = now => {
    const dt = between((now - last) / 1000, 0.001, 0.032);
    last = now;
    R.s += ((R.to - R.v) * 320 - R.s * 34) * dt;
    R.v += R.s * dt;
    const near = Math.abs(R.to - R.v) < 0.002 * (1 + Math.abs(R.to)) && Math.abs(R.s) < 0.02 * (1 + Math.abs(R.to));
    if (near) {
      R.v = R.to;
      R.s = 0;
      R.on = false;
    }
    if (!el.isConnected) return (R.on = false);
    R.draw(R.v);
    if (!near) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
const healthPointAt = (box, x, cy) => {
  const G = healthGlides[box.dataset.g],
    r = box.getBoundingClientRect(),
    p = (x - r.left) / r.width;
  if (G.pick) return G.pick(x - r.left, cy - r.top, healthGlide); // a round graph finds its own point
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
  healthGlide = {
    id: e.pointerId,
    box,
    i,
    i0: i,
    dx: 0,
    x: e.clientX,
    y: e.clientY,
    t: Date.now(),
    was: box.classList.contains("on") ? box.__i : null,
  };
  showHealthPoint(box, i);
  flowOf(box);
});
// some graphs follow every small move of the finger and not only the change from one point to the next
const flowOf = (box, end) => {
  const G = healthGlides[box.dataset.g];
  if (G && G.flow) G.flow(box, end);
};
document.addEventListener("pointermove", e => {
  const G = healthGlide;
  if (!G || G.id !== e.pointerId || !G.box.isConnected) return;
  if (Math.abs(e.clientX - G.x) > 6) G.moved = true;
  G.dx = e.clientX - G.x;
  const i = healthPointAt(G.box, e.clientX, e.clientY);
  if (i !== G.i) showHealthPoint(G.box, (G.i = i));
  flowOf(G.box);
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
// A finger on a graph reads it: once it goes sideways, rests a moment or starts on a part that is only there to be read (hold), the page under
// it stands still until he lets go. A quick push up or down is still a scroll
const glideHolds = t => {
  const G = healthGlide;
  if (!G || !G.box.isConnected) return false;
  if (!G.locked) {
    const dx = Math.abs(t.clientX - G.x),
      dy = Math.abs(t.clientY - G.y),
      W = healthGlides[G.box.dataset.g],
      r = G.box.getBoundingClientRect();
    G.locked = Date.now() - G.t > 130 || dx > dy * 0.55 || !!(W && W.hold && W.hold(G.x - r.left, G.y - r.top));
  }
  return G.locked;
};
document.addEventListener("pointerup", endHealthGlide);
document.addEventListener("pointercancel", endHealthGlide);

// ---------- Days, weeks and months ----------
const plainMinutes = m => {
  m = Math.round(m);
  return (m >= 60 ? Math.floor(m / 60) + "h" : "") + (m % 60 || !m ? (m >= 60 ? " " : "") + (m % 60) + "m" : "");
};
const shortDay = d => DAYS_SHORT[dateOf(d).getDay()] + " " + dateOf(d).getDate() + " " + MONTHS_SHORT[dateOf(d).getMonth()];
const dayName = d => (d === TODAY ? "Today" : d === shiftDay(TODAY, -1) ? "Yesterday" : shortDay(d));
// A week or a month that was opened from a row: PAGE.per is "W" or "M", PAGE.at the last day of the week or the first of the month.
// Without it a week is the last seven days (never empty on a Sunday morning) and a month the last four weeks
const onHealthPage = () => !!PAGE && /^n4b_/.test(PAGE.kind || "") && !!HEALTH_PAGES[PAGE.kind.slice(4)];
const periodAt = r => (onHealthPage() && PAGE.per === r && PAGE.at) || null;
const weekUpTo = d => [...Array(7)].map((_, i) => shiftDay(d, i - 6));
const daysOfMonth = a => {
  const m = dateOf(a);
  return [...Array(new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate())].map((_, j) => shiftDay(a, j));
};
const healthWeek = () => weekUpTo(periodAt("W") || newestBandDay());
// the weeks of a month: seven days each, the last one is what is left
const healthWeeks = () => {
  const at = periodAt("M");
  if (!at) return [3, 2, 1, 0].map(k => weekUpTo(shiftDay(TODAY, -k * 7)));
  const D = daysOfMonth(at);
  return [0, 7, 14, 21, 28].map(k => D.slice(k, k + 7)).filter(q => q.length);
};
// the days of a range in the pieces its graph shows, with where each piece stands and the words under it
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
    const W = healthWeeks(),
      D = W.flat(),
      n = D.length;
    if (periodAt("M"))
      return {
        g: D.map(d => [d]),
        xs: D.map((_, i) => (i + 0.5) / n),
        end: 1,
        lines: [0, 7, 14, 21, 28].map(k => k / n).concat([1]),
        words: [1, 8, 15, 22, 29]
          .filter(k => k <= n)
          .map(k => [(k - 0.5) / n, k === 1 ? "1 " + MONTHS_SHORT[dateOf(D[0]).getMonth()] : String(k)]),
      };
    // four whole weeks, each with its middle day under it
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
function pieceRows(id, r, text, note) {
  // note: a second small line under the name
  // go: what the row opens, a day or [W or M, where it stands]
  const row = (name, ds, go) => {
    const t = text(ds.filter(d => d <= TODAY));
    return t
      ? '<button class="n4-li h-li" data-a="' +
          (Array.isArray(go) ? 'healthSpan" data-r="' + go[0] + '" data-d="' + go[1] : 'healthDay" data-d="' + go) +
          '" data-k="' +
          id +
          '"><div class="n4-m"><b>' +
          name +
          (note ? "<i>" + note(ds.filter(d => d <= TODAY)) + "</i>" : "") +
          "</b></div><em>" +
          t +
          "</em>" +
          ROW_ARROW +
          "</button>"
      : "";
  };
  let L;
  if (r === "W")
    L = healthWeek()
      .filter(d => d <= TODAY)
      .reverse()
      .map(d => row(d === TODAY ? "Today" : WEEKDAY_NAMES[dateOf(d).getDay()], [d], d));
  else if (r === "M") L = healthWeeks().map((ds, i) => row("Week " + (i + 1), ds, ["W", shiftDay(ds[0], 6)]));
  else {
    const T = dateOf(TODAY);
    L = [...Array(r === "Y" ? 12 : 6)].map((_, i) => {
      const a = dstr(new Date(T.getFullYear(), T.getMonth() - i, 1, 12));
      return row(MONTHS[dateOf(a).getMonth()], daysOfMonth(a), ["M", a]);
    });
  }
  return L.join("") ? '<div class="n4-list h-rows">' + L.join("") + "</div>" : "";
}
// A row opens its day, week or month as a page of its own, so back always goes one step: day, week, month, Summary
function openHealthSpan(el, r, more) {
  const k = "n4b_" + el.dataset.k,
    st = graphState(k),
    r0 = st.r;
  haptic();
  st.r = r;
  openPage(Object.assign({ kind: k, _r0: r0 }, more));
}
ACT.healthDay = el => openHealthSpan(el, "D", { day: el.dataset.d });
ACT.healthSpan = el => openHealthSpan(el, el.dataset.r, { per: el.dataset.r, at: el.dataset.d });
const plainRangeTap = ACT.n4r;
ACT.n4r = el => {
  if (onHealthPage() && graphState(PAGE.kind).r !== el.dataset.r) {
    // the switch always shows the newest week or month
    PAGE.per = PAGE.at = null;
    fillBandPage(PAGE.kind);
  }
  plainRangeTap(el);
};

// ---------- The day, week or month over a graph, with a step back and on ----------
const STEP_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
// what stands n steps on: the change of PAGE, or null where nothing is
function healthNeighbour(n) {
  if (!onHealthPage()) return null;
  const r = graphState(PAGE.kind).r,
    at = periodAt(r);
  if (r === "D") {
    // over days on which he didn't wear the band
    for (let i = 1; i < 9; i++) {
      const d = shiftDay(PAGE.day || newestBandDay(), n * i);
      if (bandDay(d)) return { day: d };
    }
    return null;
  }
  if (!at) return null;
  const T = dateOf(at),
    to = r === "W" ? shiftDay(at, n * 7) : dstr(new Date(T.getFullYear(), T.getMonth() + n, 1, 12)),
    ds = r === "W" ? weekUpTo(to) : daysOfMonth(to);
  return ds.some(d => d <= TODAY && bandDay(d)) ? { at: to } : null;
}
function periodStepper(r) {
  const at = periodAt(r);
  if (r !== "D" && !at) return "";
  const step = (n, w) =>
    '<button data-a="healthStep" data-n="' +
    n +
    '" aria-label="' +
    w +
    '"' +
    (healthNeighbour(n) ? "" : " disabled") +
    ">" +
    STEP_ICON +
    "</button>";
  return (
    '<div class="h-day">' +
    step(-1, "Before") +
    "<b>" +
    (r === "D"
      ? dayName(PAGE.day || newestBandDay())
      : r === "W"
        ? pieceName(weekUpTo(at), "")
        : MONTHS[dateOf(at).getMonth()] + " " + dateOf(at).getFullYear()) +
    "</b>" +
    step(1, "After") +
    "</div>"
  );
}
// The page beside this one, ready to come in. Its colours get names of their own, or it would borrow those of the page it stands beside
let sideCount = 0;
function sidePage(n) {
  const to = healthNeighbour(n),
    box = $("#n4in"),
    k = PAGE.kind,
    was = { day: PAGE.day, at: PAGE.at };
  if (!to || !box) return null;
  Object.assign(PAGE, to);
  fillBandPage(k);
  const names = new Set(),
    more = "s" + (++sideCount % 9),
    h = graphPageBody(k)
      .replace(/url\(#([\w-]+)\)/g, (_, id) => (names.add(id), "url(#" + id + more + ")"))
      .replace(/ id="([\w-]+)"/g, (t, id) => (names.has(id) ? ' id="' + id + more + '"' : t));
  Object.assign(PAGE, was);
  fillBandPage(k);
  const el = document.createElement("div");
  el.className = "h-next";
  el.innerHTML = h;
  el.style.top = box.offsetTop + "px";
  el.style.transform = "translateX(" + n * 100 + "%)";
  box.after(el);
  wakeHealthPage(el);
  return { n, el, to, box, page: PAGE };
}
let daySlide = null; // { n, el, to, box } while two pages stand side by side
const moveSlide = (S, x, how) => {
  S.box.style.transition = S.el.style.transition = how ? "transform " + how : "none";
  S.box.style.transform = x ? "translateX(" + x + "px)" : "";
  S.el.style.transform = "translateX(calc(" + S.n * 100 + "% + " + x + "px))";
};
function endSlide(S, go) {
  if (S.done) return;
  S.done = true;
  if (daySlide === S) daySlide = null;
  clearTimeout(S.timer);
  S.box.style.transition = S.box.style.transform = "";
  if (go && S.box.isConnected && PAGE === S.page) {
    Object.assign(PAGE, S.to);
    fillBandPage(PAGE.kind);
    S.box.textContent = "";
    S.box._n4b = null;
    while (S.el.firstChild) S.box.appendChild(S.el.firstChild);
  }
  S.el.remove();
}
// lets the two pages glide to their place: on to the next one, or back
function finishSlide(S, go, quick) {
  const w = S.box.clientWidth,
    ms = wantsNoMotion() ? 0 : quick ? 260 : 340;
  if (go) haptic();
  if (!ms) return endSlide(S, go);
  moveSlide(S, go ? -S.n * w : 0, ms + "ms cubic-bezier(.22,.8,.3,1)");
  S.timer = setTimeout(() => endSlide(S, go), ms + 20);
}
function healthStep(n, quick) {
  if (daySlide) endSlide(daySlide, daySlide.go);
  const S = sidePage(n);
  if (!S) return;
  daySlide = S;
  S.go = true;
  void S.el.offsetWidth;
  finishSlide(S, true, quick);
}
ACT.healthStep = el => healthStep(+el.dataset.n);

// ---------- Swipes ----------
// From the left edge a page goes back (home/score-page.js). Anywhere else on a page with a step over it, the day follows the finger: to the
// right is the day before, to the left the next one. A finger on a graph only reads it, however quick it is.
let dayDrag = null;
const EDGE = 24;
const swipesDays = () => onHealthPage() && !!$("#n4in > .h-day");
document.addEventListener(
  "touchstart",
  e => {
    dayDrag = null;
    const t = e.touches[0],
      on = q => e.target.closest && e.target.closest(q);
    if (!t || e.touches.length > 1 || t.clientX < EDGE || !swipesDays() || on(".n4-seg,.h-turn,.n4-nav,.h-gl")) return;
    dayDrag = { x: t.clientX, y: t.clientY, t: Date.now(), dx: 0 };
  },
  { passive: true }
);
document.addEventListener(
  "touchmove",
  e => {
    const D = dayDrag,
      t = e.touches[0];
    if (t && healthGlide && e.cancelable && glideHolds(t)) return e.preventDefault();
    if (!D || !t) return;
    const dx = t.clientX - D.x,
      dy = t.clientY - D.y;
    D.dx = dx;
    if (!D.on) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) return (dayDrag = null); // scrolling
      if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
      D.on = true;
      D.x += Math.sign(dx) * 10; // it starts from where it stands, without a jump
      if (daySlide) endSlide(daySlide, daySlide.go);
    }
    e.preventDefault();
    const x = t.clientX - D.x,
      n = x > 0 ? -1 : 1;
    if (!D.S || (D.S.n && D.S.n !== n)) {
      if (D.S && D.S.el) endSlide(D.S, false);
      D.S = sidePage(n) || { n, none: true };
    }
    if (D.S.none)
      $("#n4in").style.transform = "translateX(" + twoDigits(x * 0.2) + "px)"; // nothing there: it only gives a little
    else moveSlide((daySlide = D.S), x);
  },
  { passive: false }
);
const endDayDrag = e => {
  const D = dayDrag;
  dayDrag = null;
  if (!D) return;
  const quick = Date.now() - D.t < 260 && Math.abs(D.dx) > 46;
  if (!D.on) return;
  const box = $("#n4in");
  if (D.S && !D.S.none) {
    const x = D.dx * D.S.n < 0 ? Math.abs(D.dx) : 0;
    D.S.go = e.type === "touchend" && (quick || x > box.clientWidth * 0.3) && x > 0;
    finishSlide(D.S, D.S.go, quick);
  } else if (box) {
    box.style.transition = "transform .3s cubic-bezier(.22,.8,.3,1)";
    box.style.transform = "";
    setTimeout(() => (box.style.transition = ""), 320);
  }
};
document.addEventListener("touchend", endDayDrag, { passive: true });
document.addEventListener("touchcancel", endDayDrag, { passive: true });

// ---------- The pages ----------
// HEALTH_PAGES[id] = { title, day(d): the graph of one day, range(r): the graph of W M 6M Y }. Each gives { label, value, unit, side, html, below }
const HEALTH_PAGES = {};
function addHealthPage(id, P) {
  HEALTH_PAGES[id] = P;
  HOME_PAGES["n4b_" + id] = graphPage(P.title, "h-pg h-" + id, "", {
    def: "D",
    dayR: d => healthRange(id, "D", d),
    dayBelow: d => healthRange(id, "D", d).below,
    top: periodStepper,
  });
}
const healthRange = (id, r, d) => {
  const P = HEALTH_PAGES[id],
    at = d || newestBandDay();
  if (r === "D") wantBandDay(at); // an older day of his own band: its curves come when he opens it
  return Object.assign(
    { kind: "html", unit: "" },
    r !== "D" ? P.range(r) : (bandDay(at) && P.day(at)) || { label: dayName(at), value: "No numbers", html: "", below: "" } // not worn
  );
};
// Drawings that live (a mountain he can turn, a ring that runs round) put their start here by the class of their box. They start once
// they stand on a page
const HEALTH_LIVE = {};
function wakeHealthPage(root) {
  if (!root) return;
  Object.keys(HEALTH_LIVE).forEach(c =>
    $$("." + c, root).forEach(el => {
      if (el.__awake) return;
      el.__awake = true;
      HEALTH_LIVE[c](el);
    })
  );
}
// each range is worked out when it is opened
function fillBandPage(k) {
  const id = k.slice(4),
    i = HOME_PAGES[k].i;
  if (!HEALTH_PAGES[id]) return;
  requestAnimationFrame(() => wakeHealthPage($("#page")));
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
//   M.under (measureCells) something behind all the pictures, M.grows it grows through the day, so an unfinished today counts only in the week, M.foot under the graph
function measureRange(id, r, M) {
  const P = (M.months || "").split(" ").includes(r) ? monthPieces(r === "Y" ? 12 : 6) : rangePieces(r),
    w = pageGraphWidth() - (M.mark === false ? 0 : 34),
    h = M.h || 280,
    done = q => (M.grows && r !== "W" ? q.filter(d => d < TODAY) : q),
    V = P.g.map(q => bandMean(done(q), M.of)),
    keep = V.map((_, i) => i).filter(i => V[i] != null),
    L = calmed(
      keep.map(i => V[i]),
      r === "W" || M.grows ? 0 : M.calm && r === "Y" && !P.months ? 2 : 1 // a week, and everything that adds up, stands exactly as it is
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
// A measure as a page of small pictures: a week is one row of days, a month a calendar of days, longer times a picture for each month.
// M as in measureRange, but M.cell(days, number, wide, high, key) draws one picture in its own box, and M.cells gives the height of a picture
// for every range, M.cols how many stand in a row
const CELL_COLS = { W: 7, M: 7, "6M": 3, Y: 4 };
function measureCells(id, r, M) {
  const out = measureRange(id, r, Object.assign({}, M, { draw: () => "", mark: false, grid: false, months: "6M Y" })),
    long = r === "6M" || r === "Y",
    G = (long ? monthPieces(r === "Y" ? 12 : 6) : rangePieces(r)).g,
    done = q => (M.grows && long ? q.filter(d => d < TODAY) : q),
    V = G.map(q => bandMean(done(q), M.of)),
    cols = (M.cols || CELL_COLS)[r],
    w = pageGraphWidth(),
    cw = w / cols,
    ch = M.cells[r],
    word = r === "M" ? 0 : 26, // the room for the word under a picture
    top = r === "M" ? 26 : 0,
    row = ch + word + (r === "M" ? 14 : 18),
    rows = Math.ceil(G.length / cols),
    key = id + r,
    L = V.map((_, i) => i).filter(i => V[i] != null),
    mid = i => [((i % cols) + 0.5) * cw, top + Math.floor(i / cols) * row + ch / 2];
  if (!L.length) return out;
  healthGlides[key] = {
    pick: (x, y) =>
      L.reduce((a, i) => {
        const far = q => Math.hypot(mid(q)[0] - x, mid(q)[1] - y);
        return far(i) < far(a) ? i : a;
      }, L[0]),
    head: i => headOf(pieceName(G[i], long ? "months" : r), M.show(V[i]), "", M.beside && M.beside(G[i])),
  };
  const words = (x, y, t) => '<text class="h-tx" x="' + twoDigits(x) + '" y="' + twoDigits(y) + '">' + t + "</text>";
  out.html =
    '<div class="h-plot h-whole">' +
    glideBox(
      key,
      graphSvg(
        w,
        top + rows * row - (r === "M" ? 14 : 18),
        (M.under ? M.under(w, ch) : "") +
          (r === "M" ? G.slice(0, 7).map((q, i) => words((i + 0.5) * cw, 9, DAYS_SHORT[dateOf(q[0]).getDay()])) : []).join("") +
          L.map(i => {
            const [x, y] = mid(i);
            return (
              '<g data-i="' +
              i +
              '"><g transform="translate(' +
              twoDigits(x - cw / 2) +
              " " +
              twoDigits(y - ch / 2) +
              ')">' +
              (M.box ? "" : M.cell(G[i], V[i], cw, ch, "c" + key + i)) +
              "</g>" +
              (r === "M"
                ? ""
                : words(x, y + ch / 2 + 20, long ? MONTHS_SHORT[dateOf(G[i][0]).getMonth()] : DAYS_SHORT[dateOf(G[i][0]).getDay()])) +
              "</g>"
            );
          }).join("")
      ) +
        // pictures that are not drawn as lines stand over the words, each in its place
        (M.box
          ? L.map(i => {
              const [x, y] = mid(i);
              return (
                '<div class="h-cell" data-i="' +
                i +
                '" style="left:' +
                twoDigits(x) +
                "px;top:" +
                twoDigits(y) +
                'px">' +
                M.box(V[i], ch) +
                "</div>"
              );
            }).join("")
          : "")
    ) +
    "</div>";
  return out;
}
// A band that sends only the total of a day: the seven days up to it stand where the hours would be. draw([{ x, v }], how high) gives the SVG
function weekOfTotals(d, of, w, h, draw) {
  const D = weekUpTo(d),
    P = D.map((x, i) => ({ x: ((i + 0.5) / 7) * w, v: bandValue(x, of), d: x })).filter(p => p.v != null);
  return P.length ? graphSvg(w, h, draw(P, h)) + axisWords(D.map((x, i) => [(i + 0.5) / 7, DAYS_SHORT[dateOf(x).getDay()]])) : "";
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
