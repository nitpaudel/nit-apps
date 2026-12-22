// Run: node tools/tests/brain.test.js   (from nitfit-src). Rulebook Appendix C tests 1 to 8, plus edge cases.
const path = require("path"), fs = require("fs"), vm = require("vm");
const ctx = { console, module: undefined };
vm.createContext(ctx);
for (const f of ["app/coach.js", "app/brain.js"]) vm.runInContext(fs.readFileSync(path.join(__dirname, "../..", f), "utf8").replace(/^if \(typeof module.*$/m, ""), ctx);
const B = (ex, hist, c) => vm.runInContext("brainTarget", ctx)(ex, hist, c);
let pass = 0, fail = 0;
const ok = (name, cond, got) => { if (cond) pass++; else { fail++; console.log("FAIL:", name, JSON.stringify(got)); } };
const S = (kg, reps, rirs, tRir) => reps.map((r, k) => ({ kg, reps: r, rir: rirs[k], tRir }));
const H = (...sess) => sess.map((sets, i) => ({ d: "2026-12-" + String(1 + i * 2).padStart(2, "0"), sets }));
vm.runInContext("BRAIN_PROFILE_DEFAULT.rirBias = 0", ctx);   // tests 1 to 3 use bias 0
const incDb = { id: "inc_db_press", eq: "db", kind: "c", r: [8, 15], step: 2.5 };
// 1 load up
let t = B(incDb, H(S(17.5, [15, 15, 15], [1, 1, 0], 1)), { sets: 3, rirT: [1, 1, 1] });
ok("1 load up", t.kg === 20 && t.reps.join() === "9,9,9", t);
// 2 add a rep
t = B(incDb, H(S(17.5, [13, 12, 11], [1, 1, 1], 1)), { sets: 3, rirT: [1, 1, 1] });
ok("2 add a rep", t.kg === 17.5 && t.reps.join() === "13,12,12", t);
// 3 big jump overshoot (RTF over 20)
const lat = { id: "db_lat_raise", eq: "db", kind: "i", r: [12, 20], step: 2.5 };
t = B(lat, H(S(10, [20, 20, 20], [1, 1, 1], 1)), { sets: 3, rirT: [1, 1, 1] });
ok("3 overshoot stays", t.kg === 10 && Math.max(...t.reps) === 21, t);
t = B(lat, H(S(10, [25, 25, 25], [1, 1, 1], 1)), { sets: 3, rirT: [1, 1, 1] });
ok("3b loads at top+5", t.kg === 12.5, t);
// 4 skip ahead, bias +1
vm.runInContext("BRAIN_PROFILE_DEFAULT.rirBias = 1", ctx);
const curl = { id: "leg_curl", eq: "machine", kind: "i", r: [8, 15], step: 2.5 };
t = B(curl, H(S(40, [12, 12, 12], [5, 5, 5], 1)), { sets: 3, rirT: [1, 1, 1] });
ok("4 skip ahead to 45", t.kg === 45 && t.reps[0] === 12, t);
// 5 and 6 too hard, heavy lift
const smith = { id: "smith_squat", eq: "smith", kind: "c", r: [6, 10], step: 2.5 };
t = B(smith, H(S(50, [8, 8, 7], [2, 0, 0], 2)), { sets: 3, rirT: [2, 2, 2] });
ok("5 hold", t.kg === 50 && t.tag === "hold" && t.reps.join() === "8,8,7", t);
t = B(smith, H(S(50, [8, 8, 7], [2, 0, 0], 2), S(50, [8, 7, 7], [2, 0, 0], 2)), { sets: 3, rirT: [2, 2, 2] });
ok("6 drop a step", t.kg === 47.5 && t.tag === "down", t);
// 7 spike ignored
const base = [S(17.5, [12, 11, 10], [1, 1, 1], 1), S(17.5, [12, 12, 11], [1, 1, 1], 1), S(17.5, [13, 12, 11], [1, 1, 1], 1)];
t = B(incDb, H(...base, S(25, [6, 5, 5], [1, 1, 1], 1)), { sets: 3, rirT: [1, 1, 1] });
ok("7 spike ignored", t.kg === 17.5 && /one-off/.test(t.reason), t);
// 8 spike confirmed in 2 of 3
t = B(incDb, H(...base, S(25, [6, 5, 5], [1, 1, 1], 1), S(17.5, [13, 12, 12], [1, 1, 1], 1), S(25, [7, 6, 6], [1, 1, 1], 1)), { sets: 3, rirT: [1, 1, 1] });
ok("8 spike accepted", t.kg === 25, t);
// dip ignored
t = B(incDb, H(...base, S(17.5, [7, 6, 6], [1, 1, 1], 1)), { sets: 3, rirT: [1, 1, 1] });
ok("dip ignored", t.kg === 17.5 && /one-off low/.test(t.reason), t);
// F is never corrected
ok("F not corrected", vm.runInContext("corrRir(0, 1)", ctx) === 0, null);
// cheated reps count 2 less
t = B(incDb, H([{ kg: 17.5, reps: 15, rir: 1, tRir: 1, q: "cheated" }, { kg: 17.5, reps: 15, rir: 1, tRir: 1 }, { kg: 17.5, reps: 15, rir: 1, tRir: 1 }]), { sets: 3, rirT: [1, 1, 1] });
ok("cheated set blocks load up", t.kg === 17.5, t);
// never raise weight and reps beyond range; output always n sets
t = B(incDb, H(S(17.5, [13, 12], [1, 1], 1)), { sets: 4, rirT: [1, 1, 1, 1] });
ok("pads to 4 sets", t.reps.length === 4, t);
// too heavy
t = B(incDb, H(S(25, [3, 3, 2], [1, 1, 0], 1)), { sets: 3, rirT: [1, 1, 1] });
ok("too heavy drops", t.kg < 25 && t.tag === "down", t);
t = B(smith, H(S(60, [4, 5, 4], [0, 0, 0], 2)), { sets: 3, rirT: [2, 2, 2] });
ok("way under range drops", t.kg < 60 && t.tag === "down", t);
t = B(lat, H(S(4, [16, 16, 15], [1, 1, 1], 1)), { sets: 3, rirT: [1, 1, 1] });
ok("odd weight stays sane", t.kg === 4, t);
console.log(pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
