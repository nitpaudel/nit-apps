// =====================================================================================
// live.js (15.22): the dashboard reads the workout log.
// Before 15.22 the Home tab drew a sample world baked into dash4data.js (old day names, frozen on
// 12 Dec). Now every number on Home and inside Sets, Exercises and Workouts comes from S, the same
// log the Workout tab writes. With no real workouts yet, S holds the sample weeks from demoFill()
// (his real plan and day names), so the screens look lived in; once he logs, it is all his.
// Runs again whenever the log changes. Steps, distance and kcal still come from the sample day.
// =====================================================================================
const LV_KIND = dk => /^chest/.test(dk) ? "c" : /^back/.test(dk) ? "b" : /^legs/.test(dk) ? "l" : "";
const LV_THUMB = { c: "r4/t-schest.webp", b: "r4/t-sback.webp", l: "r4/t-slegs.webp", lB: "r4/t-slegs-b.webp" };
const LV_MUS = { Biceps: "biceps", Calves: "calves", Chest: "chest", Core: "abs", Abs: "abs", Forearms: "forearms", Glutes: "glutes", Hamstrings: "hams", Lats: "lats",
  Quads: "quads", "Rear delts": "reardelts", "Rear Delts": "reardelts", Shoulders: "frontdelts", "Front Delts": "frontdelts", "Side delts": "sidedelts", "Side Delts": "sidedelts",
  Traps: "traps", Triceps: "triceps", "Upper back": "upperback", "Upper Back": "upperback", "Upper Chest": "chest", "Mid Chest": "chest", "Lower Chest": "chest",
  "Lower Abs": "abs", "Upper Abs": "abs", Obliques: "abs" };
const LV_SAB = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], LV_MAB = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
let LV_SIG = "";
const N4PL = { n4lats: N4P.n4lats, n4sdelts: N4P.n4sdelts };

// ---------- the log, one record per day ----------
function lvDays() {
  const days = {}, T = N4REAL;
  Object.values(S.sets).forEach(x => {
    if (x.w || !x.d || x.d > T) return; const s = S.sessions[x.sessionId];
    const r = days[x.d] = days[x.d] || { sets: [], ses: {} };
    r.sets.push(x); if (s) r.ses[s.id] = s;
  });
  return days;
}
// 15.53 (speed): what is worked out from the log is kept until the log changes. LVM.x(key, fn): one answer per key
const LVM = { e: null, n: -1, s: null, m: {} };
function lvMemo(k, fn) { if (LVM.e !== EV || LVM.n !== EV.length || LVM.s !== S.sets) { LVM.e = EV; LVM.n = EV.length; LVM.s = S.sets; LVM.m = {}; } const m = LVM.m; return k in m ? m[k] : (m[k] = fn()); }
// an object whose fields are worked out the first time someone reads them
function lvLazy(o, k, fn) { Object.defineProperty(o, k, { configurable: true, enumerable: true, get() { const v = fn(); Object.defineProperty(o, k, { configurable: true, enumerable: true, writable: true, value: v }); return v; } }); return o; }
const lvMins = s => lvMemo("min" + s.id, () => sesMins(s));   // 15.39: first set to last set (sesTime in app/ui.js)
const lvExName = id => lvMemo("nm" + id, () => (getEx(id) || {}).n || id);
const lvSesName = s => s.name || (DAYS[s.dayKey] || {}).name || "Workout";

function lvSync() {
  const sig = Object.keys(S.sets).length + ":" + Object.keys(S.sessions).length + ":" + Object.keys(S.weights).length + ":" + (EV.length ? EV[EV.length - 1].id : "");
  if (sig === LV_SIG) return; LV_SIG = sig;
  const D = lvDays(), T = N4REAL;
  // 1) training fields of each day (the steps and kcal of the sample day stay)
  Object.keys(N4DAY).forEach(d => { const r = N4DAY[d]; Object.assign(r, { f: 0, s: 0, x: [], t: "", n: "", h: 0, m: 0 }); delete r.pl; });
  Object.keys(D).forEach(d => {
    const r = N4DAY[d] = N4DAY[d] || (NF_DEMO ? { k: 300, kt: 1100, st: 4000, di: 2.9, el: 10 } : { k: 0, kt: 0, st: 0, di: 0, el: 0 }), day = D[d], ses = Object.values(day.ses);
    const per = {}; day.sets.forEach(x => { per[x.exId] = (per[x.exId] || 0) + 1; });
    const main = ses.sort((a, b) => sessionSets(b.id).length - sessionSets(a.id).length)[0];
    const plan = main && main.items ? main.items.reduce((a, it) => a + (it.n || it.sets || 0), 0) : 0;
    r.s = day.sets.length; r.x = Object.values(per).sort((a, b) => b - a);
    r.t = main ? LV_KIND(main.dayKey || "") : ""; r.n = main ? lvSesName(main) : "";
    r.h = main ? new Date(sesTime(main).a).getHours() : 7; r.m = ses.reduce((a, s) => a + lvMins(s, sessionSets(s.id)), 0);
    // 15.32: the real Training score (rulebook T72): sets 45, exercises 25, effort 15, records 10, extra 5. The 95 cap is gone.
    const sc = typeof brainDayScore === "function" ? brainDayScore(d) : null;
    r.f = sc ? sc.total / 100 : (plan ? Math.min(1, r.s / plan) : Math.min(1, r.s / 18)); r.sc = sc;
  });
  // 15.29: every day from his first workout to today has a record, so the ring calendar and day pages reach back that far
  if (!NF_DEMO) { const ks = Object.keys(D).sort(); if (ks.length) for (let d = ks[0]; d <= T; d = n4add(d, 1)) if (!N4DAY[d]) N4DAY[d] = { f: 0, s: 0, x: [], t: "", n: "", h: 0, m: 0, k: 0, kt: 0, st: 0, di: 0, el: 0 }; }
  const dk = typeof brainQueue === "function" ? brainQueue(T, 1)[0] : dayKeyFor(T), tr = N4DAY[T];
  if (tr && !tr.s && dk && planFor(dk).length) tr.pl = { t: LV_KIND(dk), x: planFor(dk).length };
  // 2) the exercise log the muscle cards and streak read (by name, like the old sample)
  Object.keys(N4XH).forEach(k => delete N4XH[k]); Object.keys(N4XMUS).forEach(k => delete N4XMUS[k]);
  const byEx = {};
  Object.keys(D).sort().forEach(d => D[d].sets.forEach(x => { const nm = lvExName(x.exId); ((byEx[nm] = byEx[nm] || {})[d] = byEx[nm][d] || []).push(x); }));
  Object.keys(byEx).forEach(nm => {
    N4XH[nm] = Object.keys(byEx[nm]).sort().map(d => [d, byEx[nm][d].map(x => (x.kg || 0) + "x" + x.reps).join(",")]);
    const id = byEx[nm][Object.keys(byEx[nm])[0]][0].exId, f = (typeof FOCUS !== "undefined" && FOCUS[id]) || [(getEx(id) || {}).m], mm = {};
    f.forEach((m, i) => { const k = LV_MUS[m]; if (k && mm[k] == null) mm[k] = i ? .5 : 1; }); N4XMUS[nm] = mm;
  });
  N4XN.length = 0; Object.keys(N4XH).forEach(k => N4XN.push(k));
  Object.keys(N4P).forEach(k => { if (/^n4x\d/.test(k)) delete N4P[k]; });
  N4HIST = null; W5D = null;
  // 3) the inside pages
  lvPages(D); lvScale();
}

// ---------- D W M 6M Y ranges, the shape n4inner() draws ----------
function lvNice(v) { if (v <= 4) return 4; const p = Math.pow(10, Math.floor(Math.log10(v))), m = [1, 2, 2.5, 4, 5, 8, 10].find(q => q * p >= v); let n = m * p; if (n % 2) n += 1; return n; }
function lvRange(kind, bars, bw, vl, xl, tips, value, extra) {
  const mx = lvNice(Math.max(1, ...bars) * 1.12);
  return Object.assign({ kind: "bars", label: "Total", value: n4fmt(value), bars, max: mx, ticks: [0, mx / 2, mx], bw, vl, xl, tips }, extra || {});
}
function lvBuckets(mon) {
  const T = N4REAL, td = n4dt(T), w0 = n4add(T, -((td.getDay() + 7 - mon) % 7));
  const week = [...Array(7)].map((_, i) => n4add(w0, i));
  const month = [...Array(30)].map((_, i) => n4add(T, i - 29));
  const y = td.getFullYear(), yr = [...Array(12)].map((_, i) => y + "-" + String(i + 1).padStart(2, "0"));
  return lvLazy({ T, week, month, yr }, "six", () => n4months(6, mon));
}
// minutes as Apple writes them: 43MIN, 3HR 24MIN, 142HR
// 15.49: 3H 33M, short enough to stand beside the count
const n4hm = m => { m = Math.round(m); const h = Math.floor(m / 60), r = m % 60; return h >= 100 ? n4fmt(Math.round(m / 60)) + "<small>h</small>" : (h ? h + "<small>h</small>" : "") + (r || !h ? (h ? " " : "") + r + "<small>m</small>" : ""); };
// per page: what a day adds (v), how the heading counts (head), the unit of a bar when you pick it (pu)
// 15.53 (speed): every range and every list under a graph is made when it is first opened. Before, all 15 pages with all their
// lists were made again at each start and after each set, which was most of the wait when the app opened.
function lvPage(key, unit, dayV0, headOf, opts) {
  const D = LV_D, P = N4P[key]; if (!P || !P.i) return;
  const DV = {}, dayV = d => d in DV ? DV[d] : (DV[d] = dayV0(d));
  const R = {}, o = opts || {}, avgT = (v, u) => (o.hours && u === "hr" ? v.toFixed(1) + " hr" : o.mins ? v.toFixed(1) + " min" : v.toFixed(1));
  const sum = ds => ds.reduce((a, d) => a + dayV(d), 0), heads = ds => headOf(ds);
  const tm = ds => o.hours ? { side: ["Time", n4hm(sum(ds))] } : {};   // 15.46: the bars are time, so the time stands beside the count
  const first = Object.keys(D).reduce((a, d) => a && a < d ? a : d, "") || N4REAL, avg = (bars, label, u, f0, to0) => {   // f0, to0: only days (or months) that have already happened count
     const from = f0 != null ? f0 : Math.max(0, bars.findIndex(v => v > 0)); const b = bars.slice(from, to0); const v = b.length ? b.reduce((a, x) => a + x, 0) / b.length : 0; return { v, label, text: avgT(v, u) + " a " + (/^D/.test(label) ? "day" : /^W/.test(label) ? "week" : "month"), from }; };   // 15.52: the number says what it is, "15.7 a week"
  [0, 1].forEach(mon => {
    const B = lvBuckets(mon), sfx = mon ? "_m" : "", T = B.T, td = n4dt(T);
    // D: by hour today
    const dayR = d => { const hb = Array(24).fill(0); (D[d] ? D[d].sets : []).forEach(x => { const h = new Date(x.ts).getHours(); hb[h] += o.hourV ? o.hourV(x) : 1; });
      if (o.hourFix) o.hourFix(hb, d);
      return lvRange("D", hb, .7, [0, .25, .5, .75, 1], [{ x: 0, t: "12 AM" }, { x: .25, t: "6 AM" }, { x: .5, t: "12 PM" }, { x: .75, t: "6 PM" }],
      [...Array(24)].map((_, h) => n4hr(h) + " to " + n4hr((h + 1) % 24)), heads([d]), Object.assign(tm([d]), d === T ? {} : { label: lvDay(d) }, o.pu ? { pu: "min" } : {})); };
    if (!mon) { lvLazy(R, "D", () => dayR(T)); P.i.dayR = dayR; }
    // W
    lvLazy(R, "W" + sfx, () => { const wv = B.week.map(d => d > T ? 0 : dayV(d));
    return lvRange("W", wv, .7, [...Array(8)].map((_, i) => i / 7),
      B.week.map((d, i) => ({ x: i / 7, t: LV_SAB[n4dt(d).getDay()], on: d === T })), B.week.map(d => LV_SAB[n4dt(d).getDay()] + " " + n4dt(d).getDate() + " " + LV_MAB[n4dt(d).getMonth()]),
      heads(B.week.filter(d => d <= T)),
      Object.assign(tm(B.week.filter(d => d <= T)), { avg: avg(wv, "Daily average", "min", Math.max(0, B.week.findIndex(d => d >= first)), B.week.indexOf(T) + 1) }, o.pu ? { pu: "min" } : {})); });   // 15.37: Average works on W too
    // M: the last 30 days
    lvLazy(R, "M" + sfx, () => { const mb = B.month.map(dayV), five = n4five(B.month);
    return lvRange("M", mb, .66, five.vl, five.xl,
      B.month.map(d => LV_SAB[n4dt(d).getDay()] + " " + n4dt(d).getDate() + " " + LV_MAB[n4dt(d).getMonth()]), heads(B.month),
      Object.assign(tm(B.month), { avg: avg(mb, "Daily average", "min") }, o.pu ? { pu: "min" } : {})); });
    // 6M: this month and the five before it, week by week
    lvLazy(R, "6M" + sfx, () => { const G = B.six, wb = G.g.map(q => { const ds = q.filter(d => d <= T); const v = sum(ds); return o.hours ? Math.round(v / 60 * 100) / 100 : v; });
    return lvRange("6M", wb, .66, G.vl, G.xl,
      G.g.map(q => "Week of " + n4dt(q[0]).getDate() + " " + LV_MAB[n4dt(q[0]).getMonth()]), heads(G.g.flat().filter(d => d <= T)),
      Object.assign(tm(G.g.flat().filter(d => d <= T)), { xs: G.xs, avg: avg(wb, "Weekly average", o.hours ? "hr" : "") }, o.hours ? { pu: "hr" } : {})); });
    if (!mon) lvLazy(R, "Y", () => {
      const yd = m => Object.keys(D).filter(d => d.slice(0, 7) === m);
      const yb = B.yr.map(m => { const v = sum(yd(m)); return o.hours ? Math.round(v / 60 * 100) / 100 : v; });
      return lvRange("Y", yb, .62, [...Array(13)].map((_, i) => i / 12), B.yr.map((m, i) => ({ x: i / 12, t: N4MON[i][0] })), B.yr.map((m, i) => N4MON[i].slice(0, 3) + " " + td.getFullYear()),
        heads(B.yr.flatMap(yd)), Object.assign(tm(B.yr.flatMap(yd)), { avg: avg(yb, "Monthly average", o.hours ? "hr" : "", null, td.getMonth() + 1) }, o.hours ? { pu: "hr" } : {}));
    });
  });
  P.i.ranges = R; P.i.unit = unit; P.i.avgRanges = ["W", "M", "6M", "Y"];
  if (o.below) { P.i.below = o.below(); P.i.dayBelow = d => o.below(d); }
}
const lvDay = d => LV_SAB[n4dt(d).getDay()] + " " + n4dt(d).getDate() + " " + LV_MAB[n4dt(d).getMonth()];
let LV_D = {};
function lvPages(D) {
  LV_D = D;
  const setsOf = d => D[d] ? D[d].sets.length : 0, exOf = d => D[d] ? new Set(D[d].sets.map(x => x.exId)).size : 0;
  const sesOf = d => D[d] ? Object.values(D[d].ses) : [], minsOf = d => sesOf(d).reduce((a, s) => a + lvMins(s, sessionSets(s.id)), 0);
  lvPage("n4sets", "sets", setsOf, ds => ds.reduce((a, d) => a + setsOf(d), 0), { below: d => lvBelow("sets", null, d) });
  lvPage("n4ex", "exercises", exOf, ds => ds.reduce((a, d) => a + exOf(d), 0), { below: d => lvBelow("ex", null, d), hourV: () => 0,   // 15.39: an hour's bar counts the exercises you started then, not their sets
    hourFix: (hb, d) => { const seen = {}; (D[d] ? D[d].sets.slice() : []).sort((a, b) => a.ts < b.ts ? -1 : 1).forEach(x => { if (!seen[x.exId]) { seen[x.exId] = 1; hb[new Date(x.ts).getHours()]++; } }); } });
  lvPage("n4workouts", "workouts", minsOf, ds => ds.reduce((a, d) => a + sesOf(d).length, 0),
    { pu: 1, hours: 1, mins: 1, hourV: () => 0, hourFix: (hb, T) => sesOf(T).forEach(s => { hb[new Date(sesTime(s).a).getHours()] += lvMins(s, sessionSets(s.id)); }), below: d => lvBelow("work", null, d) });
  // one page for each muscle you can track: sets that hit it (main muscle 1, helper muscle half)
  const mw = x => (N4XMUS[lvExName(x.exId)] || {}), r1 = v => Math.round(v * 2) / 2;
  Object.keys(N4MUS).forEach(k => {
    const key = "n4m_" + k, of = d => r1(D[d] ? D[d].sets.reduce((a, x) => a + (brainSetCounts(x) ? (mw(x)[k] || 0) : 0), 0) : 0);   // 15.32: hard sets only (T1)
    N4P[key] = { h: N4PL.n4lats.h.replace("<h1>Lats</h1>", "<h1>" + N4MUS[k] + "</h1>"), c: N4PL.n4lats.c, i: { unit: "sets", def: "W" } };
    lvPage(key, "sets", of, ds => r1(ds.reduce((a, d) => a + of(d), 0)), { hourV: x => brainSetCounts(x) ? (mw(x)[k] || 0) : 0, below: d => lvBelow("mus", k, d) });
  });
}

// ---------- the lists under the graph: what you did in that range ----------
const LV_RCH = '<svg class="n4-rch" viewBox="0 0 8 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 1.5l5 5-5 5"/></svg>';
function lvRangeDays(r) {
  const T = N4REAL, td = n4dt(T), mon = n4wsd();
  if (r === "D") return [T];
  if (r === "W") { const w0 = n4add(T, -((td.getDay() + 7 - mon) % 7)); return [...Array(7)].map((_, i) => n4add(w0, i)).filter(d => d <= T); }
  if (r === "M") return [...Array(30)].map((_, i) => n4add(T, i - 29));
  if (r === "6M") { return n4months(6, mon).g.flat().filter(d => d <= T); }   // the same six months as the graph
  return Object.keys(LV_D).filter(d => d.slice(0, 4) === T.slice(0, 4));
}
const LV_TITLE = { D: "Today", W: "This week", M: "Last 30 days", "6M": "Last 6 months", Y: "This year" };
// 15.40 (Nit, 24 Dec): a workout row says the weekday, the picture already shows the muscles. Two on one day also show when they started
const lvClock = ts => { const t = new Date(ts), h = t.getHours(); return (h % 12 || 12) + ":" + String(t.getMinutes()).padStart(2, "0") + (h < 12 ? " AM" : " PM"); };
function lvSesRow(s) {
  const sets = sessionSets(s.id).filter(x => !x.w), k = LV_KIND(s.dayKey || ""), th = k === "l" && /B$/.test(s.dayKey) ? LV_THUMB.lB : LV_THUMB[k] || LV_THUMB.c, d = n4dt(s.d), two = LV_D[s.d] && Object.keys(LV_D[s.d].ses).length > 1;
  return '<button class="n4-li n4-th" data-a="wlogOpen" data-id="' + esc(s.id) + '"><span class="n4-tm"><img decoding="sync" src="' + th + '" alt=""></span><div class="n4-m"><b>' + N4WD[d.getDay()] + "</b><span>"
    + d.getDate() + " " + LV_MAB[d.getMonth()] + (two ? ", " + lvClock(sesTime(s).a) : "") + ", " + lvMins(s, sets) + " min</span></div><em>" + sets.length + (sets.length === 1 ? " set" : " sets") + "</em>" + LV_RCH + "</button>";
}
function lvExRows(ds, cap, mus) {
  const per = {}, ses = {};
  ds.forEach(d => (LV_D[d] ? LV_D[d].sets : []).forEach(x => { if (mus && !(N4XMUS[lvExName(x.exId)] || {})[mus]) return; per[x.exId] = (per[x.exId] || 0) + 1; const s = S.sessions[x.sessionId]; if (s) (ses[x.exId] = ses[x.exId] || new Set()).add(lvSesName(s)); }));
  return Object.keys(per).sort((a, b) => per[b] - per[a]).slice(0, cap || 40).map(id => {
    const nm = lvExName(id), wh = [...(ses[id] || [])].sort().join(", ");
    return '<a data-a="n4exd" data-i="' + esc(id) + '" data-x="' + esc(nm) + '" class="n4-li n4-th"><span class="n4-tm"><img decoding="sync" loading="lazy" src="' + exThumbSrc(id) + '" alt=""></span><div class="n4-m"><b>' + esc(nm) + "</b><span>" + esc(wh) + "</span></div><em>"
      + per[id] + (per[id] === 1 ? " set" : " sets") + "</em>" + LV_RCH + "</a>";
  }).join("");
}
const lvSes = ds => { const all = []; ds.forEach(d => { if (LV_D[d]) Object.values(LV_D[d].ses).forEach(s => all.push(s)); }); return all.sort((a, b) => a.startTs < b.startTs ? 1 : -1); };
const lvSesRows = ds => lvSes(ds).reverse().map(lvSesRow).join("");   // 15.49 (Nit): D and W run like the graph, Sunday on top and the newest day at the bottom
// 15.37 (Nit, 23 Dec): 6M and Y show one row per month; a tap opens that month's workouts on their own page
const lvPl = (n, w) => n4fmt(n) + " " + w + (n === 1 ? "" : "s");
function lvMonSum(ses) {
  let sets = 0, min = 0; ses.forEach(s => { const x = sessionSets(s.id); sets += x.filter(z => !z.w).length; min += lvMins(s, x); });
  return { n: ses.length, sets, time: min < 60 ? min + " min" : Math.round(min / 60) + " hr" };
}
const lvMonName = m => N4MON[+m.slice(5) - 1] + (m.slice(0, 4) === N4REAL.slice(0, 4) ? "" : " " + m.slice(0, 4));
function lvMonRows(ds, kind, r) {
  const by = {}; lvSes(ds).forEach(s => { const m = s.d.slice(0, 7); (by[m] = by[m] || []).push(s); });
  return Object.keys(by).sort().reverse().map(m => {
    const x = lvMonSum(by[m]), w = kind === "work", a = lvPl(x.n, "workout"), b = lvPl(x.sets, "set");
    return '<button class="n4-li n4-mr" data-a="lvMon" data-m="' + m + '" data-r="' + r + '" data-w="' + (w ? 1 : 0) + '"><div class="n4-m"><b>' + lvMonName(m) + "</b><span>" + (w ? b : a) + ", " + x.time + "</span></div><em>" + (w ? a : b) + "</em>" + LV_RCH + "</button>";
  }).join("");
}
ACT.lvMon = el => { haptic(); openPage({ kind: "n4mon", m: el.dataset.m, r: el.dataset.r, w: +el.dataset.w }); };
// 15.39 (Nit, 23 Dec): M shows Week 1 to Week 4 the same way. The graph has 30 days, so the two oldest weeks have 8 days and
// the two newest 7: every day of the graph is in exactly one week. A tap opens that week.
const lvWeeks = () => { const d = lvRangeDays("M"); return [d.slice(0, 8), d.slice(8, 16), d.slice(16, 23), d.slice(23)]; };
function lvSpan(ds) { const a = n4dt(ds[0]), b = n4dt(ds[ds.length - 1]), m = x => " " + LV_MAB[x.getMonth()]; return a.getDate() + (a.getMonth() === b.getMonth() ? "" : m(a)) + " to " + b.getDate() + m(b); }
function lvWeekRows(kind) {
  const W = lvWeeks().map(ds => ({ ds, ses: lvSes(ds) })), w = kind === "work"; if (!W.some(x => x.ses.length)) return "";
  return W.map(({ ds, ses }, i) => {
    const x = lvMonSum(ses), a = lvPl(x.n, "workout"), b = lvPl(x.sets, "set"), t = '<div class="n4-m"><b>Week ' + (i + 1) + "</b><span>" + lvSpan(ds) + (x.n ? ", " + (w ? b : a) : "") + "</span></div><em>" + (w ? a : b) + "</em>";
    return x.n ? '<button class="n4-li n4-mr" data-a="lvWeek" data-i="' + i + '" data-w="' + (w ? 1 : 0) + '">' + t + LV_RCH + "</button>" : '<div class="n4-li n4-mr n4-wk0">' + t + '<i class="n4-rch"></i></div>';
  }).join("");
}
ACT.lvWeek = el => { haptic(); openPage({ kind: "n4mon", wk: +el.dataset.i, w: +el.dataset.w }); };
N4V.n4mon = () => {
  const p = PAGE.w ? "n4workouts" : "n4sets", wk = PAGE.wk != null, ds = wk ? lvWeeks()[PAGE.wk] : lvRangeDays(PAGE.r).filter(d => d.slice(0, 7) === PAGE.m), ses = wk ? lvSes(ds).reverse() : lvSes(ds), x = lvMonSum(ses);
  const v = PAGE.w ? [x.n, "workout"] : [x.sets, "set"];
  return n4wrap(p, N4P[p].h.replace(/<h1>[^<]*<\/h1>/, "<h1>" + (wk ? "Week " + (PAGE.wk + 1) : N4MON[+PAGE.m.slice(5) - 1] + " " + PAGE.m.slice(0, 4)) + "</h1>").replace('<div id="app"></div>',
    '<div class="n4-hd"><span>' + (PAGE.w ? "Workouts" + (wk ? ", " + lvSpan(ds) : "") : wk ? lvSpan(ds) : "Total") + "</span><b>" + n4fmt(v[0]) + (PAGE.w ? "" : "<small>" + v[1] + (v[0] === 1 ? "" : "s") + "</small>") + "</b></div>"
    + '<h2 class="n4-sh">Workouts</h2><div class="n4-list">' + (ses.map(lvSesRow).join("") || '<p class="n4-none">Nothing logged in this time.</p>') + '</div><div style="height:50px"></div>'));
};
// going back from a month or a workout lands on the same row you left, not at the top
{ const back = k => /^n4(sets|ex|workouts|mon|scale|wgrp|m_\w+)$/.test(k || "");
  const _op = openPage; openPage = function () { if (PAGE && back(PAGE.kind)) PAGE._y = $("#page").scrollTop; return _op.apply(this, arguments); };
  const _pb = ACT.pageBack; ACT.pageBack = function () { const r = _pb.apply(this, arguments), pg = $("#page");
    if (PAGE && PAGE._y && back(PAGE.kind)) { pg.querySelectorAll(".n4-list").forEach(l => { l.style.contentVisibility = "visible"; }); pg.scrollTop = PAGE._y; } return r; }; }
function lvBelow(kind, mus, day) {   // day: only the D list, for that day
  const out = {}, make = r => {
    const ds = day ? [day] : lvRangeDays(r), t = day && day !== N4REAL ? lvDay(day) : LV_TITLE[r], ses = r === "Y" || r === "6M" ? lvMonRows(ds, kind, r) : r === "M" ? lvWeekRows(kind) : lvSesRows(ds), ex = lvExRows(ds, 200, mus);
    const none = '<p class="n4-none">' + (r === "D" ? "Nothing logged yet today." : "Nothing logged in this time.") + "</p>";
    if (!NF_DEMO && !ses && !ex) return kind === "mus" && /^(lats|sidedelts)$/.test(mus) ? '<h2 class="n4-sh">Where it is</h2><div class="n4-mpic"><img decoding="sync" src="r6/m-' + mus + '.webp" alt=""></div>' : "";   // 15.27: nothing logged, no list
    if (kind === "mus") return (/^(lats|sidedelts)$/.test(mus) ? '<h2 class="n4-sh">Where it is</h2><div class="n4-mpic"><img decoding="sync" src="r6/m-' + mus + '.webp" alt=""></div>' : "")
      + '<h2 class="n4-sh">Exercises · ' + t + '</h2><div class="n4-list">' + (ex || none) + "</div>";
    if (kind === "work") return '<h2 class="n4-sh">Workouts · ' + t + '</h2><div class="n4-list">' + (ses || none) + "</div>";
    if (kind === "ex") return '<h2 class="n4-sh">Exercises · ' + t + '</h2><div class="n4-list">' + (ex || none) + "</div>";
    return '<h2 class="n4-sh">Workouts · ' + t + '</h2><div class="n4-list">' + (ses || none) + "</div>" + (ex ? '<h2 class="n4-sh">Sets by exercise</h2><div class="n4-list">' + ex + "</div>" : "");
  };
  if (day) return make("D");
  N4RK.forEach(r => lvLazy(out, r, () => make(r))); return lvLazy(out, "all", () => out.W);
}
// 15.39 (Nit, 23 Dec): Sets, Exercises and Workouts opened from a day's Training score page show that day on D, not today.
// From Home, D is today: what you logged stays until midnight, then it's empty until you train again.
{ const _go = ACT.n4go; ACT.n4go = function (el) {
    const k = el.dataset.k; if (!PAGE || PAGE.kind !== "n4score" || !/^n4(sets|ex|workouts|m_\w+|lats|sdelts)$/.test(k)) return _go.apply(this, arguments);
    const st = n4st(k), r0 = st.r; st.r = "D"; st.pick = null; openPage({ kind: k, day: PAGE.day || N4REAL, _r0: r0 }); };
  const _bk = ACT.pageBack; ACT.pageBack = function () { if (PAGE && PAGE._r0 && N4ST[PAGE.kind]) N4ST[PAGE.kind].r = PAGE._r0; return _bk.apply(this, arguments); }; }
// a new day: the app can stay open for days on a phone, so at midnight (or when it comes back to the front) it starts fresh,
// but never in the middle of a workout or while a sheet or the keyboard is open
function lvNewDay() {
  if (today() === N4REAL || activeSession() || ($("#sheet") && $("#sheet").classList.contains("on")) || $("#n4cal") || /^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName || "")) return;
  location.reload();
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") lvNewDay(); });
setInterval(lvNewDay, 20000);


// ---------- weight: the sample weigh-ins run up to yesterday, and Scale weight reads them (plus his own) ----------
(function lvWeighFill() {
  if (!NF_DEMO) return;   // 15.27: no sample weigh-ins without ?demo=1
  const ks = Object.keys(N4WT).sort(); let d = ks[ks.length - 1], v = N4WT[d]; const T = window.N4REAL;
  while ((d = n4add(d, 1)) < T) { let a = (+d.replace(/-/g, "") * 2654435761) >>> 0; const r = () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; };
    if (r() < .22) continue; v = Math.round((v + .012 + (r() - .5) * .5) * 10) / 10; N4WT[d] = v; }
})();
function lvScale() {
  const P = N4P.n4scale; if (!P || !P.i) return; const m = n4wmap(), T = N4REAL, td = n4dt(T), mon = n4wsd(), R = {};
  const keys = Object.keys(m).filter(k => k <= T).sort(), last = keys[keys.length - 1], lv = last ? m[last] : 0;
  const lbl = last === T ? "Today" : last ? LV_SAB[n4dt(last).getDay()] + " " + n4dt(last).getDate() + " " + LV_MAB[n4dt(last).getMonth()] : "Today";
  const trail = vals => vals.map((v, i) => { if (!v) return 0; const w = vals.slice(Math.max(0, i - 6), i + 1).filter(Boolean); return Math.round(w.reduce((a, b) => a + b, 0) / w.length * 1000) / 1000; });
  // 15.38: the scale hugs the numbers (the line used to lie flat in the middle), a soft fill
  // 15.41: Average is the same button as on Sets; the line runs to today (cy: the weight before this range, where today sits, weighed today or not)
  const before = d => { const k = keys.filter(q => q < d).pop(); return k ? m[k] : 0; };
  const mk = (bars, xl, vl, tips, from, to) => { const nz = bars.filter(Boolean), a = Math.min(...nz, nz.length ? Infinity : lv || 60), b = Math.max(...nz, nz.length ? -Infinity : lv || 60); let lo = Math.floor(a - .2), hi = Math.ceil(b + .2);
    if ((hi - lo) % 2) { if (a - lo < hi - b) lo--; else hi++; }
    return { kind: "bars", line: true, fill: true, label: lbl, value: lv ? lv.toFixed(1) : "--", fv: v => v.toFixed(1), bars, av: trail(bars), min: lo, max: hi, ticks: [lo, (lo + hi) / 2, hi], bw: .66, xl, vl, tips, avg: nz.length ? { v: 0, text: "", label: "Average" } : null, cy: { pre: before(from), to, v: lv, live: last === T } }; };
  const mean = ds => { const v = ds.map(d => m[d]).filter(x => x != null); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length * 10) / 10 : 0; };
  const w0 = n4add(T, -((td.getDay() + 7 - mon) % 7)), wk = [...Array(7)].map((_, i) => n4add(T, i - 6));   // 15.38: W is the last 7 days, so a new week never starts empty
  const W = mk(wk.map(d => d > T ? 0 : (m[d] || 0)), wk.map((d, i) => ({ x: i / 7, t: LV_SAB[n4dt(d).getDay()], on: d === T })), [...Array(8)].map((_, i) => i / 7), wk.map(d => LV_SAB[n4dt(d).getDay()] + " " + n4dt(d).getDate() + " " + LV_MAB[n4dt(d).getMonth()]), wk[0], 7);
  const mo = [...Array(30)].map((_, i) => n4add(T, i - 29));
  const M = mk(mo.map(d => m[d] || 0), n4five(mo).xl, n4five(mo).vl, mo.map(d => LV_SAB[n4dt(d).getDay()] + " " + n4dt(d).getDate() + " " + LV_MAB[n4dt(d).getMonth()]), mo[0], 30);
  const G = n4months(6, mon), H = Object.assign(mk(G.g.map(mean), G.xl, G.vl, G.g.map(q => "Week of " + n4dt(q[0]).getDate() + " " + LV_MAB[n4dt(q[0]).getMonth()]), G.from, G.g.length), { xs: G.xs, now: G.now });
  const yr = [...Array(12)].map((_, i) => td.getFullYear() + "-" + String(i + 1).padStart(2, "0"));
  const Y = mk(yr.map(y => mean(keys.filter(k => k.slice(0, 7) === y))), yr.map((y, i) => ({ x: i / 12, t: N4MON[i][0] })), [...Array(13)].map((_, i) => i / 12), yr.map((y, i) => N4MON[i].slice(0, 3) + " " + td.getFullYear()), yr[0] + "-01", td.getMonth() + td.getDate() / new Date(td.getFullYear(), td.getMonth() + 1, 0).getDate());
  Object.assign(R, { W, M, "6M": H, Y }); ["W", "M", "6M"].forEach(k => { R[k + "_m"] = R[k]; });
  P.i.ranges = R; LV_SCALE = M;
  const B = P.i.below = {}; ["W", "M", "6M", "Y"].forEach(r => lvLazy(B, r, () => lvWgBelow(r, m, wk, keys))); lvLazy(B, "all", () => B.W);
}
// 15.41 (Nit, 24 Dec): the Change tile and the Food card are gone. Under Average the weigh-ins stand in rows, grouped to fit the
// range the way Sets does it: a row a day on W, Week 1 to 4 on M, a row a month on 6M and Y. A day opens in Weigh-in.
const lvKg = v => v == null ? "--" : v.toFixed(1) + " kg";
const lvMean = (m, ds) => { const v = ds.map(d => m[d]).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
const lvWgDays = (m, ds) => ds.filter(d => m[d] != null).sort().reverse().map(d => { const x = n4dt(d);
  return '<button class="n4-li n4-mr" data-a="lvWgDay" data-d="' + d + '"><div class="n4-m"><b>' + N4WD[x.getDay()] + "</b><span>" + x.getDate() + " " + LV_MAB[x.getMonth()] + "</span></div><em>" + lvKg(m[d]) + "</em>" + LV_RCH + "</button>"; }).join("");
function lvWgBelow(r, m, wk, keys) {
  let h = "";
  if (r === "W") h = lvWgDays(m, wk);
  else if (r === "M") { const W = lvWeeks(); if (W.some(ds => ds.some(d => m[d] != null))) h = W.map((ds, i) => { const v = lvMean(m, ds), t = '<div class="n4-m"><b>Week ' + (i + 1) + "</b><span>" + lvSpan(ds) + "</span></div><em>" + lvKg(v) + "</em>";
    return v != null ? '<button class="n4-li n4-mr" data-a="lvWgGrp" data-i="' + i + '">' + t + LV_RCH + "</button>" : '<div class="n4-li n4-mr n4-wk0">' + t + '<i class="n4-rch"></i></div>'; }).join(""); }
  else { const T = N4REAL, ds = r === "Y" ? keys.filter(d => d.slice(0, 4) === T.slice(0, 4)) : lvRangeDays("6M").filter(d => m[d] != null), by = {}; ds.forEach(d => (by[d.slice(0, 7)] = by[d.slice(0, 7)] || []).push(d));
    h = Object.keys(by).sort().reverse().map(k => '<button class="n4-li n4-mr" data-a="lvWgGrp" data-m="' + k + '" data-r="' + r + '"><div class="n4-m"><b>' + lvMonName(k) + "</b><span>" + lvPl(by[k].length, "weigh-in") + "</span></div><em>" + lvKg(lvMean(m, by[k])) + "</em>" + LV_RCH + "</button>").join(""); }
  return h ? '<h2 class="n4-sh">Weigh-ins \u00b7 ' + (r === "W" ? "Last 7 days" : LV_TITLE[r]) + '</h2><div class="n4-list">' + h + "</div>" : "";
}
ACT.lvWgDay = el => { haptic(); openPage({ kind: "n4weighin", wsel: el.dataset.d }); };
ACT.lvWgGrp = el => { haptic(); openPage(el.dataset.m ? { kind: "n4wgrp", m: el.dataset.m, r: el.dataset.r } : { kind: "n4wgrp", wk: +el.dataset.i }); };
N4V.n4wgrp = () => {
  const m = n4wmap(), wk = PAGE.wk != null, ds = wk ? lvWeeks()[PAGE.wk] : (PAGE.r === "Y" ? Object.keys(m) : lvRangeDays("6M")).filter(d => d.slice(0, 7) === PAGE.m && d <= N4REAL), v = lvMean(m, ds);
  return n4wrap("n4scale", N4P.n4scale.h.replace(/<h1>[^<]*<\/h1>/, "<h1>" + (wk ? "Week " + (PAGE.wk + 1) : N4MON[+PAGE.m.slice(5) - 1] + " " + PAGE.m.slice(0, 4)) + "</h1>").replace(/<a class="n4-circ" data-a="n4wlog"[\s\S]*?<\/a>/, '<span class="n4-sp"></span>').replace('<div id="app"></div>',
    '<div class="n4-hd"><span>' + (wk ? lvSpan(ds) : "Average") + "</span><b>" + (v == null ? "--" : v.toFixed(1)) + "<small>kg" + (wk ? " average" : "") + '</small></b></div><h2 class="n4-sh">Weigh-ins</h2><div class="n4-list">' + lvWgDays(m, ds) + '</div><div style="height:50px"></div>'));
};

let LV_SCALE = null;
// the Scale weight card on Home: the last 30 days, drawn from the same numbers as its page
// 15.43: two small cards and the gap high (370), so the graph is drawn 220 high, not stretched
function lvScaleCard(html) {
  const r = LV_SCALE; if (!r) return html;
  const nz = r.bars.concat(r.av || []).filter(Boolean), mid = nz.length ? (Math.min(...nz) + Math.max(...nz)) / 2 : 60, half = nz.length ? Math.max(.6, (Math.max(...nz) - Math.min(...nz)) / 2) * 1.12 : 1;   // 15.43: the line uses the whole card
  const X = i => 4 + i * 310 / 29, Y = v => 96 - (v - mid) / half * 84, pts = [], apts = [];
  let prev = null; r.bars.forEach((v, i) => { const u = v || prev; if (u) { pts.push([X(i), Y(u)]); apts.push([X(i), Y(r.av[i] || u)]); prev = u; } });
  if (pts.length < 2) {   // 15.27: fewer than two weigh-ins, an empty graph with only the date axis
    const mo0 = [...Array(30)].map((_, i) => n4add(N4REAL, i - 29)), lab0 = i => n4dt(mo0[i]).getDate() + " " + LV_MAB[n4dt(mo0[i]).getMonth()];
    let tk0 = ""; for (let i = 0; i < 30; i++) tk0 += i === 0 || i === 15 || i === 29 ? '<line x1="' + X(i).toFixed(1) + '" x2="' + X(i).toFixed(1) + '" y1="193" y2="200" stroke="rgba(235,235,245,.45)" stroke-width="1" stroke-linecap="round"/>' : '<circle cx="' + X(i).toFixed(1) + '" cy="196.5" r=".9" fill="rgba(235,235,245,.32)"/>';
    const one = pts.length ? '<line x1="' + Math.max(4, pts[0][0] - 12).toFixed(1) + '" x2="' + pts[0][0].toFixed(1) + '" y1="' + pts[0][1].toFixed(1) + '" y2="' + pts[0][1].toFixed(1) + '" stroke="var(--c)" stroke-width="2.3" stroke-linecap="round"/>' : "";
    const svg0 = '<svg class="n4-scg" viewBox="0 0 318 220" preserveAspectRatio="none" width="100%" height="220">' + one + tk0
      + '<text x="3.0" y="215" class="n4-sct">' + lab0(0) + '</text><text x="164.3" y="215" class="n4-sct" text-anchor="middle">' + lab0(15) + '</text><text x="315.0" y="215" class="n4-sct" text-anchor="end">' + lab0(29) + "</text></svg>";
    const av0 = pts.length ? r.value : "--";
    return html.replace(/<svg class="n4-scg"[\s\S]*?<\/svg>/, svg0)
      .replace(/(<i class="n4-dot"><\/i>)[^<]*(<\/span><b class="n4-cc">)[\d.-]+/, "$1" + (pts.length ? r.label : "Today") + "$2" + r.value)
      .replace(/(<i class="n4-dot n4-g"><\/i>Average<\/span><b>)[\d.-]+/, "$1" + av0);
  }
  const d = n4smooth(pts), da = n4smooth(apts), avg = Math.round(r.bars.filter(Boolean).reduce((a, b) => a + b, 0) / Math.max(1, r.bars.filter(Boolean).length) * 10) / 10;
  const l = pts[pts.length - 1], mo = [...Array(30)].map((_, i) => n4add(N4REAL, i - 29)), lab = i => n4dt(mo[i]).getDate() + " " + LV_MAB[n4dt(mo[i]).getMonth()];
  let tk = ""; for (let i = 0; i < 30; i++) tk += i === 0 || i === 15 || i === 29 ? '<line x1="' + X(i).toFixed(1) + '" x2="' + X(i).toFixed(1) + '" y1="193" y2="200" stroke="rgba(235,235,245,.45)" stroke-width="1" stroke-linecap="round"/>' : '<circle cx="' + X(i).toFixed(1) + '" cy="196.5" r=".9" fill="rgba(235,235,245,.32)"/>';
  const svg = '<svg class="n4-scg" viewBox="0 0 318 220" preserveAspectRatio="none" width="100%" height="220"><defs><linearGradient id="n4scf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--c)" stop-opacity=".26"/><stop offset="1" stop-color="var(--c)" stop-opacity="0"/></linearGradient></defs>'
    + '<path d="' + d + " L" + l[0].toFixed(1) + " 192 L" + pts[0][0].toFixed(1) + ' 192 Z" fill="url(#n4scf)"/><path d="' + da + '" fill="none" stroke="rgba(235,235,245,.42)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>'
    + '<path d="' + d + '" fill="none" stroke="var(--c)" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>' + tk
    + '<text x="3.0" y="215" class="n4-sct">' + lab(0) + '</text><text x="164.3" y="215" class="n4-sct" text-anchor="middle">' + lab(15) + '</text><text x="315.0" y="215" class="n4-sct" text-anchor="end">' + lab(29) + "</text></svg>";
  return html.replace(/<svg class="n4-scg"[\s\S]*?<\/svg>/, svg)
    .replace(/(<i class="n4-dot"><\/i>)[^<]*(<\/span><b class="n4-cc">)[\d.]+/, "$1" + r.label + "$2" + r.value)
    .replace(/(<i class="n4-dot n4-g"><\/i>Average<\/span><b>)[\d.]+/, "$1" + avg.toFixed(1));
}

// ---------- muscle cards: live numbers, and a tap opens that muscle's page ----------
{ const _ly = n4layout; n4layout = function (h) { h = h.replace(/<!--c:m-[\w-]+-->[\s\S]*?<!--\/c-->/g, "").replace(/(<!--c:scale-->)([\s\S]*?)(<!--\/c-->)/, (_, a, b, c) => a + lvScaleCard(b) + c); return _ly.call(this, lvCal35(h)); }; }
{ const _cd = n4card; n4card = function (id) { let h = _cd.apply(this, arguments);
  if (id.startsWith("m-")) h = h.replace('data-a="n4soon"', 'data-a="n4go" data-k="n4m_' + id.slice(2) + '"'); return h; }; }
// the old sample pages for Lats and Side Delts follow the new ones
["lats", "sidedelts"].forEach(k => { const o = k === "lats" ? "n4lats" : "n4sdelts"; Object.defineProperty(N4P, o, { configurable: true, enumerable: true, get: () => N4P["n4m_" + k] || N4PL[o], set: v => { N4PL[o] = v; } }); });

// ---------- every Home screen syncs first ----------
{ const _vd = vDash4; vDash4 = function () { lvSync(); return _vd.apply(this, arguments); }; }
{ const _vp = vPage4; vPage4 = function () { lvSync(); return _vp.apply(this, arguments); }; }

// test only: ?dev&demo=1 shows the sample weeks even on a phone or browser that has real workouts
// (the log itself is not touched; a normal open always shows the real log)
{ const _rb = rebuild; rebuild = function () {
  if (!/[?&]demo=1/.test(location.search)) return _rb.apply(this, arguments);
  const ev = EV; EV = []; try { return _rb.apply(this, arguments); } finally { EV = ev; } }; }

// =====================================================================================
// 15.27 (Nit, 21 Dec): a plain app with zero data, like a brand new user. No sample steps, calories,
// sleep, weigh-ins, measurements or sets. Numbers read 0 (weight reads --) until he logs his own.
// The hidden test switch ?demo=1 brings all the samples back. His own saved log is never touched.
// =====================================================================================
// the Weigh-in card's 5 weeks of dots, from the real weigh-ins (the builder baked sample dots in)
function lvCal35(h) {
  const m = n4wmap(); let c = "";
  for (let i = 34; i >= 0; i--) { const d = n4add(N4REAL, -i), st = n4wstate(m, d); c += '<i class="' + (st === "up" ? "n4-y" : st === "dn" ? "n4-dn" : st === "td" ? "n4-t" : "") + '"></i>'; }
  return h.replace(/(<div class="n4-cal35">)[\s\S]*?(<\/div>)/g, "$1" + c + "$2");
}
if (!NF_DEMO) {
  Object.keys(N4WT).forEach(k => delete N4WT[k]);
  Object.keys(N4DAY).forEach(d => { Object.assign(N4DAY[d], { k: 0, kt: 0, st: 0, di: 0, el: 0 }); delete N4DAY[d]._kb; });
  Object.keys(N4XH).forEach(k => delete N4XH[k]);
  N4MEAS0.forEach(x => { x.v = 0; });
  // calories: 0 unless his Fitbit has synced that day
  { const _kc = n4kcal; n4kcal = function (rec, iso) {
    const gd = typeof n4ghDay === "function" ? n4ghDay(iso) : null;
    if (gd && (gd.h || gd.k != null || gd.kt != null)) return _kc.apply(this, arguments);
    rec.k = 0; rec.kt = 0; return Array(96).fill(0); }; }
  // sleep: 0 unless his Fitbit has it
  { const _sl = n4sleep; n4sleep = function (d) { const gs = typeof n4ghDay === "function" && n4ghDay(d); return gs && gs.sl ? _sl.apply(this, arguments) : 0; }; }
}
// the Insights page has its own copy of the cards: same live muscle numbers, weigh-in dots and Scale weight
{ const _vp2 = vPage4; vPage4 = function (k) { let h = _vp2.apply(this, arguments); if (k !== "n4insights") return h;
  const c = n4c();
  h = h.replace(/<!--c:(m-[\w-]+)-->[\s\S]*?<!--\/c-->/g, (_, id) => n4card(id, c)).replace(/(<!--c:scale-->)([\s\S]*?)(<!--\/c-->)/, (_, a, b, e) => a + lvScaleCard(b) + e);
  return lvCal35(h); }; }

// =====================================================================================
// 15.29 (Nit, 21 Dec): the Progress tab reads the same log as everything else. Sets per muscle come from the exercises
// he really did (main muscle 1 set, helper muscles half, the same rule as the muscle cards), and Strength and the
// records come from his real sets, not from a made-up list of lifts.
// =====================================================================================
const LV_W5M = { "Upper Chest": "Chest", "Mid Chest": "Chest", "Lower Chest": "Chest", "Lower Abs": "Abs", "Upper Abs": "Abs" };
const W5D_OLD = w5data;
w5data = function () {
  if (NF_DEMO) return W5D_OLD();
  const key = N4TODAY + n4c().wkStart + ":" + Object.keys(S.sets).length;
  if (W5D && W5D.key === key) return W5D;
  const D = lvDays(), ds = Object.keys(D).sort(), first = ds[0] || N4TODAY;
  const weeks = []; let ws = w5weekStart(first);
  while (ws <= N4TODAY) { weeks.push({ s: ws, e: addDays(ws, 6), m: {}, sets: 0, n: 0, days: [] }); ws = addDays(ws, 7); }
  const lifts = {};
  for (let d = weeks[0].s; d <= N4TODAY; d = addDays(d, 1)) {
    const W = weeks[Math.floor(daysBetween(weeks[0].s, d) / 7)], r = D[d]; if (!W) continue;
    W.days.push({ d, on: !!r });
    if (!r) continue;
    W.sets += r.sets.length; W.n += Object.keys(r.ses).length;
    const best = {};
    r.sets.forEach(x => {
      const f = (typeof FOCUS !== "undefined" && FOCUS[x.exId]) || [(getEx(x.exId) || {}).m]; const seen = {};
      if (brainSetCounts(x)) f.forEach((m, i) => { const k = LV_W5M[m] || m; if (!k || seen[k] != null) return; seen[k] = 1; W.m[k] = (W.m[k] || 0) + (i ? .5 : 1); });   // 15.32: hard sets only (T1)
      if (x.kg > 0) { const b = best[x.exId]; if (!b || x.kg > b.kg || (x.kg === b.kg && x.reps >= b.reps)) best[x.exId] = { d, kg: x.kg, reps: x.reps, e: x.kg }; }   // 15.52: the heaviest set, no guess
    });
    Object.keys(best).forEach(id => (lifts[id] = lifts[id] || []).push(best[id]));
  }
  const prs = [];
  Object.keys(lifts).forEach(id => { let b = null; lifts[id].forEach(s => { if (!b || s.kg > b.kg || (s.kg === b.kg && s.reps > b.reps)) { if (b) prs.push(Object.assign({ id }, s)); b = s; } }); });
  prs.sort((x, y) => x.d < y.d ? 1 : -1);
  let streak = 0; const need = brainStreakNeed(); for (let i = weeks.length - 1; i >= 0; i--) { if (weeks[i].n >= need) streak++; else if (i < weeks.length - 1 && !n7wkoff(weeks[i].s)) break; }   // 15.32: a streak week = at least 5 of 6 sessions (T73)
  const total = weeks.reduce((x, w) => x + w.n, 0);
  return W5D = { key, weeks, lifts, prs, streak, total, first };
};
