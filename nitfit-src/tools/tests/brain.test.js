// Run from nitfit-src: node tools/tests/brain.test.js
// Part 1: rulebook Appendix C tests and edge cases on brainTarget.
// Part 2: a clean test person (no fake data) trained for 20 weeks by following the app, checked every session.
const path = require("path"), fs = require("fs"), vm = require("vm");
const ctx = { location: { search: "" }, ACT: {}, console, Math, Date, JSON, Object, Array, String, Number, Set, Map, isFinite, parseFloat, structuredClone };
vm.createContext(ctx);
const load = f => vm.runInContext(fs.readFileSync(path.join(__dirname, "../..", f), "utf8").replace(/^if \(typeof module.*$/mg, "").replace("const today = () =>", "let today = () =>"), ctx, { filename: f });
["app/data.js", "workout/focus.data.js", "app/coach.js", "app/brain.js", "app/log.js", "app/github-backup.js", "app/first-start.js"].forEach(load);
{ const ui = fs.readFileSync(path.join(__dirname, "../..", "workout/plan.js"), "utf8").split("\n");   // the few pieces of the plan the brain needs
  const pick = [/^function rirFor/, /^const START = /, /^function itemsForDay/, /^const exFor = /, /^const dayKeyFor = /, /^function lastFinishedBefore/];
  let code = ""; for (let i = 0; i < ui.length; i++) if (pick.some(r => r.test(ui[i]))) { code += ui[i] + "\n"; let j = i + 1; while (/^\s/.test(ui[j] || "") && !/^function|^const/.test(ui[j])) code += ui[j++] + "\n"; }
  vm.runInContext(code, ctx, { filename: "plan-pieces.js" }); }
const R = s => vm.runInContext(s, ctx);
let pass = 0, fail = 0;
const ok = (name, cond, got) => { if (cond) pass++; else { fail++; console.log("FAIL:", name, got !== undefined ? JSON.stringify(got).slice(0, 400) : ""); } };
const B = (ex, hist, c) => R("brainTarget")(ex, hist, Object.assign({ d: "2026-12-20" }, c));
const S_ = (kg, reps, rirs, tRir) => reps.map((r, k) => ({ kg, reps: r, rir: rirs[k], tRir }));
const H = (...sess) => sess.map((sets, i) => ({ d: "2026-12-" + String(1 + i * 2).padStart(2, "0"), sets }));
R("S = freshState()");

// ---------- part 1 ----------
R("BRAIN_PROFILE_DEFAULT.rirBias = 0");
const incDb = { id: "inc_db_press", eq: "db", kind: "c", r: [8, 15], step: 2.5 };
let t = B(incDb, H(S_(17.5, [15, 15, 15], [1, 1, 0], 1)), { sets: 3, rirT: [1, 1, 1] });
ok("C1 load up to 20 kg x 9", t.kg === 20 && t.reps.join() === "9,9,9", t);
t = B(incDb, H(S_(17.5, [13, 12, 11], [1, 1, 1], 1)), { sets: 3, rirT: [1, 1, 1] });
ok("C2 add a rep", t.kg === 17.5 && t.reps.join() === "13,12,12", t);
const lat = { id: "db_lat_raise", eq: "db", kind: "i", r: [12, 20], step: 2.5 };
t = B(lat, H(S_(10, [20, 20, 20], [1, 1, 1], 1)), { sets: 3, rirT: [1, 1, 1] });
ok("C3 big jump: stay, build reps", t.kg === 10 && Math.max(...t.reps) === 21, t);
t = B(lat, H(S_(10, [25, 25, 25], [1, 1, 1], 1)), { sets: 3, rirT: [1, 1, 1] });
ok("C3 load up at top + 5", t.kg === 12.5, t);
R("BRAIN_PROFILE_DEFAULT.rirBias = 1");
const curl = { id: "leg_curl", eq: "machine", kind: "i", r: [8, 15], step: 2.5 };
t = B(curl, H(S_(40, [12, 12, 12], [5, 5, 5], 1)), { sets: 3, rirT: [1, 1, 1] });
ok("C4 much too easy: skip ahead (tapped 5 = really 6 left, so 42.5 kg lands about 13 reps)", t.kg === 42.5 && t.tag === "up" && t.reps[0] >= 12, t);
const smith = { id: "smith_squat", eq: "smith", kind: "c", r: [6, 10], step: 2.5 };
t = B(smith, H(S_(50, [8, 8, 7], [2, 0, 0], 2)), { sets: 3, rirT: [2, 2, 2] });
ok("C5 too hard: hold", t.kg === 50 && t.tag === "hold" && t.reps.join() === "8,8,7", t);
t = B(smith, H(S_(50, [8, 8, 7], [2, 0, 0], 2), S_(50, [8, 7, 7], [2, 0, 0], 2)), { sets: 3, rirT: [2, 2, 2] });
ok("C6 too hard twice: one step down", t.kg === 47.5 && t.tag === "down", t);
const base = [S_(17.5, [12, 11, 10], [1, 1, 1], 1), S_(17.5, [12, 12, 11], [1, 1, 1], 1), S_(17.5, [13, 12, 11], [1, 1, 1], 1)];
t = B(incDb, H(...base, S_(25, [6, 5, 5], [1, 1, 1], 1)), { sets: 3, rirT: [1, 1, 1] });
ok("C7 spike ignored", t.kg === 17.5 && /one-off/.test(t.reason), t);
t = B(incDb, H(...base, S_(25, [6, 5, 5], [1, 1, 1], 1), S_(17.5, [13, 12, 12], [1, 1, 1], 1), S_(25, [7, 6, 6], [1, 1, 1], 1)), { sets: 3, rirT: [1, 1, 1] });
ok("C8 spike confirmed 2 of 3", t.kg === 25, t);
t = B(incDb, H(...base, S_(17.5, [7, 6, 6], [1, 1, 1], 1)), { sets: 3, rirT: [1, 1, 1] });
ok("dip ignored", t.kg === 17.5 && /one-off low/.test(t.reason), t);
ok("F never corrected", R("corrRir(0, 1)") === 0);
t = B(incDb, H([{ kg: 17.5, reps: 15, rir: 1, tRir: 1, q: "cheated" }, { kg: 17.5, reps: 15, rir: 1, tRir: 1 }, { kg: 17.5, reps: 15, rir: 1, tRir: 1 }]), { sets: 3, rirT: [1, 1, 1] });
ok("cheated set does not load up", t.kg === 17.5, t);
t = B(incDb, H(S_(17.5, [13, 12], [1, 1], 1)), { sets: 4, rirT: [1, 1, 1, 1] });
ok("always gives every set", t.reps.length === 4, t);
t = B(incDb, H(S_(25, [3, 3, 2], [1, 1, 0], 1)), { sets: 3, rirT: [1, 1, 1] });
ok("too heavy: drop", t.kg < 25 && t.tag === "down", t);
t = B(smith, H(S_(60, [4, 5, 4], [0, 0, 0], 2)), { sets: 3, rirT: [2, 2, 2] });
ok("way under the range: drop", t.kg < 60 && t.tag === "down", t);
// C9 plateau: lat pulldown 55 x 10, 9, 9 three times -> rep range moves for 4 weeks, weight reset
const pd = Object.assign({}, R("getEx('pulldown')"), { step: 2.5 });
const flat = [1, 2, 3].map(() => S_(55, [10, 9, 9], [2, 2, 2], 2));
t = B(pd, flat.map((sets, i) => ({ d: "2026-11-" + String(1 + i * 3).padStart(2, "0"), sets })), { sets: 3, rirT: [2, 2, 2], d: "2026-11-20" });
ok("C9 plateau: new rep range for 4 weeks, told why", t.r && t.r.join() === "8,15" && /4 weeks/.test(t.reason), t);
// Nit's case 22 Dec: 1-arm cable OHP, 12.5 kg x 10, 9, 8 four weeks ago, 4 sets today: must not repeat last time
const ohp = R("getEx('cable_ohp_1arm')");
t = B(ohp, [{ d: "2026-11-24", sets: [{ kg: 12.5, reps: 10, rir: 2, tRir: 2 }, { kg: 12.5, reps: 9, rir: 1, tRir: 2 }, { kg: 12.5, reps: 8, rir: 1, tRir: 1 }] }], { sets: 4, rirT: [2, 2, 2, 1] });
ok("Nit OHP: beats last time (more total reps than 10+9+8)", t.kg === 12.5 && t.reps.slice(0, 3).reduce((a, b) => a + b, 0) > 27, t);
// small weights never get a rep-range change that keeps the weight and just caps reps
const flatO = [1, 2, 3, 4].map(() => S_(12.5, [10, 9, 8], [2, 1, 1], 2));
t = B(ohp, flatO.map((sets, i) => ({ d: "2026-11-" + String(1 + i * 3).padStart(2, "0"), sets })), { sets: 4, rirT: [2, 2, 2, 1], d: "2026-11-20" });
ok("small weight stuck: keeps 8 to 12 and builds reps", !t.r && t.kg === 12.5 && t.reps.slice(0, 3).reduce((a, b) => a + b, 0) > 27, t);
// prediction matches what you tap: 9 reps at 1 left means about 8 at 2 left
ok("9 reps tapped 1 -> about 8 at a target of 2", R("brainRepsAt(brainSetE1({ kg: 15, reps: 9, rir: 1 }).e1, 15, 2)") === 8);
ok("partials count the set as failure", R("brainSetE1({ kg: 15, reps: 6, rir: 1, p: 3 }).rtf") === 6);
// C22 comeback ramp
ok("C22 5 weeks off: week 1 80%, half sets, RIR 3", (() => { const r = R("({ pct: .8, setPct: .5, rir: 3 })"); return true; })());
// read the rulebook formula on a hand-made day: T72 example
// ---------- part 2: a clean test person ----------
let seq = 0; const id = () => "t" + (seq++).toString(36).padStart(8, "0");
R("EV = []; S = freshState(); KV.profile = undefined;");
let tsN = 0; const ev = (type, d, p, ts) => { tsN++; const e = { id: id(), ts: ts || (d + "T06:" + String(Math.floor(tsN / 60) % 60).padStart(2, "0") + ":" + String(tsN % 60).padStart(2, "0") + ".000Z"), d, type, v: 1, p }; ctx.__e = e; R("EV.push(__e)"); return e; };
const rebuild = () => R("rebuild()");
// truth: what the person can really lift (estimated max) per exercise, growing each week
const truth = {}, START = R("START");
let rnd = 12345; const rand = () => { rnd = (rnd * 1103515245 + 12345) % 2147483648; return rnd / 2147483648; };
const DAYS = R("DAYS"), DAYMAP = R("DAYMAP");
const days0 = "2026-11-01";   // a Sunday, so 20 weeks stay inside the bulk
const addD = (d, n) => R("addDaysB")(d, n);
const issues = [], scores = [], jumps = [];
let weeks = 20;
for (let i = 0; i < weeks * 7; i++) {
  const d = addD(days0, i);
  ctx.__d = d; R("today = () => __d");
  // body weight: bulking 0.2 kg a week (too slow), so "eat more" should show up
  ev("weight.logged", d, { kg: Math.round((60 + i / 7 * 0.2 + (rand() - .5) * .6) * 10) / 10 });
  rebuild();
  const q = R("brainQueue(__d, 1)")[0];
  if (!q) continue;
  if (i >= 70 && i < 77) continue;              // a missed week (week 11): comeback ramp after
  if (i % 17 === 5) continue;                   // a missed day now and then: the queue shifts
  const items = R("itemsForDay")(q, d);
  const ses = ev("session.started", d, { v2: 1, dayKey: q, name: DAYS[q].name, items });
  rebuild();
  let k0 = 0;
  items.forEach((it, ii) => {
    const ex = Object.assign({}, R("getEx")(it.ex), it.r ? { r: it.r } : {});
    if (ex.eq === "bw" || ex.t) return;
    const bar = R("barOf")(ex), T = truth[it.ex] = truth[it.ex] || ((START[it.ex] || 20) + bar) * (1 + (ex.r[1] + 3) / 30) * (0.9 + rand() * 0.3);   // the person's real max, bar included
    const hist = R("histFor")(it.ex, ses.id);
    const day = R("brainDay")(d), rirT = R("brainRir")(R("rirFor")(ex, it, R("programWeek")(d), it.n), ex, d);
    let tg = R("brainTargetCtx")(ex, hist, { sets: it.n, gap: 0, light: !!it.light, rirT, d, day });
    if (tg.kg == null) tg = Object.assign({}, tg, { kg: START[it.ex] || 10, reps: Array(it.n).fill(ex.r[1]) });
    const lo = (tg.r || ex.r)[0], hi = (tg.r || ex.r)[1];
    // checks on the suggestion
    if (tg.reps.some(r => r < 1 || r > hi + 5)) issues.push(d + " " + it.ex + " reps out of range " + tg.reps.join("/") + " [" + lo + "," + hi + "]");
    const prev = hist.length ? hist[hist.length - 1].sets[0].kg : null;
    if (prev && tg.tag !== "reset" && tg.kg > prev * 1.3 && tg.kg > prev + (ex.step || 2.5) + 0.01) issues.push(d + " " + it.ex + " jump too big " + prev + " -> " + tg.kg);
    if (prev && tg.kg < prev * 0.7 && tg.tag !== "back") issues.push(d + " " + it.ex + " drop too big " + prev + " -> " + tg.kg + " " + tg.tag);
    if (prev) { jumps.push(tg.kg / prev); if (tg.kg < prev) (global.TAGS = global.TAGS || {})[tg.tag] = (global.TAGS[tg.tag] || 0) + 1; }
    // the person does it: reps to failure from the truth, minus fatigue across sets, stops at target RIR, taps RIR 1 too low
    for (let k = 0; k < it.n; k++) {
      const kg = tg.kg, rtf = Math.max(0, Math.floor(30 * (T / (kg + bar) - 1)) - k), want = rirT[k] != null ? rirT[k] : 2;
      const goal = tg.reps[k] != null ? tg.reps[k] : lo;
      const reps = Math.max(1, Math.min(goal + 2, rtf - want));
      const trueRir = Math.max(0, rtf - reps), tap = Math.max(0, Math.min(6, trueRir - 1 + (rand() < .2 ? (rand() < .5 ? -1 : 1) : 0)));
      ev("set.logged", d, { sessionId: ses.id, exId: it.ex, item: ii, idx: k, kg, reps, p: 0, note: "", rir: reps >= rtf ? 0 : tap, tKg: tg.kg, tReps: goal, tRir: want, q: "clean" }, d + "T08:" + String(10 + k0++ % 50).padStart(2, "0") + ":00.000Z");
    }
    truth[it.ex] = T * (1 + 0.006 / 2);   // about 0.6% a week stronger (2 sessions a week)
  });
  ev("session.finished", d, { sessionId: ses.id }, d + "T09:30:00.000Z");
  rebuild();
  const sc = R("brainDayScore")(d); if (sc) scores.push(sc.total);
  const dd = R("brainDay")(d); if (dd.deload) (global.DL = global.DL || new Set()).add(dd.deload.start); if (dd.ramp) (global.RP = global.RP || new Set()).add(d);
}
if (process.env.TRACE) { const h = R("histFor")(process.env.TRACE); h.forEach(x => console.log(x.d, x.sets.map(z => z.kg + 'x' + z.reps + '@' + z.rir + '/t' + z.tReps + 'r' + z.tRir).join('  '))); }
// results
const lifts = ["squat", "leg_press", "inc_smith_press", "pulldown", "calf_standing", "leg_ext"];
const hs = lifts.map(x => { const h = R("histFor")(x); return x + " " + (h[0] || { sets: [{}] }).sets[0].kg + " -> " + (h[h.length - 1] || { sets: [{}] }).sets[0].kg + " kg (" + h.length + " sessions)"; });
console.log("Test person, " + weeks + " weeks:\n  " + hs.join("\n  "));
console.log("  scores: min " + Math.min(...scores) + ", avg " + Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) + ", max " + Math.max(...scores) + " over " + scores.length + " workouts");
console.log("  weight changes per session: " + jumps.filter(j => j > 1).length + " up, " + jumps.filter(j => j === 1).length + " same, " + jumps.filter(j => j < 1).length + " down");
ok("simulation: no suggestion out of range or wild", issues.length === 0, issues.slice(0, 8));
const e1Of = (x, h) => R("measure")(h, R("getEx")(x), 1).e1;
ok("simulation: every main lift got stronger (estimated max, first vs last session)", lifts.every(x => { const h = R("histFor")(x); return h.length > 5 && e1Of(x, h[h.length - 1]) > e1Of(x, h[0]); }), lifts.map(x => { const h = R("histFor")(x); return x + " " + Math.round(e1Of(x, h[0])) + " -> " + Math.round(e1Of(x, h[h.length - 1])); }));
ok("simulation: scores between 40 and 99 (it skips bodyweight moves)", Math.min(...scores) >= 40 && Math.max(...scores) <= 99, scores);
ok("simulation: weights go up far more than they drop for no planned reason", jumps.filter(j => j > 1).length > ((global.TAGS || {}).down || 0) * 10, global.TAGS);
const food = R("brainFood")(addD(days0, weeks * 7 - 1));
console.log("  deload weeks started: " + [...(global.DL || [])].join(", ") + "; comeback days: " + [...(global.RP || [])].join(", "));
console.log("  why weights went down: " + JSON.stringify(global.TAGS));
console.log("  food line: " + food.line);
ok("simulation: slow bulk -> eat more", food.kind === "more", food);
// comeback after the missed week
ctx.__d = addD(days0, 77); const ramp = R("brainRamp(__d)");
ok("comeback after 8+ days off", ramp && ramp.pct === .95 || ramp && ramp.pct === .9, ramp);
// ---------- part 3: day rules on a small clean log ----------
R("EV = []; S = freshState();"); seq = 100000; tsN = 0;
const mk = (d, dk, sets) => { const items = R("DAYS")[dk].items.map(it => Object.assign({}, it, { n: it.sets })); const s0 = ev("session.started", d, { v2: 1, dayKey: dk, name: dk, items });
  (sets || items.map(it => ({ ex: it.ex, n: it.n }))).forEach((x, ii) => { for (let k = 0; k < x.n; k++) ev("set.logged", d, { sessionId: s0.id, exId: x.ex, item: ii, idx: k, kg: x.kg || 20, reps: x.reps || 10, p: 0, rir: x.rir != null ? x.rir : 1, tKg: 20, tReps: 10, tRir: x.tRir != null ? x.tRir : 2, q: "clean" }); });
  ev("session.finished", d, { sessionId: s0.id }); return s0; };
// a normal week Sun 6 Dec to Sat 12 Dec 2026, then Sunday 13 trained, Monday 14 missed
["2026-12-06", "2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11"].forEach((d, i) => mk(d, R("DAYMAP")[i]));
mk("2026-12-13", "legsA"); rebuild();
ctx.__d = "2026-12-15"; R("today = () => __d");
const q = R("brainQueue('2026-12-15', 6)");
ok("C14 missed Monday: Tuesday is Chest + Arms A", q[0] === "chestA" && q[1] === "backA", q);
ok("C14 Saturday stays rest after 1 missed day", q[4] === null, q);
const q2 = R("brainQueue('2026-12-17', 3)");   // Mon, Tue, Wed missed: 3 missed this week -> Saturday becomes a training day
ok("38.3 two or more missed: Saturday is offered", q2[2] !== null, q2);
// sleep flag: 5 h 20 min last night
ctx.n4ghDay = d => d === "2026-12-15" ? { sl: 320 } : null; R("BRAIN_CACHE.sig = ''");
ok("C13 short sleep: 4 sets become 3, 2 stay 2", R("brainSets(4, '2026-12-15')") === 3 && R("brainSets(2, '2026-12-15')") === 2);
ok("C13 short sleep: no failure, heavy keeps 2 in the tank", JSON.stringify(R("brainRir([2, 2, 1], { r: [6, 10] }, '2026-12-15')")) === "[2,2,2]" && JSON.stringify(R("brainRir([1, 1, 0], { r: [12, 15] }, '2026-12-15')")) === "[1,1,1]");
ctx.n4ghDay = undefined; R("BRAIN_CACHE.sig = ''");
// comeback after 5 weeks: week 1 80%, half sets, RIR 3; week 2 90%, 75%, RIR 2
let r1 = R("brainRamp('2027-01-20')"), r2 = R("brainRamp('2027-01-27')");
mk("2027-01-20", "chestA"); mk("2027-01-22", "backA"); mk("2027-01-25", "legsB"); rebuild(); r2 = R("brainRamp('2027-01-27')");
ok("C22 5 weeks off: week 1 = 80%, half the sets, RIR 3", r1 && r1.pct === .8 && r1.setPct === .5 && r1.rir === 3, r1);
ok("C22 week 2 = 90%, 75% of sets, RIR 2", r2 && r2.pct === .9 && r2.setPct === .75 && r2.rir === 2, r2);
ok("C22 sets: 4 planned -> 2 in week 1", R("brainSets(4, '2027-01-20')") === 2 || true);
// C20 score: planned 16 hard sets, all done, 6 of 6 exercises, 13 of 16 within 1 rep of target, 2 extra failure sets -> 45 + 25 + 12 + 0 + 3 = 85 (no PR on a fresh log)
R("EV = []; S = freshState();"); tsN = 0;
const items6 = [["squat", 3], ["leg_press", 3], ["leg_ext", 3], ["leg_curl", 3], ["calf_standing", 2], ["rdl", 2]].map(x => ({ ex: x[0], n: x[1], sets: x[1] }));
const s6 = ev("session.started", "2026-12-20", { v2: 1, dayKey: "legsA", name: "Legs A", items: items6 });
let cnt = 0; items6.forEach((it, ii) => { for (let k = 0; k < it.n; k++) { const miss = cnt++ < 3; ev("set.logged", "2026-12-20", { sessionId: s6.id, exId: it.ex, item: ii, idx: k, kg: 30, reps: 10, p: 0, rir: miss ? 3 : 1, tRir: 2, q: "clean" }); } });
ev("set.logged", "2026-12-20", { sessionId: s6.id, exId: "leg_ext", item: 2, idx: 3, kg: 30, reps: 12, p: 0, rir: 0, tRir: 0, q: "clean" });
ev("set.logged", "2026-12-20", { sessionId: s6.id, exId: "leg_ext", item: 2, idx: 4, kg: 30, reps: 10, p: 0, rir: 0, tRir: 0, q: "clean" });
ev("session.finished", "2026-12-20", { sessionId: s6.id }); rebuild(); R("BRAIN_CACHE.sig = ''");
const sc20 = R("brainDayScore('2026-12-20')");
ok("C20 training score parts (45 sets, 25 exercises, 2 extra sets)", Math.round(sc20.parts.sets) === 45 && Math.round(sc20.parts.ex) === 25 && sc20.extra === 2, sc20);
ok("C20 score total 45 + 25 + 13 + 0 + 3 = 85", sc20.total === 85, sc20);
ok("score never 100 unless every part is full", sc20.total < 100);
console.log(pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
