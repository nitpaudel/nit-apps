// What happens when the app opens its log: the one-time reset, the history he gave us, and small one-time changes to his plan.

// A one-time fresh start, so the app on his phone is plain like a new user.
// Runs once (flag "wipe1528"). Clears only NitFit's own things: its workout log, its GitHub key, its sync notes and
// every localStorage key that starts with "nitfit:". Daily ("nit.daily.v1...") and Settle ("settle.v1") are not touched.
// The GitHub key is removed first, so nothing is ever sent to the backup repo, and the old log can't be pulled back in.
// A hidden copy of the old log stays on the phone (kv "wipedEvents-1528") in case he wants it back; the app never reads it.
async function wipeOnce() {
  if (KV.wipe1528) return;
  const old = await idbDo("events", "readonly", s => s.getAll());
  const drop = ["token", "dirty", "lastSync", "syncErr", "backupMonth"];
  await idbDo("kv", "readwrite", s => {
    drop.forEach(k => s.delete(k));
    if (old.length) s.put({ at: new Date().toISOString(), events: old }, "wipedEvents-1528");
  });
  drop.forEach(k => {
    delete KV[k];
  });
  await idbDo("events", "readwrite", s => {
    s.clear();
  });
  try {
    Object.keys(localStorage)
      .filter(k => k.startsWith("nitfit:"))
      .forEach(k => localStorage.removeItem(k));
  } catch (_) {}
  await idbDo("kv", "readwrite", s => {
    s.put(Date.now(), "wipe1528");
  });
  KV.wipe1528 = Date.now();
}

// one year of training history, written once into the log as if he had logged it every day.
// Only when the log has no past workouts. Every event carries p.src = "seed" so it can be removed alone later,
// and it is never uploaded to the GitHub backup. Today stays empty, so his own workout today shows up everywhere.
// Up to yesterday: his 6-day plan (Saturday rest), missed days, two short breaks, skipped exercises and sets,
// extra sets now and then, bad days, weights that grow slowly with double progression, and morning weigh-ins.
const SEED_WEIGHTS = {
  squat: [40, 65],
  leg_press: [80, 140],
  bulgarian: [8, 14],
  leg_ext: [30, 50],
  leg_curl: [25, 42.5],
  calf_standing: [40, 70],
  good_morning: [20, 35],
  neck_flex: [2.5, 7.5],
  neck_side: [2.5, 5],
  inc_smith_press: [30, 50],
  flat_db_press: [14, 24],
  cable_fly_low: [7.5, 15],
  preacher_curl: [8, 14],
  tri_overhead: [12.5, 25],
  incline_curl: [6, 12],
  tri_pushdown: [15, 30],
  face_pull: [12.5, 25],
  pullup: [8, 12],
  pulldown: [40, 60],
  rope_pullover: [15, 27.5],
  cable_ohp_1arm: [7.5, 15],
  chest_sup_row: [14, 24],
  cable_lat_raise: [2.5, 7.5],
  rev_pec_deck: [20, 40],
  y_raise: [2, 6],
  reverse_curl: [6, 10],
  rdl: [40, 70],
  hip_thrust: [40, 80],
  leg_press_high: [80, 140],
  abductor: [30, 55],
  calf_seated: [20, 40],
  inc_db_press: [16, 26],
  mach_inc_press: [30, 50],
  mach_inc_fly: [25, 45],
  db_curl: [8, 14],
  skullcrusher: [8, 14],
  rope_hammer: [12.5, 22.5],
  rope_pushdown: [15, 27.5],
  cable_row: [35, 55],
  db_lat_raise: [4, 10],
  bb_ohp: [25, 32.5],
  cable_curl: [12.5, 22.5],
};
async function seedHistory() {
  if (KV.seed1529) return;
  // no new phone gets the fake year any more (friends start clean). A phone that already has it keeps it.
  {
    await idbDo("kv", "readwrite", s => {
      s.put("skipped", "seed1529");
    });
    KV.seed1529 = "skipped";
    return;
  }
  const T = today(),
    all = await idbDo("events", "readonly", s => s.getAll());
  if (all.some(e => e.type === "session.started" && e.d < T)) {
    await idbDo("kv", "readwrite", s => {
      s.put("skipped", "seed1529");
    });
    KV.seed1529 = "skipped";
    return;
  }
  let a = 20261221;
  const R = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const out = [];
  let n = 0;
  const nid = () => "sd" + (n++).toString(36).padStart(6, "0") + "x";
  const tz = tzOff(),
    ev = (type, d, at, p) => {
      const e = { id: nid(), ts: at.toISOString(), tz, d, type, v: 1, dev: KV.dev, p: Object.assign(p, { src: "seed" }) };
      out.push(e);
      return e;
    };
  const at = (d, h, m) => {
    const q = d.split("-").map(Number);
    return new Date(q[0], q[1] - 1, q[2], h, m, Math.floor(R() * 60));
  };
  const N = 364,
    start = addDays(T, -N),
    brk = [
      [96, 104],
      [231, 237],
    ]; // a week off in spring (sick), six days in winter
  for (let i = 0; i < N; i++) {
    const d = addDays(start, i),
      p = i / (N - 1),
      off = brk.some(([x, y]) => i >= x && i <= y);
    // morning weigh-in, most days: about 58 kg a year ago, about 61 kg now, a few hundred grams up and down
    if (R() < (off ? 0.45 : 0.86)) {
      const kg = 58 + 3 * Math.pow(p, 0.9) + Math.sin(i / 9) * 0.25 + (R() - 0.5) * 0.6 - (off ? 0.4 : 0);
      ev("weight.logged", d, at(d, 6, 20 + Math.floor(R() * 50)), { kg: Math.round(kg * 10) / 10 });
    }
    const dk = DAYMAP[dow(d)];
    const last = i >= N - 3; // the last few days are always trained, so this week reads as real
    if (!dk || off || (!last && R() < 0.07)) continue;
    const day = last ? 0.5 + R() * 0.5 : R(),
      short = day < 0.1,
      low = day < 0.28,
      easy = day > 0.9;
    const items = DAYS[dk].items.map(it => Object.assign({}, it, { n: it.p5 && p > 0.55 ? it.p5 : it.sets }));
    const evening = R() < 0.06,
      t0 = at(d, evening ? 18 : 7 + Math.floor(R() * 2), Math.floor(R() * 50));
    const ses = ev("session.started", d, t0, { v2: 1, dayKey: dk, name: dayFull(dk), items: items.map(it => Object.assign({}, it)) });
    let t = t0.getTime() + (5 + R() * 5) * 60000,
      done = 0;
    const stopAt = short ? 2 + Math.floor(R() * 3) : 99;
    items.forEach((it, ii) => {
      if (ii >= stopAt || R() < (low ? 0.2 : 0.07)) return; // a skipped exercise, or a short day
      const ex = EXMAP[it.ex] || {},
        r = it.r || ex.r || [8, 12],
        kgR = SEED_WEIGHTS[it.ex] || [20, 30],
        bw = ex.eq === "bw";
      const c = Math.pow(p, 0.75) + (R() - 0.5) * 0.03,
        tgt = kgR[0] + (kgR[1] - kgR[0]) * Math.max(0, Math.min(1, c));
      const step = ex.eq === "db" ? 2 : 2.5;
      let kg = bw ? 0 : Math.max(step, Math.floor(tgt / step) * step),
        base = bw ? Math.round(tgt) : r[0] + Math.round(((tgt - kg) / step) * (r[1] - r[0]));
      if (low) base -= 1 + Math.floor(R() * 2);
      if (!bw && low && R() < 0.25 && kg > step) {
        kg -= step;
        base += 2;
      } // a light day
      if (easy) base += 1;
      let sets = it.n - (R() < (low ? 0.45 : 0.2) ? 1 : 0) - (low && R() < 0.15 ? 1 : 0) + (R() < 0.05 ? 1 : 0);
      sets = Math.max(1, sets);
      const rest = (ex.rest || 90) * 1000;
      for (let k = 0; k < sets; k++) {
        let reps = base - Math.floor(k * 0.7) + (R() < 0.25 ? (R() < 0.5 ? -1 : 1) : 0);
        reps = bw ? Math.max(3, reps) : Math.max(Math.max(1, r[0] - 2), Math.min(r[1] + 1, reps));
        let rir = Math.round(3 - k * 0.8 + (R() - 0.5) * 1.6 + (low ? -0.6 : 0) + (easy ? 1.2 : 0));
        if (R() < 0.04) rir = 5 + Math.floor(R() * 2);
        rir = Math.max(0, Math.min(6, rir));
        t += rest * 0.7 + (30 + R() * 25) * 1000;
        ev("set.logged", d, new Date(t), {
          sessionId: ses.id,
          exId: it.ex,
          item: ii,
          idx: k,
          kg,
          reps,
          p: 0,
          note: "",
          rir,
          tKg: kg,
          tReps: base,
          tRir: 2,
          q: "clean",
        });
        done++;
      }
      t += (60 + R() * 90) * 1000; // walking to the next machine
    });
    if (!done) {
      out.splice(out.indexOf(ses), 1);
      continue;
    }
    const end = new Date(t + (4 + R() * 5) * 60000);
    ev("session.finished", d, end, { sessionId: ses.id, endTs: end.toISOString() });
  }
  await idbDo("events", "readwrite", s => {
    out.forEach(e => s.put(e));
  });
  await idbDo("kv", "readwrite", s => {
    s.put(Date.now(), "seed1529");
  });
  KV.seed1529 = Date.now();
}
async function openLog() {
  idb = await idbOpen();
  await kvLoad();
  await wipeOnce();
  await seedHistory();
  if (!KV.dev) await kvSet("dev", "d" + Math.random().toString(36).slice(2, 8));
  EV = await idbDo("events", "readonly", s => s.getAll());
  EV.forEach(e => eventIds.add(e.id));
  rebuild();
  if (!KV.plan3) switchToPlan3();
}

// Nit Training Plan v3. Old custom day plans step aside, and today's empty workout gets the new list.
function switchToPlan3() {
  Object.keys(S.program).forEach(k => addEvent("program.upserted", { dayKey: k, reset: true }));
  Object.values(S.sessions)
    .filter(x => x.d === today() && !x.endTs && !(S.bySession[x.id] || []).length && DAYS[x.dayKey])
    .forEach(x =>
      addEvent("session.edited", { sessionId: x.id, items: DAYS[x.dayKey].items.map(it => Object.assign({}, it, { n: it.sets })) }, x.d)
    );
  kvSet("plan3", Date.now());
}
