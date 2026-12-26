// The numbers of his band, for the Body tab. Every card and page there asks bandDay(date), and only that.
//
// TO PUT REAL NUMBERS IN: make a source like exampleSource (body/example-band.js) and return it from bandSource(). Nothing else changes.
//   band        "garmin", "fitbit", "whoop" or "helio", or "" when it is not one of them
//   example     true while the numbers are made up
//   at()        when the newest number came in, as a time. The page looks once a minute, and when this moved it swaps the numbers quietly
//   day(date)   one day in the shape below. What the band doesn't send is left out (undefined), then its card and its rows are not drawn
//     night: bed and up (hours, 22.5 is half past ten, 25 is one at night), inBed asleep fall need nap (minutes), needBy { base debt strain },
//            min { deep rem light awake }, seg [[stage, start, minutes]], score, wakes, longWakes, stir, hr, hrv, hrvDeep, br, brBy, ox,
//            temp (against his normal), breaks 1 to 3, eff and rhythm (percent, only when the band sends them), curves { hr hrv br ox move }, one point every 5 minutes
//     day:   heart (every 5 minutes, or heartTop and heartAvg), rest, maxHeart, zones [5 x minutes], zoneMin, energy and stress (every
//            30 minutes), stressAvg, stressSplit, hours (steps by hour), steps, km, kcal, active, still (minutes), vo2, vo2Word, fitAge,
//            brAwake, alerts, workouts
//     own:   what the band's company worked out itself: recovery, strain, strainMax
// A number of the band is shown as the band gives it and never worked out again. Recovery and Strain are NitFit's own, from all the
// other numbers; the band's own ones stand next to them on their pages, with the band's name. Which band gives what: BAND_GIVES in body/pages.js.

const BANDS = { garmin: "Garmin CIRQA", fitbit: "Fitbit Air", whoop: "WHOOP", helio: "Helio Strap" };
const bandSource = () => exampleSource;
const bandIsExample = () => !!bandSource().example;
const bandName = () => BANDS[bandSource().band] || "";

const bandDays = {};
let bandDaysAt = 0,
  bandDaysOf = "";
function bandDay(d) {
  const S = bandSource(),
    t = S.at();
  if (S.band !== bandDaysOf) {
    // another band: forget everything
    bandDaysOf = S.band;
    Object.keys(bandDays).forEach(k => delete bandDays[k]);
    usualCache = {};
    readyCache = {};
  }
  if (t !== bandDaysAt) {
    bandDaysAt = t;
    delete bandDays[TODAY]; // only today still grows
    delete readyCache[TODAY];
  }
  return d in bandDays ? bandDays[d] : (bandDays[d] = S.day(d));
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

// his own normal: the middle of the four weeks before that day, and how far it usually moves up and down. The same everywhere in the app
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
  return (usualCache[k] = { mid: m, lo: m - sd * 1.5, hi: m + sd * 1.5, sd: sd || 1 });
}

// RECOVERY is NitFit's own number, worked out the same way for every band. Each part goes from 0 to 100, where 60 is a normal day for
// him, and counts as much as its weight. A part the band doesn't have is left out and the others count more.
const READY_PARTS = [
  { id: "hrv", w: 30, of: r => r.night.hrv, up: 1 },
  { id: "rest", w: 20, of: r => r.day.rest, up: -1 },
  { id: "sleep", w: 25, of: r => r.night.asleep },
  { id: "sleep3", w: 10, of: r => r.night.asleep },
  { id: "load", w: 10, of: r => dayEffort(r) },
  { id: "stress", w: 5, of: r => r.day.stressAvg, up: -1 },
];
const between = (v, a, b) => Math.max(a, Math.min(b, v));
function readyPart(p, d) {
  if (p.id === "sleep" || p.id === "sleep3") {
    const ds = p.id === "sleep" ? [d] : [d, shiftDay(d, -1), shiftDay(d, -2)],
      a = bandMean(ds, p.of),
      need = bandMean(ds, needOf);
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
const readyWord = s => (s >= 65 ? "High" : s >= 40 ? "Normal" : "Low");

// How hard a day was. EFFORT is a plain sum with no top: the heart's minutes in every zone (a hard minute counts for more), the minutes of
// lifting (the heart alone misses most of that work) and the steps. STRAIN puts it on 0 to 100, where the last points are the hardest.
// It is NitFit's own scale, not the one of any band.
const ZONE_WEIGHT = [0.35, 0.75, 1.5, 2.6, 4];
const zoneEffort = z => (z || []).reduce((a, m, i) => a + m * ZONE_WEIGHT[i], 0);
function effortParts(r) {
  const W = r.day.workouts || [],
    inside = W.reduce((a, w) => a + zoneEffort(w.zones) + (w.kind === "Strength" ? w.min * 0.9 : 0), 0),
    rest = Math.max(0, zoneEffort(r.day.zones) - W.reduce((a, w) => a + zoneEffort(w.zones), 0));
  return { workouts: inside, heart: rest, steps: ((r.day.steps || 0) / 1000) * 1.3 };
}
const dayEffort = r => {
  const P = effortParts(r);
  return Math.round(P.workouts + P.heart + P.steps);
};
const strainOf = r => Math.round(100 * (1 - Math.exp(-dayEffort(r) / 95)));
const strainWord = s => (s >= 67 ? "Hard" : s >= 34 ? "Medium" : "Light");
// how much strain fits the recovery of that morning
function strainGoal(d) {
  const s = readiness(d);
  return !s ? null : s.score >= 65 ? [55, 80] : s.score >= 40 ? [35, 60] : [10, 35];
}

// the band's own sleep need, or 8 hours until it sends one
const needOf = r => r.night.need || 480;
// SLEEP: the band's own score. A band without one gets NitFit's: how much of the need he slept, how still the bed was, and the same hours
const ownSleepScore = (r, d) => {
  const n = r.night,
    calm = n.inBed ? n.asleep / n.inBed : 0.9,
    rhythm = rhythmOf(d);
  return Math.round(
    between((n.asleep / needOf(r)) * 100, 0, 100) * 0.7 + between((calm - 0.6) * 285, 0, 100) * 0.18 + (rhythm == null ? 80 : rhythm) * 0.12
  );
};
const sleepScore = (r, d) => (r.night.score != null ? r.night.score : ownSleepScore(r, d));
const sleepScoreIsOwn = r => r.night.score == null;
const sleepWord = s => (s >= 90 ? "Excellent" : s >= 80 ? "Good" : s >= 60 ? "Fair" : "Poor");
// the part of the time in bed that he slept, in percent: the band's own, or worked out
const asleepPart = r => (r.night.eff != null ? r.night.eff : r.night.inBed ? (r.night.asleep / r.night.inBed) * 100 : null);
// the same hours every night, the band's own or: 100 is to the minute, every minute it moves on average takes a point
function rhythmOf(d) {
  const sent = bandValue(d, r => r.night.rhythm);
  if (sent != null) return sent;
  const L = daysBefore(shiftDay(d, 1), 7)
    .map(x => bandDay(x))
    .filter(Boolean);
  if (L.length < 4) return null;
  const off = of => {
    const m = meanOf(L.map(of));
    return meanOf(L.map(r => Math.abs(of(r) - m))) * 60;
  };
  return Math.round(between(100 - (off(r => r.night.bed) + off(r => r.night.up)) / 2, 0, 100));
}

// The BODY CHECK: are the numbers of the night normal for him? Normal is where most of his last four weeks were
const CHECK_PARTS = [
  ["hrv", r => r.night.hrv],
  ["rest", r => r.day.rest],
  ["breath", r => r.night.br],
  ["ox", r => r.night.ox],
  ["temp", r => r.night.temp],
];
function bodyCheck(d) {
  return CHECK_PARTS.map(([id, of]) => {
    const v = bandValue(d, of),
      u = v == null ? null : usualFor("c-" + id, of, d);
    if (!u) return null;
    const lo = u.lo,
      hi = id === "ox" ? 100 : u.hi; // more oxygen is never a warning
    return { id, v, lo, hi, sd: u.sd, off: v > hi ? 1 : v < lo ? -1 : 0 };
  }).filter(Boolean);
}
const checkTitle = L => {
  const n = L.filter(x => !x.off).length;
  return n === 2 && L.length === 2 ? "Both normal" : n === L.length ? "All " + n + " normal" : n + " of " + L.length + " normal";
};

// TONIGHT: when to be in bed to get what he needs and still get up at his usual time
function tonight(d) {
  const r = bandDay(d);
  if (!r) return null;
  const need = needOf(r),
    L = daysBefore(shiftDay(d, 1), 14)
      .map(x => bandDay(x))
      .filter(Boolean),
    up = meanOf(L.map(x => x.night.up)),
    lost = meanOf(L.map(x => (x.night.inBed || x.night.asleep * 1.08) - x.night.asleep)), // falling asleep and waking up take time too
    bed = Math.round((up - (need + lost) / 60) * 12) / 12;
  return { need, by: r.night.needBy, bed, up: Math.round(up * 12) / 12 };
}
// hours until the next hard workout makes sense: what is left of the time the band asked for after the last ones
function restLeft(d) {
  const now = d === TODAY ? new Date().getHours() + new Date().getMinutes() / 60 : 24;
  let left = 0,
    of = 0,
    from = null;
  [0, 1, 2, 3].forEach(i => {
    const x = shiftDay(d, -i),
      r = bandDay(x);
    ((r && r.day.workouts) || []).forEach(w => {
      if (w.recover == null) return;
      of = of || w.recover;
      const v = (w.at + w.min) / 60 + w.recover - i * 24 - now;
      from = from || { w, d: x };
      if (v > left) {
        left = v;
        of = w.recover;
        from = { w, d: x };
      }
    });
  });
  return from ? { left: Math.ceil(left), of, from } : null;
}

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
