// The log: everything he ever did, kept as a list of events that only grows. The state S (sets, weights, settings) is worked out
// from it by rebuild. Also here: dates, ids and the phone's storage. To save something: addEvent("kind", { ... }).

const APP_VERSION = "15.62";
const DEMO = /[?&]demo=1/.test(location.search); // hidden test switch ?demo=1 in the address: example weeks instead of his log
const pad2 = n => String(n).padStart(2, "0");
const dstr = dt => dt.getFullYear() + "-" + pad2(dt.getMonth() + 1) + "-" + pad2(dt.getDate());
const today = () => dstr(new Date());
const addDays = (d, n) => {
  const t = new Date(d + "T12:00:00");
  t.setDate(t.getDate() + n);
  return dstr(t);
};
const dow = d => new Date(d + "T12:00:00").getDay();
const daysBetween = (a, b) => Math.round((Date.parse(b + "T12:00:00") - Date.parse(a + "T12:00:00")) / 864e5);
const dayNum = d => Math.round(Date.parse(d + "T00:00:00Z") / 864e5);
let lastUidTime = 0,
  lastUidCount = 0;
const uid = () => {
  const t = Date.now();
  if (t === lastUidTime) lastUidCount++;
  else {
    lastUidTime = t;
    lastUidCount = 0;
  }
  return (
    t.toString(36).padStart(9, "0") + lastUidCount.toString(36).padStart(3, "0") + Math.random().toString(36).slice(2, 7).padEnd(5, "0")
  );
};
const tzOff = () => {
  const o = -new Date().getTimezoneOffset(),
    a = Math.abs(o);
  return (o < 0 ? "-" : "+") + pad2(Math.floor(a / 60)) + ":" + pad2(a % 60);
};
const clone = o => JSON.parse(JSON.stringify(o));
const esc = s =>
  String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// Phone storage (IndexedDB)
let idb = null;
const KV = {};
function idbOpen() {
  return new Promise((res, rej) => {
    const r = indexedDB.open("nitfit", 1);
    r.onupgradeneeded = () => {
      const db = r.result;
      db.createObjectStore("events", { keyPath: "id" });
      db.createObjectStore("kv");
      db.createObjectStore("media");
    };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
function idbDo(store, mode, fn) {
  return new Promise((res, rej) => {
    const t = idb.transaction(store, mode),
      rq = fn(t.objectStore(store));
    t.oncomplete = () => res(rq ? rq.result : undefined);
    t.onerror = () => rej(t.error);
    t.onabort = () => rej(t.error || new Error("Storage stopped"));
  });
}
function kvSet(k, v) {
  KV[k] = v;
  return idbDo("kv", "readwrite", s => {
    s.put(v, k);
  }).catch(storageFail);
}
async function kvLoad() {
  const keys = await idbDo("kv", "readonly", s => s.getAllKeys()),
    vals = await idbDo("kv", "readonly", s => s.getAll());
  keys.forEach((k, i) => (KV[k] = vals[i]));
}
let storageBroken = "";
function storageFail(e) {
  storageBroken =
    e && e.name === "QuotaExceededError"
      ? "Your phone is out of space. Free some space now."
      : "Could not save to the phone. Close NitFit and open it again.";
  render();
}

// Events and state
const DEFAULT_SETTINGS = {
  theme: "dark",
  vol: 0.6,
  restOn: true,
  smart: true,
  warmAuto: false,
  propagate: true,
  rirTrack: true,
  ssScroll: true,
  autoNext: true,
  keepAlive: true,
  showClock: true,
  dashHide: [],
};
let EV = [];
const eventIds = new Set();
let S = null;
function freshState() {
  return {
    sessions: {},
    sets: {},
    bySession: {},
    byEx: {},
    weights: {},
    waists: {},
    measures: {},
    settings: clone(DEFAULT_SETTINGS),
    program: {},
    exo: {},
    fixDone: {},
  };
}
const evSort = (a, b) => (a.ts < b.ts ? -1 : a.ts > b.ts ? 1 : a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
function rebuild() {
  EV.sort(evSort);
  S = freshState();
  if (DEMO) return demoFill(); // ?demo=1: example weeks instead of the log. The log itself is not touched
  const dead = new Set();
  for (const e of EV) if (e.type === "entity.deleted" && e.p) dead.add(e.p.ref);
  for (const e of EV) if (!dead.has(e.id)) applyEvent(e);
}
function removeRef(id) {
  const st = S.sets[id];
  if (st) {
    delete S.sets[id];
    const a = S.bySession[st.sessionId],
      b = S.byEx[st.exId];
    if (a) a.splice(a.indexOf(id), 1);
    if (b) b.splice(b.indexOf(id), 1);
    return;
  }
  if (S.sessions[id]) {
    delete S.sessions[id];
    return;
  }
  for (const k of ["weights", "waists", "measures"])
    for (const d in S[k])
      if (S[k][d].id === id) {
        delete S[k][d];
        return;
      }
}
function applyEvent(e) {
  const p = e.p || {};
  switch (e.type) {
    case "session.started":
      if (!p.v2) break;
      S.sessions[e.id] = {
        id: e.id,
        d: e.d,
        startTs: e.ts,
        endTs: null,
        dayKey: p.dayKey,
        name: dayShort(p.name),
        full: p.name || "",
        items: p.items || [],
        seed: p.src === "seed",
      }; // seed: from the year of history, not logged by him
      S.bySession[e.id] = S.bySession[e.id] || [];
      break;
    case "session.edited":
      if (S.sessions[p.sessionId]) S.sessions[p.sessionId].items = p.items;
      break;
    case "session.finished":
      if (S.sessions[p.sessionId]) S.sessions[p.sessionId].endTs = p.endTs || e.ts;
      break;
    case "set.logged":
      if (!S.sessions[p.sessionId]) break;
      S.sets[e.id] = {
        id: e.id,
        d: e.d,
        ts: e.ts,
        sessionId: p.sessionId,
        exId: p.exId,
        idx: p.idx,
        kg: p.kg || 0,
        reps: p.reps,
        p: p.p || 0,
        note: p.note || "",
        rir: p.rir == null ? null : p.rir,
        w: !!p.w,
        q: p.q || "clean",
        tKg: p.tKg,
        tReps: p.tReps,
        tRir: p.tRir,
      };
      (S.bySession[p.sessionId] = S.bySession[p.sessionId] || []).push(e.id);
      (S.byEx[p.exId] = S.byEx[p.exId] || []).push(e.id);
      break;
    case "set.q":
      if (S.sets[p.ref]) S.sets[p.ref].q = p.q;
      break;
    case "set.rir":
      if (S.sets[p.ref]) S.sets[p.ref].rir = p.rir;
      break;
    case "set.note":
      if (S.sets[p.ref]) S.sets[p.ref].note = p.note || "";
      break;
    case "set.edited":
      if (S.sets[p.ref]) {
        if (p.p != null) S.sets[p.ref].p = p.p;
        if (p.kg != null) S.sets[p.ref].kg = p.kg;
        if (p.reps != null) S.sets[p.ref].reps = p.reps;
      }
      break;
    case "entity.deleted":
      removeRef(p.ref);
      break;
    case "weight.logged":
      S.weights[e.d] = { id: e.id, d: e.d, kg: p.kg, bf: p.bf == null ? null : p.bf };
      break;
    case "waist.logged":
      S.waists[e.d] = { id: e.id, d: e.d, inch: p.inch };
      break;
    case "measure.logged":
      S.measures[e.d] = Object.assign({ id: e.id, d: e.d }, p);
      break;
    case "settings.upserted":
      Object.assign(S.settings, p);
      break;
    case "program.upserted":
      if (p.dayKey && p.items) S.program[p.dayKey] = p.items;
      if (p.dayKey && p.reset) delete S.program[p.dayKey];
      break;
    case "exercise.upserted":
      S.exo[p.exId] = Object.assign(S.exo[p.exId] || {}, p);
      break;
    case "fix.done":
      S.fixDone[p.sessionId] = p.done || [];
      break;
  }
}
function addEvent(type, p, d) {
  const e = { id: uid(), ts: new Date().toISOString(), tz: tzOff(), d: d || today(), type, v: 1, dev: KV.dev, p };
  EV.push(e);
  eventIds.add(e.id);
  applyEvent(e);
  idbDo("events", "readwrite", s => {
    s.put(e);
  }).catch(storageFail);
  markDirty(e.d.slice(0, 7));
  syncSoon();
  return e;
}
const dirtySeq = {};
function markDirty(m) {
  dirtySeq[m] = (dirtySeq[m] || 0) + 1;
  const a = KV.dirty || [];
  if (!a.includes(m)) {
    a.push(m);
    kvSet("dirty", a);
  }
}
const getEx = id => {
  const b = EXMAP[id],
    o = S.exo[id];
  return b || o
    ? Object.assign(
        { id, n: id, m: "Other", eq: "machine", kind: "i", r: [10, 15], rest: 90, step: 2.5, cue: "" },
        b,
        o && o.custom ? o : {}
      )
    : null;
};
const allExercises = () =>
  EXERCISES.map(e => getEx(e.id)).concat(
    Object.values(S.exo)
      .filter(o => o.custom && !EXMAP[o.exId])
      .map(o => getEx(o.exId))
  );

// history of one exercise: finished sets grouped by workout, oldest first
function histFor(exId, skipSid) {
  const by = {},
    ts = x => S.sessions[x.sid].startTs || "";
  for (const id of S.byEx[exId] || []) {
    const st = S.sets[id];
    if (!st || st.w || st.sessionId === skipSid || !S.sessions[st.sessionId]) continue;
    (by[st.sessionId] = by[st.sessionId] || []).push(st);
  }
  return Object.keys(by)
    .map(sid => ({ sid, d: S.sessions[sid].d, seed: !!S.sessions[sid].seed, sets: by[sid].sort((a, b) => a.idx - b.idx) }))
    .sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : ts(a) < ts(b) ? -1 : ts(a) > ts(b) ? 1 : a.sid < b.sid ? -1 : 1)); // two workouts on one day stand in the order they were done
}
const sessionSets = sid => (S.bySession[sid] || []).map(id => S.sets[id]).filter(x => x && !x.w);
const sessionAllSets = sid => (S.bySession[sid] || []).map(id => S.sets[id]).filter(Boolean);
const sessionsSorted = () =>
  Object.values(S.sessions).sort((a, b) =>
    a.d < b.d ? -1 : a.d > b.d ? 1 : a.startTs < b.startTs ? -1 : a.startTs > b.startTs ? 1 : a.id < b.id ? -1 : 1
  );
function activeSession() {
  const open = sessionsSorted().filter(s => !s.endTs);
  if (!open.length) return null;
  const s = open[open.length - 1];
  return Date.now() - Date.parse(s.startTs) < 18 * 3600e3 ? s : null;
}
const weightList = () => Object.values(S.weights).sort((a, b) => (a.d < b.d ? -1 : 1));

// which program week: weeks 1 and 2 are easy (2 sets), 3 and 4 the planned sets, 5 on the full sets
// the week counts from your own first workout (T14), so a friend starts at week 1
function programWeek(d) {
  return brainWeek(d);
}
function setsFor(item, d) {
  if (item.fixed) return item.sets;
  const w = programWeek(d);
  return w <= 4 ? item.sets : item.p5 || item.sets;
} // week 1 is full sets at 2 to 3 reps left (T14), not 2 sets
function planFor(dayKey) {
  return S.program[dayKey] || (DAYS[dayKey] ? DAYS[dayKey].items : []);
}
