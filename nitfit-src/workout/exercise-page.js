// The page of one exercise: a graph of the heaviest weight, one point per workout, with Heaviest and Best set on top. Also his
// records of it.

const isoDate = dt => dt.getFullYear() + "-" + pad2(dt.getMonth() + 1) + "-" + pad2(dt.getDate());
const noonOf = d => new Date(d + "T12:00:00");

// History (today's sets too)
// every workout of one exercise, today's too: [{ d, sets, today }]
function workoutsOfExercise(exId) {
  const s = activeSession(),
    H = histFor(exId, s ? s.id : undefined).map(x => ({ d: x.d, sets: x.sets }));
  if (s) {
    const now = sessionSets(s.id).filter(x => x.exId === exId);
    if (now.length) H.push({ d: s.d || isoDate(new Date()), sets: now, today: 1 });
  }
  return H;
}

// two workouts of one exercise on the same day are one point and one row: all sets of that day together, so the best set
// counts. Before, the last workout of the day wrote over the others. n = how many workouts that were.
function oneRowPerDay(H) {
  const out = [];
  H.forEach(x => {
    const l = out[out.length - 1];
    if (l && l.d === x.d) {
      l.sets = l.sets.concat(x.sets);
      l.n++;
      if (x.today) l.today = x.today;
    } else out.push(Object.assign({}, x, { n: 1 }));
  });
  return out;
}

// The page of one exercise (his words: "exact kilogram I have lifted"): one point for each workout = its HEAVIEST set, a weight he really
// lifted. On a tie the set with more reps wins. Nothing here is worked out or guessed. No weight on any set (bodyweight, or his own exercise
// without kilos): the most reps. It works for every exercise in the log, also one he made himself, in the colour of the door he came through
const heaviestSet = (L, bw) => L.reduce((b, z) => ((bw ? z.reps >= b.reps : z.kg > b.kg || (z.kg === b.kg && z.reps >= b.reps)) ? z : b));
const hasNoWeights = (ex, H) => (ex || {}).eq === "bw" || !H.some(x => x.sets.some(z => z.kg > 0));
function buildExercisePage(key) {
  const m = key.match(/^n4h_(.+)__(\w+)$/);
  if (!m) return;
  const exId = m[1],
    k = m[2] === "t" ? null : m[2],
    RK = ["D", "W", "M", "6M", "Y"];
  const ex = getEx(exId) || { n: exId },
    C = k ? PAGE_COLORS[k] || KIND_COLORS[k] || AQUA : AQUA,
    T = isoDate(new Date());
  const H = oneRowPerDay(workoutsOfExercise(exId))
      .map(x => ({ d: x.d, n: x.n, sets: x.sets.map(z => ({ kg: z.kg || 0, reps: z.reps || 0 })) }))
      .filter(x => x.d <= T && x.sets.length),
    bw = hasNoWeights(ex, H),
    unit = bw ? "reps" : "kg",
    X = { bw, t: bw ? "Most reps" : "Heaviest" };
  const page = pageShell(esc(shortName(ex.n, 22)), "n4-hx3" + (k === "p" ? " n4-k-rec" : ""), "", "", "--c:" + C[0] + ";--c2:" + C[1]);
  const put = (R, below) => {
    HOME_PAGES[key] = { h: page, i: { unit, ranges: R, avgRanges: ["M", "6M", "Y"], below, def: "M", rk: RK } };
  };
  const none = t => ({
    ex: Object.assign({ sets: [], days: [] }, X),
    kind: "bars",
    line: true,
    label: X.t,
    value: "0",
    bars: [0],
    max: 10,
    ticks: [0, 5, 10],
    bw: 0.6,
    empty: t,
  });
  if (!H.length) {
    const e = none("No workouts yet");
    return put({ D: e, W: e, M: e, "6M": e, Y: e }, {});
  }
  const best = x => heaviestSet(x.sets, bw),
    val = z => (bw ? z.reps : z.kg),
    day1 = d => {
      const t = noonOf(d);
      return (
        WEEKDAY_NAMES[t.getDay()].slice(0, 3) +
        " " +
        t.getDate() +
        " " +
        MONTHS[t.getMonth()].slice(0, 3) +
        (t.getFullYear() !== new Date().getFullYear() ? " " + t.getFullYear() : "")
      );
    };
  const last = H[H.length - 1],
    cnt = x => x.sets.length + (x.sets.length === 1 ? " set" : " sets");
  // the workouts under the graph, in month groups
  const rows = list => {
    const L = list.slice().reverse().slice(0, 14),
      n = {};
    L.forEach(x => {
      const q = x.d.slice(0, 7);
      n[q] = (n[q] || 0) + x.n;
    });
    let out = "",
      mon = "";
    L.forEach(x => {
      const q = x.d.slice(0, 7),
        t = noonOf(x.d);
      if (q !== mon) {
        if (mon) out += "</div>";
        out +=
          '<h3 class="dc-mh"><b>' +
          MONTHS[t.getMonth()] +
          (t.getFullYear() !== new Date().getFullYear() ? " " + t.getFullYear() : "") +
          "</b><span>" +
          n[q] +
          (n[q] === 1 ? " workout" : " workouts") +
          '</span></h3><div class="dc-l">';
        mon = q;
      }
      out +=
        '<div class="dc-c">' +
        dateTile(x.d) +
        '<div class="dc-m"><b>' +
        setText(best(x), bw) +
        "<span> · " +
        cnt(x) +
        '</span></b></div><i class="dc-a">' +
        shortAgoText(x.d) +
        "</i></div>";
    });
    return out + (mon ? "</div>" : "");
  };
  const below = L =>
    '<h2 class="n4-sh">Workouts</h2>' +
    (L.length ? rows(L) : '<p class="hx3-no">No workouts in this time.</p>') +
    '<div style="height:calc(var(--sab) + 30px)"></div>';
  const st = bw ? 1 : 2.5,
    nice = (lo, hi) => {
      const pad = Math.max(st, (hi - lo) * 0.3);
      let a = Math.floor((lo - pad) / st) * st,
        b = Math.ceil((hi + pad) / st) * st;
      if (a < 0) a = 0;
      if (b - a < 2 * st) b = a + 2 * st;
      if (((b - a) / st) % 2) b += st;
      return [a, b];
    };
  // a range: every workout stands at its own day. at = where a day is, from 0 to 1
  const line = (L, at, o) => {
    if (!L.length) return Object.assign(none("No workouts in this time"), o);
    const B = L.map(best),
      V = B.map(val),
      av = smoothAverage(V),
      [lo, hi] = nice(Math.min(...V), Math.max(...V));
    return Object.assign(
      {
        kind: "bars",
        line: true,
        nodots: true,
        label: X.t,
        value: fmtNumber(Math.max(...V)),
        bars: V,
        xs: L.map(x => at(x.d)),
        av,
        mean: V.reduce((a, b) => a + b, 0) / V.length,
        min: lo,
        max: hi,
        ticks: [lo, (lo + hi) / 2, hi],
        bw: 0.6,
        tips: L.map(x => day1(x.d)),
        ex: Object.assign({ sets: B }, X),
        avg: L.length > 1 ? { v: 0, label: "Average", text: "" } : undefined,
      },
      o
    );
  };
  const R = {},
    bl = {},
    add = (r, L, at, o) => {
      R[r] = line(L, at, o);
      bl[r] = below(L);
    };
  // D: the last workout, set by set, as the same kind of line (Nit: "a graph, not a bar"), real kilos only
  {
    const L = last.sets,
      V = L.map(val),
      n = L.length,
      [lo, hi] = nice(Math.min(...V.filter(Boolean).concat(Math.max(...V))), Math.max(...V));
    R.D = {
      kind: "bars",
      line: true,
      nodots: true,
      label: X.t,
      value: fmtNumber(Math.max(...V)),
      bars: V,
      min: lo,
      max: hi,
      ticks: [lo, (lo + hi) / 2, hi],
      bw: 0.6,
      vl: [],
      tips: L.map((z, i) => "Set " + (i + 1)),
      ex: Object.assign({ sets: L, by: 1, j: L.lastIndexOf(best(last)) }, X),
      xl: L.map((z, i) => ({ x: (i + 0.5) / n, t: (n <= 7 ? "Set " : "") + (i + 1), c: 1 })),
    };
    bl.D = below([last]);
  }
  const wd = [...Array(7)].map((_, i) => shiftDay(T, i - 6)),
    md = [...Array(30)].map((_, i) => shiftDay(T, i - 29)),
    from = d => H.filter(x => x.d >= d);
  add("W", from(wd[0]), d => (wd.indexOf(d) + 0.5) / 7, {
    xl: wd.map((d, i) => ({ x: i / 7, t: WEEKDAY_NAMES[dateOf(d).getDay()].slice(0, 3), on: d === T })),
    vl: [...Array(8)].map((_, i) => i / 7),
    avg: undefined,
  });
  add("M", from(md[0]), d => (md.indexOf(d) + 0.5) / 30, { xl: fiveColumns(md).xl, vl: fiveColumns(md).vl });
  [
    ["6M", 6],
    ["Y", 12],
  ].forEach(([r, n]) => {
    const G = monthsInWeeks(n, weekStartDay());
    add(
      r,
      from(G.from),
      d => {
        const q = d.slice(0, 7),
          i = G.ms.indexOf(q);
        return (i + (+d.slice(8) - 0.5) / new Date(+q.slice(0, 4), +q.slice(5), 0).getDate()) / n;
      },
      { xl: G.xl, vl: G.vl }
    );
  });
  put(R, bl);
}

// Average is off each time the page of an exercise opens
ACT.openEx = el => {
  haptic();
  openPage({ kind: exercisePageKind(el.dataset.ex, toneForExercise(el)) });
};

// Records: its own page, in the day colour (teal from the Exercises page)
function recordsOf(H, bw) {
  let hv = null,
    mr = null,
    e1 = null,
    vol = null,
    ms = null,
    mrw = null,
    run = -1;
  const byR = {},
    tl = [];
  H.forEach(x => {
    let v = 0,
      rw = 0;
    x.sets.forEach(y => {
      const kg = y.kg || 0,
        r = y.reps || 0;
      if (!hv || kg > hv.kg || (kg === hv.kg && r > hv.reps)) hv = { kg, reps: r, d: x.d };
      if (!mr || r > mr.reps || (r === mr.reps && kg > mr.kg)) mr = { kg, reps: r, d: x.d };
      const e = bw ? r : estimatedMax(kg, r);
      if (!e1 || e > e1.v) e1 = { v: e, kg, reps: r, d: x.d };
      v += kg * r;
      rw += r;
      if (r >= 1 && r <= 20 && (!byR[r] || kg > byR[r].kg)) byR[r] = { kg, d: x.d };
    });
    if (!vol || v > vol.v) vol = { v, d: x.d };
    if (!ms || x.sets.length > ms.v) ms = { v: x.sets.length, d: x.d };
    if (!mrw || rw > mrw.v) mrw = { v: rw, d: x.d };
    const t = bw ? Math.max(...x.sets.map(z => z.reps)) : Math.max(...x.sets.map(z => z.kg || 0));
    if (t > run) {
      tl.push({ d: x.d, v: t, up: run < 0 ? null : t - run });
      run = t;
    }
  });
  return { hv, mr, e1, vol, ms, mrw, byR, tl };
}

const exercisePageKind = (exId, k) => "n4h_" + exId + "__" + (k || "t");
ACT.iwHist = el => {
  const s = activeSession();
  if (!s) return;
  const i = +el.dataset.i,
    it = s.items[i];
  closeSheet();
  haptic();
  openPage({ kind: exercisePageKind(it.ex, exerciseKind(s, i)) });
};
ACT.n4exd = el => {
  const nm = el.dataset.x,
    id =
      el.dataset.i ||
      (allExercises().find(x => x.n === nm) || EXERCISES.find(x => x.n.toLowerCase() === String(nm).toLowerCase()) || {}).id;
  if (!id) return;
  haptic();
  openPage({ kind: exercisePageKind(id, toneForExercise(el)) });
}; // rows give the id, so any exercise in the log opens, his own ones too

// Records: your PR and the day you set it, on a card
ACT.iwRec = el => {
  const s = activeSession();
  if (!s) return;
  const i = +el.dataset.i,
    it = s.items[i],
    ex = getEx(it.ex) || { n: it.ex },
    bw = ex.eq === "bw",
    C = KIND_COLORS[exerciseKind(s, i)] || AQUA,
    H = workoutsOfExercise(it.ex);
  let h = '<div class="iw-sheet r22" style="--c1:' + C[0] + ";--c2:" + C[1] + '">';
  if (!H.length) h += '<p class="r22-no">No PR yet. Your first workout sets it.</p>';
  else {
    const S2 = recordsOf(H, bw),
      pr = bw ? S2.mr : S2.hv,
      t = noonOf(pr.d);
    const day =
      WEEKDAY_NAMES[t.getDay()] +
      ", " +
      t.getDate() +
      " " +
      MONTHS[t.getMonth()] +
      (t.getFullYear() !== new Date().getFullYear() ? " " + t.getFullYear() : "");
    h +=
      '<div class="r21-c"><span class="r21-k">PR</span><b class="r21-v">' +
      (bw ? pr.reps + "<small> reps</small>" : fmtKg(pr.kg) + "<small> kg</small><u>×</u>" + pr.reps + "<small> reps</small>") +
      "</b>" +
      '<div class="r21-d">' +
      dateTile(pr.d) +
      "<span><b>" +
      day +
      "</b><i>" +
      daysAgoText(pr.d).replace(/^./, c => c.toUpperCase()) +
      "</i></span></div></div>";
  }
  openSheet("Records", shortName(ex.n || "", 30), h + "</div>", { ios: true, name: "iwrecs" });
};
