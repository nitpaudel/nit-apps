// ---------------------------------------------------------------------------
// NitFit brain, step 1 (16.0, 22 Dec 2026): the next weight and reps.
// One brain for every person. It only READS the log. Everything personal
// comes from the profile; every number comes from BRAIN below.
// Rules: "NitFit Algorithm Rulebook.md", topics 11 to 16.
// ---------------------------------------------------------------------------

// All tunable numbers live here.
const BRAIN = {
  rirBias: 1,            // Topic 6: people guess about 1 rep too few left. Tapped F (0) is never corrected.
  e1rmMaxRtf: 20,        // Topic 13: no estimated max when reps to failure are over 20
  bigJump: 0.10,         // Topic 12: a jump over 10% is a big jump
  overshoot: 5,          // Topic 12: reps above the top allowed while waiting for a big jump
  loadUpGap: -1,         // Topic 11 and 15: a set counts as "at the top" if it was at most 1 rep harder than planned
  skipGap: 2,            // Topic 15: every set 2 or more reps easier than planned = skip ahead
  hardGap: -2,           // Topic 15: 2 or more reps harder than planned
  skipMaxPct: 0.25,      // safety: skip ahead never adds more than 25% in one go
  spikeE1: 0.08,         // Topic 16: e1RM 8% over the current level = spike
  spikeKg: 0.15,         // Topic 16: weight 15% over the last normal weight = spike
  dipE1: 0.08,           // Topic 16: e1RM 8% under the current level = dip
  levelOf: 3,            // Topic 16: current level = middle of the last 3 normal sessions
  repRound: 0.34,        // predicted reps: 11.7 counts as 12, 11.5 stays 11
};

// The person. Until onboarding exists everyone gets these defaults.
const BRAIN_PROFILE_DEFAULT = { rirBias: BRAIN.rirBias };
function brainProfile() {
  const p = (typeof KV !== "undefined" && KV.profile) || {};
  return Object.assign({}, BRAIN_PROFILE_DEFAULT, p);
}

// ----- core maths (Topics 6, 13) -----
const bandOf = (lo, hi) => hi <= 10 ? "HEAVY" : lo >= 12 ? "SMALL" : "MAIN";
function corrRir(rir, bias) { if (rir == null) return null; return rir <= 0 ? 0 : rir + bias; }
function rtfOf(s, bias, fallbackRir) { const r = corrRir(s.rir != null ? s.rir : fallbackRir, bias); return s.reps + (r == null ? 0 : r); }
function e1Of(kg, rtf) { return kg > 0 && rtf <= BRAIN.e1rmMaxRtf ? kg * (1 + rtf / 30) : null; }
function predReps(e1, kg, tRir) { if (!e1 || !kg) return null; return Math.floor(30 * (e1 / kg - 1) - tRir + BRAIN.repRound); }
function median(a) { const b = a.slice().sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; }

// one past session, measured
function measure(h, ex, bias) {
  const n = h.sets.length, defT = rirTargets(ex, null, 99, n);
  const sets = h.sets.map((s, k) => {
    const reps = s.q === "cheated" ? Math.max(0, s.reps - 2) : s.reps;
    const tRir = s.tRir != null ? s.tRir : defT[k];
    const rtf = rtfOf({ reps, rir: s.rir }, bias, tRir);
    const cr = corrRir(s.rir, bias);
    return { kg: s.kg || 0, reps, rir: s.rir, tRir, rtf, gap: cr == null ? 0 : cr - tRir, e1: e1Of(s.kg || 0, rtf) };
  });
  const e1s = sets.map(s => s.e1).filter(x => x != null);
  // working weight = the weight used most (ties: the heavier)
  const cnt = {}; sets.forEach(s => cnt[s.kg] = (cnt[s.kg] || 0) + 1);
  const kg = +Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a] || b - a)[0];
  return { d: h.d, sets, kg, top: Math.max(...sets.map(s => s.kg)), e1: e1s.length ? Math.max(...e1s) : null, seed: !!h.seed };
}

// Topic 16: which sessions are normal, which are one-off spikes or dips
function classify(ms) {
  const acc = [];
  ms.forEach((m, i) => {
    const lv = acc.filter(a => a.e1 != null).slice(-BRAIN.levelOf).map(a => a.e1);
    if (!lv.length || m.e1 == null) { m.kind = "ok"; acc.push(m); return; }
    const level = median(lv), lastKg = acc[acc.length - 1].kg;
    const spike = m.e1 > level * (1 + BRAIN.spikeE1) || (lastKg > 0 && m.top > lastKg * (1 + BRAIN.spikeKg));
    const dip = m.e1 < level * (1 - BRAIN.dipE1);
    if (!spike && !dip) { m.kind = "ok"; acc.push(m); return; }
    m.kind = spike ? "spike" : "dip";
    const win = ms.slice(Math.max(0, i - 2), i + 1).filter(x => x.kind === m.kind);
    if (win.length >= 2) { win.forEach(x => { if (!acc.includes(x)) { x.kind = "ok"; acc.push(x); } }); m.kind = "ok"; }   // 2 of 3: it is real
  });
  return acc;
}

const fitN = (arr, n) => { const r = arr.slice(0, n); while (r.length < n) r.push(r[r.length - 1]); return r; };

// The next target for one exercise. Same shape as coachTarget: {kg, reps, sets, tag, reason}.
// hist: [{d, seed, sets:[{kg, reps, rir, tRir, q}]}] oldest first. ctx: {sets, gap, easy, light, flags, deload, rirT}
function brainTarget(ex, hist, ctx) {
  const n = ctx.sets || 3, lo = ex.r[0], hi = ex.r[1], step = ex.step || 2.5;
  const bwOrTime = ex.eq === "bw" || ex.t || !hist.length || !(hist[hist.length - 1].sets[0] || {}).kg;
  // first time, bodyweight, timed, comeback, bad days and easy weeks: the old coach rules still apply here (later steps replace them)
  if (bwOrTime || ctx.deload || ctx.gap >= 7 || ctx.flags) return smartTarget(ex, hist, ctx);
  const bias = brainProfile().rirBias;
  const all = hist.map(h => measure(h, ex, bias)), acc = classify(all);
  const last = all[all.length - 1], ref = acc[acc.length - 1];
  const rirT = ctx.rirT || rirTargets(ex, null, 99, n), u = s => s.kg > 0 ? kgTxt(s.kg) + " kg" : "";
  const note = last !== ref ? "Last time looked like a one-off " + (last.kind === "spike" ? "high" : "low") + " day, so this is based on " + niceD(ref.d) + ". " : "";
  const lastTxt = note + "Last time " + kgTxt(ref.kg) + " kg × " + ref.sets.map(s => s.reps).join(", ") + ". ";
  const kg = ref.kg, reps = ref.sets.map(s => s.reps), r = fitN(reps, n);
  const out = (k, rr, tag, why) => ({ kg: k, reps: fitN(rr, n), sets: n, tag, reason: (lastTxt + why).trim(), brain: 1 });
  const predAt = (w, k) => predReps(ref.e1, w, rirT[k] != null ? rirT[k] : rirT[rirT.length - 1]);
  const next = Math.round((kg + step) * 100) / 100;   // the next real step on this machine or dumbbell rack
  const jump = (next - kg) / kg, cap = jump > BRAIN.bigJump ? hi + BRAIN.overshoot : hi;

  // much too heavy: even the best set can't reach the range
  if (ref.e1 && predAt(kg, 0) != null && predAt(kg, 0) < lo - 2) {
    let w = kg - step; while (w > step && predAt(w, 0) < lo) w = snap(w - step, step, 0);
    w = Math.max(step, w);
    return out(w, r.map((_, k) => Math.max(lo, Math.min(hi, predAt(w, k)))), "down", "Too heavy for the " + lo + " to " + hi + " range. Go to " + kgTxt(w) + " kg.");
  }
  // Topic 15: much too hard
  const hard = ref.sets.some(s => s.gap <= BRAIN.hardGap);
  if (hard) {
    const prev = acc[acc.length - 2], twice = prev && prev.kg === kg && prev.sets.some(s => s.gap <= BRAIN.hardGap);
    if (twice) { const nk = Math.max(step, snap(kg - step, step, 0)); return out(nk, fitN([lo], n).map((_, k) => Math.max(lo, Math.min(hi, predAt(nk, k) || lo))), "down", "Harder than planned two times in a row. One step lighter: " + kgTxt(nk) + " kg."); }
    if (bandOf(lo, hi) === "HEAVY") return out(kg, r, "hold", "That was harder than planned. Same weight, same reps. Aim to make it feel easier.");
  }
  // Topic 15: much too easy on every set = skip ahead
  if (ref.e1 && ref.sets.every(s => s.gap >= BRAIN.skipGap)) {
    const want = Math.max(lo, Math.min(hi, Math.min(...reps)));
    let w = kg, t = kg + step;
    while (t <= kg * (1 + BRAIN.skipMaxPct) + 1e-9) { if (Math.round(30 * (ref.e1 / t - 1) - rirT[0]) >= want) w = t; t = snap(t + step, step, 0) > t ? snap(t + step, step, 0) : t + step; }
    if (w > kg) return out(w, r.map((_, k) => Math.max(lo, Math.min(hi, predAt(w, k)))), "up", "Every set was much easier than planned. Jump to " + kgTxt(w) + " kg.");
  }
  // Topic 11: top of the range on every set
  const atTop = ref.sets.length >= Math.min(n, 2) && ref.sets.every(s => s.reps >= hi && s.gap >= BRAIN.loadUpGap);
  if (atTop) {
    if (ref.e1) {
      const p = r.map((_, k) => predAt(next, k));
      if (jump <= BRAIN.bigJump || p[0] >= lo) return out(next, p.map(x => Math.max(lo, Math.min(hi, x))), "up", "Every set hit the top. Go up to " + kgTxt(next) + " kg.");
      if (ref.sets.every(s => s.reps >= hi + BRAIN.overshoot)) return out(next, p.map(x => Math.max(1, x)), "up", "Go up to " + kgTxt(next) + " kg. Fewer reps for a session or two, that is fine.");
    } else if (ref.sets.every(s => s.reps >= hi + BRAIN.overshoot)) {
      return out(next, fitN([lo], n), "up", "Go up to " + kgTxt(next) + " kg and start at " + lo + " reps.");
    }
    const t = r.slice(), i = t.indexOf(Math.min(...t)); t[i] = Math.min(cap, t[i] + 1);
    return out(kg, t, "reps", "The next weight is a " + Math.round(jump * 100) + "% jump, too big. Build to " + cap + " reps first.");
  }
  // Topic 11: same weight, one more rep on the weakest set
  const t = r.slice(), i = t.indexOf(Math.min(...t));
  t[i] = Math.min(cap, t[i] + 1);
  for (let k = 0; k < t.length; k++) t[k] = Math.max(Math.min(lo, cap), t[k]);
  return out(kg, t, "reps", "Same weight. Beat your weakest set by 1 rep.");
}
const niceD = d => { const t = new Date(d + "T12:00:00"); return t.getDate() + " " + ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][t.getMonth()]; };

// Easy week and light pump notes, like the old coach
function brainTargetCtx(ex, hist, ctx) {
  const t = brainTarget(ex, hist, ctx);
  if (!t.brain) return t;
  if (ctx.light) t.reason = "Light pump. Stop 2 to 3 reps short of failure. " + t.reason;
  if (ctx.easy) t.reason = "Easy week: keep 3 to 4 reps in the tank. " + t.reason;
  return t;
}

if (typeof module !== "undefined") module.exports = { BRAIN, bandOf, corrRir, e1Of, predReps, measure, classify, brainTarget, brainTargetCtx };
