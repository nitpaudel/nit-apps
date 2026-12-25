// What a band measures. BAND_MEASURES[id] says how one number is read, written and drawn; its page is made from that: the W M 6M Y graph,
// D for one day where there is something to see, the rows under it and a few plain words. The page of "hrv" is n4b_hrv.
//   t title, c colour (.bk-... in styles/body.css), of(record, date) the number of a day, f how it is written, u its unit
//   how: "line", "bars", "span" (lowest to highest of a day) or "stack" (the stages of a night)
//   day(date): the graph of one day, dayRows(date): the rows under it, say: what it is, gives: which line of BAND_GIVES belongs to it

const round0 = v => String(Math.round(v)),
  round1 = v => (Math.round(v * 10) / 10).toFixed(1),
  signed1 = v => (Math.abs(v) < 0.05 ? "0.0" : (v > 0 ? "+" : "-") + Math.abs(v).toFixed(1)),
  inHours = v => hoursMinutesHtml(v * 60);
const DAY_AXIS = {
  vl: [0, 0.25, 0.5, 0.75, 1],
  xl: [
    { x: 0, t: "12 AM" },
    { x: 0.25, t: "6 AM" },
    { x: 0.5, t: "12 PM" },
    { x: 0.75, t: "6 PM" },
  ],
};

// a scale with three or four even lines that the numbers fill well
function fairScale(lo, hi, zero) {
  if (zero) lo = 0;
  const d = Math.max(hi - lo, 0.4),
    st = [0.1, 0.2, 0.5, 1, 2, 4, 5, 10, 15, 20, 25, 40, 50, 100, 200, 250, 500, 1000, 2000, 2500, 4000, 5000, 10000, 20000].find(
      s => Math.ceil((hi + d * 0.04) / s) - Math.floor((lo - (zero ? 0 : d * 0.04)) / s) <= 4
    ),
    a = zero ? 0 : Math.floor((lo - d * 0.04) / st) * st,
    b = Math.ceil((hi + d * 0.04) / st) * st,
    n = Math.round((b - a) / st);
  return { min: a, max: b, ticks: [...Array(n + 1)].map((_, i) => Math.round((a + i * st) * 100) / 100) };
}
const hourScale = top => (top > 5.8 && top <= 9 ? { min: 0, max: 9, ticks: [0, 3, 6, 9] } : fairScale(0, top, true));
// the soft field of his usual range behind a line
const usualField = (u, sc) => {
  if (!u) return "";
  const y = v => between((v - sc.min) / (sc.max - sc.min), 0, 1) * 100;
  return '<i class="b-us" style="bottom:' + y(u.lo).toFixed(2) + "%;height:" + (y(u.hi) - y(u.lo)).toFixed(2) + '%"></i>';
};
// the part of the day he slept
const sleepField = d => {
  const n = bandDay(d).night,
    part = [];
  part.push([n.bed > 24 ? n.bed - 24 : 0, n.up - 24]);
  const next = d < TODAY && bandDay(shiftDay(d, 1));
  if (next && next.night.bed < 24) part.push([next.night.bed, 24]);
  return part
    .map(
      p =>
        '<i class="b-sl" style="left:' + ((p[0] / 24) * 100).toFixed(2) + "%;width:" + (((p[1] - p[0]) / 24) * 100).toFixed(2) + '%"></i>'
    )
    .join("");
};
// the graph of one day or one night from a row of numbers
function dayCurve(d, V, o) {
  const good = V.filter(Boolean),
    sc = o.scale || fairScale(Math.min(...good), Math.max(...good), o.zero),
    n = o.n || V.length,
    bars = [...Array(n)].map((_, i) => V[i] || 0);
  return Object.assign(
    {
      kind: "bars",
      line: !o.bars,
      fill: !o.bars,
      bars,
      bw: 0.62,
      fv: o.f,
      unit: o.u,
      pill: "",
      tips: bars.map((_, i) => o.tip(i)),
      back: o.night ? "" : sleepField(d),
    },
    DAY_AXIS,
    sc,
    o.head
  );
}
const nightCurve = (d, key, o) => {
  const n = bandDay(d).night,
    V = n.curves[key];
  return Object.assign(dayCurve(d, V, Object.assign({ night: 1, tip: i => hourClock(n.bed + ((i + 0.5) * 5) / 60).join(" ") }, o)), {
    vl: nightHours(n).map(x => x[0]),
    xl: [{ x: 0, t: hourClock(n.bed).join(" ") }].concat(
      nightHours(n)
        .filter(x => x[0] > 0.2)
        .map(x => ({ x: x[0], c: 1, t: String(((x[1] % 12) + 12) % 12 || 12) }))
    ),
  });
};
const dayTip = step => i => minuteClock(i * step);
const spanText = (a, b) => a + "<q>to</q>" + b;

const BAND_MEASURES = {
  ready: {
    t: "Readiness",
    c: "ready",
    of: (r, d) => (readiness(d) || {}).score,
    f: round0,
    u: "",
    how: "bars",
    max: 100,
    def: "D",
    day: d => readyDayGraph(d),
    dayRows: d => readyRows(d),
    say: "How ready your body looks for a hard day, from 1 to 100. NitFit works it out itself from your sleep, your heart and your last week. It is a guess, so your own feeling counts too.",
    gives: "ready",
  },
  hrv: {
    t: "HRV",
    c: "hrv",
    of: r => r.night.hrv,
    f: round0,
    u: "ms",
    how: "line",
    day: d => {
      const n = bandDay(d).night;
      return nightCurve(d, "hrv", {
        f: round0,
        u: "ms",
        head: { label: "Average of the night", value: round0(n.hrv), side: usualSide("hrv", d) },
      });
    },
    dayRows: d => {
      const n = bandDay(d).night,
        V = n.curves.hrv,
        u = usualOf("hrv", d);
      return statList([
        [
          "Last 7 nights",
          round0(bandMean(daysBefore(shiftDay(d, 1), 7), BAND_MEASURES.hrv.of)),
          "ms",
          u ? againstUsual(bandMean(daysBefore(shiftDay(d, 1), 7), BAND_MEASURES.hrv.of), u) : "",
        ],
        ["In deep sleep", n.hrvDeep, "ms", "The calmest part of the night"],
        ["Highest", round0(Math.max(...V)), "ms"],
        ["Lowest", round0(Math.min(...V)), "ms"],
      ]);
    },
    say: "HRV is the tiny change in time between your heartbeats. Higher than your normal usually means rested. Only compare it with yourself, never with a friend.",
    gives: "hrv",
  },
  rest: {
    t: "Resting heart rate",
    c: "heart",
    of: r => r.day.rest,
    f: round0,
    u: "bpm",
    how: "line",
    say: "Your heartbeats in one minute when you are fully at rest. It often goes up after bad sleep, a very hard day or when you get sick, and slowly down as you get fitter.",
    gives: "rest",
  },
  energy: {
    t: "Energy",
    c: "energy",
    of: r => r.day.energy && Math.max(...r.day.energy),
    span: r => [Math.min(...r.day.energy), Math.max(...r.day.energy)],
    f: round0,
    u: "",
    how: "span",
    side: "Highest, average",
    scale: { min: 0, max: 100, ticks: [0, 50, 100] },
    def: "D",
    day: d => {
      const V = bandDay(d).day.energy;
      return dayCurve(d, V, {
        n: 48,
        f: round0,
        u: "",
        scale: { min: 0, max: 100, ticks: [0, 50, 100] },
        tip: dayTip(30),
        head: { label: d === TODAY ? "Now" : "End of the day", value: round0(V[V.length - 1]), side: ["Highest", round0(Math.max(...V))] },
      });
    },
    dayRows: d => {
      const V = bandDay(d).day.energy;
      let up = 0,
        down = 0;
      V.forEach((v, i) => {
        const x = i ? v - V[i - 1] : 0;
        if (x > 0) up += x;
        else down -= x;
      });
      return statList([
        ["Charged", "+" + round0(up), "", "Mostly while you slept"],
        ["Used", "-" + round0(down), "", "By moving, training and stress"],
        ["Highest", round0(Math.max(...V)), ""],
        ["Lowest", round0(Math.min(...V)), ""],
      ]);
    },
    say: "Like the battery of your phone, from 5 to 100. Sleep fills it, your day empties it. Garmin calls it Body Battery. It is a guess by the band.",
    gives: "energy",
  },
  stress: {
    t: "Stress",
    c: "stress",
    of: r => r.day.stressAvg,
    f: round0,
    u: "",
    how: "bars",
    def: "D",
    day: d => {
      const D = bandDay(d).day;
      return dayCurve(d, D.stress, {
        n: 48,
        bars: 1,
        f: round0,
        u: "",
        scale: Math.max(...D.stress) > 70 ? { min: 0, max: 100, ticks: [0, 25, 50, 75, 100] } : { min: 0, max: 75, ticks: [0, 25, 50, 75] },
        tip: dayTip(30),
        head: { label: "Average", value: round0(D.stressAvg), side: usualSide("stress", d) },
      });
    },
    dayRows: d => {
      const S = bandDay(d).day.stressSplit,
        all = S.reduce((a, b) => a + b, 0) || 1;
      return partList(
        ["Resting", "Low", "Medium", "High"].map((n, i) => [
          n,
          S[i],
          S[i] / all,
          ["0 to 25", "26 to 50", "51 to 75", "76 to 100"][i],
          [0.38, 0.6, 0.8, 1][i],
        ]),
        "Where your day went"
      );
    },
    say: "How hard your body is working while you sit still, from 0 to 100. The band reads it from your heartbeat, so coffee, heat or a hard workout can push it up too. The gaps are times you moved too much to measure.",
    gives: "stress",
  },
  sleep: {
    t: "Sleep",
    c: "sleep",
    of: r => r.night.asleep / 60,
    f: inHours,
    u: "",
    how: "stack",
    parts: r => [r.night.min.deep, r.night.min.light, r.night.min.rem, r.night.min.awake].map(m => m / 60),
    partNames: ["deep", "light", "rem", "awake"],
    def: "D",
    day: d => sleepDayGraph(d),
    dayRows: d => sleepRows(d),
    say: "The band guesses your stages from your heartbeat and how you move. The total is usually close, the stages less so.",
    gives: "sleep",
  },
  sscore: {
    t: "Sleep score",
    c: "sleep",
    of: r => r.night.score,
    f: round0,
    u: "",
    how: "bars",
    max: 100,
    def: "W",
    more: d => {
      const n = bandDay(d).night;
      return statList(
        [
          ["Time asleep", hoursMinutesHtml(n.asleep), "", "You needed " + plainMinutes(n.need), "sleep"],
          ["Deep sleep", hoursMinutesHtml(n.min.deep), "", "", "deep"],
          ["REM sleep", hoursMinutesHtml(n.min.rem), "", "", "rem"],
          ["Time to fall asleep", n.fall, "min"],
          ["Long times awake", n.longWakes, "", "5 minutes or more"],
          ["Small moves", n.stir, "", "Turning over, under 5 minutes"],
        ],
        "What it looks at, " + nightWord(d).toLowerCase()
      );
    },
    say: "One number for the night, from 1 to 100. 90 and up is excellent, 80 good, 60 fair. Each band counts it its own way, so don't compare a Fitbit score with a Garmin one.",
    gives: "sscore",
  },
  need: {
    t: "Sleep need",
    c: "sleep",
    of: r => r.night.need / 60,
    f: inHours,
    u: "",
    how: "bars",
    hours: 1,
    def: "W",
    more: () => sleepBank(),
    say: "How much sleep your body asks for tonight. It goes up after short nights and hard days.",
    gives: "need",
  },
  deep: {
    t: "Deep sleep",
    c: "deep",
    of: r => r.night.min.deep / 60,
    f: inHours,
    u: "",
    how: "bars",
    hours: 1,
    share: "deep",
    say: "The sleep that repairs muscle. Most of it comes in the first half of the night.",
    gives: "sleep",
  },
  rem: {
    t: "REM sleep",
    c: "rem",
    of: r => r.night.min.rem / 60,
    f: inHours,
    u: "",
    how: "bars",
    hours: 1,
    share: "rem",
    say: "The sleep you dream in. It helps you learn and remember, and most of it comes near the morning.",
    gives: "sleep",
  },
  light: {
    t: "Light sleep",
    c: "light",
    of: r => r.night.min.light / 60,
    f: inHours,
    u: "",
    how: "bars",
    hours: 1,
    share: "light",
    say: "About half of a normal night. It is the way in and out of the deeper stages.",
    gives: "sleep",
  },
  awake: {
    t: "Time awake",
    c: "awake",
    of: r => r.night.min.awake,
    f: round0,
    u: "min",
    how: "bars",
    share: "awake",
    say: "Falling asleep and every time you woke up. A few short ones each night are normal, and you won't remember most of them.",
    gives: "sleep",
  },
  bed: {
    t: "Bedtime",
    c: "sleep",
    of: r => r.night.bed,
    how: "bed",
    f: v => clockHtml(v),
    u: "",
    def: "W",
    say: "When you went to bed and when you got up. The same times every day help your sleep more than one long night.",
    gives: "bed",
  },
  heart: {
    t: "Heart rate",
    c: "heart",
    of: r => meanOf(r.day.heart),
    span: r => [Math.min(...r.day.heart), Math.max(...r.day.heart)],
    f: round0,
    u: "bpm",
    how: "span",
    def: "D",
    day: d => {
      const V = bandDay(d).day.heart;
      return dayCurve(d, V, {
        n: 288,
        f: round0,
        u: "bpm",
        tip: dayTip(5),
        head: {
          label: d === TODAY ? "Range today" : "Range",
          value: spanText(Math.min(...V), Math.max(...V)),
          side: ["Resting", round0(bandDay(d).day.rest) + "<small>bpm</small>"],
        },
      });
    },
    dayRows: d => heartRows(d),
    say: "Every beat of your day. The dark part is when you slept.",
    gives: "heart",
  },
  zmin: {
    t: "Zone minutes",
    c: "zones",
    of: r => r.day.zoneMin,
    f: round0,
    u: "min",
    how: "bars",
    sum: 1,
    def: "W",
    more: () => zoneGoal(),
    say: "Minutes with your heart working. Hard minutes count twice. 150 a week is what health experts ask from adults.",
    gives: "zmin",
  },
  zones: {
    t: "Heart zones",
    c: "zones",
    of: r => r.day.zones.reduce((a, b) => a + b, 0),
    f: v => hoursMinutesHtml(v),
    u: "",
    how: "stack",
    parts: r => r.day.zones,
    partNames: ["z1", "z2", "z3", "z4", "z5"],
    tf: v => (v ? v + "m" : "0"),
    sum: 1,
    def: "W",
    more: () =>
      zoneRows(
        thisWeekDays().filter(d => d <= TODAY),
        "This week"
      ),
    say: "The zones are parts of your highest heart rate. Most lifting sits in 2 and 3. Running fast gets you to 4 and 5.",
    gives: "zones",
  },
  vo2: {
    t: "VO2 max",
    c: "vo2",
    of: r => r.day.vo2,
    f: round1,
    u: "",
    how: "line",
    latest: "Latest",
    def: "6M",
    say: "How much oxygen your body can use when you go all out. It is the best single number for fitness. The band needs a run or a fast walk of about 15 minutes to guess it.",
    gives: "vo2",
  },
  breath: {
    t: "Breathing rate",
    c: "breath",
    of: r => r.night.br,
    f: round1,
    u: "a min",
    how: "line",
    day: d => {
      const n = bandDay(d).night;
      return nightCurve(d, "br", { f: round1, u: "a min", head: { label: "Asleep", value: round1(n.br), side: usualSide("breath", d) } });
    },
    dayRows: d => {
      const r = bandDay(d),
        n = r.night,
        V = n.curves.br;
      return statList([
        ["In deep sleep", round1(n.brBy.deep), "a min"],
        ["In REM sleep", round1(n.brBy.rem), "a min"],
        ["In light sleep", round1(n.brBy.light), "a min"],
        ["Awake", round1(r.day.brAwake), "a min"],
        ["Highest and lowest", round1(Math.max(...V)) + "<q>and</q>" + round1(Math.min(...V)), ""],
      ]);
    },
    say: "Breaths in one minute while you sleep. It hardly moves from night to night, so a clear jump can mean your body is fighting something.",
    gives: "breath",
  },
  ox: {
    t: "Blood oxygen",
    c: "breath",
    of: r => r.night.ox,
    f: round0,
    u: "%",
    how: "line",
    scale: { min: 90, max: 100, ticks: [90, 95, 100] },
    day: d => {
      const n = bandDay(d).night;
      return nightCurve(d, "ox", {
        f: round0,
        u: "%",
        scale: { min: 85, max: 100, ticks: [85, 90, 95, 100] },
        head: { label: "Average of the night", value: round0(n.ox), side: ["Lowest", Math.min(...n.curves.ox) + "<small>%</small>"] },
      });
    },
    dayRows: d => {
      const V = bandDay(d).night.curves.ox;
      return statList([
        ["Highest", Math.max(...V), "%"],
        ["Lowest", Math.min(...V), "%", "One low point is often just the arm you slept on"],
        ["Time under 95", V.filter(v => v < 95).length * 5, "min"],
      ]);
    },
    say: "How much oxygen your blood carries at night. The band shines light through your skin, so it can be off. It is not a medical test.",
    gives: "ox",
  },
  breaks: {
    t: "Breathing shifts",
    c: "breath",
    of: r => r.night.breaks,
    f: v => ["None", "Few", "Some", "Many"][Math.round(v)] || "",
    u: "",
    how: "bars",
    scale: { min: 0, max: 3, ticks: [0, 1, 2, 3] },
    tf: v => ["", "Few", "Some", "Many"][v] || "",
    noUsual: 1,
    def: "W",
    say: "How often your breathing shifted while you slept. Garmin says it in words. It can't find or rule out a sleep problem. If you snore a lot or wake up tired, a doctor can check.",
    gives: "breaks",
  },
  temp: {
    t: "Skin temperature",
    c: "temp",
    of: r => r.night.temp,
    f: signed1,
    u: "°C",
    how: "line",
    signed: 1,
    latest: "Last night",
    noUsual: 1,
    def: "W",
    say: "How much warmer or cooler your skin was at night than your normal. A warm room, a hard day or getting sick can move it. It is not your body temperature.",
    gives: "temp",
  },
  load: {
    t: "Training load",
    c: "load",
    of: r => r.day.load,
    f: round0,
    u: "",
    how: "bars",
    sum: 1,
    def: "W",
    more: () => loadRows(),
    say: "How hard your heart worked, all day added up. Long and easy can count as much as short and hard. NitFit works it out from your heart zones, so lifting heavy with long breaks counts too little here.",
    gives: "load",
  },
  steps: {
    t: "Steps",
    c: "steps",
    of: r => r.day.steps,
    f: v => settingNumber(Math.round(v)),
    u: "",
    how: "bars",
    sum: 1,
    def: "D",
    day: d =>
      hourGraph(
        d,
        r => r.day.hours,
        v => settingNumber(Math.round(v)),
        "",
        settingNumber(bandDay(d).day.steps)
      ),
    dayRows: d => {
      const D = bandDay(d).day,
        b = D.hours.indexOf(Math.max(...D.hours));
      return statList([
        ["Distance", D.km.toFixed(2), "km", "", "km"],
        ["Busiest hour", hourName(b), "", settingNumber(D.hours[b]) + " steps"],
        ["Hours with 250 steps or more", D.hours.filter(v => v >= 250).length, ""],
      ]);
    },
    say: "Counted from how your arm moves.",
    gives: "steps",
  },
  km: {
    t: "Distance",
    c: "steps",
    of: r => r.day.km,
    f: v => v.toFixed(1),
    u: "km",
    how: "bars",
    sum: 1,
    def: "W",
    say: "Worked out from your steps and your height. Outside, your phone's GPS makes it more exact.",
    gives: "km",
  },
  kcal: {
    t: "Calories",
    c: "kcal",
    of: r => r.day.kcal,
    f: v => settingNumber(Math.round(v)),
    u: "kcal",
    how: "bars",
    sum: 1,
    def: "W",
    more: d => {
      const D = bandDay(d).day;
      return statList(
        [
          ["Just being alive", settingNumber(D.kcal - D.active), "kcal", "Heart, brain and keeping warm"],
          ["Moving", settingNumber(D.active), "kcal", "Steps, training and the rest"],
        ],
        dayWordOf(d)
      );
    },
    say: "Everything you burned in a day. Bands are often off by a lot here, so use it to compare your days, not to count your food.",
    gives: "kcal",
  },
  still: {
    t: "Sitting still",
    c: "still",
    of: r => r.day.still / 60,
    f: inHours,
    u: "",
    how: "bars",
    hours: 1,
    def: "W",
    more: d => movedHours(d),
    say: "Time awake without moving much. Standing up for two minutes every hour already helps.",
    gives: "still",
  },
};
const measureOfPage = k => BAND_MEASURES[k.slice(4)];

// ---------- The graph of a range ----------
function usualOf(id, d) {
  const M = BAND_MEASURES[id];
  return M.noUsual || M.how === "bed" ? null : usualFor("m-" + id, M.of, d);
}
const usualSide = (id, d) => {
  const u = usualOf(id, d),
    M = BAND_MEASURES[id];
  return u ? ["Your usual", spanText(M.f(u.lo), M.f(u.hi))] : undefined;
};
function bodyRange(id, r, mon) {
  const M = BAND_MEASURES[id],
    B = rangeBuckets(mon),
    six = r === "6M" ? B.six : null,
    days = r === "W" ? B.week.map(d => [d]) : r === "M" ? B.month.map(d => [d]) : six ? six.g : B.yr.map(m => monthDays(m)),
    dn = d => DAYS_SHORT[dateOf(d).getDay()] + " " + dateOf(d).getDate() + " " + MONTHS_SHORT[dateOf(d).getMonth()],
    tips = six
      ? days.map(q => "Week of " + dateOf(q[0]).getDate() + " " + MONTHS_SHORT[dateOf(q[0]).getMonth()])
      : r === "Y"
        ? B.yr.map((m, i) => MONTHS[i].slice(0, 3) + " " + m.slice(0, 4))
        : days.map(q => dn(q[0])),
    all = days.flat().filter(d => d <= TODAY),
    last = newestBandDay(),
    vals = days.map(q => bandMean(q, M.of)),
    mean = bandMean(all, M.of);
  const o = {
    kind: "bars",
    bars: vals.map(v => (v == null ? 0 : v || (M.signed ? 0.001 : 0))), // 0 means no bar
    fv: M.f,
    unit: M.u,
    tips,
    bw: r === "W" ? 0.66 : 0.64,
    label: M.how === "span" ? "Lowest to highest" : r === "W" || r === "M" ? "Average a " + (NIGHTLY.has(id) ? "night" : "day") : "Average",
    value: mean == null ? "--" : M.f(mean),
    tf: M.tf,
    cls: "b-r" + r,
    empty: mean == null ? "Nothing yet" : undefined,
  };
  if (mean == null) o.unit = "";
  if (M.latest && mean != null) Object.assign(o, { label: M.latest, value: M.f(bandValue(last, M.of)) });
  if (r === "W")
    Object.assign(o, {
      vl: [...Array(8)].map((_, i) => i / 7),
      xl: B.week.map((d, i) => ({ x: i / 7, t: DAYS_SHORT[dateOf(d).getDay()], on: d === TODAY })),
    });
  if (r === "M") Object.assign(o, fiveColumns(B.month));
  if (six) Object.assign(o, { vl: six.vl, xl: six.xl, xs: six.xs });
  if (r === "Y") Object.assign(o, { vl: [...Array(13)].map((_, i) => i / 12), xl: B.yr.map((m, i) => ({ x: i / 12, t: MONTHS[i][0] })) });
  const some = vals.filter(v => v != null),
    u = usualOf(id, last);
  if (!some.length) return Object.assign(o, { max: 1, ticks: [] });
  if (M.how === "bed") {
    // the axis goes down as the night goes on, so a late night starts lower
    const L = days.map(q => [bandMean(q, x => x.night.bed), bandMean(q, x => x.night.up)]),
      a = Math.floor(Math.min(...L.filter(x => x[0] != null).map(x => x[0]))),
      b = Math.ceil(Math.max(...L.filter(x => x[0] != null).map(x => x[1]))),
      up = bandMean(all, x => x.night.up),
      st = b - a > 9 ? 3 : 2;
    Object.assign(o, {
      dots: 1,
      bars: L.map(x => (x[0] == null ? 0 : 48 - x[0])),
      hi: L.map(x => 48 - x[0]),
      lo: L.map(x => 48 - x[1]),
      min: 48 - b,
      max: 48 - a,
      ticks: [...Array(Math.floor((b - a) / st) + 1)].map((_, i) => 48 - a - i * st),
      tf: v => hourName((((48 - v) % 24) + 24) % 24),
      vt: L.map(x => (x[0] == null ? "" : clockHtml(x[0]) + "<q>to</q>" + clockHtml(x[1]))),
      label: "In bed at",
      side: ["Up at", clockHtml(up)],
    });
    return o;
  }
  if (M.how === "span") {
    const L = days.map(q => q.map(d => bandValue(d, M.span)).filter(Boolean)),
      lo = L.map(q => (q.length ? Math.min(...q.map(x => x[0])) : 0)),
      hi = L.map(q => (q.length ? Math.max(...q.map(x => x[1])) : 0)),
      A = Math.min(...lo.filter(Boolean)),
      Z = Math.max(...hi);
    return Object.assign(o, M.scale || fairScale(A, Z), {
      dots: 1,
      bars: hi,
      lo,
      hi,
      vt: hi.map((h, i) => (h ? spanText(lo[i], h) : "")),
      value: spanText(A, Z),
      side: [M.side || "Average", M.f(mean) + (M.u ? "<small>" + M.u + "</small>" : "")],
    });
  }
  if (M.how === "line") {
    const n = { W: 7, M: 7, "6M": 28, Y: 90 }[r],
      sc = M.scale || fairScale(Math.min(...some, u ? u.lo : Infinity), Math.max(...some, u ? u.hi : -Infinity));
    if (M.signed) {
      const m = Math.max(0.5, ...some.map(Math.abs)) > 0.5 ? 1 : 0.5;
      Object.assign(sc, { min: -m, max: m, ticks: [-m, 0, m] });
    }
    return Object.assign(o, sc, {
      line: 1,
      fill: !M.signed,
      back: usualField(u, sc),
      av: days.map((q, i) =>
        vals[i] == null ? 0 : bandMean(daysBefore(shiftDay(q[q.length - 1] > TODAY ? TODAY : q[q.length - 1], 1), n), M.of) || 0.001
      ),
      avg: { v: mean },
      side: usualSide(id, last),
    });
  }
  // bars from zero
  let top = Math.max(...some);
  if (M.how === "stack") {
    const P = days.map(q => {
      const L = q.map(d => bandValue(d, M.parts)).filter(Boolean);
      return L.length ? M.partNames.map((_, i) => meanOf(L.map(x => x[i]))) : null;
    });
    o.bars = P.map(p => (p ? p.reduce((a, b) => a + b, 0) : 0));
    o.vt = vals.map(v => (v == null ? "" : M.f(v)));
    o.inner = i => M.partNames.map((n, j) => '<u class="s-' + n + '" style="flex:' + P[i][j].toFixed(3) + '"></u>').join("");
    o.cls += " b-stack";
    top = Math.max(...o.bars);
  }
  const sc =
    M.scale ||
    (M.max ? { min: 0, max: M.max, ticks: [0, M.max / 2, M.max] } : M.hours || id === "sleep" ? hourScale(top) : fairScale(0, top, true));
  Object.assign(o, sc);
  if ((M.hours || id === "sleep") && !M.tf) o.tf = v => (v ? fmtNumber(v) + "h" : "0");
  if (M.sum && r === "W")
    o.side = ["This week", M.f(all.reduce((a, d) => a + (bandValue(d, M.of) || 0), 0)) + (M.u ? "<small>" + M.u + "</small>" : "")];
  if (id !== "breaks")
    o.avg = {
      v: M.how === "stack" ? meanOf(o.bars.filter(Boolean)) : mean,
      text: (M.f(mean) + (M.u ? " " + M.u : "")).replace(/<small>|<\/small>/g, ""),
    };
  return o;
}
const NIGHTLY = new Set([
  "hrv",
  "rest",
  "sleep",
  "sscore",
  "need",
  "deep",
  "rem",
  "light",
  "awake",
  "bed",
  "breath",
  "ox",
  "breaks",
  "temp",
]);
const monthDays = m =>
  [...Array(new Date(+m.slice(0, 4), +m.slice(5), 0).getDate())].map((_, i) => m + "-" + String(i + 1).padStart(2, "0"));
const hourGraph = (d, of, f, u, total) =>
  Object.assign(
    dayCurve(d, of(bandDay(d)), {
      n: 24,
      bars: 1,
      night: 1,
      zero: 1,
      f,
      u,
      tip: i => hourName(i) + " to " + hourName((i + 1) % 24),
      head: { label: "Total", value: total },
    }),
    { bw: 0.7 }
  );

// ---------- The page ----------
const EXAMPLE_PILL = '<button class="b-ex" data-a="bandInfo">Example</button>';
const NO_PILL = '<span class="n4-sp"></span>';
Object.keys(BAND_MEASURES).forEach(id => {
  const M = BAND_MEASURES[id],
    P = (HOME_PAGES["n4b_" + id] = graphPage(M.t, "b-pg bk-" + M.c, M.u, {
      def: M.def || "W",
      rk: M.day ? ALL_RANGES : ALL_RANGES.slice(1),
      avgRanges: M.how === "span" || M.how === "bed" || id === "breaks" ? [] : ALL_RANGES.slice(1),
      dayR: M.day,
      dayBelow: d => dayBelow(id, d),
      top: (k, r) => (r === "D" ? dayStepper(PAGE.day || newestBandDay()) : ""),
    }));
  P.shell = right => pageShell(M.t, "n4-glow b-pg bk-" + M.c, "", right);
});
// before a page is drawn: its graphs and rows, each worked out when it is asked for
function fillBodyPage(k) {
  const id = k.slice(4),
    M = BAND_MEASURES[id],
    i = HOME_PAGES[k].i,
    d = newestBandDay();
  HOME_PAGES[k].h = HOME_PAGES[k].shell(bandIsExample() ? EXAMPLE_PILL : NO_PILL);
  i.ranges = {};
  i.below = {};
  if (!bandDay(d)) return;
  if (M.day) {
    lazyField(i.ranges, "D", () => M.day(d));
    lazyField(i.below, "D", () => dayBelow(id, d));
  }
  [0, 1].forEach(mon => ["W", "M", "6M", "Y"].forEach(r => lazyField(i.ranges, r + (mon ? "_m" : ""), () => bodyRange(id, r, mon))));
  ["W", "M", "6M", "Y"].forEach(r => lazyField(i.below, r, () => rangeBelow(id, r)));
}
