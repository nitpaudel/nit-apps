// ---------------------------------------------------------------------------
// NitFit brain (15.32, 22 Dec 2026). One brain for every person. It only READS the log.
// Every number lives in BRAIN. Everything personal comes from brainProfile() (KV.profile,
// filled by onboarding later; until then the defaults below).
// Rules: "NitFit Algorithm Rulebook.md". Topic numbers are in the comments.
// ---------------------------------------------------------------------------

const BRAIN = {
  rirBias: 1, // T6: people guess about 1 rep too few left. Tapped F (0) is never corrected.
  e1rmMaxRtf: 20, // T13: no estimated max when reps to failure are over 20
  bigJump: 0.1, // T12: a jump over 10% is a big jump
  overshoot: 5, // T12: reps above the top allowed while waiting for a big jump
  loadUpGap: -1, // T11, T15: a set counts as "at the top" if it was at most 1 rep harder than planned
  skipGap: 2, // T15: every set 2 or more reps easier than planned = skip ahead
  hardGap: -2, // T15: 2 or more reps harder than planned
  skipMaxPct: 0.25, // safety: skip ahead never adds more than 25% in one go
  spikeE1: 0.08,
  spikeKg: 0.15,
  dipE1: 0.08,
  levelOf: 3, // T16
  repRound: 0.34, // predicted reps: 11.7 counts as 12, 11.5 stays 11
  maxPredReps: 30, // a weight you pick yourself: reps shown up to 30
  bands: { HEAVY: [6, 10], MAIN: [8, 15], SMALL: [12, 20] }, // T4
  plateauExp: 3,
  plateauGain: 0.01,
  plateauLook: 6,
  bandDays: 28, // T17, T18
  learning: 3, // T31: first 3 exposures of an exercise are LEARNING
  hardRir: 4, // T1: hard set = RIR 0 to 4
  sleepFlagMin: 360,
  sleepAvgMin: 390,
  sleepLowMin: 240, // T55, T56: 6 h, 6.5 h, 4 h
  deloadGapDays: 28, // T21: no deload within 4 weeks of the last
  score: { sets: 45, ex: 25, effort: 15, pr: 5, prMax: 10, extra: 5, extraSets: 4, trumpCap: 90 }, // T72
  wAlpha: 0.1,
  wOutlier: 2, // T64
};

// The person. Until onboarding exists everyone gets these (Nit's choices, 22 Dec 2026).
const BRAIN_PROFILE_DEFAULT = {
  rirBias: BRAIN.rirBias,
  bar: { bb: 20, smith: 0 }, // kg of the bar, added to the plates for the maths (Smith: still to confirm with Nit)
  weak: ["Quads", "Hamstrings", "Calves", "Biceps", "Triceps", "Core", "Glutes"], // Phase 1 focus first (legs, calves), then arms
  hold: ["Side delts", "Lats"], // T35: kept, never get intensifiers (T44.5)
  trainDays: 6,
  phases: [
    // T63, T68
    { to: "2027-04-30", mode: "bulk", rate: 0.4, band: [0.25, 0.55] },
    { to: "2027-06-30", mode: "cut", rate: -0.4, band: [-0.5, -0.35] },
    { to: "9999-12-31", mode: "keep", rate: 0, band: [-0.15, 0.15] },
  ],
  foodMore: ["half a shake of milk, oats, banana and peanut butter", "2 eggs plus half a plate of rice"],
  foodLess: ["half the rice at dinner", "skip the sugar in your coffee"],
};
function brainProfile() {
  const p = (typeof KV !== "undefined" && KV.profile) || {};
  return Object.assign({}, BRAIN_PROFILE_DEFAULT, p);
}
const brainPhase = d => {
  const ph = brainProfile().phases;
  return ph.find(x => d <= x.to) || ph[ph.length - 1];
};

// ----- core maths (T6, T13) -----
const bandOf = (lo, hi) => (hi <= 10 ? "HEAVY" : lo >= 12 ? "SMALL" : "MAIN");
function corrRir(rir, bias) {
  if (rir == null) return null;
  return rir <= 0 ? 0 : rir + bias;
}
function e1Of(kg, rtf) {
  return kg > 0 && rtf <= BRAIN.e1rmMaxRtf ? kg * (1 + rtf / 30) : null;
}
// tRir is the target you tap (2 = "2 left"). The estimated max uses corrected RIR, so the target is corrected the same way (F stays 0).
function predReps(e1, kg, tRir, bias) {
  if (!e1 || !kg) return null;
  const b = bias == null ? bBias() : bias,
    t = tRir <= 0 ? 0 : tRir + b;
  return Math.floor(30 * (e1 / kg - 1) - t + BRAIN.repRound);
}
function median(a) {
  const b = a.slice().sort((x, y) => x - y),
    m = b.length >> 1;
  return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2;
}
const bBias = () => brainProfile().rirBias;
// one logged set: reps to failure and estimated max (drawing value too, for graphs)
function brainSetE1(s, bias, ex) {
  const b = bias == null ? bBias() : bias,
    r = corrRir(s.p > 0 ? 0 : s.rir, b),
    rtf = (s.reps || 0) + (r == null ? 0 : r),
    L = (s.kg || 0) > 0 ? (s.kg || 0) + barOf(ex) : 0;
  return { rtf, e1: e1Of(L, rtf), show: L * (1 + Math.min(rtf, 30) / 30) };
}

// one past session of an exercise, measured
function measure(h, ex, bias) {
  const bar = barOf(ex),
    n = h.sets.length,
    defT = rirTargets(ex, null, 99, n);
  const sets = h.sets.map((s, k) => {
    const reps = s.q === "cheated" ? Math.max(0, s.reps - 2) : s.reps;
    const tRir = s.tRir != null ? s.tRir : defT[k];
    const rir = s.p > 0 ? 0 : s.rir,
      cr = corrRir(rir, bias),
      rtf = reps + (cr == null ? corrRir(tRir, bias) : cr);
    return {
      kg: s.kg || 0,
      reps,
      rir,
      tRir,
      rtf,
      gap: rir == null ? 0 : rir - tRir,
      e1: e1Of((s.kg || 0) > 0 ? (s.kg || 0) + bar : 0, rtf),
    }; // gap: what you tapped minus what was planned
  });
  const e1s = sets.map(s => s.e1).filter(x => x != null);
  const cnt = {};
  sets.forEach(s => (cnt[s.kg] = (cnt[s.kg] || 0) + 1));
  const kg = +Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a] || b - a)[0];
  return { d: h.d, sid: h.sid, sets, kg, top: Math.max(...sets.map(s => s.kg)), e1: e1s.length ? Math.max(...e1s) : null };
}

// T16: which sessions are normal, which are one-off spikes or dips
function classify(ms) {
  const acc = [];
  ms.forEach((m, i) => {
    const lv = acc
      .filter(a => a.e1 != null)
      .slice(-BRAIN.levelOf)
      .map(a => a.e1);
    if (!lv.length || m.e1 == null) {
      m.kind = "ok";
      acc.push(m);
      return;
    }
    const level = median(lv),
      lastKg = acc[acc.length - 1].kg;
    const spike = m.e1 > level * (1 + BRAIN.spikeE1) || (lastKg > 0 && m.top > lastKg * (1 + BRAIN.spikeKg));
    const dip = m.e1 < level * (1 - BRAIN.dipE1);
    if (!spike && !dip) {
      m.kind = "ok";
      acc.push(m);
      return;
    }
    m.kind = spike ? "spike" : "dip";
    m.was = m.kind;
    const win = ms.slice(Math.max(0, i - 2), i + 1).filter(x => x.kind === m.kind);
    if (win.length >= 2) {
      win.forEach(x => {
        if (!acc.includes(x)) {
          x.kind = "ok";
          acc.push(x);
        }
      });
      acc.sort((a, b) => ms.indexOf(a) - ms.indexOf(b));
    }
  });
  return acc;
}

// T17, T18: plateaus and the 4-week rep range change. ms = measured sessions, oldest first.
const neighbourBand = (b, ex) => (b === "HEAVY" ? "MAIN" : b === "SMALL" ? "MAIN" : ex.kind === "c" ? "HEAVY" : "SMALL");
function plateauScan(ex, ms, flagOf, foodFirst) {
  const plan = bandOf(ex.r[0], ex.r[1]);
  let block = null,
    noProg = 0,
    flagged = 0,
    waitFood = 0;
  const e1s = [],
    repBest = {},
    events = [];
  ms.forEach((m, i) => {
    if (block && m.d > block.end) block = null;
    const prev = e1s.slice(-BRAIN.plateauLook).filter(x => x != null),
      pmax = prev.length ? Math.max(...prev) : null;
    let repPR = false;
    m.sets.forEach(s => {
      if (repBest[s.kg] != null && s.reps > repBest[s.kg]) repPR = true;
    });
    const prog = i < 1 || repPR || (m.e1 != null && pmax != null && m.e1 >= pmax * (1 + BRAIN.plateauGain));
    m.sets.forEach(s => {
      repBest[s.kg] = Math.max(repBest[s.kg] || 0, s.reps);
    });
    e1s.push(m.e1);
    if (prog) {
      noProg = 0;
      flagged = 0;
      return;
    }
    noProg++;
    if (flagOf && flagOf(m.d)) flagged++;
    if (noProg < BRAIN.plateauExp - 1 + waitFood || flagged > 1) return; // 3 sessions on the same numbers = the first one plus 2 with no progress (rulebook test 9)
    if (!waitFood && foodFirst && foodFirst(m.d)) {
      waitFood = 2;
      events.push({ d: m.d, food: 1 });
      return;
    } // T17.4: eat more first, wait 2 more
    waitFood = 0;
    noProg = 0;
    flagged = 0;
    if (!block) {
      const b = neighbourBand(plan, ex);
      block = { start: addDaysB(m.d, 1), end: addDaysB(m.d, BRAIN.bandDays), band: b, r: BRAIN.bands[b], step: 1 };
    } else block.step = 2;
    events.push({ d: m.d, step: block.step });
  });
  return { block, events, plan };
}
const addDaysB = (d, n) => {
  const t = new Date(d + "T12:00:00");
  t.setDate(t.getDate() + n);
  return t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0");
};
const daysB = (a, b) => Math.round((Date.parse(b + "T12:00:00") - Date.parse(a + "T12:00:00")) / 864e5);
const fitN = (arr, n) => {
  const r = arr.slice(0, n);
  while (r.length < n) r.push(r[r.length - 1]);
  return r;
};
const niceD = d => {
  const t = new Date(d + "T12:00:00");
  return t.getDate() + " " + ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][t.getMonth()];
};
// the next weight on the rack: 8 kg goes to 10, 10 to 12.5 (steps of the gym profile)
const stepUp = (w, step) => Math.round(Math.ceil((w + 1e-6) / step) * step * 100) / 100;
const stepDn = (w, step) => Math.max(step, Math.round(Math.floor((w - 1e-6) / step) * step * 100) / 100);

// T14.4: a new exercise starts from a related one you have done
const BRAIN_RATIO = {
  inc_db_press: [["flat_db_press", 0.85]],
  flat_db_press: [["inc_db_press", 1.15]],
  inc_smith_press: [
    ["flat_smith", 0.85],
    ["inc_db_press", 1.7],
  ],
  flat_smith: [["inc_smith_press", 1.15]],
  mach_inc_press: [
    ["inc_smith_press", 1],
    ["inc_db_press", 1.8],
  ],
  smith_squat: [["squat", 0.9]],
  squat: [["smith_squat", 1.1]],
  leg_press_high: [["leg_press", 0.9]],
  leg_press: [["leg_press_high", 1.1]],
  db_curl: [
    ["hammer_curl", 0.9],
    ["incline_curl", 1.2],
  ],
  incline_curl: [["db_curl", 0.8]],
  hammer_curl: [["db_curl", 1.1]],
  preacher_curl: [["db_curl", 0.9]],
  pulldown_close: [["pulldown", 1]],
  pulldown: [["pulldown_close", 1]],
  cable_row: [["pulldown", 0.9]],
  db_row: [["chest_sup_row", 1.1]],
  chest_sup_row: [["db_row", 0.9]],
  tri_pushdown: [["rope_pushdown", 1.1]],
  rope_pushdown: [["tri_pushdown", 0.9]],
  tri_overhead: [["tri_pushdown", 0.8]],
  db_lat_raise: [["cable_lat_raise", 1]],
  cable_lat_raise: [["db_lat_raise", 1]],
  calf_seated: [["calf_standing", 0.6]],
  calf_standing: [["calf_seated", 1.6]],
  cable_fly_low: [["cable_fly_mid", 1]],
  pec_deck: [["mach_inc_fly", 1]],
  mach_inc_fly: [["pec_deck", 1]],
  rev_pec_deck: [["face_pull", 1.3]],
  face_pull: [["rev_pec_deck", 0.75]],
  bb_ohp: [["db_ohp", 1.6]],
  db_ohp: [["bb_ohp", 0.6]],
  rdl: [["deadlift", 0.7]],
};
function brainSeedFrom(ex, d, bias) {
  for (const [id, ratio] of BRAIN_RATIO[ex.id] || []) {
    const h = brainHist(id).filter(x => x.d < d);
    if (!h.length) continue;
    const rel = getEx(id) || { r: [8, 12], kind: "c" },
      m = measure(h[h.length - 1], rel, bias);
    if (!m.e1) continue;
    return { id, e1: m.e1 * ratio, name: rel.n || id };
  }
  return null;
}

// ----- the day: comeback ramp, bad sleep, check-in, deload (T21, T55, T56, T59, T62) -----
let BRAIN_CACHE = { sig: "", day: {} };
function brainSig() {
  return (
    (typeof EV !== "undefined" ? EV.length + ":" + (EV.length ? EV[EV.length - 1].id : "") : "") +
    ":" +
    (typeof KV !== "undefined" && KV.profile ? JSON.stringify(KV.profile).length : 0) +
    ":" +
    (typeof today === "function" ? today() : "")
  );
}
function brainCacheOk() {
  const s = brainSig();
  if (s !== BRAIN_CACHE.sig) BRAIN_CACHE = { sig: s, day: {} };
}
// 15.35: the brain learns only from real workouts. The fake year (15.29 seed) stays on screen for the design work but never drives a suggestion.
function brainAllSessions() {
  brainCacheOk();
  const C = BRAIN_CACHE.day;
  return C.all || (C.all = (typeof sessionsSorted === "function" ? sessionsSorted() : []).filter(s => sessionSets(s.id).length));
}
function brainSessions() {
  brainCacheOk();
  const C = BRAIN_CACHE.day;
  return C.ses || (C.ses = brainAllSessions().filter(s => !s.seed));
}
const brainHist = (id, skip) => (typeof histFor === "function" ? histFor(id, skip) : []).filter(h => !h.seed);
// T13.6: barbell and Smith lifts are logged as plates only, so the bar is added for the maths
const barOf = ex => {
  if (!ex) return 0;
  const b = brainProfile().bar || {};
  return ex.eq === "bb" ? (b.bb != null ? b.bb : 20) : ex.eq === "smith" ? b.smith || 0 : 0;
};
function sleepMin(d) {
  try {
    const g = typeof n4ghDay === "function" && n4ghDay(d);
    return g && g.sl ? g.sl : null;
  } catch (_) {
    return null;
  }
}
function checkinOf(d) {
  return (typeof KV !== "undefined" && KV["checkin:" + d]) || null;
} // "good" | "ok" | "bad"; none = ok (T59.5)
function brainFlag(d) {
  const sl = sleepMin(d),
    bad = checkinOf(d) === "bad";
  return {
    sleep: sl != null && sl < BRAIN.sleepFlagMin,
    bad,
    low: sl != null && sl < BRAIN.sleepLowMin,
    sl,
    on: (sl != null && sl < BRAIN.sleepFlagMin) || bad,
  };
}

function brainRamp(d) {
  const ds = [
    ...new Set(
      brainSessions()
        .filter(s => s.d <= d)
        .map(s => s.d)
    ),
  ];
  if (!ds.includes(d)) ds.push(d);
  ds.sort();
  for (let i = ds.length - 1; i > 0; i--) {
    const a = ds[i - 1],
      b = ds[i],
      gap = daysB(a, b),
      since = daysB(b, d);
    if (since > 14) break;
    if (gap < 7) continue;
    if (gap <= 13) return since === 0 ? { pct: 0.95, setPct: 1, rir: 2, from: a, gap, wk: 1 } : null;
    if (gap <= 28) return since < 7 ? { pct: 0.9, setPct: 0.6, rir: 2, from: a, gap, wk: 1 } : null;
    return since < 7
      ? { pct: 0.8, setPct: 0.5, rir: 3, from: a, gap, wk: 1 }
      : since < 14
        ? { pct: 0.9, setPct: 0.75, rir: 2, from: a, gap, wk: 2 }
        : null;
  }
  return null;
}

// every exercise measured once per change of the log (spikes, dips and plateau events need only the past)
function brainExAll() {
  brainCacheOk();
  const C = BRAIN_CACHE.day;
  if (C.exAll) return C.exAll;
  const bias = bBias(),
    out = {};
  Object.keys((typeof S !== "undefined" && S && S.byEx) || {}).forEach(id => {
    const ex = getEx(id);
    if (!ex || ex.eq === "bw" || ex.t) return;
    const h = brainHist(id);
    if (!h.length) return;
    const ms = h.map(x => measure(x, ex, bias));
    classify(ms);
    out[id] = {
      ms,
      ev: plateauScan(ex, ms)
        .events.filter(e => !e.food)
        .map(e => e.d),
    };
  });
  return (C.exAll = out);
}
// fatigue signals on day t, from the 14 days before it (T21.1)
function brainSignals(t) {
  const from = addDaysB(t, -14),
    bias = bBias(),
    A0 = brainExAll();
  let A = 0,
    D = 0;
  Object.keys(A0).forEach(id => {
    const { ms, ev } = A0[id],
      past = ms.filter(m => m.d < t);
    if (past.length <= BRAIN.learning + 2 || !past.some(m => m.d >= from)) return; // T31: a LEARNING exercise is not a fatigue signal
    if (past.some(m => m.d >= from && m.was === "dip") || ev.some(e => e >= from && e < t)) A++;
    // D: same weight and reps, corrected RIR 2+ worse than about 3 weeks ago
    const now = past.filter(m => m.d >= addDaysB(t, -7)),
      then = past.filter(m => m.d >= addDaysB(t, -28) && m.d <= addDaysB(t, -18));
    for (const m of now) {
      const o = then.find(x => x.kg === m.kg && Math.abs(x.sets[0].reps - m.sets[0].reps) <= 1);
      if (!o) continue;
      const cr = ss => ss.filter(s => s.rir != null).map(s => corrRir(s.rir, bias)),
        a = cr(m.sets),
        b = cr(o.sets);
      if (a.length && b.length && b.reduce((x, y) => x + y, 0) / b.length - a.reduce((x, y) => x + y, 0) / a.length >= 2) {
        D++;
        break;
      }
    }
  });
  const last6 = brainSessions()
      .filter(s => s.d < t)
      .slice(-6),
    B = last6.filter(s => checkinOf(s.d) === "bad").length >= 3;
  const sl = [...Array(7)].map((_, i) => sleepMin(addDaysB(t, -1 - i))).filter(x => x != null),
    C = sl.length >= 4 && sl.reduce((a, b) => a + b, 0) / sl.length < BRAIN.sleepAvgMin;
  const why = [];
  if (A >= 3) why.push(A + " lifts dipped or got stuck");
  if (B) why.push("3 bad check-ins");
  if (C) why.push("short sleep this week");
  if (D >= 3) why.push("the same weights feel harder");
  return { n: why.length, why };
}
// signals for a past day never change, so they are kept across log changes
const BRAIN_SIG = {};
function brainDeload(d) {
  brainCacheOk();
  const C = BRAIN_CACHE.day;
  if (C["dl:" + d] !== undefined) return C["dl:" + d];
  let out = null;
  const ses = brainSessions();
  // T21: only after 4 weeks of training, never during a comeback ramp, never within 4 weeks of the last deload
  if (ses.length && daysB(ses[0].d, d) >= 28) {
    const trig = t => {
      const k = t + ":" + ses.filter(s => s.d < t).length + ":" + bBias();
      if (BRAIN_SIG[k] === undefined) BRAIN_SIG[k] = brainRamp(t) ? { n: 0, why: [] } : brainSignals(t);
      return BRAIN_SIG[k];
    };
    const days = [...new Set(ses.filter(s => s.d >= addDaysB(d, -62) && s.d <= d).map(s => s.d))];
    if (!days.includes(d)) days.push(d);
    let start = null,
      why = null;
    days.sort().forEach(t => {
      if (daysB(ses[0].d, t) < 28) return;
      if ((!start || daysB(start, t) >= BRAIN.deloadGapDays) && trig(t).n >= 2) {
        start = t;
        why = trig(t).why;
      }
    });
    if (start && daysB(start, d) <= 6) out = { start, why };
  }
  return (C["dl:" + d] = out);
}
function brainDay(d) {
  brainCacheOk();
  const C = BRAIN_CACHE.day;
  if (C["d:" + d]) return C["d:" + d];
  const ramp = brainRamp(d),
    flag = brainFlag(d),
    dl = ramp ? null : brainDeload(d);
  return (C["d:" + d] = { d, ramp, flag, deload: dl, week: brainWeek(d) });
}
// T14: week 1 is calibration, counted from your first workout
function brainWeek(d) {
  const s = brainSessions();
  const f = s.length ? s[0].d : d;
  return Math.max(1, Math.floor(daysB(f <= d ? f : d, d) / 7) + 1);
}

// sets for one planned exercise today (T21.3, T56.1, T62)
function brainSets(n, d) {
  const D = brainDay(d);
  if (D.ramp) return Math.max(1, Math.ceil(n * D.ramp.setPct));
  if (D.deload) return Math.max(1, Math.ceil(n / 2));
  if (D.flag.on) return n > 2 ? Math.max(2, n - 1) : n;
  return n;
}
// target RIR for each set today
function brainRir(rirT, ex, d) {
  const D = brainDay(d),
    heavy = bandOf(ex.r[0], ex.r[1]) === "HEAVY";
  if (D.ramp) return rirT.map(() => D.ramp.rir);
  if (D.deload) return rirT.map(() => 3);
  if (D.flag.on) return rirT.map(r => Math.max(r, heavy ? 2 : 1));
  if (D.week === 1) return rirT.map(() => 2);
  return rirT;
}
// what the day says, one line
function brainDayNote(d) {
  const D = brainDay(d);
  if (D.ramp)
    return (
      "Coming back after " +
      D.ramp.gap +
      " days: " +
      Math.round(D.ramp.pct * 100) +
      "% of your old weights" +
      (D.ramp.setPct < 1 ? ", fewer sets" : "") +
      ", no failure."
    );
  if (D.deload) return "Lighter week: " + D.deload.why.join(" and ") + ". Half the sets, same weights, 3 to 4 reps left.";
  if (D.flag.low) return "Under 4 hours of sleep. A Trump Card or a rest day may be smarter today. Your call.";
  if (D.flag.on) return (D.flag.sleep ? "Short sleep" : "Low energy") + ": one set less on each exercise, same weights, no failure.";
  if (D.week === 1) return "Week 1: finding your weights. Stop with 2 to 3 reps left on every set.";
  return "";
}

// ----- the next target for one exercise (T11 to T18, T56, T62) -----
// hist: [{d, sid, sets:[{kg, reps, rir, tRir, q}]}] oldest first. ctx: {sets, gap, light, rirT, d, day}
function brainExState(ex, hist, d) {
  const bias = bBias(),
    ms = hist.map(h => measure(h, ex, bias)),
    acc = classify(ms);
  const flagOf = x => brainFlag(x).on;
  const foodFirst = x => {
    const ph = brainPhase(x);
    if (ph.mode !== "bulk") return false;
    const w = brainWeightAt(x);
    return w && w.rate != null && w.rate < 0 && w.rate14 != null && w.rate14 < 0;
  };
  const pl = plateauScan(
    ex,
    ms.filter(m => m.d < d),
    flagOf,
    foodFirst
  );
  let block = pl.block && d <= pl.block.end ? pl.block : null;
  const lastKg = ms.length ? ms[ms.length - 1].kg : 0;
  if (block && lastKg > 0 && (ex.step || 2.5) / (lastKg + barOf(ex)) > BRAIN.bigJump) {
    block = null;
    pl.block = null;
    pl.bigStep = true;
  } // T12: small weights move by reps, not by a new rep range
  return { ms, acc, pl, block };
}
function brainTarget(ex, hist, ctx) {
  const d = ctx.d || (typeof today === "function" ? today() : "9999-12-31");
  const n = ctx.sets || 3,
    step = ex.step || 2.5,
    bias = bBias();
  const last0 = hist[hist.length - 1];
  const bwOrTime = ex.eq === "bw" || ex.t;
  const D = ctx.day || { flag: {}, week: 9 };
  // T14: never done before: start from a related exercise if you have done one
  if (!hist.length) {
    const seed = !bwOrTime && brainSeedFrom(ex, d, bias);
    if (seed) {
      const hi = ex.r[1],
        w = Math.max(step, Math.floor((seed.e1 / (1 + (hi + 2 + bias) / 30) - barOf(ex)) / step) * step);
      return {
        kg: w,
        reps: fitN([hi], n),
        sets: n,
        tag: "new",
        guess: true,
        brain: 1,
        reason:
          "First time. Worked out from your " + seed.name + ": try " + kgTxt(w) + " kg for about " + hi + " reps, 2 to 3 left in the tank.",
      };
    }
    return smartTarget(ex, [], ctx);
  }
  if (bwOrTime || !(last0.sets[0] || {}).kg) return smartTarget(ex, hist, ctx);
  const S0 = brainExState(ex, hist, d),
    all = S0.ms,
    acc = S0.acc,
    block = S0.block;
  const lo = (block ? block.r : ex.r)[0],
    hi = (block ? block.r : ex.r)[1];
  const rirT = ctx.rirT || rirTargets(ex, null, 99, n),
    last = all[all.length - 1];
  // T62: coming back after a break: a share of the weights from before the break
  if (D.ramp) {
    const pre = all.filter(m => m.d <= D.ramp.from),
      ref = pre[pre.length - 1] || last;
    const w = Math.max(step, Math.floor((ref.kg * D.ramp.pct) / step) * step);
    return {
      kg: w,
      reps: fitN(
        ref.sets.map(s => Math.max(lo, Math.min(hi, s.reps))),
        n
      ),
      sets: n,
      tag: "back",
      brain: 1,
      e1: ref.e1,
      r: block ? block.r : null,
      reason:
        "Back after " +
        D.ramp.gap +
        " days. " +
        Math.round(D.ramp.pct * 100) +
        "% of your " +
        kgTxt(ref.kg) +
        " kg. Stop with " +
        D.ramp.rir +
        " reps left.",
    };
  }
  // T14.5: not done for 8 weeks or more: one easy session to find the weight again
  if (daysB(last0.d, d) >= 56) {
    const w = Math.max(step, Math.floor((last.kg * 0.9) / step) * step);
    return {
      kg: w,
      reps: fitN([hi], n),
      sets: n,
      tag: "back",
      brain: 1,
      e1: last.e1,
      r: block ? block.r : null,
      reason: "Not done for " + Math.round(daysB(last0.d, d) / 7) + " weeks. Start at " + kgTxt(w) + " kg and stop with 2 to 3 reps left.",
    };
  }
  const ref = acc[acc.length - 1];
  const note =
    last !== ref
      ? "Last time looked like a one-off " + (last.kind === "spike" ? "high" : "low") + " day, so this is based on " + niceD(ref.d) + ". "
      : "";
  const lastTxt = note + "Last time " + kgTxt(ref.kg) + " kg × " + ref.sets.map(s => s.reps).join(", ") + ". ";
  const kg = ref.kg,
    reps = ref.sets.map(s => s.reps),
    r = fitN(reps, n);
  const tr = k => (rirT[k] != null ? rirT[k] : rirT[rirT.length - 1]);
  const B0 = barOf(ex),
    predAt = (w, k) => predReps(ref.e1, w + B0, tr(k), bias);
  const clampR = x => Math.max(lo, Math.min(hi, x));
  const out = (k, rr, tag, why) => ({
    kg: k,
    reps: fitN(rr, n),
    sets: n,
    tag,
    reason: (lastTxt + (typeof rangeNote === "string" ? rangeNote : "") + why).trim(),
    brain: 1,
    e1: ref.e1,
    r: block ? block.r : null,
  });
  const next = stepUp(kg, step),
    jump = (next - kg) / (kg + B0);
  const pNext = ref.e1 ? predReps(ref.e1, next + B0, rirT[0] != null ? rirT[0] : 2, bias) : null;
  const cap =
    jump > BRAIN.bigJump || (pNext != null && pNext < lo - 1) || (pNext == null && jump > BRAIN.bigJump / 2) ? hi + BRAIN.overshoot : hi; // T12: build reps while the next weight is too far
  const oneStep = D.week <= 2; // T14.3: week 2 caps load increases at one step

  // T18: the rep range just changed (plateau block started or ended): reset the weight from your estimated max
  const refBlock = S0.pl.block && ref.d >= S0.pl.block.start && ref.d <= S0.pl.block.end;
  let rangeNote = "";
  if (ref.e1 && !!block !== !!refBlock) {
    const T = lo + 2,
      big = step / (kg + B0) > 0.2;
    let best = kg,
      bd = 99;
    for (let w = Math.max(step, Math.floor((kg * (big ? 1 : 0.6)) / step) * step); w <= kg * (big ? 1 : 1.4) + 1e-9; w = stepUp(w, step)) {
      const p = predAt(w, 0);
      if (p != null && p >= lo && Math.abs(p - T) < bd) {
        bd = Math.abs(p - T);
        best = w;
      }
    }
    if (best === kg)
      rangeNote = block
        ? "Stuck for " + BRAIN.plateauExp + " sessions, so for 4 weeks this one moves to " + lo + " to " + hi + " reps. "
        : "The 4 weeks on new reps are done, back to " + lo + " to " + hi + ". ";
    else
      return out(
        best,
        r.map((_, k) => clampR(predAt(best, k) || lo)),
        "reset",
        block
          ? "Stuck for " +
              BRAIN.plateauExp +
              " sessions, so for 4 weeks this one moves to " +
              lo +
              " to " +
              hi +
              " reps. New weight: " +
              kgTxt(best) +
              " kg."
          : "The 4 weeks on new reps are done. Back to " + lo + " to " + hi + " reps at " + kgTxt(best) + " kg."
      );
  }
  // much too heavy: even the best set can't reach the range
  if (ref.e1 && predAt(kg, 0) != null && predAt(kg, 0) < lo - 2) {
    let w = stepDn(kg, step);
    while (w > step && predAt(w, 0) < lo) w = stepDn(w, step);
    if ((kg - stepDn(kg, step)) / (kg + B0) > 0.2)
      return out(
        kg,
        r.map((_, k) => Math.max(1, predAt(kg, k))),
        "hold",
        "Heavy for the " +
          lo +
          " to " +
          hi +
          " range, but the next weight down is a big drop. Keep " +
          kgTxt(kg) +
          " kg and do what you can."
      );
    return out(
      w,
      r.map((_, k) => clampR(predAt(w, k))),
      "down",
      "Too heavy for the " + lo + " to " + hi + " range. Go to " + kgTxt(w) + " kg."
    );
  }
  // T15: much too hard (flagged days count half, T15.6 / T56.3)
  const half = m => (brainFlag(m.d).on ? 0.5 : 1),
    w0 = half(ref);
  if (ref.sets.some(s => s.gap * w0 <= BRAIN.hardGap)) {
    const prev = acc[acc.length - 2],
      twice = prev && prev.kg === kg && prev.sets.some(s => s.gap * half(prev) <= BRAIN.hardGap);
    if (twice) {
      const nk = stepDn(kg, step);
      if ((kg - nk) / (kg + B0) > 0.2)
        return out(
          kg,
          r.map((x, k) => Math.max(1, Math.min(x, predAt(kg, k) || x))),
          "hold",
          "Harder than planned two times in a row. The next weight down is a big drop, so keep " + kgTxt(kg) + " kg and do a few reps less."
        );
      return out(
        nk,
        r.map((_, k) => clampR(predAt(nk, k) || lo)),
        "down",
        "Harder than planned two times in a row. One step lighter: " + kgTxt(nk) + " kg."
      );
    }
    if (bandOf(lo, hi) === "HEAVY")
      return out(kg, r, "hold", "That was harder than planned. Same weight, same reps. Aim to make it feel easier.");
  }
  // T15: much too easy on every set = skip ahead
  if (ref.e1 && ref.sets.every(s => s.gap * w0 >= BRAIN.skipGap)) {
    const want = clampR(Math.min(...reps));
    let w = kg,
      t = next;
    while (t <= kg * (1 + BRAIN.skipMaxPct) + 1e-9) {
      if (Math.round(30 * (ref.e1 / (t + B0) - 1) - corrRir(tr(0), bias)) >= want) w = t;
      if (oneStep) break;
      t = stepUp(t, step);
    }
    if (w > kg)
      return out(
        w,
        r.map((_, k) => clampR(predAt(w, k))),
        "up",
        "Every set was much easier than planned. Jump to " + kgTxt(w) + " kg."
      );
  }
  // T11, T12: top of the range on every set
  const atTop = ref.sets.length >= Math.min(n, 2) && ref.sets.every(s => s.reps >= hi && s.gap >= BRAIN.loadUpGap);
  const ev = S0.pl.events[S0.pl.events.length - 1];
  const plNote = ev && ev.step === 2 && block ? " Stuck again: " + brainSwapTxt(ex) : "";
  const foodNote =
    ev && ev.food && daysB(ev.d, d) < 21 ? " No progress lately and your weight is dropping: eat more before anything else changes." : "";
  if (atTop) {
    if (ref.e1) {
      // T12: load up when the next weight still lands in the range (a small jump may start 1 rep under it)
      const p = r.map((_, k) => predAt(next, k));
      if (p[0] >= lo - (jump <= BRAIN.bigJump ? 1 : 0))
        return out(
          next,
          p.map(x => Math.max(lo - 1, Math.min(hi, x))),
          "up",
          "Every set hit the top. Go up to " + kgTxt(next) + " kg."
        );
      if (ref.sets.every(s => s.reps >= hi + BRAIN.overshoot))
        return out(
          next,
          p.map(x => Math.max(1, x)),
          "up",
          "Go up to " + kgTxt(next) + " kg. Fewer reps for a session or two, that is fine."
        );
    } else if (ref.sets.every(s => s.reps >= hi + BRAIN.overshoot)) {
      return out(next, fitN([lo], n), "up", "Go up to " + kgTxt(next) + " kg and start at " + lo + " reps.");
    }
    const t = r.map(x => Math.min(cap, x)),
      i = t.indexOf(Math.min(...t));
    t[i] = Math.min(cap, t[i] + 1);
    return out(kg, t, "reps", "The next weight is a " + Math.round(jump * 100) + "% jump, too big. Build to " + cap + " reps first.");
  }
  // T11: same weight, one more rep on the weakest set
  const t = r.slice(),
    i = t.indexOf(Math.min(...t));
  t[i] = Math.min(cap, t[i] + 1);
  for (let k = 0; k < t.length; k++) t[k] = Math.min(cap, Math.max(Math.min(lo, cap), t[k]));
  const bigNote =
    cap > hi && Math.max(...t) >= hi - 1
      ? " The next weight (" +
        kgTxt(next) +
        " kg) is a " +
        Math.round(jump * 100) +
        "% jump, so build past " +
        hi +
        " reps first, up to " +
        cap +
        "."
      : "";
  return out(kg, t, "reps", "Same weight. Beat your weakest set by 1 rep." + bigNote + plNote + foodNote);
}
function brainTargetCtx(ex, hist, ctx) {
  const t = brainTarget(ex, hist, ctx);
  if (!t.brain) return t;
  if (ctx.light) t.reason = "Light pump. Stop 2 to 3 reps short of failure. " + t.reason;
  const dn = ctx.day ? brainDayNote(ctx.d) : "";
  if (dn && t.tag !== "back") t.reason = dn + " " + t.reason;
  return t;
}
// reps for a weight you typed yourself
function brainRepsAt(e1, kg, tRir, ex) {
  const p = predReps(e1, kg + barOf(ex), tRir, bBias());
  return p == null ? null : Math.max(1, Math.min(BRAIN.maxPredReps, p));
}

// ----- Find replacement (T29) and the swap line for a second plateau (T18.2) -----
function brainReplacements(exId, have) {
  const ex = getEx(exId);
  if (!ex || typeof EXERCISES === "undefined") return [];
  const F = (typeof FOCUS !== "undefined" && FOCUS) || {},
    fa = F[exId] || [ex.m];
  return EXERCISES.filter(o => o.id !== exId && (!have || have(o)))
    .map(o => {
      const fb = F[o.id] || [o.m];
      let sc = 0;
      if (fb[0] === fa[0]) sc += 10;
      fa.slice(1).forEach(m => {
        if (fb.includes(m)) sc += 2;
      });
      if (o.kind === ex.kind) sc += 3;
      if (o.eq === ex.eq) sc += 1;
      if (o.eq === "bw" && ex.eq !== "bw") sc -= 4;
      return { id: o.id, n: o.n, sc, ratio: ((BRAIN_RATIO[o.id] || []).find(x => x[0] === exId) || [0, 0.8])[1] };
    })
    .filter(x => x.sc >= 10)
    .sort((a, b) => b.sc - a.sc)
    .slice(0, 3);
}
function brainSwapTxt(ex) {
  const r = brainReplacements(ex.id)[0];
  return r ? "swap to " + r.n + " next block." : "try a different exercise for this muscle next block.";
}

// ----- missed days: the plan is a queue (T38) -----
function brainQueue(from, n) {
  const order = [],
    dm = typeof DAYMAP !== "undefined" ? DAYMAP : [];
  for (let i = 0; i < 7; i++) if (dm[i]) order.push(dm[i]);
  const wd = x => new Date(x + "T12:00:00").getDay(),
    out = [];
  if (!order.length) return out;
  const all = brainSessions(),
    real = all.filter(s => s.dayKey && order.includes(s.dayKey) && s.d <= from);
  const lastS = real[real.length - 1];
  if (!lastS || daysB(lastS.d, from) > 6) {
    for (let i = 0; i < n; i++) out.push(dm[wd(addDaysB(from, i))] || null);
    return out;
  }
  let idx = order.indexOf(lastS.dayKey),
    start = 0;
  if (lastS.d === from) {
    out.push(lastS.dayKey);
    start = 1;
  }
  // planned days missed this week (Sunday to yesterday)
  const w0 = addDaysB(from, -wd(from));
  let missed = 0;
  for (let x = w0; x < from; x = addDaysB(x, 1)) if (dm[wd(x)] && !all.some(s => s.d === x)) missed++;
  for (let i = start; i < n; i++) {
    const x = addDaysB(from, i),
      sameWeek = i < 7 - wd(from);
    if (!dm[wd(x)] && !(missed >= 2 && sameWeek)) {
      out.push(null);
      continue;
    } // the rest day stays rest unless 2+ days were missed this week
    idx = (idx + 1) % order.length;
    out.push(order[idx]);
  }
  return out;
}

// ----- weight trend and food (T64, T65) -----
function brainWeights() {
  return (typeof weightList === "function" ? weightList() : []).filter(w => w.kg > 0);
}
function brainTrend() {
  brainCacheOk();
  const C = BRAIN_CACHE.day;
  if (C.trend) return C.trend;
  const ws = brainWeights(),
    out = [];
  let t = null;
  ws.forEach((w, i) => {
    if (t == null) {
      t = w.kg;
      out.push({ d: w.d, kg: w.kg, trend: t });
      return;
    }
    if (Math.abs(w.kg - t) > BRAIN.wOutlier) {
      const nx = ws[i + 1];
      if (!(nx && daysB(w.d, nx.d) === 1 && Math.abs(nx.kg - w.kg) < 1)) {
        out.push({ d: w.d, kg: w.kg, trend: t, skip: 1 });
        return;
      }
    }
    t = t + BRAIN.wAlpha * (w.kg - t);
    out.push({ d: w.d, kg: w.kg, trend: t });
  });
  return (C.trend = out);
}
function trendOn(tr, d) {
  let v = null;
  for (const x of tr) {
    if (x.d > d) break;
    v = x.trend;
  }
  return v;
}
function brainWeightAt(d) {
  const tr = brainTrend();
  if (!tr.length || tr[0].d > addDaysB(d, -14)) return { trend: trendOn(tr, d), rate: null, rate14: null };
  const now = trendOn(tr, d),
    b = trendOn(tr, addDaysB(d, -14)),
    c = tr[0].d <= addDaysB(d, -28) ? trendOn(tr, addDaysB(d, -28)) : null;
  return { trend: now, rate: (now - b) / 2, rate14: c != null ? (b - c) / 2 : null };
}
function brainWaistRise(d) {
  const w = typeof S !== "undefined" && S && S.waists ? Object.values(S.waists).sort((a, b) => (a.d < b.d ? -1 : 1)) : [];
  if (w.length < 2) return false;
  const now = w.filter(x => x.d <= d).pop(),
    old = w.filter(x => x.d <= addDaysB(d, -28)).pop();
  if (!now || !old) return false;
  return (now.inch - old.inch) * 2.54 > 1.5;
}
function brainFood(d) {
  brainCacheOk();
  const C = BRAIN_CACHE.day;
  if (C["fd:" + d]) return C["fd:" + d];
  const tr = brainTrend();
  if (!tr.length) return (C["fd:" + d] = { line: "Weigh in every morning and NitFit will track your trend.", kind: "none" });
  const ph = brainPhase(d),
    p = brainProfile(),
    W = brainWeightAt(d);
  if (W.rate == null)
    return (C["fd:" + d] = {
      line: "Trend weight " + W.trend.toFixed(1) + " kg. After two weeks of weigh-ins your weekly rate shows here.",
      kind: "none",
    });
  let last = null;
  const first = tr[0].d;
  for (let x = addDaysB(first, 21) > addDaysB(d, -60) ? addDaysB(first, 21) : addDaysB(d, -60); x <= d; x = addDaysB(x, 1)) {
    if (last && daysB(last.d, x) < 14) continue;
    const a = brainWeightAt(x),
      b = brainWeightAt(addDaysB(x, -7));
    if (a.rate == null || b.rate == null) continue;
    const phx = brainPhase(x),
      waist = brainWaistRise(x);
    if (waist && phx.mode === "bulk" && a.rate >= phx.band[0]) last = { d: x, kind: "hold" };
    else if (a.rate < phx.band[0] && b.rate < phx.band[0] && !(waist && phx.mode === "bulk")) last = { d: x, kind: "more" };
    else if (a.rate > phx.band[1] && b.rate > phx.band[1]) last = { d: x, kind: "less" };
  }
  const rateTxt = (W.rate >= 0 ? "+" : "") + W.rate.toFixed(2) + " kg a week",
    aim = ph.mode === "keep" ? "holding steady" : (ph.mode === "bulk" ? "a bulk of " : "a cut of ") + Math.abs(ph.rate) + " kg a week";
  const base = "Trend " + W.trend.toFixed(1) + " kg, " + rateTxt + ". You aim for " + aim + ".";
  let res;
  if (last && daysB(last.d, d) < 14) {
    if (last.kind === "more")
      res = { kind: "more", line: base + " Eat more: add about 200 calories a day. For example " + p.foodMore.join(", or ") + "." };
    else if (last.kind === "less")
      res = { kind: "less", line: base + " Ease off: about 150 calories less a day. For example " + p.foodLess.join(", or ") + "." };
    else res = { kind: "hold", line: base + " Your waist went up more than 1.5 cm in 4 weeks. Hold food steady." };
  } else {
    const inBand = W.rate >= ph.band[0] && W.rate <= ph.band[1];
    res = { kind: inBand ? "ok" : "watch", line: base + (inBand ? " On track." : " NitFit waits 2 weeks before it changes your food.") };
  }
  return (C["fd:" + d] = res);
}

// ----- Training score (T72) -----
const isHard = (rir, corrected) => rir == null || (corrected ? corrRir(rir, bBias()) : rir) <= BRAIN.hardRir;
function brainDayScore(d) {
  brainCacheOk();
  const C = BRAIN_CACHE.day;
  if (C["sc:" + d] !== undefined) return C["sc:" + d];
  const ses = brainAllSessions().filter(s => s.d === d);
  if (!ses.length) return (C["sc:" + d] = null);
  const bias = bBias(),
    Q = BRAIN.score;
  const items = [];
  ses.forEach(s => (s.items || []).forEach(it => items.push(it)));
  const sets = [];
  ses.forEach(s => sessionSets(s.id).forEach(x => sets.push(x)));
  const planN = {};
  items.forEach(it => (planN[it.ex] = (planN[it.ex] || 0) + (it.n || it.sets || 0)));
  const planEx = Object.keys(planN),
    main = id => (getEx(id) || {}).m;
  const byEx = {};
  sets.forEach(x => (byEx[x.exId] = byEx[x.exId] || []).push(x));
  // T72.2: an unplanned exercise for the same main muscle covers a missed planned one
  const swapFor = {};
  planEx
    .filter(id => !byEx[id])
    .forEach(id => {
      const o = Object.keys(byEx).find(e => !planN[e] && !Object.values(swapFor).includes(e) && main(e) === main(id));
      if (o) swapFor[id] = o;
    });
  let hardDone = 0,
    hardPlan = 0,
    exDone = 0,
    extra = 0;
  planEx.forEach(id => {
    const got = (byEx[id] || byEx[swapFor[id]] || []).slice().sort((a, b) => a.idx - b.idx),
      n = planN[id];
    hardPlan += n;
    if (got.length) exDone++;
    got.forEach((x, k) => {
      if (k < n) {
        if (isHard(x.rir, true)) hardDone++;
      } else if (x.rir != null && x.rir <= 1) extra++;
    });
  });
  const planMus = new Set(planEx.map(main));
  Object.keys(byEx)
    .filter(id => !planN[id] && !Object.values(swapFor).includes(id))
    .forEach(id => {
      if (planMus.has(main(id)))
        byEx[id].forEach(x => {
          if (x.rir != null && x.rir <= 1) extra++;
        });
    });
  if (!planEx.length) {
    hardPlan = 18;
    hardDone = sets.filter(x => isHard(x.rir, true)).length;
  }
  const setsPts = Q.sets * Math.min(1, hardPlan ? hardDone / hardPlan : 0);
  const exPts = planEx.length ? (Q.ex * exDone) / planEx.length : Q.ex * Math.min(1, Object.keys(byEx).length / 6);
  const effHit = sets.filter(x => x.rir == null || Math.abs(corrRir(x.rir, bias) - (x.tRir != null ? x.tRir : 2)) <= 1).length;
  const effPts = sets.length ? (Q.effort * effHit) / sets.length : 0;
  // T72.4: records (estimated max or reps at a weight used before), not while an exercise is LEARNING
  const PR = brainPrDays();
  let prs = 0;
  Object.keys(byEx).forEach(id => {
    if (PR[id] && PR[id].has(d)) prs++;
  });
  const prPts = Math.min(Q.prMax, prs * Q.pr),
    xPts = Q.extra * Math.min(1, extra / Q.extraSets) * (setsPts / Q.sets);
  const perfect = setsPts >= Q.sets && exPts >= Q.ex && effPts >= Q.effort && prPts >= Q.prMax && xPts >= Q.extra;
  const total = Math.min(perfect ? 100 : 99, Math.round(setsPts + exPts + effPts + prPts + xPts));
  return (C["sc:" + d] = {
    total,
    parts: { sets: setsPts, ex: exPts, effort: effPts, records: prPts, extra: xPts },
    prs,
    hardDone,
    hardPlan,
    extra,
    exDone,
    exPlan: planEx.length,
  });
}

// the days each exercise set a record, worked out once per change of the log
function brainPrDays() {
  brainCacheOk();
  const C = BRAIN_CACHE.day;
  if (C.prDays) return C.prDays;
  const bias = bBias(),
    out = {};
  Object.keys((typeof S !== "undefined" && S && S.byEx) || {}).forEach(id => {
    const ex = getEx(id);
    if (!ex || ex.eq === "bw") return;
    const h = histFor(id);
    let maxE = 0,
      n = 0;
    const rb = {},
      days = new Set();
    h.forEach(x => {
      if (
        n >= BRAIN.learning &&
        x.sets.some(st => {
          const e = brainSetE1(st, bias).e1;
          return (e && e > maxE + 0.01) || (rb[st.kg] != null && st.reps > rb[st.kg]);
        })
      )
        days.add(x.d);
      x.sets.forEach(st => {
        const e = brainSetE1(st, bias).e1;
        if (e) maxE = Math.max(maxE, e);
        rb[st.kg] = Math.max(rb[st.kg] || 0, st.reps);
      });
      n++;
    });
    out[id] = days;
  });
  return (C.prDays = out);
}
// ----- drop sets (T39, T44): which exercises of a workout get one on their last set -----
const BRAIN_DROPS_MAX = 3; // drops after one set (Nit: 35 > 27.5 > 22.5 > 17.5)
function brainDropPlan(sess) {
  brainCacheOk();
  const C = BRAIN_CACHE.day,
    k0 = "dp:" + sess.id + ":" + (sess.items || []).map(x => x.ex).join(",");
  if (C[k0]) return C[k0];
  const D = brainDay(sess.d),
    ph = brainPhase(sess.d),
    weak = brainProfile().weak || [],
    hold = brainProfile().hold || [];
  let out = [];
  if (!D.deload && !D.ramp && !D.flag.on && ph.mode !== "cut") {
    // T44.4: never on a cut, a deload, a comeback or a bad day
    const ok = (sess.items || [])
      .map((it, i) => {
        const ex = getEx(it.ex);
        if (!ex || it.light) return null;
        const r = it.r || ex.r,
          band = bandOf(r[0], r[1]);
        if (band === "HEAVY" || !["machine", "cable", "db"].includes(ex.eq) || ex.m === "Neck" || hold.includes(ex.m) || ex.t) return null; // T39.1, T44.5
        if (!brainHist(it.ex, sess.id).length) return null; // the very first time you do it, find the weight first (T31)
        return { i, pri: weak.includes(ex.m) ? 0 : 1 };
      })
      .filter(Boolean);
    out = ok
      .filter(x => x.pri === 0)
      .concat(ok.filter(x => x.pri === 1))
      .slice(0, 3)
      .map(x => x.i)
      .sort((a, b) => a - b); // T44.3, T44.5: weak points first, 3 at most
  }
  return (C[k0] = out);
}
// T1: a set counts toward a muscle's weekly sets only if it was hard (RIR 0 to 4, or not tapped)
const brainSetCounts = x => !x.w && isHard(x.rir, false);
// T73.1: a streak week has at least trainDays - 1 sessions
const brainStreakNeed = () => Math.max(1, brainProfile().trainDays - 1);

// ----- Trump Card (T70, T71): today's plan in 15 to 30 minutes. Pure; the screen for it comes with the UI work. -----
const BRAIN_MIN = { HEAVY: 3.5, MAIN: 2.5, SMALL: 1.75 };
function brainTrump(items, minutes, weak) {
  const W = weak || ["Quads", "Hamstrings", "Calves", "Biceps", "Triceps"];
  const info = it => {
    const ex = getEx(it.ex) || { m: "", r: [8, 12] },
      r = it.r || ex.r;
    return { m: ex.m, band: bandOf(r[0], r[1]) };
  };
  const ranked = items
    .map(it => {
      const f = info(it);
      return { it, f, s: (W.includes(f.m) ? 2 : 1) / BRAIN_MIN[f.band] };
    })
    .sort((a, b) => b.s - a.s);
  const first = ranked.find(x => x.f.band === "HEAVY" && W.includes(x.f.m)) || ranked.find(x => x.f.band === "HEAVY") || ranked[0];
  const out = [];
  let t = 3 + 1.5; // back fix 3 min, one warm-up
  const add = (x, sets) => {
    const cost = sets * BRAIN_MIN[x.f.band] * (out.length % 2 ? 0.6 : 1) + 1;
    if (t + cost > minutes) return;
    t += cost;
    out.push(
      Object.assign({}, x.it, {
        sets,
        n: sets,
        ss: out.length ? "T" + Math.ceil(out.length / 2) : undefined,
        trump: 1,
        last: out.length ? "drop" : undefined,
      })
    );
  };
  if (first) add(first, 2);
  ranked.filter(x => x !== first).forEach(x => add(x, 1));
  return { items: out, minutes: Math.round(t) };
}

if (typeof module !== "undefined") module.exports = { BRAIN };
