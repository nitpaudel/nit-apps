// What he does today: the day's plan, the pictures, and for every set the weight and reps to aim for (rowsFor asks the brain).

const dayKeyFor = d => DAYMAP[dow(d)];
const exFor = it => {
  const e = getEx(it.ex);
  return e ? Object.assign({}, e, it.r ? { r: it.r } : {}) : null;
};
const tagsOf = id =>
  TAGS[id] ||
  (S.exo[id] && S.exo[id].custom && S.exo[id].tags && S.exo[id].tags.length ? S.exo[id].tags : [(getEx(id) || {}).m || "Other"]);
function itemsForDay(dk, d) {
  return planFor(dk).map(it => {
    const n = setsFor(it, d);
    return Object.assign({}, it, { n: d === today() && typeof brainSets === "function" ? brainSets(n, d) : n });
  });
} // bad sleep, deload and comeback weeks change today's sets
function ssLabels(items) {
  const out = [],
    seen = {};
  items.forEach(it => {
    if (!it.ss) {
      out.push("");
      return;
    }
    seen[it.ss] = (seen[it.ss] || 0) + 1;
    out.push(it.ss + seen[it.ss]);
  });
  return out;
}
function partnerIndex(items, i) {
  const it = items[i];
  if (!it || !it.ss) return -1;
  for (let j = 0; j < items.length; j++) if (j !== i && items[j].ss === it.ss) return j;
  return -1;
}
function lastFinishedBefore(d) {
  const l = sessionsSorted().filter(s => s.endTs && s.d < d);
  return l.length ? l[l.length - 1] : null;
}

// thumbnails: the body map, cropped, with the exercise's muscles lit up
// exercises you made yourself have no painting of their own: they use the painting of their main muscle
// the neck has its own pictures, only the neck is lit; and an exercise with no muscle, or one we have no picture for, shows the plain body
const MUSCLES_WITH_PICTURE = [
  "Abs",
  "Adductors",
  "Biceps",
  "Calves",
  "Chest",
  "Forearms",
  "Front Delts",
  "Glutes",
  "Hamstrings",
  "Lats",
  "Lower Back",
  "Obliques",
  "Quads",
  "Rear Delts",
  "Side Delts",
  "Traps",
  "Triceps",
  "Upper Back",
];
const muscleThumbSrc = m =>
  m === "Neck"
    ? "pictures/muscles-small/Neck.webp"
    : MUSCLES_WITH_PICTURE.includes(m)
      ? "pictures/muscles-small/" + encodeURIComponent(m) + ".webp"
      : MUSCLES_WITH_PICTURE.includes(MUSCLE_PICTURE_OF[m])
        ? "pictures/muscles-small/" + encodeURIComponent(MUSCLE_PICTURE_OF[m]) + ".webp"
        : "pictures/muscles-small/No%20muscle.webp";
const MUSCLE_PICTURE_OF = {
  "Upper Chest": "Chest",
  "Mid Chest": "Chest",
  "Lower Chest": "Chest",
  "Upper Abs": "Abs",
  "Lower Abs": "Abs",
  Abductors: "Glutes",
  "Outer Calf": "Calves",
  "Inner Calf": "Calves",
};
const exThumbSrc = exId =>
  exId === "neck_ext"
    ? "pictures/muscles-small/Neck%20back.webp"
    : /^neck_/.test(exId)
      ? "pictures/muscles-small/Neck.webp"
      : EXMAP[exId]
        ? "pictures/exercises-small/" + exId + ".webp"
        : muscleThumbSrc(tagsOf(exId)[0]);
function thumbFor(exId) {
  return '<img class="ti" loading="lazy" decoding="async" alt="" src="' + exThumbSrc(exId) + '">';
}
function muscleThumb(m) {
  return '<img class="ti" loading="lazy" decoding="async" alt="" src="' + muscleThumbSrc(m) + '">';
}

function rirFor(ex, it, week, n) {
  const d = rirTargets(ex, it, week, n);
  if (it.rirs) for (let k = 0; k < n; k++) if (it.rirs[k] != null) d[k] = it.rirs[k];
  return d;
}

// first-time starting weights (kg; dumbbells are per hand). Light on purpose: week 1 and 2 stop with 3 reps left.
const START_WEIGHTS = {
  squat: 40,
  smith_squat: 30,
  leg_press: 60,
  leg_press_high: 50,
  bulgarian: 8,
  leg_ext: 25,
  leg_curl: 25,
  rdl: 40,
  good_morning: 20,
  hip_thrust: 40,
  abductor: 30,
  calf_standing: 30,
  calf_seated: 20,
  lunge: 8,
  neck_flex: 5,
  neck_side: 2.5,
  inc_smith_press: 30,
  inc_db_press: 14,
  flat_db_press: 16,
  mach_inc_press: 30,
  mach_inc_fly: 25,
  cable_fly_low: 7.5,
  pec_deck: 25,
  flat_smith: 35,
  preacher_curl: 8,
  incline_curl: 7.5,
  db_curl: 10,
  rope_hammer: 15,
  cable_curl: 15,
  hammer_curl: 10,
  tri_overhead: 15,
  tri_pushdown: 20,
  rope_pushdown: 17.5,
  skullcrusher: 8,
  reverse_curl: 6,
  wrist_curl: 8,
  pulldown: 40,
  pulldown_close: 40,
  rope_pullover: 15,
  chest_sup_row: 14,
  cable_row: 40,
  db_row: 18,
  straight_arm: 15,
  y_raise: 2.5,
  shrug: 16,
  cable_ohp_1arm: 7.5,
  bb_ohp: 25,
  db_ohp: 12,
  cable_lat_raise: 5,
  db_lat_raise: 6,
  rev_pec_deck: 20,
  face_pull: 15,
  cable_crunch: 25,
};

// Targets for the live workout
const targetsCache = {};
function rowsFor(sess, i) {
  const it = sess.items[i],
    ex0 = exFor(it);
  if (!ex0) return null;
  const key = sess.id + ":" + i + ":" + it.ex + ":" + it.n + ":" + (it.r || ex0.r).join("-");
  const week = programWeek(sess.d),
    day = brainDay(sess.d);
  if (!targetsCache[key]) {
    const rt0 = brainRir(rirFor(ex0, it, week, it.n), ex0, sess.d);
    const prev = lastFinishedBefore(sess.d),
      gap = prev ? daysBetween(prev.d, sess.d) : 0;
    // the brain (app/brain.js) picks the weight and reps
    let b = brainTargetCtx(ex0, brainHist(it.ex, sess.id), { sets: it.n, gap, light: !!it.light, rirT: rt0, d: sess.d, day });
    if (b.kg == null && ex0.eq !== "bw" && START_WEIGHTS[it.ex])
      b = Object.assign({}, b, {
        kg: START_WEIGHTS[it.ex],
        guess: true,
        reason:
          (brainDayNote(sess.d) ? brainDayNote(sess.d) + " " : "") +
          "First time on this one. Start at " +
          fmtKg(START_WEIGHTS[it.ex]) +
          " kg" +
          (ex0.eq === "db" ? " in each hand" : "") +
          " and stop with 2 to 3 reps left. If that is clearly too light or too heavy, type what you really used and the next sets fix themselves.",
      });
    targetsCache[key] = b;
  }
  const base = targetsCache[key],
    ex = base.r ? Object.assign({}, ex0, { r: base.r }) : ex0; // a 4-week rep range after a plateau (T18)
  const rirT = brainRir(rirFor(ex, it, week, it.n), ex, sess.d),
    logged = loggedByIdx(sess, it.ex);
  const live = liveRows(Object.assign({}, ex, { step: 0 }), base, logged, rirT); // weight changes inside a session come from the brain below, not the old fixed steps
  if (!setOn("smart")) {
    live.rows.forEach(r => {
      if (!r.done) {
        r.kg = base.kg;
        r.adjusted = false;
      }
    });
    live.events = [];
  }
  if (it.rr)
    live.rows.forEach((r, k) => {
      if (it.rr[k]) {
        r.lo = it.rr[k][0];
        r.hi = it.rr[k][1];
      }
    });
  // exact reps for every set still to do. A weight you type yourself gets its own reps (any weight, up to 30 reps).
  const done = Object.values(logged)
      .filter(x => x.reps > 0)
      .sort((a, b) => a.idx - b.idx),
    ref = done[done.length - 1];
  live.rows.forEach((r, k) => {
    if (r.done) {
      const st = logged[k];
      if (st && st.tReps != null) {
        r.reps = st.tReps;
        if (st.tKg != null) r.kg = st.tKg;
      }
      return;
    }
    const D = typedSets[sess.id + ":" + i + ":" + k] || {},
      typed = ex.eq === "bw" ? null : numIn(D.kg),
      own = typed != null && typed > 0 && typed !== r.kg;
    if (own) r.kg = typed;
    let n = null;
    if (ref) {
      const extra = Math.floor(Math.max(0, k - ref.idx - 1) / 2),
        refRir = ref.rir != null ? ref.rir : rirT[ref.idx] != null ? rirT[ref.idx] : 2;
      if (ex.eq === "bw" || !r.kg || !ref.kg) n = ref.reps + (refRir - r.rir) - extra;
      else {
        const e = brainSetE1(Object.assign({}, ref, { rir: refRir }), null, ex);
        n = e.e1 ? brainRepsAt(e.e1, r.kg, r.rir, ex) - extra : r.kg === ref.kg ? ref.reps - extra : null;
      }
    } else if (own && base.e1) n = brainRepsAt(base.e1, r.kg, r.rir, ex);
    else if (r.reps != null) n = r.reps;
    if (n == null) n = own ? null : Math.round((r.lo + r.hi) / 2);
    if (n == null) {
      r.reps = r.reps != null ? r.reps : r.lo;
      return;
    }
    // the next sets would fall under the range. Your own weight: say what to expect. The planned weight: go lighter so the sets stay in the range.
    // much easier than planned: the next sets go up (at most 2 steps), staying in the range
    if (ref && ref.kg > 0 && ex.eq !== "bw" && !own && setOn("smart") && n > r.hi + 1) {
      const e0 = brainSetE1(Object.assign({}, ref, { rir: ref.rir != null ? ref.rir : 2 }), null, ex),
        e = e0.e1 || e0.show,
        extra = Math.floor(Math.max(0, k - ref.idx - 1) / 2),
        st = ex.step || 2.5;
      let w = r.kg,
        steps = 0;
      if (e)
        while (steps < 2 && brainRepsAt(e, Math.round((w + st) * 100) / 100, r.rir, ex) - extra >= r.lo) {
          w = Math.round((w + st) * 100) / 100;
          steps++;
        }
      if (w > r.kg) {
        if (!live.events.some(x => x.up))
          live.events.push({
            k: ref.idx,
            ts: ref.ts,
            up: 1,
            text: "Set " + (ref.idx + 1) + " was easier than planned, so the next sets go up to " + fmtKg(w) + " kg.",
            from: r.kg,
            to: w,
          });
        r.kg = w;
        r.adjusted = true;
        n = brainRepsAt(e, w, r.rir, ex) - extra;
      }
    }
    if (ref && ref.kg > 0 && ex.eq !== "bw" && n < r.lo - 1 && (own || setOn("smart"))) {
      const e0 = brainSetE1(Object.assign({}, ref, { rir: ref.rir != null ? ref.rir : 2 }), null, ex),
        e = e0.e1 || e0.show,
        extra = Math.floor(Math.max(0, k - ref.idx - 1) / 2),
        st = ex.step || 2.5;
      let w = r.kg;
      if (e) while (w - st >= st && brainRepsAt(e, w, r.rir, ex) - extra < r.lo) w = Math.round((w - st) * 100) / 100;
      const nw = e ? brainRepsAt(e, w, r.rir, ex) - extra : null;
      if (own) {
        if (w < r.kg && !live.events.some(x => x.own))
          live.events.push({
            k: ref.idx,
            ts: ref.ts,
            own: 1,
            text:
              "At " +
              fmtKg(r.kg) +
              " kg the next sets will be about " +
              Math.max(1, n) +
              " reps. To stay in " +
              r.lo +
              " to " +
              r.hi +
              ", use " +
              fmtKg(w) +
              " kg.",
          });
      } else if (w < r.kg && nw != null) {
        if (!live.events.some(x => x.drop))
          live.events.push({
            k: ref.idx,
            ts: ref.ts,
            drop: 1,
            text:
              "Set " +
              (ref.idx + 1) +
              " was harder than planned, so the next sets drop to " +
              fmtKg(w) +
              " kg to stay in " +
              r.lo +
              " to " +
              r.hi +
              " reps.",
            from: r.kg,
            to: w,
          });
        r.kg = w;
        r.adjusted = true;
        n = nw;
      }
    }
    const topK = Math.max(r.hi, base.reps && base.reps[k] != null ? base.reps[k] : 0); // a big next jump lets reps go past the top (T12)
    r.reps = own ? Math.max(1, Math.min(BRAIN.maxPredReps, n)) : Math.max(ref ? Math.min(r.lo, n) : r.lo, Math.min(topK, n)); // after a real set, show the honest number even if it is 1 under the range
    if (own) r.own = 1;
  });
  // Nit asked for no suggested numbers on 22 Dec 2026 (first day of plan v3). He types his own.
  if (sess.d === "2026-12-22")
    live.rows.forEach(r => {
      if (!r.done) {
        r.kg = null;
        r.reps = null;
      }
    });
  return { ex, base, rirT, logged, rows: live.rows, events: live.events };
}
function loggedByIdx(sess, exId) {
  const out = {};
  sessionSets(sess.id)
    .filter(x => x.exId === exId)
    .forEach(x => {
      out[x.idx] = x;
    });
  return out;
}
function warmLogged(sess, exId) {
  const out = {};
  sessionAllSets(sess.id)
    .filter(x => x.exId === exId && x.w)
    .forEach(x => {
      out[x.idx] = x;
    });
  return out;
}
function finSessions() {
  return sessionsSorted().filter(s => s.endTs && sessionSets(s.id).length);
}

// Shared maths
function setsIn(from, to, filter) {
  return Object.values(S.sets).filter(x => !x.w && x.d >= from && x.d <= to && (!filter || filter(x)));
}

// the time of a workout, one answer for the whole app. It counts from the first set to the last set you
// ticked, so a workout left open can't grow. A gap of more than 45 minutes between two sets is time away and isn't counted.
// Worked out from the log each time; nothing saved is changed. ms = the time, a and b = when the first and last set were done.
const AWAY_AFTER = 45 * 60000;
function sesTime(s) {
  const t = sessionAllSets(s.id)
    .map(x => Date.parse(x.ts))
    .filter(v => v > 0)
    .sort((a, b) => a - b);
  let ms = 0;
  for (let i = 1; i < t.length; i++) if (t[i] - t[i - 1] <= AWAY_AFTER) ms += t[i] - t[i - 1];
  if (t.length) ms = Math.max(60000, ms); // one set: a minute
  const a = t.length ? new Date(t[0]).toISOString() : s.startTs;
  return { ms, a, b: t.length ? new Date(t[t.length - 1]).toISOString() : a };
}
const sesMins = s => Math.max(1, Math.round(sesTime(s).ms / 60000));

ACT.pickDay = () =>
  openSheet(
    "Which workout?",
    "",
    DAY_KEYS.map(
      k =>
        '<button class="opt" data-a="preview" data-day="' +
        k +
        '"><div class="m"><b>' +
        esc(DAYS[k].name) +
        "</b><span>" +
        esc(DAYS[k].sub) +
        "</span></div>" +
        ICON.chevRow +
        "</button>"
    ).join("")
  );

const EQ_NAME = {
  bb: "Barbell",
  bw: "Body weight",
  cable: "Cable",
  db: "Dumbbells",
  machine: "Machine",
  plate: "Plate-loaded machine",
  smith: "Smith machine",
};

// Short names when a long one does not fit: One-arm cable shoulder press reads 1-arm cable OHP
const SHORT_NAMES = [
  [/\bone[- ]arm\b/i, "1-arm"],
  [/\bsingle[- ]arm\b/i, "1-arm"],
  [/\bsingle[- ]leg\b/i, "1-leg"],
  [/\b(?:overhead|shoulder) press\b/i, "OHP"],
  [/\bromanian deadlift\b/i, "RDL"],
  [/\bbulgarian split squat\b/i, "BSS"],
  [/\bdumbbell\b/i, "DB"],
  [/\bbarbell\b/i, "BB"],
  [/\bextension\b/i, "ext."],
  [/\bchest-supported\b/i, "CS"],
  [/\bstanding\s+/i, ""],
  [/\bseated\s+/i, ""],
];
function shortName(n, max) {
  n = String(n || "");
  max = max || 18;
  if (n.length <= max) return n;
  for (const [re, to] of SHORT_NAMES) {
    if (n.length <= max) break;
    n = n
      .replace(re, to)
      .replace(/\s{2,}/g, " ")
      .trim();
  }
  return n.charAt(0).toUpperCase() + n.slice(1);
}

// sets written one way everywhere: 37.5 kg × 5R
const setText = (z, bw) => (bw ? (z.reps || 0) + "R" : fmtKg(z.kg || 0) + " kg × " + (z.reps || 0) + "R");
const exerciseKind = (s, i) => {
  const dk = s.dayKey || "";
  if (dk.startsWith("chest")) return "chest";
  if (dk.startsWith("back")) return "back";
  if (dk.startsWith("legs")) return "legs";
  const it = s.items[Math.max(0, Math.min(s.items.length - 1, i))],
    m = it ? tagsOf(it.ex)[0] : "Chest";
  return ["Quads", "Hamstrings", "Glutes", "Calves", "Adductors", "Abductors"].includes(m)
    ? "legs"
    : ["Chest", "Biceps", "Triceps", "Abs", "Obliques"].includes(m)
      ? "chest"
      : "back";
};
