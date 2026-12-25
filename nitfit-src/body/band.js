// The numbers of his band, for the Progress tab. Every card and page there asks bandDay(date), and only that.
//
// TO PUT REAL NUMBERS IN: make a function that gives a day in the shape below and return it from bandSource(). Nothing else has to change.
// What a band doesn't measure is left out (undefined), and the page skips it.
//   night: bed and up (hours, 22.5 is half past ten, 25 is one at night), inBed asleep fall need nap (minutes), min { deep rem light awake },
//          seg [[stage, start, minutes]], score, wakes, longWakes, stir, hr, hrv, hrvDeep, br, brBy, ox, temp (against his normal), breaks 1 to 3,
//          curves { hr hrv br ox move }, one point every 5 minutes
//   day:   heart (every 5 minutes), rest, maxHeart, zones [5 x minutes], zoneMin, energy and stress (every 30 minutes), stressAvg, stressSplit,
//          hours (steps by hour), steps, km, kcal, active, load, still (minutes), vo2, brAwake, alerts, workouts
// Which band gives what, and how it gets here: BAND_GIVES in body/pages.js.

const bandSource = () => exampleDay;
const bandIsExample = () => bandSource() === exampleDay;

const bandDays = {};
let bandDaysAt = 0;
function bandDay(d) {
  const t = Math.floor(Date.now() / 300000);
  if (t !== bandDaysAt) {
    bandDaysAt = t;
    delete bandDays[TODAY]; // today grows
    usualCache = {};
    readyCache = {};
  }
  return d in bandDays ? bandDays[d] : (bandDays[d] = bandSource()(d));
}
// the newest day with a night in it. In the middle of the night that is still yesterday
const newestBandDay = () => {
  for (let i = 0; i < 14; i++) if (bandDay(shiftDay(TODAY, -i))) return shiftDay(TODAY, -i);
  return TODAY;
};
const bandValue = (d, of) => {
  const r = bandDay(d);
  if (!r) return null;
  const v = of(r, d);
  return v == null || Number.isNaN(v) ? null : v;
};
const meanOf = L => (L.length ? L.reduce((a, b) => a + b, 0) / L.length : 0);
const bandMean = (ds, of) => {
  const L = ds.map(d => bandValue(d, of)).filter(v => v != null);
  return L.length ? meanOf(L) : null;
};
const daysBefore = (d, n) => [...Array(n)].map((_, i) => shiftDay(d, i - n));

// his own normal: the middle of the four weeks before that day, and how far it usually moves up and down
let usualCache = {},
  readyCache = {};
function usualFor(id, of, d) {
  const k = id + d;
  if (k in usualCache) return usualCache[k];
  const L = daysBefore(d, 28)
    .map(x => bandValue(x, of))
    .filter(v => v != null);
  if (L.length < 7) return (usualCache[k] = null);
  const m = meanOf(L),
    sd = Math.sqrt(meanOf(L.map(v => (v - m) * (v - m))));
  return (usualCache[k] = { mid: m, lo: m - sd, hi: m + sd, sd: sd || 1 });
}

// READINESS is NitFit's own number, because neither band hands its score to another app. Each part goes from 0 to 100, where 60 is
// a normal day for him, and counts as much as its weight. A part the band doesn't have is left out and the others count more.
const READY_PARTS = [
  { id: "hrv", w: 30, of: r => r.night.hrv, up: 1 },
  { id: "rest", w: 20, of: r => r.day.rest, up: -1 },
  { id: "sleep", w: 25, of: r => r.night.asleep },
  { id: "sleep3", w: 10, of: r => r.night.asleep },
  { id: "load", w: 10, of: r => r.day.load },
  { id: "stress", w: 5, of: r => r.day.stressAvg, up: -1 },
];
const between = (v, a, b) => Math.max(a, Math.min(b, v));
function readyPart(p, d) {
  if (p.id === "sleep" || p.id === "sleep3") {
    const ds = p.id === "sleep" ? [d] : [d, shiftDay(d, -1), shiftDay(d, -2)],
      a = bandMean(ds, p.of),
      need = bandMean(ds, r => r.night.need || 480);
    return a == null ? null : { v: a, usual: need, p: between(100 - (1 - a / need) * 260, 0, 100) };
  }
  if (p.id === "load") {
    const wk = bandMean(daysBefore(shiftDay(d, 1), 7), p.of),
      mo = bandMean(daysBefore(shiftDay(d, 1), 28), p.of);
    if (wk == null || !mo) return null;
    const q = wk / mo;
    return { v: wk * 7, usual: mo * 7, p: between(q <= 1.1 ? 82 : 82 - (q - 1.1) * 130, 5, 100) };
  }
  const day = p.id === "stress" ? shiftDay(d, -1) : d, // the stress of the day before: today's is not finished
    v = bandValue(day, p.of),
    u = usualFor(p.id, p.of, day);
  return v == null || !u ? null : { v, usual: u.mid, p: between(60 + ((v - u.mid) / u.sd) * 20 * p.up, 0, 100) };
}
function readiness(d) {
  const rec = bandDay(d); // first, because it empties the caches when they are old
  if (d in readyCache) return readyCache[d];
  if (!rec) return (readyCache[d] = null);
  const L = READY_PARTS.map(p => Object.assign({ part: p }, readyPart(p, d))).filter(x => x.p != null),
    w = L.reduce((a, x) => a + x.part.w, 0);
  return (readyCache[d] =
    L.length < 3 ? null : { score: Math.round(between(L.reduce((a, x) => a + x.p * x.part.w, 0) / w, 1, 100)), parts: L });
}
const readyWord = s => (s >= 65 ? "High" : s >= 30 ? "Moderate" : "Low");

// words for where a number stands against his normal
const againstUsual = (v, u) => (!u ? "" : v > u.hi ? "Above your usual" : v < u.lo ? "Below your usual" : "In your usual range");

// 23.4 is 11:24 PM
const hourClock = h => {
  let m = Math.round((((h % 24) + 24) % 24) * 60) % 1440;
  const H = Math.floor(m / 60);
  return [(H % 12 || 12) + ":" + String(m % 60).padStart(2, "0"), H < 12 ? "AM" : "PM"];
};
const clockHtml = h => hourClock(h)[0] + "<small>" + hourClock(h)[1] + "</small>";
const minuteClock = m => hourClock(m / 60).join(" ");
