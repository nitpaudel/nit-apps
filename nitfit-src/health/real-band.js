// THE REAL BAND: his own numbers, through NitFit's helper on the internet (the folder band-helper/ of this repository). No page is drawn here.
//
// For the page that connects:
//   await connectBand(key)   "" when it worked, or why not: "key" (not taken: wrong, run out or deleted), "offline", "busy", "garmin" (it is
//                            down), "notready" (the helper has no address yet). The key goes to the helper once and is kept nowhere on the phone
//   bandLink()               null, or { since, at: when numbers last came (0: not yet), trouble: "" "key" "offline" "busy" "garmin", working }
//   syncBand(true)           look for new numbers now. Without true it only looks when the last look is a quarter of an hour old
//   wantBandDay(date)        a page opens this day: bring its curves if they are not here yet
//   disconnectBand()         forgets the pass and all numbers of the band. His log is not touched. The key itself is deleted at Garmin, by him
//   When something changed, the page gets the event "bandchange" on document.
//
// The numbers live in a storage of their own, "nitfit-band", never in his log and never in a backup.
const BAND_HELPER = "https://nitfit-band-helper.vercel.app/api/band"; // the address of the helper (band-helper/)
const bandHelper = () => (/[?&]dev\b/.test(location.search) && localStorage.getItem("nitfit:bandhelper")) || BAND_HELPER;

const BAND_ON = "nitfit:band"; // "1" while a band is connected. It is known at once, before the storage has opened, so example numbers never flash up
let bandIsOn = false;
try {
  bandIsOn = !DEMO && localStorage.getItem(BAND_ON) === "1";
} catch (_) {}
const bandOn = () => bandIsOn; // asked thousands of times for a year of days, so it is only looked up once
const LINK = {
  ready: false,
  pass: null,
  since: 0,
  at: 0,
  looked: 0,
  quiet: 0,
  trouble: "",
  back: "",
  upTo: "",
  working: 0,
  round: 0,
  run: 1,
};
// run: counts up with every connect and disconnect, so an answer that comes too late is thrown away
const linkDays = {}; // date -> { night, day, full: when its curves came }
const LINK_SAVED = ["pass", "since", "at", "back", "upTo"];

// ---------- Its own storage ----------
let bandDb = null;
const openBandDb = () =>
  bandDb ||
  (bandDb = new Promise((ok, no) => {
    const r = indexedDB.open("nitfit-band", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("kv");
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  }));
async function bandStore(mode, fn) {
  const db = await openBandDb();
  return new Promise((ok, no) => {
    const t = db.transaction("kv", mode),
      q = fn(t.objectStore("kv"));
    t.oncomplete = () => ok(q ? q.result : undefined);
    t.onerror = t.onabort = () => no(t.error);
  });
}
const saveLink = dates =>
  bandStore("readwrite", s => {
    s.put(Object.fromEntries(LINK_SAVED.map(k => [k, LINK[k]])), "link");
    (dates || []).forEach(d => s.put(linkDays[d], "d" + d));
  }).catch(() => {}); // a full phone: the numbers are there until the app closes and come again
async function loadLink() {
  if (LINK.ready || !bandOn()) return;
  const keys = await bandStore("readonly", s => s.getAllKeys()),
    vals = await bandStore("readonly", s => s.getAll());
  keys.forEach((k, i) => (k === "link" ? Object.assign(LINK, vals[i]) : (linkDays[k.slice(1)] = vals[i])));
  LINK.ready = true;
  bandChanged(true);
}

// ---------- What the Health tab reads ----------
// Without a night a day has no numbers yet, like in the examples
const realBand = {
  get band() {
    return "own" + LINK.round; // older days came in: another name, so what was worked out from them is worked out again
  },
  example: false,
  without: ["skin"],
  at: () => LINK.at,
  day: d => {
    const r = linkDays[d];
    return r && r.night ? { night: r.night, day: r.day || {} } : null;
  },
};
function bandChanged(older) {
  if (older) LINK.round++;
  document.dispatchEvent(new Event("bandchange"));
}
const bandLink = () => (bandOn() ? { since: LINK.since, at: LINK.at, trouble: LINK.trouble, working: LINK.working === LINK.run } : null);

// ---------- Asking the helper ----------
async function askHelper(body) {
  if (!bandHelper()) throw "notready";
  let r, j;
  try {
    r = await fetch(bandHelper(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
      credentials: "omit",
      referrerPolicy: "strict-origin",
    });
    j = await r.json();
  } catch (_) {
    throw navigator.onLine === false ? "offline" : r ? "garmin" : "offline";
  }
  if (r.ok) return j;
  if (j.error === "busy") LINK.quiet = Date.now() + (j.wait || 900) * 1000;
  throw j.error === "pass" ? "key" : ["key", "busy"].includes(j.error) ? j.error : "garmin";
}
async function askWithPass(body) {
  const j = await askHelper(Object.assign({ pass: LINK.pass }, body));
  if (j.pass) LINK.pass = j.pass;
  return j;
}

async function connectBand(key) {
  let j;
  try {
    j = await askHelper({ do: "connect", key: String(key || "").trim() });
  } catch (why) {
    return typeof why === "string" ? why : "garmin";
  }
  // another key can be another person's band: nothing of the old one stays
  await forgetBand();
  Object.assign(LINK, { ready: true, pass: j.pass, since: Date.now(), trouble: "", back: shiftDay(TODAY, -1), upTo: "" });
  localStorage.setItem(BAND_ON, "1");
  bandIsOn = true;
  await saveLink();
  bandChanged(true);
  syncBand(true);
  return "";
}
async function forgetBand() {
  Object.keys(linkDays).forEach(d => delete linkDays[d]);
  Object.assign(LINK, { pass: null, since: 0, at: 0, looked: 0, quiet: 0, trouble: "", back: "", upTo: "", run: LINK.run + 1 });
  await bandStore("readwrite", s => {
    s.clear();
  }).catch(() => {});
}
async function disconnectBand() {
  localStorage.removeItem(BAND_ON);
  bandIsOn = false;
  await forgetBand();
  bandChanged(true);
}

// ---------- Bringing the numbers in ----------
const BACK_DAYS = 400, // as far as the longest graph looks
  CURVE_DAYS = 7; // the newest days get their curves without being asked
function putDay(d, r, full) {
  const old = linkDays[d] || {};
  linkDays[d] = {
    night: (r.night && Object.assign({}, full ? {} : old.night, r.night)) || old.night,
    day: Object.assign({}, old.day, r.day),
    full: full ? Date.now() : old.full || 0,
  };
}
const dayIsOver = d => dateOf(shiftDay(d, 1)).getTime();
const needsCurves = d => !linkDays[d] || (linkDays[d].full || 0) < dayIsOver(d) + 3 * 3600000; // the phone may bring the last hours only in the morning
async function bringDay(d, run) {
  // the night of today is asked for until an hour after he got up: until then the band may still be working on it
  const night = !(d === TODAY && linkDays[d] && linkDays[d].nightDone),
    j = await askWithPass({ do: "day", date: d, night });
  if (run !== LINK.run) return; // he disconnected meanwhile
  putDay(d, j.day, true);
  const n = linkDays[d].night;
  linkDays[d].nightDone = !!n && Date.now() > dateOf(d).getTime() + ((n.up % 24) + 1) * 3600000;
  LINK.at = Date.now();
  await saveLink([d]);
  bandChanged(d !== TODAY);
}
async function bringDays(from, to, run) {
  const j = await askWithPass({ do: "days", from, to });
  if (run !== LINK.run) return 0;
  const L = Object.keys(j.days);
  // a day that has its curves keeps them
  L.forEach(d => (linkDays[d] && linkDays[d].full ? null : putDay(d, j.days[d], false)));
  await saveLink(L);
  if (L.length) bandChanged(true);
  return L.length;
}
const later = (a, b) => (a > b ? a : b);

async function syncBand(now) {
  if (!bandOn() || !bandHelper()) return;
  await loadLink();
  if (LINK.working === LINK.run || !LINK.pass || Date.now() < LINK.quiet) return;
  if (!now && (Date.now() - LINK.looked < 15 * 60000 || LINK.trouble === "key")) return;
  const run = LINK.run;
  LINK.working = run;
  LINK.looked = Date.now();
  bandChanged();
  try {
    await bringDay(TODAY, run);
    const last = shiftDay(TODAY, -1);
    // the days since he last opened the app
    if (LINK.upTo && LINK.upTo < last && run === LINK.run)
      for (let a = later(shiftDay(LINK.upTo, 1), shiftDay(TODAY, -BACK_DAYS)); a <= last; a = shiftDay(a, 28)) {
        const b = shiftDay(a, 27);
        await bringDays(a, b < last ? b : last, run);
      }
    if (run === LINK.run) LINK.upTo = last;
    // the days before he connected, 28 at a time, until there are none
    while (LINK.back && run === LINK.run) {
      const from = shiftDay(LINK.back, -27),
        n = await bringDays(from, LINK.back, run);
      if (run !== LINK.run) break;
      LINK.back = n && from > shiftDay(TODAY, -BACK_DAYS) ? shiftDay(from, -1) : "";
      await saveLink();
      if (LINK.back) await wait(1500); // gently: Garmin doesn't say how often it may be asked
    }
    for (let i = 1; i <= CURVE_DAYS && run === LINK.run; i++) {
      const d = shiftDay(TODAY, -i);
      if (linkDays[d] && needsCurves(d)) await bringDay(d, run);
    }
    if (run === LINK.run) LINK.trouble = "";
  } catch (why) {
    if (run === LINK.run) LINK.trouble = typeof why === "string" ? why : "garmin";
  } finally {
    if (LINK.working === run) LINK.working = 0;
    if (run === LINK.run && bandOn()) await saveLink();
    bandChanged();
  }
}
const wanted = new Set();
async function wantBandDay(d) {
  if (!bandOn() || !LINK.pass || wanted.has(d) || !linkDays[d] || linkDays[d].full || Date.now() < LINK.quiet) return;
  wanted.add(d); // once each time the app is open
  await bringDay(d, LINK.run).catch(() => {});
}

// when the app opens, comes back to the front, and every quarter of an hour while it is open
if (bandOn()) loadLink().catch(() => {});
setTimeout(() => syncBand(), 2500);
setInterval(() => document.hidden || syncBand(), 60000);
document.addEventListener("visibilitychange", () => document.hidden || syncBand());
