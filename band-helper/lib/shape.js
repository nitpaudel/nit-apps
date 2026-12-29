// Turns Garmin's answers into NitFit's day (the shape is written down in nitfit-src/health/band.js). Nothing is made up here: what Garmin doesn't
// send is left out. Names, places, maps and Garmin's own numbers for the person are never passed on.

const num = v => (typeof v === "number" && Number.isFinite(v) ? v : undefined);
const above0 = v => (num(v) > 0 ? v : undefined); // Garmin writes 0, -1 or -2 where it has no number
const round = (v, by = 1) => (num(v) == null ? undefined : Math.round(v * by) / by);
const minutes = seconds => (num(seconds) == null || seconds < 0 ? undefined : Math.round(seconds / 60));
const clean = o => {
  Object.keys(o).forEach(k => o[k] === undefined && delete o[k]);
  return o;
};
const list = v => (Array.isArray(v) ? v.filter(x => x != null) : []);
const midnight = d => Date.parse(d + "T00:00:00Z");
const nextDay = d => new Date(midnight(d) + 86400000).toISOString().slice(0, 10);

// a moment, however Garmin writes it: a number, "2026-08-31 17:01:18", with a T and a Z, or { date }
export function moment(v) {
  if (v && typeof v === "object") return moment(v.date);
  if (num(v) != null) return v > 0 ? (v < 1e11 ? v * 1000 : v) : null;
  if (typeof v !== "string" || !/^\d{4}-\d\d-\d\d[T ]\d\d:\d\d/.test(v)) return null;
  const t = Date.parse(v.replace(" ", "T").replace(/(Z|[+-]\d\d:?\d\d)?$/, z => z || "Z"));
  return Number.isNaN(t) ? null : t;
}
// how far his clock is from the world's. Local times are written as if they were the world's, so it is just the difference
const clockOf = o => {
  if (!o) return null;
  for (const [a, b] of [
    ["startTimestampLocal", "startTimestampGMT"],
    ["sleepStartTimestampLocal", "sleepStartTimestampGMT"],
  ]) {
    const l = moment(o[a]),
      g = moment(o[b]);
    if (l != null && g != null && Math.abs(l - g) <= 15 * 3600000) return l - g;
  }
  return null;
};

// Garmin sends curves as rows, and says beside them which place in a row is the time and which the number. Gives [[his clock, number]]
function readings(rows, says, wanted, clock) {
  let at = 0,
    of = 1,
    local = false;
  list(says).forEach(s => {
    if (!s || typeof s !== "object") return;
    const i = num(s[Object.keys(s).find(k => /index$/i.test(k))]),
      name = String(s[Object.keys(s).find(k => /key$/i.test(k))] || "");
    if (i == null) return;
    if (/time/i.test(name)) {
      at = i;
      local = /local/i.test(name);
    } else if (wanted.test(name)) of = i;
  });
  return list(rows)
    .map(r => (Array.isArray(r) ? [moment(r[at]), num(r[of])] : [null]))
    .filter(r => r[0] != null && r[1] > 0)
    .map(r => [r[0] + (local ? 0 : clock), r[1]])
    .sort((a, b) => a[0] - b[0]);
}
const heartOf = (h, clock) => (h ? readings(h.heartRateValues, h.heartRateValueDescriptors, /heart/i, clockOf(h) ?? clock) : []);

// One number for every "step" minutes from a moment on: the middle of the readings in it. A short hole is closed with a straight line. A long one too,
// because the pages need a number everywhere, but it is named in "off" as [from, to] in minutes, so it can be left out of the drawing
const LONG_HOLE = 30;
export function evenly(L, from, to, step) {
  const n = Math.ceil((to - from) / 60000 / step),
    sum = Array(n).fill(0),
    many = Array(n).fill(0);
  L.forEach(([t, v]) => {
    const i = Math.floor((t - from) / 60000 / step);
    if (i >= 0 && i < n) {
      sum[i] += v;
      many[i]++;
    }
  });
  const has = many.map((m, i) => (m ? i : -1)).filter(i => i >= 0);
  if (!has.length) return null;
  const V = sum.slice(0, has[has.length - 1] + 1).map((s, i) => (many[i] ? s / many[i] : null)),
    off = [];
  let last = -1;
  has.forEach(i => {
    const hole = i - last - 1;
    for (let k = last + 1; k < i; k++) V[k] = last < 0 ? V[i] : V[last] + ((V[i] - V[last]) * (k - last)) / (i - last);
    if (hole * step > LONG_HOLE) off.push([(last + 1) * step, i * step]);
    last = i;
  });
  return { V, off };
}

// ---------- The night ----------
// hours from the midnight before the day began: 22.5 is half past ten in the evening, 25 is one at night
export const startsBeforeMidnight = (s, d) => {
  const t = moment(s.sleepStartTimestampLocal);
  return t != null && t < midnight(d);
};
const BREAKS = [
  [/none|few|low|minimal|no_/i, 1],
  [/some|moderate|occasional/i, 2],
  [/many|high|severe|frequent/i, 3],
];
function nightFrom(d, s, h) {
  if (!s) return null;
  const a = moment(s.sleepStartTimestampLocal),
    b = moment(s.sleepEndTimestampLocal),
    asleep = minutes(above0(s.sleepTimeSeconds));
  if (a == null || b == null || b <= a || !asleep) return null;
  const bed = (a - midnight(d)) / 3600000 + 24,
    inBed = Math.round((b - a) / 60000),
    // Garmin's pages don't say whether the need is in minutes or seconds: nobody needs 24 hours, so a big number is seconds
    need = v => (above0(v) == null ? undefined : Math.round(v > 1440 ? v / 60 : v)),
    score = s.sleepScores && s.sleepScores.overall,
    naps = list(s.dailyNapDTOS),
    word = String(s.breathingDisruptionSeverity || ""),
    first = naps.map(n => [moment(n.napStartTimestampGMT), n]).filter(x => x[0] != null)[0],
    clock = clockOf(s);
  return clean({
    bed: round(bed, 10000),
    up: round(bed + inBed / 60, 10000),
    inBed,
    asleep,
    need: s.sleepNeed ? need(s.sleepNeed.actual) || need(s.sleepNeed.baseline) : undefined,
    min: {
      deep: minutes(s.deepSleepSeconds) || 0,
      rem: minutes(s.remSleepSeconds) || 0,
      light: minutes(s.lightSleepSeconds) || 0,
      awake: minutes(s.awakeSleepSeconds) || 0,
    },
    score: score ? above0(score.value) : undefined,
    wakes: num(s.awakeCount),
    hr: round(above0(s.avgHeartRate), 10),
    hrv: h ? above0(h.lastNightAvg) : undefined,
    br: round(above0(s.averageRespirationValue), 10),
    ox: round(above0(s.averageSpO2Value), 10),
    oxLow: above0(s.lowestSpO2Value),
    breaks: (BREAKS.find(x => x[0].test(word)) || [])[1],
    nap: minutes(above0(s.napTimeSeconds)) || 0,
    napAt: first && clock != null ? round((first[0] + clock - midnight(d)) / 3600000, 100) : undefined,
  });
}

// ---------- The day ----------
const KINDS = {
  strength_training: "Strength",
  running: "Run",
  walking: "Walk",
  hiking: "Hike",
  cycling: "Ride",
  lap_swimming: "Swim",
  yoga: "Yoga",
};
const kindOf = k => {
  const w = String(k || "workout");
  return (
    KINDS[w] ||
    (/running/.test(w)
      ? "Run"
      : /cycling|biking/.test(w)
        ? "Ride"
        : /swimming/.test(w)
          ? "Swim"
          : (w[0].toUpperCase() + w.slice(1)).replace(/_/g, " "))
  );
};
function workoutFrom(w, d, heart) {
  const a = moment(w.startTimeLocal);
  if (a == null || new Date(a).toISOString().slice(0, 10) !== d) return null;
  const at = Math.round((a - midnight(d)) / 60000),
    min = minutes(above0(w.elapsedDuration) || w.duration),
    zones = [1, 2, 3, 4, 5].map(i => minutes(w["hrTimeInZone_" + i])),
    curve = heart && min ? evenly(heart, a, a + min * 60000, 1) : null;
  if (!min) return null;
  return clean({
    kind: kindOf(w.activityType && w.activityType.typeKey),
    at,
    min,
    avg: round(above0(w.averageHR)),
    max: round(above0(w.maxHR)),
    zones: zones.some(z => z != null) ? zones.map(z => z || 0) : undefined,
    kcal: round(above0(w.calories)),
    load: round(above0(w.activityTrainingLoad)),
    aerobic: round(num(w.aerobicTrainingEffect), 10),
    anaerobic: round(num(w.anaerobicTrainingEffect), 10),
    reps: num(w.totalReps) || 0,
    km: round((num(w.distance) || 0) / 1000, 100),
    heart: curve && !curve.off.length && curve.V.length > 2 ? curve.V.map(Math.round) : undefined,
  });
}
const workoutsFrom = (L, d, heart) =>
  Array.isArray(L)
    ? list(L)
        .map(w => workoutFrom(w, d, heart))
        .filter(Boolean)
        .sort((a, b) => a.at - b.at)
    : undefined;

// VO2 max comes only on days it was worked out, and stands until the next one
function vo2On(L, d) {
  const good = list(L)
    .map(x => x && x.generic)
    .filter(g => g && g.calendarDate <= d && above0(g.vo2MaxPreciseValue || g.vo2MaxValue))
    .sort((a, b) => (a.calendarDate < b.calendarDate ? 1 : -1))[0];
  return good ? round(good.vo2MaxPreciseValue || good.vo2MaxValue, 10) : undefined;
}

// one day with its curves
export function dayFrom(d, got, withNight) {
  const u = got.summary || {},
    clock = clockOf(got.heart) ?? clockOf(got.sleep) ?? clockOf(got.hrv) ?? 0,
    beats = heartOf(got.heart, clock),
    start = midnight(d),
    heart = evenly(beats, start, start + 86400000, 5),
    zone = list(got.zones).length ? list(got.zones).find(z => z.sport === "DEFAULT") || list(got.zones)[0] : got.zones,
    top = above0(zone && zone.maxHeartRateUsed),
    battery = list(got.energy).find(x => x && String(x.date).slice(0, 10) === d) || list(got.energy)[0],
    energy =
      battery &&
      evenly(
        readings(battery.bodyBatteryValuesArray, battery.bodyBatteryValueDescriptorDTOList, /level|value/i, clockOf(battery) ?? clock),
        start,
        start + 86400000,
        30
      ),
    split = ["rest", "low", "medium", "high"].map(k => minutes(u[k + "StressDuration"]));
  // the same five zones as everywhere in NitFit: from half of his highest heart rate up, a tenth each
  const zones = [0, 0, 0, 0, 0];
  if (top && heart)
    heart.V.forEach((b, i) => {
      if (heart.off.some(o => i * 5 >= o[0] && i * 5 < o[1])) return;
      const z = [0.5, 0.6, 0.7, 0.8, 0.9].filter(f => b >= top * f).length;
      if (z) zones[z - 1] += 5;
    });
  const day = clean({
    heart: heart ? heart.V.map(Math.round) : undefined,
    off: heart && heart.off.length ? heart.off : undefined,
    zones: top && heart ? zones : undefined,
    maxHeart: top,
    heartTop: above0(u.maxHeartRate),
    rest: above0(u.restingHeartRate),
    zoneMin: num(u.moderateIntensityMinutes) == null ? undefined : u.moderateIntensityMinutes + 2 * (num(u.vigorousIntensityMinutes) || 0),
    steps: num(u.totalSteps),
    km: round(num(u.totalDistanceMeters) / 1000, 100),
    kcal: round(above0(u.totalKilocalories)),
    active: round(num(u.activeKilocalories)),
    energy: energy ? energy.V.map(Math.round) : undefined,
    stressAvg: above0(u.averageStressLevel),
    stressSplit: split.some(v => v != null) ? split.map(v => v || 0) : undefined,
    sat: minutes(u.sedentarySeconds),
    brAwake: round(above0(u.avgWakingRespirationValue), 10),
    alerts:
      num(u.abnormalHeartRateAlertsCount) == null
        ? undefined
        : Array.from({ length: Math.min(99, u.abnormalHeartRateAlertsCount) }, () => ({})),
    workouts: workoutsFrom(got.workouts, d, beats) || [],
    vo2: vo2On(got.vo2, d),
    fitAge: got.fitAge ? round(above0(got.fitAge.fitnessAge)) : undefined,
  });
  if (!withNight) return { day };
  const night = nightFrom(d, got.sleep, got.hrv && got.hrv.hrvSummary);
  if (night) {
    const from = moment(got.sleep.sleepStartTimestampLocal),
      to = moment(got.sleep.sleepEndTimestampLocal),
      curve = (L, by) => {
        const e = evenly(L, from, to, 5);
        return e && L.filter(r => r[0] >= from && r[0] <= to).length > 5 ? e.V.map(v => Math.round(v * by) / by) : undefined;
      },
      o = got.oxygen,
      curves = clean({
        hr: curve(heartOf(got.heartBefore, clock).concat(beats), 10),
        hrv: got.hrv
          ? curve(
              list(got.hrv.hrvReadings)
                .map(r => [moment(r.readingTimeLocal), num(r.hrvValue)])
                .filter(r => r[0] != null && r[1] > 0),
              1
            )
          : undefined,
        ox: o
          ? curve(readings(o.spO2SingleValues, o.spO2SingleValuesDescriptorList, /spo2|value|reading/i, clockOf(o) ?? clock), 1)
          : undefined,
      });
    if (Object.keys(curves).length) night.curves = curves;
  }
  return night ? { night, day } : { day };
}

// many days, one number for each thing
export function daysFrom(from, to, got) {
  const by = (L, date) => {
      const M = {};
      list(L).forEach(x => x && (M[String(date(x)).slice(0, 10)] = x));
      return M;
    },
    U = by(got.summaries && got.summaries.data, x => x.calendarDate),
    S = by(got.sleeps, x => x.calendarDate),
    H = by(got.hrvs && got.hrvs.hrvSummaries, x => x.calendarDate),
    out = {};
  for (let d = from; d <= to; d = nextDay(d)) {
    const u = U[d],
      night = nightFrom(d, S[d], H[d]);
    if (!u && !night) continue;
    const q = u || {},
      part = k => q[k] || {},
      steps = stepsOf(q.movement),
      split = ["rest", "low", "medium", "high"].map(k => {
        const v = num(part("stress")[k + (k === "rest" ? "" : "Stress") + "DurationInMillis"]);
        return v == null ? undefined : Math.round(v / 60000);
      });
    out[d] = clean({
      night: night || undefined,
      day: clean({
        heartTop: above0(part("heartRate").maxValue),
        rest: above0(part("heartRate").restingValue),
        zoneMin:
          num(part("intensityMinutes").moderate) == null
            ? undefined
            : part("intensityMinutes").moderate + 2 * (num(part("intensityMinutes").vigorous) || 0),
        steps: num(steps.value),
        km: round(num(steps.distanceInMeters) / 1000, 100),
        kcal: round(above0(part("calories").burnedTotal)),
        active: round(num(part("calories").burnedActive)),
        stressAvg: above0(part("stress").avgLevel),
        stressSplit: split.some(v => v != null) ? split.map(v => v || 0) : undefined,
        workouts: workoutsFrom(got.workouts, d) || [],
        vo2: vo2On(got.vo2, d),
      }),
    });
  }
  return out;
}
// Garmin's example shows this part as text inside the answer, so both are read
function stepsOf(m) {
  try {
    return ((typeof m === "string" ? JSON.parse(m) : m) || {}).steps || {};
  } catch (_) {
    return {};
  }
}
