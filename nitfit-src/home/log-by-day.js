// One record per day, worked out from the log (daysFromLog), and from it the graphs of Sets, Exercises, Workouts, every muscle and
// Scale weight. syncDayRecords() does it all, once per change.

const dayKindOf = dk => (/^chest/.test(dk) ? "c" : /^back/.test(dk) ? "b" : /^legs/.test(dk) ? "l" : "");
const KIND_PICTURES = {
  c: "pictures/workouts-small/chest.webp",
  b: "pictures/workouts-small/back.webp",
  l: "pictures/workouts-small/legs-front.webp",
  lB: "pictures/workouts-small/legs-back.webp",
};
const MUSCLE_KEYS = {
  Biceps: "biceps",
  Calves: "calves",
  Chest: "chest",
  Core: "abs",
  Abs: "abs",
  Forearms: "forearms",
  Glutes: "glutes",
  Hamstrings: "hams",
  Lats: "lats",
  Quads: "quads",
  "Rear delts": "reardelts",
  "Rear Delts": "reardelts",
  Shoulders: "frontdelts",
  "Front Delts": "frontdelts",
  "Side delts": "sidedelts",
  "Side Delts": "sidedelts",
  Traps: "traps",
  Triceps: "triceps",
  "Upper back": "upperback",
  "Upper Back": "upperback",
  "Upper Chest": "chest",
  "Mid Chest": "chest",
  "Lower Chest": "chest",
  "Lower Abs": "abs",
  "Upper Abs": "abs",
  Obliques: "abs",
};
const DAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
let syncedState = "";

// The log, one record per day
function trainingDays() {
  const days = {},
    T = TODAY;
  Object.values(S.sets).forEach(x => {
    if (x.w || !x.d || x.d > T) return;
    const s = S.sessions[x.sessionId];
    const r = (days[x.d] = days[x.d] || { sets: [], ses: {} });
    r.sets.push(x);
    if (s) r.ses[s.id] = s;
  });
  return days;
}

// what is worked out from the log is kept until the log changes. memo.x(key, fn): one answer per key
const memo = { e: null, n: -1, s: null, m: {} };
function makeMemo(k, fn) {
  if (memo.e !== EV || memo.n !== EV.length || memo.s !== S.sets) {
    memo.e = EV;
    memo.n = EV.length;
    memo.s = S.sets;
    memo.m = {};
  }
  const m = memo.m;
  return k in m ? m[k] : (m[k] = fn());
}

// an object whose fields are worked out the first time someone reads them
function lazyField(o, k, fn) {
  Object.defineProperty(o, k, {
    configurable: true,
    enumerable: true,
    get() {
      const v = fn();
      Object.defineProperty(o, k, { configurable: true, enumerable: true, writable: true, value: v });
      return v;
    },
  });
  return o;
}
const sessionMinutes = s => makeMemo("min" + s.id, () => sesMins(s)); // first set to last set (sesTime in workout/plan.js)
const exerciseName = id => makeMemo("nm" + id, () => (getEx(id) || {}).n || id);
const sessionName = s => s.name || (DAYS[s.dayKey] || {}).name || "Workout";

function syncDayRecords() {
  const sig =
    Object.keys(S.sets).length +
    ":" +
    Object.keys(S.sessions).length +
    ":" +
    Object.keys(S.weights).length +
    ":" +
    (EV.length ? EV[EV.length - 1].id : "");
  if (sig === syncedState) return;
  syncedState = sig;
  const D = trainingDays(),
    T = TODAY;
  // 1) training fields of each day (the steps and kcal of the sample day stay)
  Object.keys(dayRecords).forEach(d => {
    const r = dayRecords[d];
    Object.assign(r, { f: 0, s: 0, x: [], t: "", n: "", h: 0, m: 0 });
    delete r.pl;
  });
  Object.keys(D).forEach(d => {
    const r = (dayRecords[d] =
        dayRecords[d] || (DEMO ? { k: 300, kt: 1100, st: 4000, di: 2.9, el: 10 } : { k: 0, kt: 0, st: 0, di: 0, el: 0 })),
      day = D[d],
      ses = Object.values(day.ses);
    const per = {};
    day.sets.forEach(x => {
      per[x.exId] = (per[x.exId] || 0) + 1;
    });
    const main = ses.sort((a, b) => sessionSets(b.id).length - sessionSets(a.id).length)[0];
    const plan = main && main.items ? main.items.reduce((a, it) => a + (it.n || it.sets || 0), 0) : 0;
    r.s = day.sets.length;
    r.x = Object.values(per).sort((a, b) => b - a);
    r.t = main ? dayKindOf(main.dayKey || "") : "";
    r.n = main ? sessionName(main) : "";
    r.h = main ? new Date(sesTime(main).a).getHours() : 7;
    r.m = ses.reduce((a, s) => a + sessionMinutes(s, sessionSets(s.id)), 0);
    // the real Training score (rulebook T72): sets 45, exercises 25, effort 15, records 10, extra 5. The 95 cap is gone.
    const sc = brainDayScore(d);
    r.f = sc ? sc.total / 100 : plan ? Math.min(1, r.s / plan) : Math.min(1, r.s / 18);
    r.sc = sc;
  });
  // every day from his first workout to today has a record, so the ring calendar and day pages reach back that far
  if (!DEMO) {
    const ks = Object.keys(D).sort();
    if (ks.length)
      for (let d = ks[0]; d <= T; d = shiftDay(d, 1))
        if (!dayRecords[d]) dayRecords[d] = { f: 0, s: 0, x: [], t: "", n: "", h: 0, m: 0, k: 0, kt: 0, st: 0, di: 0, el: 0 };
  }
  const dk = brainQueue(T, 1)[0],
    tr = dayRecords[T];
  if (tr && !tr.s && dk && planFor(dk).length) tr.pl = { t: dayKindOf(dk), x: planFor(dk).length };
  // 2) the exercise log the muscle cards and streak read (by name, like the old sample)
  Object.keys(setsByExercise).forEach(k => delete setsByExercise[k]);
  Object.keys(musclesByExercise).forEach(k => delete musclesByExercise[k]);
  const byEx = {};
  Object.keys(D)
    .sort()
    .forEach(d =>
      D[d].sets.forEach(x => {
        const nm = exerciseName(x.exId);
        ((byEx[nm] = byEx[nm] || {})[d] = byEx[nm][d] || []).push(x);
      })
    );
  Object.keys(byEx).forEach(nm => {
    setsByExercise[nm] = Object.keys(byEx[nm])
      .sort()
      .map(d => [d, byEx[nm][d].map(x => (x.kg || 0) + "x" + x.reps).join(",")]);
    const id = byEx[nm][Object.keys(byEx[nm])[0]][0].exId,
      f = FOCUS[id] || [(getEx(id) || {}).m],
      mm = {};
    f.forEach((m, i) => {
      const k = MUSCLE_KEYS[m];
      if (k && mm[k] == null) mm[k] = i ? 0.5 : 1;
    });
    musclesByExercise[nm] = mm;
  });
  exerciseHistoryCache = null;
  weekStatsCache = null;
  // 3) the inside pages
  fillGraphPages(D);
  fillScalePage();
}

// D W M 6M Y ranges, the shape graphPageBody() draws
function niceMax(v) {
  if (v <= 4) return 4;
  const p = Math.pow(10, Math.floor(Math.log10(v))),
    m = [1, 2, 2.5, 4, 5, 8, 10].find(q => q * p >= v);
  let n = m * p;
  if (n % 2) n += 1;
  return n;
}
function barRange(kind, bars, bw, vl, xl, tips, value, extra) {
  const mx = niceMax(Math.max(1, ...bars) * 1.12);
  return Object.assign(
    { kind: "bars", label: "Total", value: fmtNumber(value), bars, max: mx, ticks: [0, mx / 2, mx], bw, vl, xl, tips },
    extra || {}
  );
}
function rangeBuckets(mon) {
  const T = TODAY,
    td = dateOf(T),
    w0 = shiftDay(T, -((td.getDay() + 7 - mon) % 7));
  const week = [...Array(7)].map((_, i) => shiftDay(w0, i));
  const month = [...Array(30)].map((_, i) => shiftDay(T, i - 29));
  const y = td.getFullYear(),
    yr = [...Array(12)].map((_, i) => y + "-" + String(i + 1).padStart(2, "0"));
  return lazyField({ T, week, month, yr }, "six", () => monthsInWeeks(6, mon));
}

// minutes as Apple writes them: 43MIN, 3HR 24MIN, 142HR
// 3H 33M, short enough to stand beside the count
const hoursMinutesHtml = m => {
  m = Math.round(m);
  const h = Math.floor(m / 60),
    r = m % 60;
  return h >= 100
    ? fmtNumber(Math.round(m / 60)) + "<small>h</small>"
    : (h ? h + "<small>h</small>" : "") + (r || !h ? (h ? " " : "") + r + "<small>m</small>" : "");
};

// per page: what a day adds (v), how the heading counts (head), the unit of a bar when you pick it (pu)
// every range and every list under a graph is made when it is first opened. Before, all 15 pages with all their
// lists were made again at each start and after each set, which was most of the wait when the app opened.
function fillGraphPage(key, unit, dayV0, headOf, opts) {
  const D = daysFromLog,
    P = HOME_PAGES[key];
  const DV = {},
    dayV = d => (d in DV ? DV[d] : (DV[d] = dayV0(d)));
  const R = {},
    o = opts || {},
    avgT = (v, u) => (o.hours && u === "hr" ? v.toFixed(1) + " hr" : o.mins ? v.toFixed(1) + " min" : v.toFixed(1));
  const sum = ds => ds.reduce((a, d) => a + dayV(d), 0),
    heads = ds => headOf(ds);
  const tm = ds => (o.hours ? { side: ["Time", hoursMinutesHtml(sum(ds))] } : {}); // the bars are time, so the time stands beside the count
  const first = Object.keys(D).reduce((a, d) => (a && a < d ? a : d), "") || TODAY,
    avg = (bars, label, u, f0, to0) => {
      // f0, to0: only days (or months) that have already happened count
      const from =
        f0 != null
          ? f0
          : Math.max(
              0,
              bars.findIndex(v => v > 0)
            );
      const b = bars.slice(from, to0);
      const v = b.length ? b.reduce((a, x) => a + x, 0) / b.length : 0;
      return { v, label, text: avgT(v, u) + " a " + (/^D/.test(label) ? "day" : /^W/.test(label) ? "week" : "month"), from };
    }; // the number says what it is, "15.7 a week"
  [0, 1].forEach(mon => {
    const B = rangeBuckets(mon),
      sfx = mon ? "_m" : "",
      T = B.T,
      td = dateOf(T);
    // D: by hour today
    const dayR = d => {
      const hb = Array(24).fill(0);
      (D[d] ? D[d].sets : []).forEach(x => {
        const h = new Date(x.ts).getHours();
        hb[h] += o.hourV ? o.hourV(x) : 1;
      });
      if (o.hourFix) o.hourFix(hb, d);
      return barRange(
        "D",
        hb,
        0.7,
        [0, 0.25, 0.5, 0.75, 1],
        [
          { x: 0, t: "12 AM" },
          { x: 0.25, t: "6 AM" },
          { x: 0.5, t: "12 PM" },
          { x: 0.75, t: "6 PM" },
        ],
        [...Array(24)].map((_, h) => hourName(h) + " to " + hourName((h + 1) % 24)),
        heads([d]),
        Object.assign(tm([d]), d === T ? {} : { label: longDayName(d) }, o.pu ? { pu: "min" } : {})
      );
    };
    if (!mon) {
      lazyField(R, "D", () => dayR(T));
      P.i.dayR = dayR;
    }
    // W
    lazyField(R, "W" + sfx, () => {
      const wv = B.week.map(d => (d > T ? 0 : dayV(d)));
      return barRange(
        "W",
        wv,
        0.7,
        [...Array(8)].map((_, i) => i / 7),
        B.week.map((d, i) => ({ x: i / 7, t: DAYS_SHORT[dateOf(d).getDay()], on: d === T })),
        B.week.map(d => DAYS_SHORT[dateOf(d).getDay()] + " " + dateOf(d).getDate() + " " + MONTHS_SHORT[dateOf(d).getMonth()]),
        heads(B.week.filter(d => d <= T)),
        Object.assign(
          tm(B.week.filter(d => d <= T)),
          {
            avg: avg(
              wv,
              "Daily average",
              "min",
              Math.max(
                0,
                B.week.findIndex(d => d >= first)
              ),
              B.week.indexOf(T) + 1
            ),
          },
          o.pu ? { pu: "min" } : {}
        )
      );
    }); // Average works on W too
    // M: the last 30 days
    lazyField(R, "M" + sfx, () => {
      const mb = B.month.map(dayV),
        five = fiveColumns(B.month);
      return barRange(
        "M",
        mb,
        0.66,
        five.vl,
        five.xl,
        B.month.map(d => DAYS_SHORT[dateOf(d).getDay()] + " " + dateOf(d).getDate() + " " + MONTHS_SHORT[dateOf(d).getMonth()]),
        heads(B.month),
        Object.assign(tm(B.month), { avg: avg(mb, "Daily average", "min") }, o.pu ? { pu: "min" } : {})
      );
    });
    // 6M: this month and the five before it, week by week
    lazyField(R, "6M" + sfx, () => {
      const G = B.six,
        wb = G.g.map(q => {
          const ds = q.filter(d => d <= T);
          const v = sum(ds);
          return o.hours ? Math.round((v / 60) * 100) / 100 : v;
        });
      return barRange(
        "6M",
        wb,
        0.66,
        G.vl,
        G.xl,
        G.g.map(q => "Week of " + dateOf(q[0]).getDate() + " " + MONTHS_SHORT[dateOf(q[0]).getMonth()]),
        heads(G.g.flat().filter(d => d <= T)),
        Object.assign(
          tm(G.g.flat().filter(d => d <= T)),
          { xs: G.xs, avg: avg(wb, "Weekly average", o.hours ? "hr" : "") },
          o.hours ? { pu: "hr" } : {}
        )
      );
    });
    if (!mon)
      lazyField(R, "Y", () => {
        const yd = m => Object.keys(D).filter(d => d.slice(0, 7) === m);
        const yb = B.yr.map(m => {
          const v = sum(yd(m));
          return o.hours ? Math.round((v / 60) * 100) / 100 : v;
        });
        return barRange(
          "Y",
          yb,
          0.62,
          [...Array(13)].map((_, i) => i / 12),
          B.yr.map((m, i) => ({ x: i / 12, t: MONTHS[i][0] })),
          B.yr.map((m, i) => MONTHS[i].slice(0, 3) + " " + td.getFullYear()),
          heads(B.yr.flatMap(yd)),
          Object.assign(
            tm(B.yr.flatMap(yd)),
            { avg: avg(yb, "Monthly average", o.hours ? "hr" : "", null, td.getMonth() + 1) },
            o.hours ? { pu: "hr" } : {}
          )
        );
      });
  });
  P.i.ranges = R;
  P.i.unit = unit;
  P.i.avgRanges = ["W", "M", "6M", "Y"];
  if (o.below) {
    P.i.below = o.below();
    P.i.dayBelow = d => o.below(d);
  }
}
const longDayName = d => DAYS_SHORT[dateOf(d).getDay()] + " " + dateOf(d).getDate() + " " + MONTHS_SHORT[dateOf(d).getMonth()];
let daysFromLog = {};
function fillGraphPages(D) {
  daysFromLog = D;
  const setsOf = d => (D[d] ? D[d].sets.length : 0),
    exOf = d => (D[d] ? new Set(D[d].sets.map(x => x.exId)).size : 0);
  const sesOf = d => (D[d] ? Object.values(D[d].ses) : []),
    minsOf = d => sesOf(d).reduce((a, s) => a + sessionMinutes(s, sessionSets(s.id)), 0);
  fillGraphPage("n4sets", "sets", setsOf, ds => ds.reduce((a, d) => a + setsOf(d), 0), { below: d => listsBelow("sets", null, d) });
  fillGraphPage("n4ex", "exercises", exOf, ds => ds.reduce((a, d) => a + exOf(d), 0), {
    below: d => listsBelow("ex", null, d),
    hourV: () => 0, // an hour's bar counts the exercises you started then, not their sets
    hourFix: (hb, d) => {
      const seen = {};
      (D[d] ? D[d].sets.slice() : [])
        .sort((a, b) => (a.ts < b.ts ? -1 : 1))
        .forEach(x => {
          if (!seen[x.exId]) {
            seen[x.exId] = 1;
            hb[new Date(x.ts).getHours()]++;
          }
        });
    },
  });
  fillGraphPage("n4workouts", "workouts", minsOf, ds => ds.reduce((a, d) => a + sesOf(d).length, 0), {
    pu: 1,
    hours: 1,
    mins: 1,
    hourV: () => 0,
    hourFix: (hb, T) =>
      sesOf(T).forEach(s => {
        hb[new Date(sesTime(s).a).getHours()] += sessionMinutes(s, sessionSets(s.id));
      }),
    below: d => listsBelow("work", null, d),
  });
  // one page for each muscle you can track: sets that hit it (main muscle 1, helper muscle half)
  const mw = x => musclesByExercise[exerciseName(x.exId)] || {},
    r1 = v => Math.round(v * 2) / 2;
  Object.keys(MUSCLE_NAMES).forEach(k => {
    const key = "n4m_" + k,
      of = d => r1(D[d] ? D[d].sets.reduce((a, x) => a + (brainSetCounts(x) ? mw(x)[k] || 0 : 0), 0) : 0); // hard sets only (T1)
    HOME_PAGES[key] = graphPage(MUSCLE_NAMES[k], "n4-k-body", "sets");
    fillGraphPage(key, "sets", of, ds => r1(ds.reduce((a, d) => a + of(d), 0)), {
      hourV: x => (brainSetCounts(x) ? mw(x)[k] || 0 : 0),
      below: d => listsBelow("mus", k, d),
    });
  });
}

// ---------- Scale weight ----------
function fillScalePage() {
  const P = HOME_PAGES.n4scale;
  const m = weightByDay(),
    T = TODAY,
    td = dateOf(T),
    mon = weekStartDay(),
    R = {};
  const keys = Object.keys(m)
      .filter(k => k <= T)
      .sort(),
    last = keys[keys.length - 1],
    lv = last ? m[last] : 0;
  const lbl =
    last === T
      ? "Today"
      : last
        ? DAYS_SHORT[dateOf(last).getDay()] + " " + dateOf(last).getDate() + " " + MONTHS_SHORT[dateOf(last).getMonth()]
        : "Today";
  const trail = vals =>
    vals.map((v, i) => {
      if (!v) return 0;
      const w = vals.slice(Math.max(0, i - 6), i + 1).filter(Boolean);
      return Math.round((w.reduce((a, b) => a + b, 0) / w.length) * 1000) / 1000;
    });
  // the scale hugs the numbers (the line used to lie flat in the middle), a soft fill
  // Average is the same button as on Sets; the line runs to today (cy: the weight before this range, where today sits, weighed today or not)
  const before = d => {
    const k = keys.filter(q => q < d).pop();
    return k ? m[k] : 0;
  };
  const mk = (bars, xl, vl, tips, from, to) => {
    const nz = bars.filter(Boolean),
      a = Math.min(...nz, nz.length ? Infinity : lv || 60),
      b = Math.max(...nz, nz.length ? -Infinity : lv || 60);
    let lo = Math.floor(a - 0.2),
      hi = Math.ceil(b + 0.2);
    if ((hi - lo) % 2) {
      if (a - lo < hi - b) lo--;
      else hi++;
    }
    return {
      kind: "bars",
      line: true,
      fill: true,
      label: lbl,
      value: lv ? lv.toFixed(1) : "--",
      fv: v => v.toFixed(1),
      bars,
      av: trail(bars),
      min: lo,
      max: hi,
      ticks: [lo, (lo + hi) / 2, hi],
      bw: 0.66,
      xl,
      vl,
      tips,
      avg: nz.length ? { v: 0, text: "", label: "Average" } : null,
      cy: { pre: before(from), to, v: lv, live: last === T },
    };
  };
  const mean = ds => {
    const v = ds.map(d => m[d]).filter(x => x != null);
    return v.length ? Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 10) / 10 : 0;
  };
  const w0 = shiftDay(T, -((td.getDay() + 7 - mon) % 7)),
    wk = [...Array(7)].map((_, i) => shiftDay(T, i - 6)); // W is the last 7 days, so a new week never starts empty
  const W = mk(
    wk.map(d => (d > T ? 0 : m[d] || 0)),
    wk.map((d, i) => ({ x: i / 7, t: DAYS_SHORT[dateOf(d).getDay()], on: d === T })),
    [...Array(8)].map((_, i) => i / 7),
    wk.map(d => DAYS_SHORT[dateOf(d).getDay()] + " " + dateOf(d).getDate() + " " + MONTHS_SHORT[dateOf(d).getMonth()]),
    wk[0],
    7
  );
  const mo = [...Array(30)].map((_, i) => shiftDay(T, i - 29));
  const M = mk(
    mo.map(d => m[d] || 0),
    fiveColumns(mo).xl,
    fiveColumns(mo).vl,
    mo.map(d => DAYS_SHORT[dateOf(d).getDay()] + " " + dateOf(d).getDate() + " " + MONTHS_SHORT[dateOf(d).getMonth()]),
    mo[0],
    30
  );
  const G = monthsInWeeks(6, mon),
    H = Object.assign(
      mk(
        G.g.map(mean),
        G.xl,
        G.vl,
        G.g.map(q => "Week of " + dateOf(q[0]).getDate() + " " + MONTHS_SHORT[dateOf(q[0]).getMonth()]),
        G.from,
        G.g.length
      ),
      { xs: G.xs, now: G.now }
    );
  const yr = [...Array(12)].map((_, i) => td.getFullYear() + "-" + String(i + 1).padStart(2, "0"));
  const Y = mk(
    yr.map(y => mean(keys.filter(k => k.slice(0, 7) === y))),
    yr.map((y, i) => ({ x: i / 12, t: MONTHS[i][0] })),
    [...Array(13)].map((_, i) => i / 12),
    yr.map((y, i) => MONTHS[i].slice(0, 3) + " " + td.getFullYear()),
    yr[0] + "-01",
    td.getMonth() + td.getDate() / new Date(td.getFullYear(), td.getMonth() + 1, 0).getDate()
  );
  Object.assign(R, { W, M, "6M": H, Y });
  ["W", "M", "6M"].forEach(k => {
    R[k + "_m"] = R[k];
  });
  P.i.ranges = R;
  scaleMonth = M;
  const B = (P.i.below = {});
  ["W", "M", "6M", "Y"].forEach(r => lazyField(B, r, () => weighInLists(r, m, wk, keys)));
  lazyField(B, "all", () => B.W);
}

// a new day: the app can stay open for days on a phone, so at midnight (or when it comes back to the front) it starts fresh,
// but never in the middle of a workout or while a sheet or the keyboard is open
function reloadOnNewDay() {
  if (
    today() === TODAY ||
    editing ||
    holdMenu ||
    cardSheet ||
    activeSession() ||
    ($("#sheet") && $("#sheet").classList.contains("on")) ||
    $("#n4cal") ||
    /^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName || "")
  )
    return;
  location.reload();
}
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") reloadOnNewDay();
});
setInterval(reloadOnNewDay, 20000);

// the big paintings know Chest and Abs only, not their parts
const BODY_MASK_OF = { "Upper Chest": "Chest", "Mid Chest": "Chest", "Lower Chest": "Chest", "Lower Abs": "Abs", "Upper Abs": "Abs" };

// His weeks, for the Streak and Strength cards: { weeks: [{ s: first day, e: last day, n: workouts }], lifts: { exercise id: on how many days }, streak }
// Made once and kept until a set is added or the day changes.
let weekStatsCache = null;
function weekStats() {
  const key = TODAY + homeSettings().wkStart + ":" + Object.keys(S.sets).length;
  if (weekStatsCache && weekStatsCache.key === key) return weekStatsCache;
  const D = trainingDays(),
    first = Object.keys(D).sort()[0] || TODAY,
    weeks = [],
    lifts = {};
  for (let ws = weekStartDate(first); ws <= TODAY; ws = addDays(ws, 7)) weeks.push({ s: ws, e: addDays(ws, 6), n: 0 });
  for (let d = weeks[0].s; d <= TODAY; d = addDays(d, 1)) {
    const W = weeks[Math.floor(daysBetween(weeks[0].s, d) / 7)],
      r = D[d];
    if (!W || !r) continue;
    W.n += Object.keys(r.ses).length;
    new Set(r.sets.filter(x => x.kg > 0).map(x => x.exId)).forEach(id => {
      lifts[id] = (lifts[id] || 0) + 1;
    });
  }
  let streak = 0;
  const need = brainStreakNeed();
  for (let i = weeks.length - 1; i >= 0; i--) {
    if (weeks[i].n >= need) streak++;
    else if (i < weeks.length - 1 && !weekHasPause(weeks[i].s)) break;
  } // a streak week = at least 5 of 6 sessions (T73)
  return (weekStatsCache = { key, weeks, lifts, streak });
}

const sampleExerciseMuscles =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';

// The history of every exercise, by its name, read once from setsByExercise
const musclesByExercise = {
  "Back squat": { quads: 1, glutes: 1 },
  "Leg press": { quads: 1, glutes: 0.5 },
  "Romanian deadlift": { hams: 1, glutes: 1 },
  "Lying leg curl": { hams: 1 },
  "Standing calf raise": { calves: 1 },
  "Incline dumbbell press": { chest: 1, frontdelts: 0.5 },
  "Flat bench press": { chest: 1, triceps: 0.5 },
  "Seated dumbbell shoulder press": { frontdelts: 1, triceps: 0.5 },
  "Cable lateral raise": { sidedelts: 1 },
  "Overhead cable triceps extension": { triceps: 1 },
  "Pull-ups": { lats: 1, biceps: 0.5 },
  "Lat pulldown": { lats: 1, biceps: 0.5 },
  "Chest-supported row": { upperback: 1, lats: 0.5, reardelts: 0.5 },
  "Face pull": { reardelts: 1, traps: 0.5 },
  "Incline dumbbell curl": { biceps: 1, forearms: 0.5 },
  "Preacher curl": { biceps: 1, forearms: 0.5 },
};
let exerciseHistoryCache = null;
function exerciseHistory() {
  if (exerciseHistoryCache) return exerciseHistoryCache;
  const day = {},
    mus7 = {},
    mus26 = {},
    best = {},
    first = {},
    nSess = {};
  const t7 = shiftDay(TODAY, -6),
    t26 = shiftDay(TODAY, -181);
  for (const name in setsByExercise)
    for (const [d, s] of setsByExercise[name]) {
      if (d > TODAY) continue;
      const sets = s.split(","),
        n = sets.length,
        kg = Math.max(...sets.map(x => +x.split("x")[0]));
      day[d] = (day[d] || 0) + n;
      nSess[name] = (nSess[name] || 0) + 1;
      if (!first[name]) first[name] = { d, kg, r: +sets[0].split("x")[1] };
      if (!best[name] || kg > best[name].kg) best[name] = { d, kg };
      const mm = musclesByExercise[name] || {};
      for (const m in mm) {
        if (d >= t7) mus7[m] = (mus7[m] || 0) + n * mm[m];
        if (d >= t26) mus26[m] = (mus26[m] || 0) + n * mm[m];
      }
    }
  const days = Object.keys(day).sort();
  let streak = 0,
    w = weekStartOf(TODAY); // first day of this week
  if (!days.some(d => d >= w)) w = shiftDay(w, -7);
  while (days.some(d => d >= w && d <= shiftDay(w, 6))) {
    streak++;
    w = shiftDay(w, -7);
  }
  exerciseHistoryCache = { day, days, mus7, mus26, best, first, nSess, streak, sets: days.reduce((a, d) => a + day[d], 0) };
  return exerciseHistoryCache;
}
const newestRecords = () => {
  const B = exerciseHistory().best;
  return Object.keys(B)
    .filter(n => B[n].kg > 0)
    .map(n => ({ n, d: B[n].d, kg: B[n].kg }))
    .sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : b.kg - a.kg));
};
