// EXAMPLE NUMBERS for the Health tab, until he has a band. All of them are made in this file and nowhere
// else. They are worked out when a page asks for them, never saved, and never mixed with his log, his weight or his Training score.
// exampleDay(d) gives one day in the shape that health/band.js describes. The same day always gets the same numbers.

const EXAMPLE_DAYS = 400; // how far back they go
const EXAMPLE_SINCE = "2026-12-27"; // the made-up things that happened once (a week in bed, days without the band) all lie before this day, so nothing moves later

// a slow wave between -1 and 1 that is the same every time: good weeks and bad weeks
const slowWave = (n, len, seed) =>
  // waves that never meet at the same place again, so a year doesn't look like a pattern
  Math.sin((n / len) * 2 * Math.PI + seed) * 0.32 +
  Math.sin((n / (len * 0.37)) * 2 * Math.PI + seed * 2.3) * 0.24 +
  Math.sin((n / (len * 2.83)) * 2 * Math.PI + seed * 1.7) * 0.4 +
  Math.sin((n / (len * 0.61)) * 2 * Math.PI + seed * 3.1) * 0.2;

// ---------- The year behind the numbers ----------
// One day leads to the next, as with a person: a hard workout, a late night, a cold or a busy week comes back in the heart and the sleep of the
// morning after, and slowly goes away. The days he trained are the real ones of his log. They are only read, nothing is written there.
// Gives for every day { W: the workout, sick: 0 to 1, out: hours he stayed up later that evening, late: the same of the evening before, busy, bed, up,
// hard: how hard the day before was, hrv, hr, br, ox, temp, debt, fit, vo2, off: he didn't wear it }
let exampleYear = { sig: "", days: {} };
// his own workouts: date -> { at, min, sets }
function loggedWorkouts() {
  const L = {};
  sessionsSorted().forEach(s => {
    const sets = sessionSets(s.id).length;
    if (!sets) return;
    const t = sesTime(s),
      a = new Date(t.a),
      at = a.getHours() * 60 + a.getMinutes() - 3, // the first set takes time too
      min = Math.max(6, Math.round(t.ms / 60000) + 5);
    if (Number.isNaN(at) || (L[s.d] && L[s.d].sets > sets)) return;
    L[s.d] = { at: Math.min(at, 1380), min: Math.min(min, 1435 - Math.min(at, 1380)), sets, from: Date.parse(t.a) / 60000 - 3, sid: s.id };
  });
  return L;
}
// the days in bed: where he trained least, so they fit his log
function sickDays(log) {
  const S = {};
  [
    [24, 88, 7, 1],
    [130, 170, 3, 0.55],
    [225, 310, 6, 0.9],
  ].forEach(([from, to, long, bad]) => {
    let best = null;
    for (let k = from; k <= to; k++) {
      const n = [...Array(long)].filter((_, i) => log[shiftDay(EXAMPLE_SINCE, -k + i)]).length;
      if (!best || n < best.n) best = { n, k };
    }
    for (let i = 0; i < long + 2; i++)
      S[shiftDay(EXAMPLE_SINCE, -best.k + i)] = bad * Math.min(1, [0.45, 1, 1][i] || Math.max(0.12, 1 - (i - 2) / (long - 1)));
  });
  return S;
}
const exampleSeed = (d, k) => seededRandom(+d.replace(/-/g, "") * k + 3);
function exampleLife(d) {
  const sig = TODAY + EV.length + ":" + (EV.length ? EV[EV.length - 1].id : "");
  if (exampleYear.sig === sig) return exampleYear.days[d];
  const log = loggedWorkouts(),
    first = Object.keys(log).sort()[0] || "9",
    sick = sickDays(log),
    days = {};
  let fit = 62,
    tired = 62,
    debt = 20,
    vo2 = 45.6,
    was = { load: 60, out: 0, sick: 0, busy: 0.2 };
  for (let i = -EXAMPLE_DAYS - 30; i <= 0; i++) {
    const x = shiftDay(TODAY, i),
      n = dayNum(x),
      R = exampleSeed(x, 31),
      wd = dow(x),
      free = wd === 0 || wd === 6,
      ill = sick[x] || 0,
      far = between(1 + (n - dayNum(EXAMPLE_SINCE)) / EXAMPLE_DAYS, 0, 1.2), // how far he is in his year of training
      good = slowWave(n, 41, 1),
      busy = between((slowWave(n, 33, 5) - 0.12) * 1.9 + (R() - 0.5) * 0.3, 0, 1) * (free ? 0.35 : 1),
      eve = R(),
      out = ill > 0.4 ? 0 : wd === 5 || wd === 6 ? (eve < 0.5 ? 0.9 + R() * 1.6 : R() * 0.4) : eve < 0.06 ? 0.8 + R() * 0.9 : 0;
    // the workout of the day: his own, or on a day without one now and then a run, a walk or a day in the hills
    let W = null;
    const pick = R(),
      long = R();
    if (log[x])
      W = {
        kind: "Strength",
        at: log[x].at,
        min: log[x].min,
        avg: Math.round(101 + log[x].sets * 0.6 + R() * 9),
        sets: log[x].sets,
        from: log[x].from,
        sid: log[x].sid,
      };
    else if (x < first && ill < 0.3 && ![0, 3].includes(wd) && pick < 0.86)
      W = { kind: "Strength", at: Math.round(700 + R() * 50), min: Math.round(38 + R() * 24), avg: Math.round(116 + R() * 14), sets: 20 };
    else if (i < 0 && ill < 0.2) {
      if (wd === 6 && n % 63 < 7) W = { kind: "Hike", at: 495, min: Math.round(170 + long * 60), avg: 140 };
      else if (pick < 0.3)
        W = {
          kind: "Run",
          at: Math.round((free ? 500 : 1040) + long * 40),
          min: Math.round(24 + long * 16),
          avg: Math.round(154 - far * 5),
        };
      else if (pick < 0.52) W = { kind: "Walk", at: Math.round(1020 + long * 60), min: Math.round(30 + long * 25), avg: 101 };
    }
    // the night before this day
    let bed = 22.95 + good * 0.2 + (R() - 0.5) * 0.6 + was.out + was.busy * 0.35 - ill * 0.7,
      up = (free ? 7.7 : 6.9) + (R() - 0.5) * 0.5 + was.out * (free ? 0.55 : 0.2) + ill * 1.1;
    if (W && W.at / 60 < up + 0.7) up = Math.max(4.8, W.at / 60 - 0.7);
    if (up + 24 - bed < 5) bed = up + 19;
    const asleep = (up + 24 - bed) * 60 * (0.9 - ill * 0.05 - was.busy * 0.02 - was.out * 0.012);
    debt = between(debt * 0.72 + (462 - asleep), 0, 190);
    const hard = between((was.load - 62) / 70, 0, 1.6), // the day before, against a normal one
      low = between((tired - fit) / 30, 0, 1); // many hard days in a row
    days[x] = {
      W,
      sick: ill,
      out,
      late: was.out,
      busy,
      bed,
      up,
      hard,
      debt,
      far,
      fit,
      off:
        x < EXAMPLE_SINCE &&
        x > shiftDay(EXAMPLE_SINCE, -380) &&
        (exampleSeed(x, 7)() < 0.014 || between(dayNum(EXAMPLE_SINCE) - n, 171, 174) === dayNum(EXAMPLE_SINCE) - n),
      hrv: Math.round(
        62 +
          far * 9 +
          good * 3 -
          hard * 9 -
          low * 5 -
          was.out * 5.5 -
          ill * 32 -
          was.sick * 4 -
          was.busy * 4 -
          debt * 0.03 +
          (was.load < 40 ? 3 : 0) +
          (R() - 0.5) * 7
      ),
      hr:
        Math.round((55.2 - far * 2.6 - good + hard * 1.8 + low * 1.2 + was.out * 1.7 + ill * 9 + was.busy * 0.8 + (R() - 0.5) * 1.6) * 10) /
        10,
      br: Math.round((14.2 - good * 0.12 + hard * 0.12 + was.out * 0.15 + ill * 1.9 + (R() - 0.5) * 0.4) * 10) / 10,
      ox: Math.round((96.8 - ill * 1.7 + (R() - 0.5) * 0.9) * 10) / 10,
      temp: Math.round((slowWave(n, 23, 4) * 0.14 + hard * 0.08 + was.out * 0.09 + ill * 1.05 + (R() - 0.5) * 0.24) * 10) / 10,
      vo2,
    };
    const load = 24 + busy * 4 + (W ? W.min * { Strength: 1.75, Run: 3.1, Walk: 0.7, Hike: 1.5 }[W.kind] : 0) - ill * 12;
    fit += (load - fit) / 42;
    tired += (load - tired) / 6;
    vo2 += (44.3 + fit * 0.035 + far * 2.1 - ill * 3 - vo2) * 0.05;
    was = { load, out, sick: ill, busy };
  }
  exampleYear = { sig, days };
  return days[d];
}

// the stages of a night: about 90 minutes a round, deep sleep early, REM late. Nobody wakes up straight out of deep sleep, so there is
// always light sleep in between. Gives [stage, start, minutes], in minutes from falling into bed
function exampleStages(R, inBed, fall, L0) {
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
    if (round < 4) put("deep", [38, 27, 14, 6][round] * (0.75 + R() * 0.5) * (1 + L0.hard * 0.12 - L0.late * 0.07 - L0.sick * 0.25)); // deeper after a hard day
    const woke = R() < 0.45 + L0.sick * 0.4 + L0.late * 0.08 ? 1 + R() * (3 + L0.sick * 9) : 0,
      light = 18 + R() * 20;
    put("light", light * 0.45);
    if (woke) put("awake", woke);
    put("light", light * 0.55);
    put("rem", [9, 17, 25, 31, 33][Math.min(4, round)] * (0.75 + R() * 0.5) * (1 - L0.late * 0.1 - L0.sick * 0.15));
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
  // the skin warms up as he falls asleep, goes up and down in slow waves and cools before he gets up
  const p = R() * 6,
    q = R() * 6,
    T = C.hr.map((_, i) => {
      const h = i / 12,
        left = (N - i) / 12;
      return -0.55 * Math.exp(-h / 0.8) - 0.4 * Math.exp(-left / 0.9) + 0.17 * Math.sin(h * 3.6 + p) + 0.1 * Math.sin(h * 6.7 + q);
    }),
    mid = meanOf(T);
  C.temp = T.map(v => Math.round((v - mid + n.temp) * 100) / 100);
  return C;
}

function exampleNight(d) {
  const R = seededRandom(+d.replace(/-/g, "") * 13 + 5),
    n = dayNum(d),
    L = exampleLife(d),
    rough = L.sick * 1.2 + L.late * 0.35 + L.busy * 0.4; // how badly he slept
  const bed = Math.round(L.bed * 60) / 60,
    inBed = Math.round((L.up + 24 - bed) * 60),
    fall = Math.round(6 + R() * 11 + L.busy * 12 + L.sick * 14),
    seg = exampleStages(R, inBed, fall, L);
  const min = { deep: 0, rem: 0, light: 0, awake: 0 };
  seg.forEach(s => {
    min[s[0]] += s[2];
  });
  const wakes = seg.slice(1).filter(s => s[0] === "awake"),
    asleep = inBed - min.awake,
    extra = Math.round(Math.min(48, L.debt * 0.22 + L.hard * 16 + L.sick * 20)), // on top of his normal 7 hours 40
    hard = Math.round(L.hard * 16 + L.sick * 20),
    need = 460 + extra,
    stir = Math.round(9 + R() * 11 + rough * 11),
    { hrv, hr, br, ox } = L;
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
    needBy: { base: 460, debt: Math.max(0, extra - hard), strain: Math.min(extra, hard) },
    stir,
    score,
    hrv,
    hr,
    br,
    ox,
    wakes: wakes.length,
    longWakes: wakes.filter(s => s[2] >= 5).length,
    nap: R() < 0.05 + L.debt * 0.0022 + L.sick * 0.5 ? 20 + Math.round(R() * 35 + L.sick * 40) : 0, // after short nights he lies down
    napAt: 13 + ((n * 7) % 9) / 6, // after lunch
    hrvDeep: hrv + 7 + Math.round(R() * 4),
    brBy: { deep: br - 0.5, rem: br + 0.6, light: br },
    temp: L.temp,
    breaks: R() < 0.76 - rough * 0.3 ? 1 : R() < 0.8 ? 2 : 3, // changes in breathing: few, some, many
  };
  lazyField(N, "curves", () => exampleNightCurves(R, N));
  return lazyField(N, "oxLow", () => Math.min(...N.curves.ox));
}

// how much a set of an exercise takes out of the heart, 0 to 1: a squat a lot, a curl a little, the neck hardly anything
const HARD_ON_HEART = {
  Quads: 1,
  Glutes: 0.95,
  Hamstrings: 0.9,
  "Lower back": 0.9,
  Lats: 0.8,
  "Upper back": 0.8,
  Chest: 0.72,
  Shoulders: 0.7,
  Core: 0.45,
  Calves: 0.42,
  Traps: 0.4,
  "Side delts": 0.38,
  "Rear delts": 0.36,
  Triceps: 0.36,
  Biceps: 0.34,
  Forearms: 0.22,
  Neck: 0.14,
};
const heartOfSet = id => {
  const x = getEx(id) || {};
  return (HARD_ON_HEART[x.m] || 0.5) * (x.kind === "c" || !HARD_ON_HEART[x.m] || HARD_ON_HEART[x.m] < 0.5 ? 1 : 0.68); // one joint takes less
};
// the heart in a workout, minute by minute: lifting goes up in a set and down in the rest, a run climbs and stays
function exampleWorkoutHeart(R, W) {
  const L = [],
    // when he did his sets, in minutes from the start: after each one the heart is highest
    sets = W.sid ? setMinutes(W.sid, W.from).filter(q => q.m <= W.min) : [],
    tops = sets.map(q => 9 + heartOfSet(q.id) * 46 + (R() - 0.3) * 7);
  let set = 0,
    peak = 0,
    a = 0;
  for (let m = 0; m < W.min; m++) {
    const warm = Math.min(1, 0.45 + m / 12);
    a = a * 0.6 + (R() - 0.5) * 4;
    if (sets.length > 2) {
      const up = Math.max(...sets.map((q, i) => tops[i] * (m < q.m ? Math.exp(-(q.m - m) / 0.7) : Math.exp(-(m - q.m) / 1.9))));
      L.push(Math.round(97 + (W.avg - 106) * warm + up * (0.7 + 0.3 * warm) + a * 0.7));
      continue;
    }
    if (W.kind === "Strength") {
      if (m >= set) {
        set = m + 3 + Math.floor(R() * 2);
        peak = 26 + R() * 34;
      }
      const q = set - m; // minutes until the next set
      L.push(Math.round(92 + (W.avg - 100) * warm + (q >= 3 ? peak : q === 2 ? peak * 0.55 : 2) * warm + a));
    } else
      L.push(
        Math.round(
          W.avg * (0.78 + 0.22 * warm) + (W.kind === "Run" ? 10 * (m / W.min) : W.kind === "Hike" ? 9 * Math.sin(m / 21) : 0) + a * 1.2
        )
      );
  }
  return L;
}

// the day: a point every five minutes. now: how many minutes of the day have passed. The whole day is always thought out and then cut at now, so
// what has been stays as it was while today goes on
function exampleHeart(R, n, W, now, L) {
  const H = [],
    up = (n.up % 24) * 60,
    // every bit of moving is a soft hill: when, how long, how high. Three real walks and many small ones
    hills = [up + 45 + R() * 40, 760 + R() * 60, L.out > 0.7 ? 1190 + R() * 60 : 1060 + R() * 80]
      .map(x => [x, 38 + R() * 26, (24 + R() * 12) * (1 - L.sick * 0.7)])
      .concat([...Array(11)].map(() => [up + R() * (1380 - up), 18 + R() * 34, 4 + R() * 12]));
  let a = 0,
    slow = 0;
  for (let t = 0; t < 1440; t += 5) {
    a = a * 0.7 + (R() - 0.5) * 3.6;
    slow = slow * 0.95 + (R() - 0.5) * 2.2;
    if (t >= now) continue;
    if (t < (n.bed - 24) * 60) {
      H.push(Math.round(82 + a * 1.5 + slow * 0.5)); // a late night: midnight has passed and he is still up
      continue;
    }
    if (t < up) {
      H.push(Math.round(n.curves.hr[Math.min(n.curves.hr.length - 1, Math.max(0, Math.round((t + (24 - n.bed) * 60) / 5)))]));
      continue;
    }
    let v = n.hr + 13 + 5 * Math.sin((t - 420) / 190) + L.busy * 3 + slow + a;
    hills.forEach(h => {
      const q = (t - h[0]) / h[1];
      if (q > 0 && q < 1) v += h[2] * Math.pow(Math.sin(Math.PI * Math.pow(q, 0.8)), 1.4);
    });
    if (W && t >= W.at && t < W.at + W.min) {
      const part = W.heart.slice(Math.floor(t - W.at), Math.floor(t - W.at) + 5);
      v = part.length ? meanOf(part) : W.avg;
    } else if (W && t >= W.at + W.min && t < W.at + W.min + 25) v += 22 * (1 - (t - W.at - W.min) / 25);
    if (W && W.kind !== "Walk" && t >= W.at + W.min) v += 5 * Math.max(0, 1 - (t - W.at - W.min) / 300); // it stays a little higher for hours
    if (t > 1320) v += L.out > 0.7 ? 7 : -6;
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
    L = exampleLife(d),
    free = [0, 6].includes(dow(d)),
    clock = new Date(),
    now = d === TODAY ? clock.getHours() * 60 + clock.getMinutes() : 1440;
  let W = L.W && Object.assign({}, L.W);
  if (W) W.heart = exampleWorkoutHeart(exampleSeed(d, 19), W);
  const plan = W;
  if (W && W.at + 5 > now)
    W = null; // still to come
  else if (W && W.at + W.min > now) W = Object.assign({}, W, { min: now - W.at, heart: W.heart.slice(0, now - W.at) }); // he is in the middle of it
  const heart = exampleHeart(R, night, W, now, L),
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
      const walks = free ? [10, 11, 16, 17] : [8, 12, 13, 17, 18],
        s =
          (h * 60 + 60 <= (night.up % 24) * 60 || h > (L.out > 0.7 ? 23 : 22)
            ? 0
            : 90 +
              R() * 380 +
              (walks.includes(h) ? (free ? 200 + R() * 1700 : 600 + R() * 850) : 0) +
              (L.out > 0.7 && h > 19 ? 500 + R() * 900 : 0)) *
          (1 - L.sick * 0.78);
      const inside = plan ? between(Math.min(plan.at + plan.min, h * 60 + 60) - Math.max(plan.at, h * 60), 0, 60) / 60 : 0; // how much of the hour
      if (plan && plan.kind === "Hike") return Math.round(inside ? inside * (4900 + R() * 700) + s * (1 - inside) : s);
      return Math.round(
        s + (plan && Math.floor(plan.at / 60) === h ? (plan.kind === "Strength" ? 500 : plan.min * (plan.kind === "Run" ? 160 : 98)) : 0)
      );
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
  const fresh = between((L.hrv - 62 - L.far * 9) / 12, -2, 1); // the morning after a hard day, a late night or in a sick week he starts lower
  let e = 32 + fresh * 7 + R() * 8,
    s0 = 0;
  const wake = (night.up % 24) * 60,
    busy = R() * 8 + L.busy * 16 + L.sick * 20 - fresh * 4 - (free ? 6 : 0),
    gain = 20 + (night.score - 55) * 1.02 + fresh * 7;
  for (let i = 0; i < 48; i++) {
    const t = i * 30,
      asleep = t < wake,
      hard = W && t + 30 > W.at && t < W.at + W.min,
      after = W && W.kind !== "Walk" && t >= W.at + W.min ? 16 * Math.max(0, 1 - (t - W.at - W.min) / 210) : 0; // a workout keeps the body busy for a while
    s0 = s0 * 0.6 + (R() - 0.5) * 20;
    if (i >= half) continue;
    stress.push(
      hard
        ? 0
        : Math.round(
            Math.max(
              5,
              Math.min(92, asleep ? 13 + L.sick * 14 + L.late * 4 + s0 * 0.4 : 32 + busy + after + 12 * Math.sin(t / 150) + s0 * 1.25)
            )
          )
    );
    e += asleep
      ? (gain * 30) / Math.max(60, wake)
      : hard
        ? -between((W.avg - 88) / 5, 1.5, 9)
        : t > 1380 && !(L.out > 0.7)
          ? 1.5
          : -0.95 - Math.max(0, stress[i] - 30) * 0.025 - L.sick * 0.4;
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
    vo2: Math.round(L.vo2 * 10) / 10,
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
      aerobic: Math.round(Math.min(4.6, W.kind === "Strength" ? 1.1 + l / 130 : 0.9 + l / 24) * 10) / 10,
      anaerobic: Math.round((W.kind === "Strength" ? 2.5 + R() * 1.2 : W.kind === "Run" ? 0.6 + R() * 0.8 : 0) * 10) / 10,
      reps: W.kind === "Strength" ? W.sets * 8 + Math.round(R() * W.sets * 2) : 0,
      km: W.kind === "Run" ? Math.round(W.min * 0.168 * 10) / 10 : W.kind === "Strength" ? 0 : Math.round(W.min * 0.085 * 10) / 10,
      recover: Math.min(72, Math.round(8 + l * 0.32)),
    });
  }
  D.vo2Word = D.vo2 >= 51 ? "Excellent" : D.vo2 >= 45 ? "Good" : "Fair";
  return D;
}

function exampleDay(d) {
  if (d > TODAY || d < shiftDay(TODAY, -EXAMPLE_DAYS)) return null;
  if (!exampleLife(d) || exampleLife(d).off) return null; // the band lay on the table
  const night = exampleNight(d);
  const clock = new Date();
  if (d === TODAY && clock.getHours() + clock.getMinutes() / 60 < (night.up % 24) + 0.1) return null; // still asleep: today has no numbers yet
  if (d === TODAY && night.nap && night.napAt * 60 + night.nap > clock.getHours() * 60 + clock.getMinutes()) night.nap = 0; // still to come
  return { night, day: exampleDayPart(d, night) };
}
const exampleSource = {
  band: "example",
  example: true,
  at: () => Math.floor(Date.now() / 60000) * 60000, // these grow every minute, like a band would
  day: exampleDay,
};
