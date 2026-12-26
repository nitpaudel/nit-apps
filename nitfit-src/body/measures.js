// What a band measures. BAND_MEASURES[id] says how one number is read, written and drawn; its page is made from that: the W M 6M Y graph,
// D for one day where there is something to see, the rows under it and a few plain words. The page of "hrv" is n4b_hrv.
//   t title, c colour (.bk-... in styles/body.css), of(record, date) the number of a day, f how it is written, u its unit
//   how: the form of the graph. Every kind of number has the one that fits it:
//     line   goes up and down slowly, his usual range is the soft field behind it (HRV, resting heart, breathing)
//     bars   an amount from zero (steps)               stack  an amount made of parts (sleep, stress, heart zones, calories)
//     span   from the lowest to the highest of a day   part   a piece of the whole night (deep, REM and light sleep)
//     marks  a score on a scale                        apart  above or under a middle line (skin temperature, sleep missing)
//     blocks a small count, one block each             need   how full the night was, the thin line is what he needed
//     bed    from going to bed to getting up
//   day(date): the graph of one day, only where ifDay(record) is true. dayRows(date): the rows under it. say: what it is, sayDay: what only the day graph shows
//   gives: which line of BAND_GIVES belongs to it, givesRange: the line for the weeks and months where that is another one
// A band that doesn't send a number leaves it out: of() then gives null, and nothing of it is drawn.

const round0 = v => String(Math.round(v)),
  round1 = v => (Math.round(v * 10) / 10).toFixed(1),
  fx = (v, f) => (v == null ? null : f(v)), // a row without a number is not drawn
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
// every bar of a graph gets the same whole width: with a part of the graph in percent some came out a little thicker than others
const screenWidth = () => ($("#main") && $("#main").clientWidth) || innerWidth;
const toDots = v => {
  const q = Math.min(3, window.devicePixelRatio || 2);
  return Math.max(1, Math.round(v * q)) / q;
};
const barWidth = (n, part) => Math.max(1, Math.round(((screenWidth() - 70) / n) * part));
// the soft field of his usual range behind a line
const field = (lo, hi, sc) => {
  const y = v => between((v - sc.min) / (sc.max - sc.min), 0, 1) * 100;
  return '<i class="b-us" style="bottom:' + y(lo).toFixed(2) + "%;height:" + (y(hi) - y(lo)).toFixed(2) + '%"></i>';
};
const usualField = (u, sc) => {
  return u ? field(u.lo, u.hi, sc) : "";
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
      wpx: barWidth(n, 0.62),
      bc: o.level ? i => "lv" + o.level(bars[i]) : null,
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

const dialGraph = (v, cls, label, side) => ({
  kind: "html",
  label: label || "Out of 100",
  value: v == null ? "--" : String(v),
  unit: "",
  side,
  pill: "",
  html: '<div class="b-dial">' + ringDial(226, 30, (v || 0) / 100, cls) + "</div>",
});
const wordSide = (t, w) => [t, '<span class="b-word">' + w + "</span>"];
const nightHas = k => r => !!(r.night.curves && r.night.curves[k]);
const stageOf = s => r => (r.night.min ? r.night.min[s] / 60 : null);

const BAND_MEASURES = {
  ready: {
    t: "Recovery",
    c: "ready",
    of: (r, d) => (readiness(d) || {}).score,
    f: round0,
    u: "",
    how: "bars",
    max: 100,
    def: "D",
    day: d => {
      const s = readiness(d);
      return dialGraph(
        s && s.score,
        "bk-ready",
        "",
        s ? wordSide("Your body looks", { High: "Ready", Normal: "All right", Low: "Tired" }[readyWord(s.score)]) : ["", ""]
      );
    },
    dayRows: d => readyRows(d) + ownRows(d, "recovery"),
    say: "How well your body has come back from the days before, from 1 to 100. NitFit works it out itself from your sleep, your heart and your last week. It is a guess, so your own feeling counts too.",
    gives: "ready",
  },
  strain: {
    t: "Strain",
    c: "load",
    of: r => strainOf(r),
    f: round0,
    u: "",
    how: "marks",
    max: 100,
    goal: d => strainGoal(d),
    key: r =>
      r === "W"
        ? [
            ["s-w2", "Your strain"],
            ["s-w0", "What fitted your recovery"],
          ]
        : null,
    def: "D",
    day: d => {
      const v = strainOf(bandDay(d)),
        g = strainGoal(d);
      return dialGraph(
        v,
        "bk-load",
        d === TODAY ? "So far today" : "Out of 100",
        g ? ["Good for this day", spanText(g[0], g[1])] : ["", ""]
      );
    },
    dayRows: d => strainRows(d) + ownRows(d, "strain"),
    say: "How hard your day was for your body, from 0 to 100. NitFit adds up your workouts, your heart and your steps. The last points are the hardest to get. It is NitFit's own scale, so it is not the same as the number in your band's app.",
    gives: "strain",
  },
  sscore: {
    t: "Sleep score",
    c: "sleep",
    of: (r, d) => sleepScore(r, d),
    f: round0,
    u: "",
    how: "marks",
    max: 100,
    good: [80, 100],
    def: "D",
    day: d => {
      const r = bandDay(d),
        v = sleepScore(r, d);
      return dialGraph(v, "bk-sleep", "Out of 100", wordSide("Your night was", sleepWord(v)));
    },
    dayRows: d => {
      const r = bandDay(d),
        n = r.night;
      return statList(
        [
          ["Time asleep", hoursMinutesHtml(n.asleep), "", "You needed " + plainMinutes(needOf(r)), "sleep"],
          n.min ? ["Deep sleep", hoursMinutesHtml(n.min.deep), "", "", "deep"] : null,
          n.min ? ["REM sleep", hoursMinutesHtml(n.min.rem), "", "", "rem"] : null,
          ["Asleep while in bed", fx(asleepPart(r), round0), "%", "85 and up is good", "eff"],
          rhythmOf(d) == null ? null : ["Same hours every night", rhythmOf(d), "%", "", "rhythm"],
          n.stir == null ? null : ["Small moves", n.stir, "", "Turning over, under 5 minutes"],
        ],
        "What it looks at"
      );
    },
    say: "One number for the night, from 1 to 100. 90 and up is excellent, 80 good, 60 fair. If your band sends a score, you see that one, exactly as the band gives it. If it doesn't, NitFit makes its own.",
    gives: "sscore",
  },
  hrv: {
    t: "HRV",
    c: "hrv",
    of: r => r.night.hrv,
    f: round0,
    u: "ms",
    how: "line",
    ifDay: nightHas("hrv"),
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
        u = usualOf("hrv", d),
        wk = bandMean(daysBefore(shiftDay(d, 1), 7), BAND_MEASURES.hrv.of);
      return statList([
        ["Last 7 nights", round0(wk), "ms", u ? againstUsual(wk, u) : ""],
        n.hrvDeep == null ? null : ["In deep sleep", n.hrvDeep, "ms", "The calmest part of the night"],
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
    span: r => r.day.energy && [Math.min(...r.day.energy), Math.max(...r.day.energy)],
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
    how: "stack",
    parts: r => r.day.stressSplit && r.day.stressSplit.map(m => m / 60),
    partNames: ["x1", "x2", "x3", "x4"],
    scale: { min: 0, max: 24, ticks: [0, 6, 12, 18, 24] },
    tf: v => (v ? fmtNumber(v) + "h" : "0"),
    noAvg: 1,
    key: [
      ["s-x1", "Resting"],
      ["s-x2", "Low"],
      ["s-x3", "Medium"],
      ["s-x4", "High"],
    ],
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
        level: v => (v > 75 ? 4 : v > 50 ? 3 : v > 25 ? 2 : 1),
        head: { label: "Average", value: round0(D.stressAvg), side: usualSide("stress", d) },
      });
    },
    dayRows: d => {
      const S = bandDay(d).day.stressSplit;
      if (!S) return "";
      const all = S.reduce((a, b) => a + b, 0) || 1;
      return partList(
        ["Resting", "Low", "Medium", "High"].map((n, i) => [
          n,
          S[i],
          S[i] / all,
          ["0 to 25", "26 to 50", "51 to 75", "76 to 100"][i],
          0,
          "s-x" + (i + 1),
        ]),
        "Where your day went"
      );
    },
    say: "How hard your body is working while you sit still, from 0 to 100. The band reads it from your heartbeat, so coffee, heat or a hard workout can push it up too.",
    sayDay: "The gaps are times you moved too much to measure.",
    gives: "stress",
  },
  sleep: {
    t: "Sleep",
    c: "sleep",
    of: r => r.night.asleep / 60,
    f: inHours,
    u: "",
    how: "stack",
    parts: r => r.night.min && [r.night.min.deep, r.night.min.light, r.night.min.rem, r.night.min.awake].map(m => m / 60),
    partNames: ["deep", "light", "rem", "awake"],
    hours: 1,
    def: "D",
    day: d => sleepDayGraph(d),
    dayRows: d => sleepRows(d),
    say: "The band guesses your stages from your heartbeat and how you move. The total is usually close, the stages less so.",
    gives: "sleep",
  },
  need: {
    t: "Sleep need",
    c: "sleep",
    of: r => needOf(r) / 60,
    f: inHours,
    u: "",
    how: "need",
    hours: 1,
    key: [
      ["s-w2", "Asleep"],
      ["b-kl", "Needed"],
    ],
    def: "W",
    more: () => needRows(),
    say: "How much sleep your body asks for. It goes up after short nights and hard days. If your band doesn't send it, NitFit takes 8 hours.",
    gives: "need",
  },
  debt: {
    t: "Sleep missing",
    c: "sleep",
    of: r => (r.night.asleep - needOf(r)) / 60,
    f: v => (v < 0 ? "-" : "+") + inHours(Math.abs(v)),
    u: "",
    how: "apart",
    tf: v => (v ? (v > 0 ? "+" : "-") + fmtNumber(Math.abs(v)) + "h" : "0"),
    label: ["A night, on average", "Under what you needed", "Over what you needed"],
    noUsual: 1,
    def: "W",
    more: () => sleepBank(),
    say: "Under the middle line you slept less than you needed, over it more. One short night is no problem. Many in a row add up.",
    gives: "debt",
  },
  deep: {
    t: "Deep sleep",
    c: "deep",
    of: stageOf("deep"),
    f: inHours,
    u: "",
    how: "part",
    hours: 1,
    key: [
      ["s-w2", "Deep"],
      ["s-w9", "Rest of the night"],
    ],
    share: "deep",
    say: "The sleep that repairs muscle. Most of it comes in the first half of the night. The dim part of a bar is the rest of that night.",
    gives: "stages",
  },
  rem: {
    t: "REM sleep",
    c: "rem",
    of: stageOf("rem"),
    f: inHours,
    u: "",
    how: "part",
    hours: 1,
    key: [
      ["s-w2", "REM"],
      ["s-w9", "Rest of the night"],
    ],
    share: "rem",
    say: "The sleep you dream in. It helps you learn and remember, and most of it comes near the morning. The dim part of a bar is the rest of that night.",
    gives: "stages",
  },
  light: {
    t: "Light sleep",
    c: "light",
    of: stageOf("light"),
    f: inHours,
    u: "",
    how: "part",
    hours: 1,
    key: [
      ["s-w2", "Light"],
      ["s-w9", "Rest of the night"],
    ],
    share: "light",
    say: "About half of a normal night. It is the way in and out of the deeper stages. The dim part of a bar is the rest of that night.",
    gives: "stages",
  },
  awake: {
    t: "Time awake",
    c: "awake",
    of: r => (r.night.min ? r.night.min.awake : null),
    f: round0,
    u: "min",
    how: "bars",
    share: "awake",
    say: "Falling asleep and every time you woke up. A few short ones each night are normal, and you won't remember most of them.",
    gives: "stages",
  },
  wakes: {
    t: "Woke up",
    c: "awake",
    of: r => r.night.wakes,
    f: v => (v % 1 ? round1(v) : String(v)),
    u: "times",
    how: "blocks",
    def: "W",
    say: "How many times you were awake in the night. Most of them last a minute or two, and you forget them.",
    gives: "wakes",
  },
  eff: {
    t: "Asleep in bed",
    c: "sleep",
    of: r => asleepPart(r),
    f: round0,
    u: "%",
    how: "line",
    good: [85, 100],
    scale: { min: 70, max: 100, ticks: [70, 80, 90, 100] },
    noUsual: 1,
    def: "M",
    say: "The part of your time in bed that you really slept. The soft field is where it is good: 85 and up.",
    gives: "eff",
  },
  rhythm: {
    t: "Same hours",
    c: "sleep",
    of: (r, d) => rhythmOf(d),
    f: round0,
    u: "%",
    how: "line",
    good: [80, 100],
    scale: { min: 50, max: 100, ticks: [50, 60, 70, 80, 90, 100] },
    max: 100,
    noUsual: 1,
    def: "M",
    more: () => rhythmRows(),
    say: "How close your last seven nights were in time. 100 means to bed and up at the same minute every day. Every minute you move away takes a point.",
    gives: "rhythm",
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
    of: r => (r.day.heart ? meanOf(r.day.heart) : r.day.heartAvg),
    span: r => r.day.heart && [Math.min(...r.day.heart), Math.max(...r.day.heart)],
    f: round0,
    u: "bpm",
    how: "span",
    def: "D",
    ifDay: r => !!r.day.heart,
    day: d => {
      const V = bandDay(d).day.heart,
        rest = bandDay(d).day.rest;
      return dayCurve(d, V, {
        n: 288,
        f: round0,
        u: "bpm",
        tip: dayTip(5),
        head: {
          label: d === TODAY ? "Range today" : "Range",
          value: spanText(Math.min(...V), Math.max(...V)),
          side: rest ? ["Resting", rest + "<small>bpm</small>"] : ["Average", round0(meanOf(V)) + "<small>bpm</small>"],
        },
      });
    },
    dayRows: d => heartRows(d),
    say: "Your heartbeats in one minute, from the calmest moment to the hardest one. Training pushes the top up, good sleep brings the bottom down.",
    sayDay: "The dark part is when you slept.",
    gives: "heart",
    givesRange: "top",
  },
  zmin: {
    t: "Hard minutes",
    c: "load",
    of: r => r.day.zoneMin,
    f: round0,
    u: "min",
    how: "stack",
    parts: r => r.day.zones && [r.day.zones[1] + r.day.zones[2], 2 * (r.day.zones[3] + r.day.zones[4])],
    partNames: ["w1", "w2"],
    key: [
      ["s-w1", "Medium"],
      ["s-w2", "Hard, counted twice"],
    ],
    sum: 1,
    def: "W",
    more: () => zoneGoal(),
    say: "Minutes with your heart working. Hard minutes count twice. 150 a week is what health experts ask from adults.",
    gives: "zmin",
  },
  zones: {
    t: "Heart zones",
    c: "zones",
    of: r => r.day.zones && r.day.zones.reduce((a, b) => a + b, 0),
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
    c: "load",
    of: r => r.day.vo2,
    f: round1,
    u: "",
    how: "line",
    latest: "Latest",
    noUsual: 1,
    def: "6M",
    more: d => {
      const D = bandDay(d).day;
      return statList(
        [
          D.vo2Word ? ["Your level", D.vo2Word, "", "The band's own word for it"] : null,
          D.fitAge ? ["Fitness age", D.fitAge, "", "The age your fitness fits to. Only Garmin sends it"] : null,
        ],
        "Where you stand"
      );
    },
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
    ifDay: nightHas("br"),
    day: d => {
      const n = bandDay(d).night;
      return nightCurve(d, "br", { f: round1, u: "a min", head: { label: "Asleep", value: round1(n.br), side: usualSide("breath", d) } });
    },
    dayRows: d => {
      const r = bandDay(d),
        n = r.night,
        V = n.curves.br,
        B = n.brBy || {};
      return statList([
        ["In deep sleep", fx(B.deep, round1), "a min"],
        ["In REM sleep", fx(B.rem, round1), "a min"],
        ["In light sleep", fx(B.light, round1), "a min"],
        ["Awake", fx(r.day.brAwake, round1), "a min"],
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
    span: r => r.night.curves && r.night.curves.ox && [Math.min(...r.night.curves.ox), Math.max(...r.night.curves.ox)],
    f: round0,
    u: "%",
    how: "span",
    scale: { min: 85, max: 100, ticks: [85, 90, 95, 100] },
    ifDay: nightHas("ox"),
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
    how: "blocks",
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
    how: "apart",
    latest: "Last night",
    noUsual: 1,
    def: "W",
    say: "How much warmer or cooler your skin was at night than your normal, which is the middle line. A warm room, a hard day or getting sick can move it. It is not your body temperature.",
    gives: "temp",
  },
  load: {
    t: "Training balance",
    c: "load",
    of: r => dayEffort(r),
    f: round0,
    u: "",
    how: "bars",
    sum: 1,
    def: "W",
    more: () => loadRows(),
    say: "Your training of the last 7 days against your last 4 weeks. NitFit adds up your workouts, your heart and your steps. A lot more than usual for weeks is how people get hurt. A lot less, and you slowly lose what you built.",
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
    ifDay: r => !!r.day.hours,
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
        ["Distance", fx(D.km, v => v.toFixed(2)), "km", "", "km"],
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
    how: "stack",
    parts: r => (r.day.active == null ? null : [r.day.kcal - r.day.active, r.day.active]),
    partNames: ["k1", "k2"],
    key: [
      ["s-k1", "Just being alive"],
      ["s-k2", "Moving"],
    ],
    sum: 1,
    def: "W",
    more: d => {
      const D = bandDay(d).day;
      return D.active == null
        ? ""
        : statList(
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
    of: r => fx(r.day.still, v => v / 60),
    f: inHours,
    u: "",
    how: "bars",
    hours: 1,
    week: () => stillWeek(),
    def: "W",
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
// what the colours of a graph mean, one line under it
const graphKey = L =>
  L ? '<p class="b-key">' + L.map(x => '<span><i class="' + x[0] + '"></i>' + x[1] + "</span>").join("") + "</p>" : "";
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
    bars: vals.map(v => (v == null ? 0 : v || (M.how === "apart" ? 0.001 : 0))), // 0 means no bar
    fv: M.f,
    unit: M.u,
    tips,
    wpx: barWidth(days.length, r === "W" ? 0.5 : 0.6),
    label: r === "W" || r === "M" ? "Average a " + (NIGHTLY.has(id) ? "night" : "day") : "Average",
    value: mean == null ? "--" : M.f(mean),
    tf: M.tf,
    cls: "b-r" + r,
    note: graphKey(typeof M.key === "function" ? M.key(r) : M.key),
    empty: mean == null ? "Nothing yet" : undefined,
  };
  if (mean == null) o.unit = "";
  if (M.label && mean != null) o.label = M.label[mean < 0 ? 1 : 2];
  if (M.how === "apart" && M.label) o.value = M.f(Math.abs(mean || 0)).slice(1);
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
  if (M.how === "span" && some.length) {
    const L = days.map(q => q.map(d => bandValue(d, M.span)).filter(Boolean)),
      lo = L.map(q => (q.length ? Math.min(...q.map(x => x[0])) : 0)),
      hi = L.map(q => (q.length ? Math.max(...q.map(x => x[1])) : 0)),
      A = Math.min(...lo.filter(Boolean)),
      Z = Math.max(...hi);
    if (Z)
      return Object.assign(o, M.scale || fairScale(A, Z), {
        label: "Lowest to highest",
        dots: 1,
        bars: hi,
        lo,
        hi,
        vt: hi.map((h, i) => (h ? spanText(lo[i], h) : "")),
        value: spanText(A, Z),
        side: [M.side || "Average", M.f(mean) + (M.u ? "<small>" + M.u + "</small>" : "")],
      });
  }
  if (M.how === "line" || M.how === "span") {
    // a band that sends one number a day instead of the lowest and highest gets a line
    const n = { W: 7, M: 7, "6M": 28, Y: 90 }[r],
      G = M.good,
      sc = M.scale
        ? Object.assign({}, M.scale)
        : fairScale(Math.min(...some, u ? u.lo : Infinity), Math.max(...some, u ? u.hi : -Infinity));
    if (M.max) {
      sc.max = Math.min(sc.max, M.max);
      sc.ticks = sc.ticks.filter(t => t <= M.max);
    }
    if (G && sc.min > Math.min(...some)) Object.assign(sc, fairScale(Math.min(...some), 100), { max: 100 });
    return Object.assign(o, sc, {
      line: 1,
      fill: !G && !u, // with a field behind it the line stands alone
      back: G ? field(Math.max(G[0], sc.min), G[1], sc) : usualField(u, sc),
      av: days.map((q, i) =>
        vals[i] == null ? 0 : bandMean(daysBefore(shiftDay(q[q.length - 1] > TODAY ? TODAY : q[q.length - 1], 1), n), M.of) || 0.001
      ),
      avg: { v: mean },
      side: usualSide(id, last),
    });
  }
  if (M.how === "apart") {
    // from the middle line up or down
    const m = Math.max(...some.map(Math.abs)),
      top = [0.5, 1, 2, 3, 4, 6].find(x => m <= x) || Math.ceil(m);
    return Object.assign(o, {
      dots: 1,
      pad: 0,
      min: -top,
      max: top,
      ticks: top % 1 || top === 3 ? [-top, 0, top] : [-top, -top / 2, 0, top / 2, top],
      lo: o.bars.map(v => Math.min(0, v)),
      hi: o.bars.map(v => Math.max(0, v)),
      bc: i => (o.bars[i] < 0 ? "dn" : "up"),
      vt: vals.map(v => (v == null ? "" : M.f(v))),
      cls: o.cls + " b-apart",
      tf: M.tf || (v => (v ? signed1(v) : "0")),
      back: '<i class="b-mid"></i>',
    });
  }
  if (M.how === "part") {
    // the whole night dim, this stage lit at the bottom of it
    const nights = all,
      whole = days.map(q => bandMean(q, x => (x.night.min ? x.night.inBed / 60 : null)));
    return Object.assign(o, hourScale(Math.max(...whole.map(v => v || 0))), {
      bars: whole.map(v => v || 0),
      vt: vals.map(v => (v == null ? "" : M.f(v))),
      inner: i => '<u style="height:' + ((vals[i] / whole[i]) * 100).toFixed(1) + '%"></u>',
      cls: o.cls + " b-part",
      tf: v => (v ? fmtNumber(v) + "h" : "0"),
      side: [
        "Part of the night",
        round0(bandMean(nights, x => (x.night.min ? (x.night.min[id] / x.night.inBed) * 100 : null))) + "<small>%</small>",
      ],
    });
  }
  if (M.how === "need") {
    // how full the night was: the lit part is what he slept, the thin line is what he needed
    const got = days.map(q => bandMean(q, x => x.night.asleep / 60)),
      bars = vals.map((v, i) => (v == null ? 0 : Math.max(v, got[i])));
    return Object.assign(o, hourScale(Math.max(...bars)), {
      bars,
      vt: vals.map(v => (v == null ? "" : M.f(v))),
      inner: i =>
        '<u style="height:' +
        ((got[i] / bars[i]) * 100).toFixed(1) +
        '%"></u><s style="bottom:' +
        ((vals[i] / bars[i]) * 100).toFixed(1) +
        '%"></s>',
      cls: o.cls + " b-full",
      tf: v => (v ? fmtNumber(v) + "h" : "0"),
      side: ["You slept", inHours(meanOf(got.filter(v => v != null)))],
    });
  }
  if (M.how === "blocks") {
    const top = Math.max(4, Math.ceil(Math.max(...some))),
      sc = M.scale || {
        min: 0,
        max: top,
        ticks: top > 6 ? [0, 2, 4, 6, 8, 10, 12].filter(t => t <= top + 1) : [...Array(top + 1)].map((_, i) => i),
      };
    return Object.assign(o, sc, {
      inner: i => [...Array(Math.max(1, Math.round(o.bars[i])))].map(() => "<u></u>").join(""),
      cls: o.cls + " b-blocks",
      vt: vals.map(v => (v == null ? "" : M.f(v))),
    });
  }
  if (M.how === "marks") {
    const lo = Math.min(...some),
      min = M.goal ? 0 : lo >= 60 ? 50 : lo >= 40 ? 30 : 0,
      sc = { min, max: 100, ticks: min === 50 ? [50, 60, 80, 90, 100] : min ? [30, 60, 80, 100] : [0, 25, 50, 75, 100] },
      n = days.length;
    let back = M.good ? field(M.good[0], M.good[1], sc) : "";
    if (M.goal)
      days.forEach((q, i) => {
        // the strain that fitted his recovery on that day
        const g = r === "W" && q[0] <= TODAY && bandDay(q[0]) && M.goal(q[0]);
        if (g)
          back +=
            '<i class="b-gf" style="left:calc(' +
            (((i + 0.5) / n) * 100).toFixed(3) +
            "% - " +
            o.wpx / 2 +
            "px);width:" +
            o.wpx +
            "px;bottom:" +
            g[0] +
            "%;height:" +
            (g[1] - g[0]) +
            '%"></i>';
      });
    return Object.assign(o, sc, {
      cls: o.cls + " b-marks",
      back,
      side: M.goal ? undefined : usualSide(id, last),
      avg: { v: mean, text: M.f(mean) },
    });
  }
  // bars from zero
  let top = Math.max(...some);
  if (M.how === "stack") {
    const P = days.map(q => {
      const L = q.map(d => bandValue(d, M.parts)).filter(Boolean);
      return L.length ? M.partNames.map((_, i) => meanOf(L.map(x => x[i]))) : null;
    });
    if (P.some(Boolean)) {
      o.bars = P.map(p => (p ? p.reduce((a, b) => a + b, 0) : 0));
      o.vt = vals.map(v => (v == null ? "" : M.f(v)));
      o.inner = i =>
        M.partNames.map((n, j) => (P[i][j] ? '<u class="s-' + n + '" style="flex:' + P[i][j].toFixed(3) + '"></u>' : "")).join("");
      o.cls += " b-stack";
      top = Math.max(...o.bars);
    } else if (id === "stress") Object.assign(o, { tf: null, note: "", min: 0, max: 100, ticks: [0, 25, 50, 75, 100] });
    else o.note = "";
  }
  const sc =
    (o.max && o) ||
    M.scale ||
    (M.max ? { min: 0, max: M.max, ticks: [0, M.max / 2, M.max] } : M.hours ? hourScale(top) : fairScale(0, top, true));
  if (sc !== o) Object.assign(o, sc);
  if (M.hours && !M.tf) o.tf = v => (v ? fmtNumber(v) + "h" : "0");
  if (M.sum && r === "W")
    o.side = ["This week", M.f(all.reduce((a, d) => a + (bandValue(d, M.of) || 0), 0)) + (M.u ? "<small>" + M.u + "</small>" : "")];
  if (!M.noAvg)
    o.avg = {
      v: o.inner ? meanOf(o.bars.filter(Boolean)) : mean,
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
  "debt",
  "eff",
  "rhythm",
  "wakes",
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
    { wpx: barWidth(24, 0.6) }
  );

// ---------- The page ----------
const examplePill = () => '<button class="b-ex" data-a="bandInfo">' + (bandName().split(" ")[0] || "Example") + "</button>";
const bandPill = () => (bandIsExample() ? examplePill() : '<span class="n4-sp"></span>');
const NO_AVERAGE = new Set(["span", "bed", "apart", "part", "need", "blocks"]);
Object.keys(BAND_MEASURES).forEach(id => {
  const M = BAND_MEASURES[id],
    P = (HOME_PAGES["n4b_" + id] = graphPage(M.t, "b-pg bk-" + M.c, M.u, {
      dayR: M.day && (d => M.day(d)),
      dayBelow: d => dayBelow(id, d),
      avgRanges: [],
      top: (k, r) => (r === "D" ? dayStepper(PAGE.day || newestBandDay()) : ""),
    }));
  P.shell = right => pageShell(M.t, "n4-glow b-pg bk-" + M.c, "", right);
});
// before a page is drawn: its graphs and rows, each worked out when it is asked for
function fillBodyPage(k) {
  const id = k.slice(4),
    M = BAND_MEASURES[id],
    i = HOME_PAGES[k].i,
    d = newestBandDay(),
    rec = bandDay(d),
    oneDay = !!(M.day && rec && (!M.ifDay || M.ifDay(rec)) && bandValue(d, M.of) != null);
  HOME_PAGES[k].h = HOME_PAGES[k].shell(bandPill());
  i.rk = oneDay ? ALL_RANGES : ALL_RANGES.slice(1); // D only where there is something to see in one day
  i.def = !oneDay && (M.def || "W") === "D" ? "W" : M.def || "W";
  const st = graphState(k);
  if (i.rk.indexOf(st.r) < 0) st.r = i.def;
  i.avgRanges = NO_AVERAGE.has(M.how) || M.noAvg ? [] : ALL_RANGES.slice(1);
  i.ranges = {};
  i.below = {};
  if (!rec) {
    // nothing came in yet
    const none = {
      kind: "html",
      label: "Average",
      value: "--",
      unit: "",
      pill: "",
      html: '<div class="n4-ch"><div class="n4-empty">Nothing yet</div></div>',
    };
    ["W", "M", "6M", "Y"].forEach(r => (i.ranges[r] = i.ranges[r + "_m"] = none));
    return;
  }
  if (oneDay) {
    lazyField(i.ranges, "D", () => M.day(d));
    lazyField(i.below, "D", () => dayBelow(id, d));
  }
  [0, 1].forEach(mon =>
    ["W", "M", "6M", "Y"].forEach(r =>
      lazyField(i.ranges, r + (mon ? "_m" : ""), () => (r === "W" && M.week && M.week()) || bodyRange(id, r, mon))
    )
  );
  ["W", "M", "6M", "Y"].forEach(r => lazyField(i.below, r, () => rangeBelow(id, r)));
}
