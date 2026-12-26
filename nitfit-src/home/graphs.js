// The graphs of the inside pages: bars or a line, the D W M 6M Y switch, the big number on top, and the finger that slides along
// them. graphPageBody() draws one from HOME_PAGES[page].i.

const ALL_RANGES = ["D", "W", "M", "6M", "Y"];
const hourAxis = v => (v >= 1000 ? v / 1000 + "k" : fmtNumber(v));

// what a graph needs before a finger can glide on it, and the marks under the finger, like the Strength graph:
// a thin line through the picked point (it stops on top of a bar), a dot on a line graph, and a grey dot on the Average line
// every column of a graph is the same width. 6M and Y are whole calendar months up to
// this one, side by side, and a week stands at its real place inside its month: g = the weeks (their days), xs = where each one stands (0 to 1),
// xl and vl = the letters and lines, now = where today is. M is 30 days in five columns of six days.
function monthsInWeeks(nm, mon) {
  const T = TODAY,
    t = dateOf(T),
    y = t.getFullYear(),
    m = t.getMonth(),
    iso = (a, b) => {
      const d = new Date(a, b, 1, 12);
      return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
    };
  const ms = [...Array(nm)].map((_, i) => iso(y, m - nm + 1 + i)),
    first = ms[0] + "-01",
    dim = k => new Date(+k.slice(0, 4), +k.slice(5), 0).getDate(),
    g = [],
    xs = [];
  for (let w = shiftDay(first, -((dateOf(first).getDay() + 7 - mon) % 7)), left = []; w <= T; w = shiftDay(w, 7)) {
    const ds = [...Array(7)].map((_, k) => shiftDay(w, k)).filter(d => d >= first),
      mid = shiftDay(w, 3);
    if (mid < first) {
      left = ds;
      continue;
    }
    const mi = Math.min(nm - 1, Math.max(0, ms.indexOf(mid.slice(0, 7)) < 0 ? nm - 1 : ms.indexOf(mid.slice(0, 7)))),
      inM = mid.slice(0, 7) === ms[mi],
      day = inM ? +mid.slice(8) : dim(ms[mi]),
      j = Math.ceil(day / 7) - 1,
      d0 = ((day - 1) % 7) + 1,
      k = Math.floor((dim(ms[mi]) - d0) / 7) + 1;
    g.push(left.concat(ds));
    xs.push((mi + (Math.min(j, k - 1) + 0.5) / k) / nm);
    left = [];
  }
  return {
    g,
    xs,
    ms,
    from: first,
    now: (nm - 1 + +T.slice(8) / dim(ms[nm - 1])) / nm,
    xl: ms.map((q, i) => ({ x: i / nm, t: MONTHS[+q.slice(5) - 1][0] })),
    vl: [...Array(nm + 1)].map((_, i) => i / nm),
  };
}
const fiveColumns = mo => ({
  vl: [0, 0.2, 0.4, 0.6, 0.8, 1],
  xl: [0, 6, 12, 18, 24].map(i => ({ x: i / 30, t: String(dateOf(mo[i]).getDate()) })),
});
const barCentre = (r, i) => (r.xs ? r.xs[i] : (i + 0.5) / r.bars.length); // the middle of bar or point i, from 0 to 1
const canGlide = r => !!(r.tips && r.kind === "bars" && r.bars.some(v => v));
function glideMarks(r, i, avgOn) {
  const n = r.bars.length,
    b0 = r.min || 0,
    top = r.max - b0,
    v = r.bars[i],
    x = (barCentre(r, i) * 100).toFixed(3) + "%",
    y = u => Math.max(0, ((u - b0) / top) * 100).toFixed(3) + "%";
  return (
    '<i class="n4-sl" style="left:' +
    x +
    ";bottom:" +
    (r.line ? "0" : y(v)) +
    '"></i>' +
    (r.line ? '<i class="n4-sd" style="left:' + x + ";bottom:" + y(v) + '"></i>' : "") +
    (r.line && avgOn && r.av && r.av[i] ? '<i class="n4-sd n4-sa" style="left:' + x + ";bottom:" + y(r.av[i]) + '"></i>' : "")
  );
}
function barGraph(r, avgOn, pick) {
  // drawn like Apple's Steps chart. Grid lines stop where the numbers start, bars have a soft
  // light top, the Average line only covers the time that has data and fades in over grey bars.
  const n = r.bars.length,
    b0 = r.min || 0,
    top = r.max - b0,
    bw = r.bw || 0.6,
    pad = r.pad == null ? 4 : r.pad;
  let h =
    '<div class="n4-ch' +
    (r.cls ? " " + r.cls : "") + // cls, tf, back, inner, bc, pad, wpx, note and vt are only used by the pages of the Body tab (body/)
    (avgOn ? " n4-avg" : "") +
    (pick != null ? " n4-gon" : "") +
    (drawStill ? " n4-still" : "") +
    '"><div class="n4-pl' +
    (canGlide(r) ? " n4-gl" : "") +
    '">';
  r.ticks.forEach(t => {
    h += '<span class="n4-hl" style="bottom:' + ((t - b0) / top) * 100 + '%"><b>' + (r.tf || hourAxis)(t) + "</b></span>";
  });
  (r.vl || []).forEach(x => {
    h += '<span class="n4-vl" style="left:' + x * 100 + '%"></span>';
  });
  if (r.back) h += r.back;
  h += '<div class="n4-bars">';
  if (r.line) h += lineGraph(r, n, b0, top, pick);
  else if (r.dots)
    r.bars.forEach((v, i) => {
      if (!v) return;
      const lo = r.lo[i],
        hi = r.hi[i];
      // weight, like Apple Health: a dot for one weigh-in, a soft capsule from lowest to highest for many
      h +=
        '<em data-i="' +
        i +
        '" class="n4-dot' +
        (i === pick ? " n4-sel" : "") +
        (r.bc ? " " + r.bc(i) : "") +
        '" style="left:' +
        barCentre(r, i) * 100 +
        "%;bottom:calc(" +
        ((lo - b0) / top) * 100 +
        "% - " +
        pad +
        "px);height:calc(" +
        ((hi - lo) / top) * 100 +
        "% + " +
        pad * 2 +
        'px)">' +
        (r.inner ? r.inner(i) : "") +
        "</em>";
    });
  else
    r.bars.forEach((v, i) => {
      if (!v) return;
      const w = (bw / n) * 100,
        l = barCentre(r, i) * 100 - w / 2;
      h +=
        '<em data-i="' +
        i +
        '" class="' +
        (i === pick ? "n4-sel" : "") +
        (r.bc ? " " + r.bc(i) : "") +
        '" style="left:' +
        (r.wpx ? "calc(" + (l + w / 2) + "% - " + r.wpx / 2 + "px);width:" + r.wpx + "px" : l + "%;width:" + w + "%") +
        ";height:" +
        Math.max(0.6, ((v - b0) / top) * 100) +
        '%">' +
        (r.inner ? r.inner(i) : "") +
        "</em>";
    });
  h += "</div>";
  if (r.avg && !r.line) {
    const f = r.avg.from || 0,
      l = (barCentre(r, f) - bw / n / 2) * 100;
    h += '<span class="n4-av" style="bottom:' + ((r.avg.v - b0) / top) * 100 + "%;left:" + l + '%"><b>' + r.avg.text + "</b></span>";
  }
  if (r.empty) h += '<div class="n4-empty">' + r.empty + "</div>";
  h += '<div class="n4-mk">' + (pick != null && !avgOn ? glideMarks(r, pick, false) : "") + "</div>";
  h += '</div><div class="n4-xl">';
  (r.xl || []).forEach(s => {
    h += '<span class="' + (s.c ? "n4-c" : "") + (s.on ? " n4-on" : "") + '" style="left:' + s.x * 100 + '%">' + s.t + "</span>";
  });
  return h + "</div></div>";
}

// smooth curve through points (Catmull-Rom as cubic curves), like the dashboard Scale weight card
function smoothPath(P) {
  // a monotone curve (Fritsch-Carlson): smooth, but it never dips below or rises above the
  // points it joins, so a flat run that then climbs looks flat and then climbs, with no fake dip
  if (P.length < 2) return P.length ? "M" + P[0][0] + " " + P[0][1] : "";
  const n = P.length,
    dx = [],
    m = [],
    t = [];
  for (let i = 0; i < n - 1; i++) {
    dx[i] = P[i + 1][0] - P[i][0];
    m[i] = dx[i] ? (P[i + 1][1] - P[i][1]) / dx[i] : 0;
  }
  t[0] = m[0];
  t[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++)
    t[i] = m[i - 1] * m[i] <= 0 ? 0 : (3 * (dx[i - 1] + dx[i])) / ((2 * dx[i] + dx[i - 1]) / m[i - 1] + (dx[i] + 2 * dx[i - 1]) / m[i]);
  let d = "M" + P[0][0].toFixed(1) + " " + P[0][1].toFixed(1);
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    d +=
      " C" +
      [P[i][0] + h, P[i][1] + t[i] * h, P[i + 1][0] - h, P[i + 1][1] - t[i + 1] * h, P[i + 1][0], P[i + 1][1]]
        .map(v => v.toFixed(1))
        .join(" ");
  }
  return d;
}

// a real line graph, no dots or rings on it ; the Average curve draws in from the left
function lineGraph(r, n, b0, top, pick) {
  const cy = r.cy,
    now = cy ? (r.now != null ? r.now : cy.to / n) * 1000 : 0,
    X = i => {
      const x = barCentre(r, i) * 1000;
      return cy ? Math.min(x, now) : x;
    },
    Y = v => (1 - (v - b0) / top) * 1000;
  const P = [],
    A = [],
    at = [];
  r.bars.forEach((v, i) => {
    if (v) {
      P.push([X(i), Y(v)]);
      at.push(i);
      if (r.av) A.push([P[P.length - 1][0], Y(r.av[i])]);
    }
  });
  // Scale weight runs to today on every range as one solid line. Over days with no weigh-in the last weight simply carries on
  if (cy && cy.v && (!at.length || at[0] > 0) && cy.pre) {
    const q = [X(0), Y(cy.pre)];
    P.unshift(q);
    if (A.length) A.unshift([q[0], A[0][1]]);
  }
  if (cy && cy.v && P.length && now - P[P.length - 1][0] > 1) {
    P.push([now, P[P.length - 1][1]]);
    if (A.length) A.push([now, A[A.length - 1][1]]);
  }
  const one = P.length === 1;
  if (one) {
    const [x, y] = P[0];
    P.unshift([Math.max(0, x - 70), y]);
  } // a single value is a short flat line
  let h = '<div class="n4-lw n4-lm"><div>';
  if (r.fill && at.length > 1)
    h +=
      '<svg class="n4-lg n4-lf" viewBox="0 0 1000 1000" preserveAspectRatio="none"><defs><linearGradient id="n4lf" x1="0" y1="' +
      Math.min(...P.map(q => q[1])).toFixed(0) +
      '" x2="0" y2="1000" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="var(--c)" stop-opacity=".28"/><stop offset="1" stop-color="var(--c)" stop-opacity="0"/></linearGradient></defs><path d="' +
      smoothPath(P) +
      " L" +
      P[P.length - 1][0] +
      " 1000 L" +
      P[0][0] +
      ' 1000 Z"/></svg>'; // soft fill under the line, like the graph in Apple's new Health app
  h +=
    '<svg class="n4-lg" viewBox="0 0 1000 1000" preserveAspectRatio="none"><path d="' +
    smoothPath(P) +
    '" vector-effect="non-scaling-stroke"/></svg></div></div>';
  if (A.length === 1) {
    A[0][0] = 0;
    A.push([1000, A[0][1]]);
  } // one workout in the range still gets its Average line
  if (A.length > 1)
    h +=
      '<div class="n4-lgav"><svg viewBox="0 0 1000 1000" preserveAspectRatio="none"><path d="' +
      smoothPath(A) +
      '" vector-effect="non-scaling-stroke"/></svg></div>';
  return h;
}
const pickedDayOf = k => (PAGE && PAGE.kind === k && PAGE.day && PAGE.day !== TODAY && HOME_PAGES[k].i.dayR ? PAGE.day : null); // D for the day you came from
const rangeData = (k, st) => {
  const R = HOME_PAGES[k].i.ranges,
    d = st.r === "D" && pickedDayOf(k);
  if (d) return HOME_PAGES[k].i.dayR(d);
  return (weekStartDay() && R[st.r + "_m"]) || R[st.r];
};

// the heading over a graph: the range's own total, or the bar or point i with its date
function graphHead(cfg, r, i, avgOn) {
  let u = r.unit === undefined ? cfg.unit : r.unit,
    lbl = r.label,
    val = r.value;
  const f = r.fv || fmtNumber;
  if (i != null) {
    lbl = r.tips[i];
    val = r.vt ? r.vt[i] : f(r.bars[i]);
    if (r.pu) u = r.pu; // Workouts bars are minutes (or hours), the heading counts workouts
  }
  if (r.ex) return exerciseGraphHead(r, i, u);
  if (u === "workouts" || u === "exercises") {
    lbl = u[0].toUpperCase() + u.slice(1) + (lbl === "Total" || lbl === "Today" ? "" : ", " + lbl);
    u = "";
  } // the long word stands small above the number
  if (val === "1" && u && /s$/.test(u)) u = u.slice(0, -1);
  const la = avgOn && r.line && r.av ? r.av.filter(Boolean).pop() : 0; // with Average on, its number stands on the right in the colour of its line
  if (la)
    return (
      '<div class="n4-hd2 n4-hda"><span>Average</span><b>' +
      f(i != null && r.av[i] ? r.av[i] : la) +
      (u ? "<small>" + u + "</small>" : "") +
      "</b></div><span>" +
      lbl +
      "</span><b>" +
      val +
      (u ? "<small>" + u + "</small>" : "") +
      "</b>"
    );
  const sd = i == null && r.side ? '<div class="n4-hd2"><span>' + r.side[0] + "</span><b>" + r.side[1] + "</b></div>" : ""; // what the bars show, when that is not what is counted
  if (cfg === HOME_PAGES.n4sleep.i) val = val.replace(/(\d+)h (\d+)m/, "$1<small>h</small> $2<small>m</small>");
  return sd + "<span>" + lbl + "</span><b>" + val + (u ? "<small>" + u + "</small>" : "") + "</b>";
}

// the head of an exercise page has two fields. Left the heaviest weight in the page's colour, right that
// whole set in white. Under a finger the left word is the day (or the set) and both show what he lifted there. Bodyweight: only the most reps.
// ex: { t: the word on the left, bw, sets, by: every point is one set, j: the set that counts }
function exerciseGraphHead(r, i, u) {
  const x = r.ex,
    j =
      i != null
        ? i
        : x.j != null
          ? x.j
          : r.bars.reduce(
              (b, v, k) => (v && (b < 0 || v > r.bars[b] || (v === r.bars[b] && x.sets[k].reps >= x.sets[b].reps)) ? k : b),
              -1
            ),
    z = x.sets[j];
  return (
    (z && !x.bw
      ? '<div class="n4-hd2 n4-hxs' +
        ((fmtNumber(z.kg) + z.reps).length > 5 ? " n4-hxl" : "") +
        '"><span>' +
        (i != null && x.by ? "This set" : "Best set") +
        "</span><b>" +
        fmtNumber(z.kg) +
        "<small>kg</small><u>×</u>" +
        z.reps +
        "</b></div>"
      : "") +
    "<span>" +
    (i != null ? r.tips[i] : x.t) +
    "</span><b>" +
    (!z
      ? "0<small>" + u + "</small>"
      : x.bw
        ? z.reps + "<small>" + (z.reps === 1 ? "rep" : "reps") + "</small>"
        : fmtNumber(z.kg) + "<small>kg</small>") +
    "</b>"
  );
}

// with Average on, an exercise page writes the average number inside the button, at the end of it: of all points, or the one under the finger
const averageButtonText = (r, on, i) => {
  const v = on && r.ex && r.av ? (i != null ? r.av[i] : r.mean) : 0;
  return "Average" + (v ? "<em>" + fmtNumber(v) + "<small>" + (r.ex.bw ? "reps" : "kg") + "</small></em>" : "");
};

// the part of an inside page under the D W M 6M Y switch
function graphPageBody(k) {
  const cfg = HOME_PAGES[k].i,
    st = graphState(k),
    r = rangeData(k, st);
  const canAvg = !!r.avg && (cfg.avgRanges || []).indexOf(st.r) >= 0;
  if (!canAvg) st.avg = false;
  if (st.avg || st.pick == null || !canGlide(r) || !r.bars[st.pick]) st.pick = null;
  let h =
    (cfg.top ? cfg.top(k, st.r) : "") +
    '<div class="n4-hd' +
    (st.pick != null ? " n4-pick" : "") +
    '">' +
    graphHead(cfg, r, st.pick, st.avg) +
    "</div>";
  h += '<div id="n4viz">' + (r.kind === "html" ? r.html : barGraph(r, st.avg, st.pick)) + (r.note || "") + "</div>";
  h +=
    '<div id="n4pill">' +
    (canAvg
      ? '<button class="n4-pill' + (st.avg ? " n4-on" : "") + '" data-a="n4avg">' + averageButtonText(r, st.avg) + "</button>"
      : r.pill !== undefined
        ? r.pill
        : !r.ex && cfg.avgRanges && cfg.avgRanges.length
          ? '<div class="n4-pill n4-off">Average</div>'
          : "") +
    "</div>";
  h +=
    '<div id="n4below">' +
    (st.r === "D" && pickedDayOf(k)
      ? cfg.dayBelow(pickedDayOf(k))
      : (cfg.below && (cfg.below[st.r] !== undefined ? cfg.below[st.r] : cfg.below.all)) || "") +
    "</div>";
  return h;
}
const rangesOf = k => (HOME_PAGES[k] && HOME_PAGES[k].i && HOME_PAGES[k].i.rk) || ALL_RANGES; // a page can have fewer ranges (Scale weight: W M 6M Y)
function rangeSwitchHtml(k) {
  const st = graphState(k),
    rk = rangesOf(k);
  if (rk.indexOf(st.r) < 0) st.r = rk[0];
  const i = rk.indexOf(st.r);
  return (
    '<div class="n4-seg" style="grid-template-columns:repeat(' +
    rk.length +
    ',1fr)"><i class="n4-th" style="width:calc((100% - 4px) / ' +
    rk.length +
    ");transform:translateX(" +
    i * 100 +
    '%)"></i>' +
    rk
      .map(
        x =>
          '<button data-a="n4r" data-r="' +
          x +
          '"' +
          (x === st.r ? ' class="on"' : "") +
          ' style="font-weight:' +
          (x === st.r ? 600 : 500) +
          '">' +
          x +
          "</button>"
      )
      .join("") +
    "</div>"
  );
}

// date axes like the Scale weight card: a tall tick at the start, the middle and
// the end, each with its label, and calm, evenly spaced small dots between them (never crowded).
function dateAxis(n) {
  const pad = "padding:0 calc(50% / " + n + ")";
  if (n < 3)
    return (
      '<div class="n4-ebt" style="' +
      pad +
      '"><i></i><span></span>' +
      (n > 1 ? "<i></i>" : "") +
      '</div><div class="n4-ebx" style="' +
      pad +
      '"><span>1st</span>' +
      (n > 1 ? "<span>" + ordinal(n) + "</span>" : "") +
      "</div>"
    );
  const m = Math.round((n - 1) / 2),
    f = m / (n - 1);
  return (
    '<div class="n4-ebt" style="' +
    pad +
    '"><i></i><span style="flex:' +
    m +
    '"></span><i></i><span style="flex:' +
    (n - 1 - m) +
    '"></span><i></i></div>' +
    '<div class="n4-ebx n4-ebx3" style="' +
    pad +
    '"><div><span>1st</span><span style="left:' +
    (f * 100).toFixed(2) +
    '%">' +
    ordinal(m + 1) +
    "</span><span>" +
    ordinal(n) +
    "</span></div></div>"
  );
}
let drawStill = false; // picking a bar redraws the graph without making it rise again
const graphStates = {}; // per page: { r: range, avg: on/off, pick: bar index }
const graphState = k => graphStates[k] || (graphStates[k] = { r: (HOME_PAGES[k].i || {}).def || "W", avg: false, pick: null });

// tap anywhere else and a picked bar or day lets go (Nit: everywhere)
document.addEventListener(
  "pointerdown",
  e => {
    const t = e.target,
      in_ = sel => !!(t.closest && t.closest(sel));
    if ((pickedCardDay.sets != null || pickedCardDay.ex != null) && !in_(".n4-dcard,.n4-wkcard")) {
      ["sets", "ex"].forEach(k => {
        if (pickedCardDay[k] != null) {
          pickedCardDay[k] = null;
          redrawDayCard(k);
        }
      });
    }
    if (pickedWorkoutDay != null && !in_(".n4-dcard,.n4-wkcard")) {
      pickedWorkoutDay = null;
      redrawWorkoutsCard();
    }
    if (pickedHour != null && !in_(".n4-mbars")) {
      const b = $(".n4-mbars");
      if (b) showHour(b, null);
      else pickedHour = null;
    }
    const k = PAGE && PAGE.kind;
    if (k && HOME_PAGES[k] && HOME_PAGES[k].i && !in_(".n4-pl") && !in_(".n4-seg")) {
      const st = graphState(k);
      if (st.pick != null) {
        st.pick = null;
        drawStill = true;
        redrawGraph();
        drawStill = false;
      }
    }
  },
  true
);

// ---------- Slide along a graph with a finger ----------
// glide a finger along any graph, the same feel as the Strength graph. The number and the date follow
// the finger live, jumping between days that have something (empty days are skipped); let go and the total comes back.
// It works with Average on too. A quick tap still picks a bar and keeps it. Up and down still scrolls the page (pan-y).
let glide = null;
function glideIndexAt(pl, r, x) {
  const rc = pl.getBoundingClientRect(),
    p = (x - rc.left) / rc.width;
  let k = -1,
    d = 1e9;
  r.bars.forEach((v, i) => {
    const q = Math.abs(barCentre(r, i) - p);
    if (v && q < d) {
      d = q;
      k = i;
    }
  });
  return k;
}
function showGlide(i) {
  const box = $("#n4in"),
    k = PAGE && PAGE.kind;
  if (!glide || !box || glide.k !== k || !HOME_PAGES[k] || !HOME_PAGES[k].i) return;
  const cfg = HOME_PAGES[k].i,
    st = graphState(k),
    r = rangeData(k, st),
    hd = $(".n4-hd", box),
    mk = $(".n4-mk", box),
    ch = $(".n4-ch", box);
  if (!hd || !mk || !ch) return;
  hd.classList.toggle("n4-pick", i != null);
  hd.innerHTML = graphHead(cfg, r, i, st.avg);
  const pb = $(".n4-pill.n4-on", box);
  if (pb && r.ex) pb.innerHTML = averageButtonText(r, true, i);
  mk.innerHTML = i != null ? glideMarks(r, i, st.avg) : "";
  ch.classList.toggle("n4-gon", i != null);
  $$(".n4-bars [data-i]", ch).forEach(b => b.classList.toggle("n4-sel", i != null && b.dataset.i === String(i)));
}
document.addEventListener("pointerdown", e => {
  const pl = e.target.closest && e.target.closest(".n4-gl"),
    k = PAGE && PAGE.kind;
  if (!pl || e.button > 0 || glide || !k || !HOME_PAGES[k] || !HOME_PAGES[k].i) return;
  const st = graphState(k),
    i = glideIndexAt(pl, rangeData(k, st), e.clientX);
  if (i < 0) return;
  glide = { id: e.pointerId, k, x: e.clientX, t: Date.now(), i, was: st.pick, moved: false };
  showGlide(i);
});
document.addEventListener("pointermove", e => {
  if (!glide || glide.id !== e.pointerId) return;
  const pl = $("#n4in .n4-gl"),
    k = PAGE && PAGE.kind;
  if (!pl || k !== glide.k) return;
  if (Math.abs(e.clientX - glide.x) > 6) glide.moved = true;
  const i = glideIndexAt(pl, rangeData(k, graphState(k)), e.clientX);
  if (i >= 0 && i !== glide.i) {
    glide.i = i;
    showGlide(i);
  }
});
const endGlide = e => {
  if (!glide || glide.id !== e.pointerId) return;
  const G = glide,
    st = HOME_PAGES[G.k] && HOME_PAGES[G.k].i ? graphState(G.k) : null;
  if (!st || !PAGE || PAGE.kind !== G.k) {
    glide = null;
    return;
  }
  if (e.type === "pointercancel")
    st.pick = G.was; // the finger was scrolling the page
  else st.pick = !G.moved && Date.now() - G.t < 350 && !st.avg && G.was !== G.i ? G.i : null; // a quick tap keeps the bar
  showGlide(st.pick);
  glide = null;
};
document.addEventListener("pointerup", endGlide);
document.addEventListener("pointercancel", endGlide);

// ---------- The pages themselves ----------
const wrapHomePage = (k, body, cls) => '<div class="n4' + (cls ? " " + cls : "") + '" data-n4="' + k + '">' + body + "</div>";

// The HTML of a page opened from the Home tab, by its name
function homePageHtml(k) {
  if (k === "n4steps")
    fillHealthPage(
      k,
      d => (dayRecords[d] || {}).st || 0,
      v => settingNumber(Math.round(v)),
      "No steps yet",
      "NitFit can't read your steps yet. When that link is built, every day fills in here by itself."
    );
  if (k === "n4sleep")
    fillHealthPage(
      k,
      sleepHours,
      v => {
        const m = Math.round(v * 60);
        return Math.floor(m / 60) + "h " + (m % 60) + "m";
      },
      "No sleep yet",
      "Link your Fitbit in Settings, under More apps to connect. After that every night fills in here by itself."
    );
  if (k.startsWith("n4h_")) buildExercisePage(k);
  if (k.startsWith("n4b_") && HOME_PAGES[k]) fillBodyPage(k);
  syncDayRecords();
  return colorPage(k, homePageUntoned(k));
}
function homePageUntoned(k) {
  if (PAGE_VIEWS[k]) return PAGE_VIEWS[k](); // Settings, Body details and their pages
  if (k === "n4score") return wrapHomePage(k, scorePageHtml(PAGE.day || TODAY), "n4-quiet"); // speed: only the ring moves, once the page has stopped sliding
  if (k === "n4weighin")
    return wrapHomePage(
      k,
      '<div class="n4-pg n4-k-weigh n4-wipg"><div class="n4-snav">' +
        backButton +
        '<div class="n4-tt">Weigh-in</div></div><div id="n4wi">' +
        weighInPageBody() +
        "</div></div>"
    );
  if (!HOME_PAGES[k]) return "";
  drawStill = true; // speed: a page slides in with its graph finished; only a change of range moves it
  const graph = rangeSwitchHtml(k) + '<div id="n4in">' + graphPageBody(k) + "</div>";
  drawStill = false;
  return wrapHomePage(k, HOME_PAGES[k].h.replace('<div id="app"></div>', graph));
}

// redraw only the part under the switch, so the switch can slide
function redrawGraph() {
  const k = PAGE && PAGE.kind,
    box = $("#n4in");
  if (!k || !box || !HOME_PAGES[k] || !HOME_PAGES[k].i) return;
  const st = graphState(k),
    seg = $("#page .n4-seg");
  if (seg) {
    $(".n4-th", seg).style.transform = "translateX(" + rangesOf(k).indexOf(st.r) * 100 + "%)";
    $$("button", seg).forEach(b => {
      b.style.fontWeight = b.dataset.r === st.r ? "600" : "500";
      b.classList.toggle("on", b.dataset.r === st.r);
    });
  }
  // Speed: the lists under the chart often stay the same when only the range or a bar changes.
  // Keep them and redraw only the chart part above them.
  const h = graphPageBody(k),
    j = h.indexOf('<div id="n4below">'),
    nb = $("#n4below", box);
  if (j > 0 && nb && box._n4b === h.slice(j)) {
    while (box.firstChild && box.firstChild !== nb) box.removeChild(box.firstChild);
    nb.insertAdjacentHTML("beforebegin", h.slice(0, j));
  } else {
    box.innerHTML = h;
    box._n4b = j > 0 ? h.slice(j) : null;
  }
  requestAnimationFrame(layStacks);
}

// Opens a page of the Home tab: data-k is its name
ACT.n4go = el => {
  const k = el.dataset.k;
  if (!PAGE && k === "n4body") return openPage({ kind: k, tone: "m" });
  if (PAGE && PAGE.kind === "n4score" && /^n4(sets|ex|workouts|m_\w+)$/.test(k)) {
    // from a day of Training score: open on that day
    const st = graphState(k),
      r0 = st.r;
    st.r = "D";
    st.pick = null;
    return openPage({ kind: k, day: PAGE.day || TODAY, _r0: r0 });
  }
  openPage({ kind: k });
};
ACT.n4r = el => {
  const k = PAGE && PAGE.kind;
  if (!k) return;
  const st = graphState(k);
  if (st.r === el.dataset.r) return;
  st.r = el.dataset.r;
  st.pick = null;
  haptic();
  redrawGraph();
};
ACT.n4avg = () => {
  const k = PAGE && PAGE.kind;
  if (!k) return;
  const st = graphState(k);
  haptic();
  // a picked bar is let go first, on a graph that stands still, so Average moves the same way as without one
  if (st.pick != null) {
    st.pick = null;
    drawStill = true;
    redrawGraph();
    drawStill = false;
  }
  st.avg = !st.avg;
  const ch = $("#n4in .n4-ch"),
    pill = $("#n4in .n4-pill");
  if (!ch || !pill) return redrawGraph();
  void ch.offsetWidth;
  ch.classList.toggle("n4-avg", st.avg);
  pill.classList.toggle("n4-on", st.avg);
  const hd = $("#n4in .n4-hd");
  if (hd) hd.innerHTML = graphHead(HOME_PAGES[k].i, rangeData(k, st), null, st.avg);
  pill.innerHTML = averageButtonText(rangeData(k, st), st.avg);
};
