// EXAMPLE NUMBERS for the Health tab, until he has a band. All of them are made in this file and nowhere
// else. They are worked out when a page asks for them, never saved, and never mixed with his log, his weight or his Training score.
// exampleDay(d) gives one day in the shape that health/band.js describes. The same day always gets the same numbers.

const EXAMPLE_DAYS = 400; // how far back they go

// a slow wave between -1 and 1 that is the same every time: good weeks and bad weeks
const slowWave = (n, len, seed) =>
  // waves that never meet at the same place again, so a year doesn't look like a pattern
  Math.sin((n / len) * 2 * Math.PI + seed) * 0.32 +
  Math.sin((n / (len * 0.37)) * 2 * Math.PI + seed * 2.3) * 0.24 +
  Math.sin((n / (len * 2.83)) * 2 * Math.PI + seed * 1.7) * 0.4 +
  Math.sin((n / (len * 0.61)) * 2 * Math.PI + seed * 3.1) * 0.2;

// the stages of a night: about 90 minutes a round, deep sleep early, REM late. Nobody wakes up straight out of deep sleep, so there is
// always light sleep in between. Gives [stage, start, minutes], in minutes from falling into bed
function exampleStages(R, inBed, fall) {
  const L = [["awake", 0, fall]];
  let t = fall,
    round = 0;
  const put = (s, m) => {
    m = Math.round(Math.min(m, inBed - t));
    if (m < 1) return;
    const z = L[L.length - 1];
    if (z[0] === s) z[2] += m;
    else L.push([s, t, m]);
    t += m;
  };
  while (t < inBed) {
    put("light", 14 + R() * 16);
    if (round < 4) put("deep", [38, 27, 14, 6][round] * (0.75 + R() * 0.5));
    const woke = R() < 0.45 ? 1 + R() * 3 : 0,
      light = 18 + R() * 20;
    put("light", light * 0.45);
    if (woke) put("awake", woke);
    put("light", light * 0.55);
    put("rem", [9, 17, 25, 31, 33][Math.min(4, round)] * (0.75 + R() * 0.5));
    if (R() < 0.4) put("awake", 1 + R() * (R() < 0.25 ? 14 : 4));
    round++;
  }
  const last = L[L.length - 1];
  if (last[0] === "deep") last[0] = "light"; // he gets up out of light sleep
  return L;
}

// what the band wrote down every five minutes of the night
function exampleNightCurves(R, n) {
  const N = Math.ceil(n.inBed / 5),
    at = m => (n.seg.filter(s => s[1] <= m).pop() || n.seg[0])[0],
    C = { hr: [], hrv: [], br: [], ox: [], move: [] };
  let a = 0,
    b = 0;
  for (let i = 0; i < N; i++) {
    const s = at(i * 5),
      f = i / N;
    a = a * 0.7 + (R() - 0.5) * 2.4;
    b = b * 0.6 + (R() - 0.5) * 9;
    C.hr.push({ awake: 7, light: 0.5, rem: 3, deep: -2.5 }[s] + 4 * (1 - f) * (1 - f) + a);
    C.hrv.push({ awake: -14, light: 0, rem: -6, deep: 10 }[s] + 8 * f + b);
    C.br.push({ awake: 1.4, light: 0, rem: 0.7, deep: -0.5 }[s] + a * 0.12);
    C.ox.push(Math.round(n.ox + (R() - 0.5) * 1.6 - (R() < 0.035 ? 2 + R() * 3 : 0)));
    C.move.push(s === "awake" ? 0.45 + R() * 0.55 : R() < 0.1 ? 0.12 + R() * 0.25 : 0.02 + R() * 0.04);
  }
  // moved, so the middle of each line is the number of the night
  const fit = (k, mid) => {
    const m = C[k].reduce((x, y) => x + y, 0) / N;
    C[k] = C[k].map(v => Math.round((v - m + mid) * 10) / 10);
  };
  fit("hr", n.hr);
  fit("hrv", n.hrv);
  fit("br", n.br);
  C.ox = C.ox.map(v => Math.max(90, Math.min(99, v)));
  return C;
}

function exampleNight(d) {
  const R = seededRandom(+d.replace(/-/g, "") * 13 + 5),
    n = dayNum(d),
    w = slowWave(n, 41, 1),
    late = [5, 6].includes(dow(shiftDay(d, -1))) ? 0.7 : 0, // later on Friday and Saturday
    bad = R() < 0.09;
  const bed = 22.9 + late + (R() - 0.5) * 0.9 + (bad ? 0.9 : 0), // hours after noon of the day before would be clumsy, so 25.5 is half past one
    inBed = Math.round((7.75 + w * 0.3 + (R() - 0.5) * 0.9 - (bad ? 1.5 : 0)) * 60),
    fall = Math.round(6 + R() * 14 + (bad ? 16 : 0)),
    seg = exampleStages(R, inBed, fall);
  const min = { deep: 0, rem: 0, light: 0, awake: 0 };
  seg.forEach(s => {
    min[s[0]] += s[2];
  });
  const wakes = seg.slice(1).filter(s => s[0] === "awake"),
    asleep = inBed - min.awake,
    extra = Math.round(R() * 30 + (bad ? 8 : 0)), // on top of his normal 7 hours 40
    hard = Math.round(extra * 0.4),
    need = 460 + extra,
    stir = Math.round(9 + R() * 14 + (bad ? 9 : 0)),
    hrv = Math.round(70 + w * 7 + (R() - 0.5) * 9 - (bad ? 14 : 0)),
    hr = Math.round((53 - w * 1.6 + (R() - 0.5) * 2 + (bad ? 3.5 : 0)) * 10) / 10,
    br = Math.round((14.3 - w * 0.2 + (R() - 0.5) * 0.5) * 10) / 10,
    ox = Math.round((96.7 + (R() - 0.5) * 1) * 10) / 10;
  const score = Math.round(Math.max(38, Math.min(98, 97 - Math.max(0, need - asleep) * 0.14 - min.awake * 0.13 - stir * 0.25)));
  const N = {
    bed,
    up: bed + inBed / 60,
    inBed,
    asleep,
    fall,
    seg,
    min,
    need,
    needBy: { base: 460, debt: extra - hard, strain: hard },
    stir,
    score,
    hrv,
    hr,
    br,
    ox,
    wakes: wakes.length,
    longWakes: wakes.filter(s => s[2] >= 5).length,
    nap: R() < 0.13 ? 20 + Math.round(R() * 35) : 0,
    napAt: 13 + ((n * 7) % 9) / 6, // after lunch
    hrvDeep: hrv + 7 + Math.round(R() * 4),
    brBy: { deep: br - 0.5, rem: br + 0.6, light: br },
    temp: Math.round((slowWave(n, 23, 4) * 0.22 + (R() - 0.5) * 0.3 + (bad ? 0.35 : 0)) * 10) / 10,
    breaks: R() < 0.72 ? 1 : R() < 0.8 ? 2 : 3, // changes in breathing: few, some, many
  };
  lazyField(N, "curves", () => exampleNightCurves(R, N));
  return lazyField(N, "oxLow", () => Math.min(...N.curves.ox));
}

const EXAMPLE_WORKOUTS = [
  ["Strength", 52, 124, 58],
  ["Strength", 61, 130, 71],
  ["Run", 31, 151, 88],
  ["Strength", 47, 121, 49],
  ["Walk", 38, 101, 26],
];

// the heart in a workout, minute by minute: lifting goes up in a set and down in the rest, a run climbs and stays
function exampleWorkoutHeart(R, W) {
  const L = [];
  let set = 0,
    peak = 0,
    a = 0;
  for (let m = 0; m < W.min; m++) {
    const warm = Math.min(1, 0.45 + m / 12);
    a = a * 0.6 + (R() - 0.5) * 4;
    if (W.kind === "Strength") {
      if (m >= set) {
        set = m + 3 + Math.floor(R() * 2);
        peak = 26 + R() * 34;
      }
      const q = set - m; // minutes until the next set
      L.push(Math.round(92 + (W.avg - 100) * warm + (q >= 3 ? peak : q === 2 ? peak * 0.55 : 2) * warm + a));
    } else L.push(Math.round(W.avg * (0.78 + 0.22 * warm) + (W.kind === "Run" ? 10 * (m / W.min) : 0) + a * 1.2));
  }
  return L;
}

// the day: a point every five minutes. now: how many minutes of the day have passed. The whole day is always thought out and then cut at now, so
// what has been stays as it was while today goes on
function exampleHeart(R, n, W, now) {
  const H = [],
    up = (n.up % 24) * 60,
    // every bit of moving is a soft hill: when, how long, how high. Three real walks and many small ones
    hills = [up + 45 + R() * 40, 760 + R() * 60, 1060 + R() * 80]
      .map(x => [x, 38 + R() * 26, 24 + R() * 12])
      .concat([...Array(11)].map(() => [up + R() * (1380 - up), 18 + R() * 34, 4 + R() * 12]));
  let a = 0,
    slow = 0;
  for (let t = 0; t < 1440; t += 5) {
    a = a * 0.7 + (R() - 0.5) * 3.6;
    slow = slow * 0.95 + (R() - 0.5) * 2.2;
    if (t >= now) continue;
    if (t < up) {
      H.push(Math.round(n.curves.hr[Math.min(n.curves.hr.length - 1, Math.max(0, Math.round((t + (24 - n.bed) * 60) / 5)))]));
      continue;
    }
    let v = 67 + 5 * Math.sin((t - 420) / 190) + slow + a;
    hills.forEach(h => {
      const q = (t - h[0]) / h[1];
      if (q > 0 && q < 1) v += h[2] * Math.pow(Math.sin(Math.PI * Math.pow(q, 0.8)), 1.4);
    });
    if (W && t >= W.at && t < W.at + W.min) {
      const part = W.heart.slice(Math.floor(t - W.at), Math.floor(t - W.at) + 5);
      v = part.length ? meanOf(part) : W.avg;
    } else if (W && t >= W.at + W.min && t < W.at + W.min + 25) v += 22 * (1 - (t - W.at - W.min) / 25);
    if (t > 1320) v -= 6;
    if (t < up + 20) v = n.hr + ((v - n.hr) * (t - up + 5)) / 25; // waking up takes a while
    H.push(Math.round(Math.max(48, v)));
  }
  return H;
}

// the steps of every quarter hour: they come in bursts, and four quarters are always exactly their hour. Today only up to now
function exampleQuarters(hours, now, d) {
  const R = seededRandom(+d.replace(/-/g, "") * 17 + 9);
  return hours
    .flatMap(s => {
      const open = [0, 1, 2, 3].map(() => Math.pow(R(), 2.2) + 0.03),
        sum = open.reduce((a, b) => a + b, 0),
        L = open.map(v => Math.floor((s * v) / sum));
      L[open.indexOf(Math.max(...open))] += s - L.reduce((a, b) => a + b, 0);
      return L;
    })
    .map((v, q) => Math.round(v * between((now - q * 15) / 15, 0, 1)));
}

// the calories by moving, hour by hour: from the steps, and what a workout took on top. Together exactly the number of the day
function exampleBurn(active, hours, W, now) {
  const L = hours
      .map(
        (s, h) =>
          s * 0.042 +
          2 +
          (W ? (between(Math.min(W.at + W.min, h * 60 + 60) - Math.max(W.at, h * 60), 0, 60) / 60) * 420 * ((W.avg - 80) / 50) : 0)
      )
      .slice(0, Math.ceil(now / 60)),
    all = L.reduce((a, b) => a + b, 0) || 1,
    V = L.map(v => Math.floor((v / all) * active));
  V[V.indexOf(Math.max(...V))] += active - V.reduce((a, b) => a + b, 0);
  return V;
}

const EXAMPLE_MAX_HEART = 196;
function exampleDayPart(d, night) {
  const R = seededRandom(+d.replace(/-/g, "") * 29 + 11),
    n = dayNum(d),
    w = slowWave(n, 41, 1),
    clock = new Date(),
    now = d === TODAY ? clock.getHours() * 60 + clock.getMinutes() : 1440;
  const rest = dow(d) === 6 || R() < 0.12,
    q = EXAMPLE_WORKOUTS[Math.floor(R() * EXAMPLE_WORKOUTS.length)],
    at = Math.round((R() < 0.6 ? 435 : 1050) + R() * 50);
  let W = rest ? null : { kind: q[0], at, min: q[1] + Math.round(R() * 8), avg: q[2] };
  // four times a year a long walk in the hills: a day that goes far over all the others
  const hills = (n - dayNum("2026-11-21")) % 91 === 0;
  if (hills) W = { kind: "Hike", at: 495, min: 215, avg: 143 };
  if (W) W.heart = exampleWorkoutHeart(R, W);
  const plan = W;
  if (W && W.at + 5 > now)
    W = null; // still to come
  else if (W && W.at + W.min > now) W = Object.assign({}, W, { min: now - W.at, heart: W.heart.slice(0, now - W.at) }); // he is in the middle of it
  const heart = exampleHeart(R, night, W, now),
    zoneOf = b => [0.5, 0.6, 0.7, 0.8, 0.9].filter(f => b >= EXAMPLE_MAX_HEART * f).length,
    zones = [0, 0, 0, 0, 0];
  heart.forEach((b, i) => {
    if (W && i * 5 >= W.at && i * 5 < W.at + W.min) return; // the workout is counted by the minute
    const z = zoneOf(b);
    if (z) zones[z - 1] += 5;
  });
  if (W)
    W.heart.forEach(b => {
      const z = zoneOf(b);
      if (z) zones[z - 1]++;
    });
  // steps, hour by hour
  const wholeHours = [...Array(24)].map((_, h) => {
      const s =
        h * 60 + 60 <= (night.up % 24) * 60 || h > 22 ? 0 : 110 + R() * 420 + ([8, 12, 13, 17, 18].includes(h) ? 700 + R() * 900 : 0);
      const inside = plan ? between(Math.min(plan.at + plan.min, h * 60 + 60) - Math.max(plan.at, h * 60), 0, 60) / 60 : 0; // how much of the hour
      if (plan && plan.kind === "Hike") return Math.round(inside ? inside * (4900 + R() * 700) + s * (1 - inside) : s);
      return Math.round(s + (plan && Math.floor(plan.at / 60) === h ? (plan.kind === "Strength" ? 500 : 3200) : 0));
    }),
    quarters = exampleQuarters(wholeHours, now, d),
    hours = wholeHours.map((_, h) => quarters.slice(h * 4, h * 4 + 4).reduce((a, b) => a + b, 0)),
    steps = hours.reduce((a, b) => a + b, 0),
    active = Math.round(steps * 0.042 + zoneEffort(zones) * 2.6),
    base = Math.round((1610 * now) / 1440);
  // stress and energy, every half hour. No stress number while he moves a lot
  const half = Math.ceil(now / 30),
    stress = [],
    energy = [];
  let e = 34 + w * 5 + R() * 8,
    s0 = 0;
  const wake = (night.up % 24) * 60,
    busy = R() * 14,
    gain = 22 + (night.score - 55) * 1.05 + w * 5;
  for (let i = 0; i < 48; i++) {
    const t = i * 30,
      asleep = t < wake,
      hard = W && t + 30 > W.at && t < W.at + W.min;
    s0 = s0 * 0.6 + (R() - 0.5) * 20;
    if (i >= half) continue;
    stress.push(
      hard ? 0 : Math.round(Math.max(5, Math.min(92, asleep ? 13 + s0 * 0.4 : 37 - w * 7 + busy + 13 * Math.sin(t / 150) + s0 * 1.35)))
    );
    e += asleep ? (gain * 30) / Math.max(60, wake) : hard ? -7 : t > 1380 ? 1.5 : -1.35 - Math.max(0, stress[i] - 30) * 0.03;
    e = Math.max(6, Math.min(98, e));
    energy.push(Math.round(e));
  }
  const split = [0, 0, 0, 0];
  stress.forEach(v => {
    if (v) split[v <= 25 ? 0 : v <= 50 ? 1 : v <= 75 ? 2 : 3] += 30;
  });
  const D = {
    heart,
    zones,
    hours,
    quarters,
    steps,
    active,
    burn: exampleBurn(active, hours, W, now),
    energy,
    stress,
    rest: Math.round(night.hr + 1.5),
    maxHeart: EXAMPLE_MAX_HEART,
    zoneMin: zones[1] + zones[2] + 2 * (zones[3] + zones[4]), // hard minutes count twice, on both bands
    kcal: base + active,
    km: Math.round(steps * 0.00073 * 100) / 100,
    stressAvg: Math.round(stress.filter(Boolean).reduce((a, b) => a + b, 0) / Math.max(1, stress.filter(Boolean).length)),
    stressSplit: split,
    brAwake: Math.round((night.br + 1.6) * 10) / 10,
    vo2: Math.round((47.4 + (n - dayNum(TODAY) + 400) * 0.0052 + slowWave(n, 60, 2) * 0.5) * 10) / 10,
    fitAge: 21,
    alerts: [],
    workouts: [],
  };
  if (W) {
    const cut = W.heart,
      wz = [0, 0, 0, 0, 0];
    cut.forEach(b => {
      const z = zoneOf(b);
      if (z) wz[z - 1]++;
    });
    const l = Math.round(zoneEffort(wz) + (W.kind === "Strength" ? W.min * 0.9 : 0));
    D.workouts.push({
      kind: W.kind,
      at: W.at,
      min: W.min,
      avg: Math.round(cut.reduce((a, b) => a + b, 0) / cut.length),
      max: Math.max(...cut),
      heart: cut,
      zones: wz,
      kcal: Math.round(W.min * { Run: 11.5, Walk: 5, Hike: 7.4, Strength: 6.4 }[W.kind]),
      load: l,
      // lifting works on short, hard efforts, a run on stamina
      aerobic: Math.round(Math.min(4.4, W.kind === "Strength" ? 1.1 + l / 130 : 0.9 + l / 24) * 10) / 10,
      anaerobic: Math.round((W.kind === "Strength" ? 2.5 + R() * 1.2 : W.kind === "Run" ? 0.6 + R() * 0.8 : 0) * 10) / 10,
      reps: W.kind === "Strength" ? 130 + Math.round(R() * 60) : 0,
      km: W.kind === "Run" ? Math.round(W.min * 0.168 * 10) / 10 : W.kind === "Strength" ? 0 : Math.round(W.min * 0.085 * 10) / 10,
      recover: Math.min(72, Math.round(8 + l * 0.32)),
    });
  }
  D.vo2Word = D.vo2 >= 51 ? "Excellent" : D.vo2 >= 45 ? "Good" : "Fair";
  return D;
}

function exampleDay(d) {
  if (d > TODAY || d < shiftDay(TODAY, -EXAMPLE_DAYS)) return null;
  const night = exampleNight(d);
  const clock = new Date();
  if (d === TODAY && clock.getHours() + clock.getMinutes() / 60 < (night.up % 24) + 0.1) return null; // still asleep: today has no numbers yet
  if (d === TODAY && night.nap && night.napAt * 60 + night.nap > clock.getHours() * 60 + clock.getMinutes()) night.nap = 0; // still to come
  return { night, day: exampleDayPart(d, night) };
}
const exampleSource = {
  band: "garmin",
  example: true,
  at: () => Math.floor(Date.now() / 60000) * 60000, // these grow every minute, like a band would
  day: exampleDay,
};
