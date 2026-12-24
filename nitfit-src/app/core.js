// ---------- NitFit core: storage, events, state, GitHub sync ----------
const APP_VERSION = "15.51";
const pad2 = n => String(n).padStart(2, "0");
const dstr = dt => dt.getFullYear() + "-" + pad2(dt.getMonth() + 1) + "-" + pad2(dt.getDate());
const today = () => dstr(new Date());
const addDays = (d, n) => { const t = new Date(d + "T12:00:00"); t.setDate(t.getDate() + n); return dstr(t); };
const dow = d => new Date(d + "T12:00:00").getDay();
const daysBetween = (a, b) => Math.round((Date.parse(b + "T12:00:00") - Date.parse(a + "T12:00:00")) / 864e5);
const dayNum = d => Math.round(Date.parse(d + "T00:00:00Z") / 864e5);
let uidT = 0, uidN = 0;
const uid = () => { const t = Date.now(); if (t === uidT) uidN++; else { uidT = t; uidN = 0; } return t.toString(36).padStart(9, "0") + uidN.toString(36).padStart(3, "0") + Math.random().toString(36).slice(2, 7).padEnd(5, "0"); };
const tzOff = () => { const o = -new Date().getTimezoneOffset(), a = Math.abs(o); return (o < 0 ? "-" : "+") + pad2(Math.floor(a / 60)) + ":" + pad2(a % 60); };
const clone = o => JSON.parse(JSON.stringify(o));
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const niceDate = d => { const t = new Date(d + "T12:00:00"); return t.getDate() + " " + MONTHS[t.getMonth()] + (t.getFullYear() !== new Date().getFullYear() ? " " + t.getFullYear() : ""); };

// ----- phone storage (IndexedDB) -----
let IDB = null; const KV = {};
function idbOpen() {
  return new Promise((res, rej) => {
    const r = indexedDB.open("nitfit", 1);
    r.onupgradeneeded = () => { const db = r.result; db.createObjectStore("events", { keyPath: "id" }); db.createObjectStore("kv"); db.createObjectStore("media"); };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
}
function idbDo(store, mode, fn) {
  return new Promise((res, rej) => {
    const t = IDB.transaction(store, mode), rq = fn(t.objectStore(store));
    t.oncomplete = () => res(rq ? rq.result : undefined); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error || new Error("Storage stopped"));
  });
}
function kvSet(k, v) { KV[k] = v; return idbDo("kv", "readwrite", s => { s.put(v, k); }).catch(storageFail); }
async function kvLoad() {
  const keys = await idbDo("kv", "readonly", s => s.getAllKeys()), vals = await idbDo("kv", "readonly", s => s.getAll());
  keys.forEach((k, i) => KV[k] = vals[i]);
}
let storageBroken = "";
function storageFail(e) { storageBroken = (e && e.name === "QuotaExceededError") ? "Your phone is out of space. Free some space now." : "Could not save to the phone. Close NitFit and open it again."; if (typeof render === "function") render(); }

// ----- events and state -----
const DEFAULT_SETTINGS = { theme: "dark", vol: 0.6, restOn: true, smart: true, warmAuto: false, propagate: true, rirTrack: true, ssScroll: true, autoNext: true, keepAlive: true, showClock: true, dashHide: [] };
let EV = []; const EVIDS = new Set(); let S = null;
function freshState() {
  return { sessions: {}, sets: {}, bySession: {}, byEx: {}, weights: {}, waists: {}, measures: {}, settings: clone(DEFAULT_SETTINGS), program: {}, exo: {}, fixDone: {} };
}
const evSort = (a, b) => a.ts < b.ts ? -1 : a.ts > b.ts ? 1 : a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
function rebuild() {
  EV.sort(evSort); S = freshState();
  const dead = new Set(); for (const e of EV) if (e.type === "entity.deleted" && e.p) dead.add(e.p.ref);
  for (const e of EV) if (!dead.has(e.id)) applyEvent(e);
  if (typeof demoFill === "function") demoFill();
}
function removeRef(id) {
  const st = S.sets[id];
  if (st) { delete S.sets[id]; const a = S.bySession[st.sessionId], b = S.byEx[st.exId]; if (a) a.splice(a.indexOf(id), 1); if (b) b.splice(b.indexOf(id), 1); return; }
  if (S.sessions[id]) { delete S.sessions[id]; return; }
  for (const k of ["weights", "waists", "measures"]) for (const d in S[k]) if (S[k][d].id === id) { delete S[k][d]; return; }
}
function applyEvent(e) {
  const p = e.p || {};
  switch (e.type) {
    case "session.started": if (!p.v2) break; S.sessions[e.id] = { id: e.id, d: e.d, startTs: e.ts, endTs: null, dayKey: p.dayKey, name: dayShort(p.name), full: p.name || "", items: p.items || [], seed: p.src === "seed" };   // 15.35: seed = the fake year S.bySession[e.id] = S.bySession[e.id] || []; break;
    case "session.edited": if (S.sessions[p.sessionId]) S.sessions[p.sessionId].items = p.items; break;
    case "session.finished": if (S.sessions[p.sessionId]) S.sessions[p.sessionId].endTs = p.endTs || e.ts; break;
    case "set.logged": if (!S.sessions[p.sessionId]) break; S.sets[e.id] = { id: e.id, d: e.d, ts: e.ts, sessionId: p.sessionId, exId: p.exId, idx: p.idx, kg: p.kg || 0, reps: p.reps, p: p.p || 0, note: p.note || "", rir: p.rir == null ? null : p.rir, w: !!p.w, q: p.q || "clean", tKg: p.tKg, tReps: p.tReps, tRir: p.tRir };
      (S.bySession[p.sessionId] = S.bySession[p.sessionId] || []).push(e.id); (S.byEx[p.exId] = S.byEx[p.exId] || []).push(e.id); break;
    case "set.q": if (S.sets[p.ref]) S.sets[p.ref].q = p.q; break;
    case "set.rir": if (S.sets[p.ref]) S.sets[p.ref].rir = p.rir; break;
    case "set.note": if (S.sets[p.ref]) S.sets[p.ref].note = p.note || ""; break;
    case "set.edited": if (S.sets[p.ref]) { if (p.p != null) S.sets[p.ref].p = p.p; if (p.kg != null) S.sets[p.ref].kg = p.kg; if (p.reps != null) S.sets[p.ref].reps = p.reps; } break;
    case "entity.deleted": removeRef(p.ref); break;
    case "weight.logged": S.weights[e.d] = { id: e.id, d: e.d, kg: p.kg, bf: p.bf == null ? null : p.bf }; break;
    case "waist.logged": S.waists[e.d] = { id: e.id, d: e.d, inch: p.inch }; break;
    case "measure.logged": S.measures[e.d] = Object.assign({ id: e.id, d: e.d }, p); break;
    case "settings.upserted": Object.assign(S.settings, p); break;
    case "program.upserted": if (p.dayKey && p.items) S.program[p.dayKey] = p.items; if (p.dayKey && p.reset) delete S.program[p.dayKey]; break;
    case "exercise.upserted": S.exo[p.exId] = Object.assign(S.exo[p.exId] || {}, p); break;
    case "fix.done": S.fixDone[p.sessionId] = p.done || []; break;
  }
}
function addEvent(type, p, d) {
  const e = { id: uid(), ts: new Date().toISOString(), tz: tzOff(), d: d || today(), type, v: 1, dev: KV.dev, p };
  EV.push(e); EVIDS.add(e.id); applyEvent(e);
  idbDo("events", "readwrite", s => { s.put(e); }).catch(storageFail);
  markDirty(e.d.slice(0, 7)); syncSoon();
  return e;
}
const DIRTYSEQ = {};
function markDirty(m) { DIRTYSEQ[m] = (DIRTYSEQ[m] || 0) + 1; const a = KV.dirty || []; if (!a.includes(m)) { a.push(m); kvSet("dirty", a); } }
const getEx = id => { const b = EXMAP[id], o = S.exo[id]; return b || o ? Object.assign({ id, n: id, m: "Other", eq: "machine", kind: "i", r: [10, 15], rest: 90, step: 2.5, cue: "" }, b, o && o.custom ? o : {}) : null; };
const allExercises = () => EXERCISES.map(e => getEx(e.id)).concat(Object.values(S.exo).filter(o => o.custom && !EXMAP[o.exId]).map(o => getEx(o.exId)));

// history of one exercise: finished sets grouped by workout, oldest first
function histFor(exId, skipSid) {
  const by = {}, ts = x => S.sessions[x.sid].startTs || "";
  for (const id of S.byEx[exId] || []) { const st = S.sets[id]; if (!st || st.w || st.sessionId === skipSid || !S.sessions[st.sessionId]) continue; (by[st.sessionId] = by[st.sessionId] || []).push(st); }
  return Object.keys(by).map(sid => ({ sid, d: S.sessions[sid].d, seed: !!S.sessions[sid].seed, sets: by[sid].sort((a, b) => a.idx - b.idx) })).sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : ts(a) < ts(b) ? -1 : ts(a) > ts(b) ? 1 : a.sid < b.sid ? -1 : 1);   // 15.46: two workouts on one day stand in the order they were done
}
const sessionSets = sid => (S.bySession[sid] || []).map(id => S.sets[id]).filter(x => x && !x.w);
const sessionAllSets = sid => (S.bySession[sid] || []).map(id => S.sets[id]).filter(Boolean);
const sessionsSorted = () => Object.values(S.sessions).sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : a.startTs < b.startTs ? -1 : a.startTs > b.startTs ? 1 : a.id < b.id ? -1 : 1);
function activeSession() {
  const open = sessionsSorted().filter(s => !s.endTs); if (!open.length) return null;
  const s = open[open.length - 1]; return Date.now() - Date.parse(s.startTs) < 18 * 3600e3 ? s : null;
}
const weightList = () => Object.values(S.weights).sort((a, b) => a.d < b.d ? -1 : 1);
// which program week: weeks 1 and 2 are easy (2 sets), 3 and 4 the planned sets, 5 on the full sets
// 15.32: the week counts from your own first workout (T14), so a friend starts at week 1
function programWeek(d) { if (typeof brainWeek === "function") return brainWeek(d); const n = Math.floor(daysBetween(PROGRAM_START, d) / 7) + 1; return Math.max(1, n); }
function setsFor(item, d) { if (item.fixed) return item.sets; const w = programWeek(d); return w <= 4 ? item.sets : (item.p5 || item.sets); }   // 15.32: week 1 is full sets at 2 to 3 reps left (T14), not 2 sets
function planFor(dayKey) { return S.program[dayKey] || (DAYS[dayKey] ? DAYS[dayKey].items : []); }

// ----- GitHub sync -----
const GH = "https://api.github.com/repos/";
const repoName = () => KV.repo || "nitpaudel/nitfit-data";
const ghH = () => ({ Authorization: "Bearer " + KV.token, Accept: "application/vnd.github+json" });
const toB64 = s => { const b = new TextEncoder().encode(s); let x = ""; for (let i = 0; i < b.length; i += 0x8000) x += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(x); };
const fromB64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, "")), c => c.charCodeAt(0)));
const ghErr = r => Object.assign(new Error(r.status === 401 ? "Your key stopped working. Paste a new one in Settings." : r.status === 403 ? "GitHub said no. The key needs Contents: Read and write on nitfit-data." : r.status === 404 ? "Can't find nitfit-data. Check the key was given access to it." : "GitHub error " + r.status), { status: r.status });
async function ghGet(path) {
  const r = await fetch(GH + repoName() + "/contents/" + path, { headers: ghH(), cache: "no-store" });
  if (r.status === 404) return null; if (!r.ok) throw ghErr(r);
  const j = await r.json(); if (Array.isArray(j)) return { list: j };
  if (j.size > 0 && !j.content) throw new Error("A data file got too big to read. Tell Claude.");
  return { text: j.content ? fromB64(j.content) : "", sha: j.sha };
}
async function ghPut(path, text, sha, message) {
  const body = { message, content: toB64(text) }; if (sha) body.sha = sha;
  const r = await fetch(GH + repoName() + "/contents/" + path, { method: "PUT", headers: Object.assign({ "Content-Type": "application/json" }, ghH()), body: JSON.stringify(body) });
  if (!r.ok) throw ghErr(r);
}
const wait = ms => new Promise(r => setTimeout(r, ms));
const monthPath = m => "log/" + m.slice(0, 4) + "/" + m + ".jsonl";
let syncing = false, syncAgain = false, syncTimer = null, syncPulled = 0;
function syncSoon() { if (!KV.token) return; clearTimeout(syncTimer); syncTimer = setTimeout(() => syncNow(), 4000); }
async function syncMonth(m) {
  for (let attempt = 0; ; attempt++) {
    const f = await ghGet(monthPath(m)), remote = [], keep = [];
    for (const line of (f ? f.text : "").split("\n")) { if (!line.trim()) continue; try { const o = JSON.parse(line); if (o && o.id) remote.push(o); else keep.push(line); } catch (_) { keep.push(line); } }
    const fresh = remote.filter(o => !EVIDS.has(o.id));
    if (fresh.length) { await idbDo("events", "readwrite", s => { fresh.forEach(o => s.put(o)); }); fresh.forEach(o => { EV.push(o); EVIDS.add(o.id); }); syncPulled += fresh.length; }
    const rid = new Set(remote.map(o => o.id)), mine = EV.filter(e => e.d && e.d.slice(0, 7) === m && !rid.has(e.id) && !(e.p && e.p.src === "seed"));   // 15.29: the year of history made on the phone never goes to the backup
    if (!mine.length) return;
    const merged = remote.concat(mine).sort(evSort), mid = new Set(merged.map(o => o.id));
    if (merged.length < remote.length || remote.some(o => !mid.has(o.id))) throw new Error("Safety stop: saving would have removed data. Nothing was changed. Tell Claude.");
    try { await ghPut(monthPath(m), keep.concat(merged.map(o => JSON.stringify(o))).join("\n") + "\n", f && f.sha, "nitfit: " + m + " +" + mine.length); return; }
    catch (e) { if ((e.status === 409 || e.status === 422) && attempt < 5) { await wait(400 * (attempt + 1)); continue; } throw e; }
  }
}
async function listMonths() {
  const out = [], top = await ghGet("log"); if (!top || !top.list) return out;
  for (const y of top.list.filter(x => x.type === "dir")) { const l = await ghGet("log/" + y.name); if (l && l.list) l.list.forEach(x => { const m = /^(\d{4}-\d{2})\.jsonl$/.exec(x.name); if (m) out.push(m[1]); }); }
  return out;
}
const buildExport = () => ({ app: "NitFit", schema: 1, exported: new Date().toISOString(), events: EV.slice().sort(evSort) });
async function monthlyBackup() {
  const m = today().slice(0, 7); if (KV.backupMonth === m || !EV.length) return;
  const path = "backup/export-" + m + ".json";
  const ex = buildExport(); ex.events = ex.events.filter(e => !(e.p && e.p.src === "seed"));
  if (!(await ghGet(path))) await ghPut(path, JSON.stringify(ex), null, "nitfit: monthly backup " + m);
  await kvSet("backupMonth", m);
}
async function syncNow(full) {
  if (!KV.token) return false;
  if (syncing) { syncAgain = true; return false; }
  syncing = true; syncPulled = 0; if (typeof syncPaint === "function") syncPaint();
  let okAll = true;
  try {
    const t = today(), months = new Set((KV.dirty || []).concat([t.slice(0, 7), addDays(t, -31).slice(0, 7)]));
    if (full) (await listMonths()).forEach(m => months.add(m));
    for (const m of Array.from(months).sort()) { const seq = DIRTYSEQ[m] || 0; await syncMonth(m); if ((DIRTYSEQ[m] || 0) === seq) await kvSet("dirty", (KV.dirty || []).filter(x => x !== m)); else syncAgain = true; }
    await kvSet("lastSync", Date.now()); await kvSet("syncErr", "");
    try { await monthlyBackup(); } catch (_) {}
  } catch (e) { okAll = false; await kvSet("syncErr", (navigator.onLine === false || e instanceof TypeError) ? "Offline. It will save when you are back online." : (e.message || "Could not reach GitHub.")); }
  syncing = false;
  if (syncPulled) { rebuild(); if (typeof render === "function") render(); }
  if (typeof syncPaint === "function") syncPaint();
  if (syncAgain) { syncAgain = false; setTimeout(() => syncNow(), 300); }
  return okAll;
}
async function connectKey(token) {
  token = (token || "").trim(); if (!token) throw new Error("Paste the key first.");
  const r = await fetch(GH + repoName(), { headers: { Authorization: "Bearer " + token, Accept: "application/vnd.github+json" }, cache: "no-store" });
  if (r.status === 401) throw new Error("That key did not work. Copy it again from GitHub.");
  if (r.status === 404) throw new Error("The key can't see nitfit-data. When you make the key, pick Only select repositories, then nitfit-data.");
  if (!r.ok) throw new Error("GitHub said " + r.status + ". Try again.");
  const info = await r.json(); if (!info.private) throw new Error("nitfit-data is public. Make it private first.");
  await kvSet("token", token);
  EV.forEach(e => { if (e.d) markDirty(e.d.slice(0, 7)); });
  const ok = await syncNow(true);
  if (!ok) { const msg = KV.syncErr; if (/Contents|said no/.test(msg)) { await kvSet("token", ""); } throw new Error(msg); }
}
function syncStatus() {                      // {color, text}
  if (storageBroken) return { c: "red", t: storageBroken };
  if (!KV.token) return { c: "red", t: "Not backed up" };
  if (KV.syncErr) return { c: /Offline/.test(KV.syncErr) ? "amber" : "red", t: KV.syncErr };
  if (syncing) return { c: "amber", t: "Saving..." };
  if ((KV.dirty || []).length) return { c: "amber", t: "Waiting to save" };
  if (!KV.lastSync) return { c: "amber", t: "Not saved yet" };
  const s = Math.round((Date.now() - KV.lastSync) / 1000);
  return { c: s > 86400 ? "red" : "green", t: "Saved " + (s < 60 ? "just now" : s < 3600 ? Math.round(s / 60) + " min ago" : s < 86400 ? Math.round(s / 3600) + " h ago" : Math.round(s / 86400) + " days ago") };
}
async function importExport(obj) {
  if (!obj || !Array.isArray(obj.events)) throw new Error("That is not a NitFit backup file.");
  const fresh = obj.events.filter(o => o && o.id && o.type && !EVIDS.has(o.id));
  if (fresh.length) { await idbDo("events", "readwrite", s => { fresh.forEach(o => s.put(o)); }); fresh.forEach(o => { EV.push(o); EVIDS.add(o.id); if (o.d) markDirty(o.d.slice(0, 7)); }); rebuild(); syncSoon(); }
  return fresh.length;
}
// 15.28 (Nit, 21 Dec): a one-time fresh start, so the app on his phone is plain like a new user.
// Runs once (flag "wipe1528"). Clears only NitFit's own things: its workout log, its GitHub key, its sync notes and
// every localStorage key that starts with "nitfit:". Daily ("nit.daily.v1...") and Settle ("settle.v1") are not touched.
// The GitHub key is removed first, so nothing is ever sent to the backup repo, and the old log can't be pulled back in.
// A hidden copy of the old log stays on the phone (kv "wipedEvents-1528") in case he wants it back; the app never reads it.
async function nfFreshStart() {
  if (KV.wipe1528) return;
  const old = await idbDo("events", "readonly", s => s.getAll());
  const drop = ["token", "dirty", "lastSync", "syncErr", "backupMonth"];
  await idbDo("kv", "readwrite", s => { drop.forEach(k => s.delete(k)); if (old.length) s.put({ at: new Date().toISOString(), events: old }, "wipedEvents-1528"); });
  drop.forEach(k => { delete KV[k]; });
  await idbDo("events", "readwrite", s => { s.clear(); });
  try { Object.keys(localStorage).filter(k => k.startsWith("nitfit:")).forEach(k => localStorage.removeItem(k)); } catch (_) {}
  await idbDo("kv", "readwrite", s => { s.put(Date.now(), "wipe1528"); }); KV.wipe1528 = Date.now();
}
// 15.29 (Nit, 21 Dec): one year of training history, written once into the log as if he had logged it every day.
// Only when the log has no past workouts. Every event carries p.src = "seed" so it can be removed alone later,
// and it is never uploaded to the GitHub backup. Today stays empty, so his own workout today shows up everywhere.
// Up to yesterday: his 6-day plan (Saturday rest), missed days, two short breaks, skipped exercises and sets,
// extra sets now and then, bad days, weights that grow slowly with double progression, and morning weigh-ins.
const NF_SEED_KG = { squat: [40, 65], leg_press: [80, 140], bulgarian: [8, 14], leg_ext: [30, 50], leg_curl: [25, 42.5], calf_standing: [40, 70],
  good_morning: [20, 35], neck_flex: [2.5, 7.5], neck_side: [2.5, 5], inc_smith_press: [30, 50], flat_db_press: [14, 24], cable_fly_low: [7.5, 15],
  preacher_curl: [8, 14], tri_overhead: [12.5, 25], incline_curl: [6, 12], tri_pushdown: [15, 30], face_pull: [12.5, 25], pullup: [8, 12],
  pulldown: [40, 60], rope_pullover: [15, 27.5], cable_ohp_1arm: [7.5, 15], chest_sup_row: [14, 24], cable_lat_raise: [2.5, 7.5], rev_pec_deck: [20, 40],
  y_raise: [2, 6], reverse_curl: [6, 10], rdl: [40, 70], hip_thrust: [40, 80], leg_press_high: [80, 140], abductor: [30, 55], calf_seated: [20, 40],
  inc_db_press: [16, 26], mach_inc_press: [30, 50], mach_inc_fly: [25, 45], db_curl: [8, 14], skullcrusher: [8, 14], rope_hammer: [12.5, 22.5],
  rope_pushdown: [15, 27.5], cable_row: [35, 55], db_lat_raise: [4, 10], bb_ohp: [25, 32.5], cable_curl: [12.5, 22.5] };
async function nfSeed() {
  if (KV.seed1529) return;
  // 15.30: no new phone gets the fake year any more (friends start clean). A phone that already has it keeps it.
  { await idbDo("kv", "readwrite", s => { s.put("skipped", "seed1529"); }); KV.seed1529 = "skipped"; return; }
  const T = today(), all = await idbDo("events", "readonly", s => s.getAll());
  if (all.some(e => e.type === "session.started" && e.d < T)) { await idbDo("kv", "readwrite", s => { s.put("skipped", "seed1529"); }); KV.seed1529 = "skipped"; return; }
  let a = 20261221; const R = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const out = []; let n = 0; const nid = () => "sd" + (n++).toString(36).padStart(6, "0") + "x";
  const tz = tzOff(), ev = (type, d, at, p) => { const e = { id: nid(), ts: at.toISOString(), tz, d, type, v: 1, dev: KV.dev, p: Object.assign(p, { src: "seed" }) }; out.push(e); return e; };
  const at = (d, h, m) => { const q = d.split("-").map(Number); return new Date(q[0], q[1] - 1, q[2], h, m, Math.floor(R() * 60)); };
  const N = 364, start = addDays(T, -N), brk = [[96, 104], [231, 237]];   // a week off in spring (sick), six days in winter
  for (let i = 0; i < N; i++) {
    const d = addDays(start, i), p = i / (N - 1), off = brk.some(([x, y]) => i >= x && i <= y);
    // morning weigh-in, most days: about 58 kg a year ago, about 61 kg now, a few hundred grams up and down
    if (R() < (off ? .45 : .86)) {
      const kg = 58 + 3 * Math.pow(p, .9) + Math.sin(i / 9) * .25 + (R() - .5) * .6 - (off ? .4 : 0);
      ev("weight.logged", d, at(d, 6, 20 + Math.floor(R() * 50)), { kg: Math.round(kg * 10) / 10 });
    }
    const dk = DAYMAP[dow(d)]; const last = i >= N - 3;   // the last few days are always trained, so this week reads as real
    if (!dk || off || (!last && R() < .07)) continue;
    const day = last ? .5 + R() * .5 : R(), short = day < .1, low = day < .28, easy = day > .9;
    const items = DAYS[dk].items.map(it => Object.assign({}, it, { n: it.p5 && p > .55 ? it.p5 : it.sets }));
    const evening = R() < .06, t0 = at(d, evening ? 18 : 7 + Math.floor(R() * 2), Math.floor(R() * 50));
    const ses = ev("session.started", d, t0, { v2: 1, dayKey: dk, name: dayFull(dk), items: items.map(it => Object.assign({}, it)) });
    let t = t0.getTime() + (5 + R() * 5) * 60000, done = 0;
    const stopAt = short ? 2 + Math.floor(R() * 3) : 99;
    items.forEach((it, ii) => {
      if (ii >= stopAt || R() < (low ? .2 : .07)) return;                          // a skipped exercise, or a short day
      const ex = EXMAP[it.ex] || {}, r = it.r || ex.r || [8, 12], kgR = NF_SEED_KG[it.ex] || [20, 30], bw = ex.eq === "bw";
      const c = Math.pow(p, .75) + (R() - .5) * .03, tgt = kgR[0] + (kgR[1] - kgR[0]) * Math.max(0, Math.min(1, c));
      const step = ex.eq === "db" ? 2 : 2.5;
      let kg = bw ? 0 : Math.max(step, Math.floor(tgt / step) * step), base = bw ? Math.round(tgt) : r[0] + Math.round((tgt - kg) / step * (r[1] - r[0]));
      if (low) base -= 1 + Math.floor(R() * 2);
      if (!bw && low && R() < .25 && kg > step) { kg -= step; base += 2; }          // a light day
      if (easy) base += 1;
      let sets = it.n - (R() < (low ? .45 : .2) ? 1 : 0) - (low && R() < .15 ? 1 : 0) + (R() < .05 ? 1 : 0); sets = Math.max(1, sets);
      const rest = (ex.rest || 90) * 1000;
      for (let k = 0; k < sets; k++) {
        let reps = base - Math.floor(k * .7) + (R() < .25 ? (R() < .5 ? -1 : 1) : 0);
        reps = bw ? Math.max(3, reps) : Math.max(Math.max(1, r[0] - 2), Math.min(r[1] + 1, reps));
        let rir = Math.round(3 - k * .8 + (R() - .5) * 1.6 + (low ? -.6 : 0) + (easy ? 1.2 : 0)); if (R() < .04) rir = 5 + Math.floor(R() * 2);
        rir = Math.max(0, Math.min(6, rir));
        t += rest * .7 + (30 + R() * 25) * 1000;
        ev("set.logged", d, new Date(t), { sessionId: ses.id, exId: it.ex, item: ii, idx: k, kg, reps, p: 0, note: "", rir, tKg: kg, tReps: base, tRir: 2, q: "clean" });
        done++;
      }
      t += (60 + R() * 90) * 1000;                                                    // walking to the next machine
    });
    if (!done) { out.splice(out.indexOf(ses), 1); continue; }
    const end = new Date(t + (4 + R() * 5) * 60000);
    ev("session.finished", d, end, { sessionId: ses.id, endTs: end.toISOString() });
  }
  await idbDo("events", "readwrite", s => { out.forEach(e => s.put(e)); });
  await idbDo("kv", "readwrite", s => { s.put(Date.now(), "seed1529"); }); KV.seed1529 = Date.now();
}
async function coreBoot() {
  IDB = await idbOpen(); await kvLoad();
  await nfFreshStart();
  await nfSeed();
  if (!KV.dev) await kvSet("dev", "d" + Math.random().toString(36).slice(2, 8));
  EV = await idbDo("events", "readonly", s => s.getAll()); EV.forEach(e => EVIDS.add(e.id)); rebuild();
  if (!KV.plan3) nfPlan3();
}
// 15.36: Nit Training Plan v3. Old custom day plans step aside, and today's empty workout gets the new list.
function nfPlan3() {
  Object.keys(S.program).forEach(k => addEvent("program.upserted", { dayKey: k, reset: true }));
  Object.values(S.sessions).filter(x => x.d === today() && !x.endTs && !(S.bySession[x.id] || []).length && DAYS[x.dayKey])
    .forEach(x => addEvent("session.edited", { sessionId: x.id, items: DAYS[x.dayKey].items.map(it => Object.assign({}, it, { n: it.sets })) }, x.d));
  kvSet("plan3", Date.now());
}

