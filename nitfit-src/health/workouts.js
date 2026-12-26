// Workouts the band saw. Each one is drawn as the sound of it: one thin line for every short while, long where the heart worked hard and
// short where it rested. So its length is how long he trained, and how wide it is, is how hard.

const workoutsOn = d => ((bandDay(d) || { day: {} }).day.workouts || []).map((w, i) => ({ w, d, i }));
const workoutsIn = ds =>
  ds
    .filter(d => d <= TODAY)
    .flatMap(workoutsOn)
    .sort((a, b) => (a.d === b.d ? b.w.at - a.w.at : a.d < b.d ? 1 : -1));
const KIND_COLOURS = { Strength: "#b56cf0", Run: "#ff4a5c", Walk: "#4dc3ff", Hike: "#35d58a" };
const kindColour = k => KIND_COLOURS[k] || "#b56cf0";
const MOST_HEART = 196; // until the band says how high his heart can go
const heartZone = (v, most) => between(Math.floor((v / most) * 10) - 5, 0, 4);
// the workout in n equal pieces, each the average heart of its minutes
function workoutBeats(W, n) {
  const L = (W.heart || []).length > 2 ? W.heart : [W.avg, W.max || W.avg, W.avg];
  n = Math.min(n, L.length > 3 ? L.length : 3);
  return [...Array(n)].map((_, i) =>
    meanOf(L.slice(Math.floor((i * L.length) / n), Math.max(Math.floor((i * L.length) / n) + 1, Math.floor(((i + 1) * L.length) / n))))
  );
}
// how long the line of one piece is, 0 to 1: a calm heart is only a short one
const beatWidth = (v, most) => 0.07 + 0.93 * Math.pow(between((v / most - 0.4) / 0.52, 0, 1), 1.25);
// lies: from left to right, else it stands and goes up. x, y: its corner at the bottom left. col: one colour, or each piece in that of its heart zone
function workoutWave(W, x, y, long, wide, o) {
  const V = workoutBeats(W, Math.max(3, Math.floor(long / (o.step || 3.5)))),
    s = long / V.length,
    thick = Math.min(o.thick || 2.25, s * 0.68),
    by = [[], [], [], [], []];
  V.forEach((v, i) => {
    const at = (i + 0.5) * s,
      half = Math.max(0.1, (beatWidth(v, o.most || MOST_HEART) * wide - thick) / 2);
    by[o.col ? 0 : heartZone(v, o.most || MOST_HEART)].push(
      o.lies
        ? "M" + twoDigits(x + at) + " " + twoDigits(y - wide / 2 - half) + "v" + twoDigits(half * 2)
        : "M" + twoDigits(x + wide / 2 - half) + " " + twoDigits(y - at) + "h" + twoDigits(half * 2)
    );
  });
  return by
    .map((L, k) =>
      L.length
        ? '<path d="' +
          L.join("") +
          '" stroke="' +
          (o.col || ZONES[k][1]) +
          '" stroke-width="' +
          twoDigits(thick) +
          '" stroke-linecap="round"/>'
        : ""
    )
    .join("");
}
const mostHeart = d => bandValue(d, r => r.day.maxHeart) || MOST_HEART;
const workoutRow = x =>
  '<button class="n4-li h-li h-wo" data-a="healthWorkout" data-d="' +
  x.d +
  '" data-i="' +
  x.i +
  '">' +
  graphSvg(52, 34, workoutWave(x.w, 0, 34, 52, 34, { lies: true, step: 4, col: kindColour(x.w.kind), most: mostHeart(x.d) })) +
  '<div class="n4-m"><b>' +
  x.w.kind +
  "</b><span>" +
  dayName(x.d) +
  "</span></div><em>" +
  hoursMinutesHtml(x.w.min) +
  "</em>" +
  ROW_ARROW +
  "</button>";
const wosCard = d => {
  const L = workoutsIn(daysBefore(shiftDay(d, 1), 21)).slice(0, 3);
  if (!L.length) return "";
  const w = cardGraphWidth(),
    long = Math.max(60, ...L.map(x => x.w.min));
  return healthCard(
    "wos",
    "Workouts",
    workoutsIn(daysBefore(shiftDay(d, 1), 7)).length,
    "in 7 days",
    '<div class="h-waves">' +
      L.map(
        x =>
          "<div><p><b>" +
          x.w.kind +
          "</b><span>" +
          dayName(x.d) +
          "</span><em>" +
          hoursMinutesHtml(x.w.min) +
          "</em></p>" +
          graphSvg(w, 40, workoutWave(x.w, 0, 40, Math.max(40, (x.w.min / long) * w), 40, { lies: true, step: 4, most: mostHeart(x.d) })) +
          "</div>"
      ).join("") +
      "</div>"
  );
};
// one workout on a page: the whole width is the workout, from its first minute to its last
function workoutGraph(x, key) {
  const W = x.w,
    w = pageGraphWidth(),
    h = 190,
    most = mostHeart(x.d),
    V = workoutBeats(W, Math.floor(w / 4.4)),
    end = (W.at + W.min) / 60,
    c = t => hourClock(t).join(" ");
  healthGlides[key] = {
    xs: V.map((_, i) => (i + 0.5) / V.length),
    head: i => {
      const z = ZONES[heartZone(V[i], most)];
      return headOf(c((W.at + ((i + 0.5) / V.length) * W.min) / 60), Math.round(V[i]), "bpm", [
        "Heart",
        '<span style="color:' + z[1] + '">' + z[0] + "</span>",
      ]);
    },
  };
  return (
    '<div class="h-plot h-whole">' +
    glideBox(key, graphSvg(w, h, workoutWave(W, 0, h, w, h, { lies: true, step: 4.4, thick: 2.75, most }))) +
    axisWords([[0, c(W.at / 60)]].concat(W.min > 24 ? [[0.5, c((W.at + W.min / 2) / 60)]] : [], [[1, c(end)]])) +
    "</div>"
  );
}
const outOfFive = v => v.toFixed(1) + smallUnit("of 5");
function workoutBelow(x) {
  const W = x.w;
  return (
    fourNumbers([
      ["Average", beats(W.avg)],
      W.max && ["Highest", beats(W.max), AWAKE_RED],
      ["Time", hoursMinutesHtml(W.min)],
      W.kcal && ["Calories", settingNumber(W.kcal)],
    ]) +
    simpleRows([
      W.km ? ["Distance", W.km.toFixed(1) + smallUnit("km")] : null,
      W.reps ? ["Reps your band counted", W.reps] : null,
      W.aerobic != null && ["Good for your stamina", outOfFive(W.aerobic)],
      W.anaerobic != null && ["Good for your power", outOfFive(W.anaerobic)],
      W.recover != null && ["Rest your band asks for", W.recover + smallUnit("hours")],
    ]) +
    (W.zones ? zoneRows(W.zones, mostHeart(x.d)) : "")
  );
}
ACT.healthWorkout = el => {
  haptic();
  openPage({ kind: "n4b_workout", d: el.dataset.d, i: +el.dataset.i });
};
PAGE_VIEWS.n4b_workout = () => {
  const x = workoutsOn(PAGE.d)[PAGE.i];
  return wrapHomePage(
    "n4b_workout",
    pageShell(
      x.w.kind,
      "h-pg n4-glow h-wos",
      '<div class="n4-hd"><span>' +
        dayName(x.d) +
        "</span><b>" +
        hoursMinutesHtml(x.w.min) +
        "</b></div>" +
        workoutGraph(x, "wosOne") +
        workoutBelow(x) +
        '<div style="height:40px"></div>',
      '<span class="n4-sp"></span>'
    )
  );
};
addHealthPage("wos", {
  title: "Workouts",
  day(d) {
    const L = workoutsOn(d);
    if (!L.length)
      return {
        label: dayName(d),
        value: "No workout",
        html: "",
        below: '<div class="n4-list h-rows">' + workoutsIn(daysBefore(d, 30)).slice(0, 6).map(workoutRow).join("") + "</div>",
      };
    const x = L[0];
    return {
      label: x.w.kind,
      value: hoursMinutesHtml(x.w.min),
      html: workoutGraph(x, "wosD"),
      below: workoutBelow(x) + (L.length > 1 ? '<div class="n4-list h-rows">' + L.slice(1).map(workoutRow).join("") + "</div>" : ""),
    };
  },
  // a week and a month: every workout stands on its day, as high as it took and as wide as it was hard. Half a year and a year: the workouts
  // of a month lie on each other like plates, each as long as it took
  range(r) {
    const many = r === "6M" || r === "Y",
      P = many ? monthPieces(r === "Y" ? 12 : 6) : rangePieces(r),
      days = P.g.flat(),
      all = workoutsIn(days),
      w = pageGraphWidth() - 34,
      h = 290,
      slot = w / P.g.length,
      C = P.g.map(q => workoutsIn(q).reverse()),
      keep = C.map((_, i) => i).filter(i => C[i].length),
      time = L => L.reduce((t, x) => t + x.w.min, 0),
      kinds = Object.keys(KIND_COLOURS).filter(k => all.some(x => x.w.kind === k)),
      key = "wos" + r;
    let body, marks, y, text;
    if (many) {
      const most = Math.max(10, ...C.map(L => L.length)),
        gap = Math.min(12, (h - 12) / most),
        long = Math.max(60, ...all.map(x => Math.min(100, x.w.min))),
        room = Math.min(slot - 6, 44);
      y = v => h - 4 - (v - 0.5) * gap;
      marks = [10, 20, 30].filter(v => v <= most);
      text = String;
      body = C.map((L, i) => {
        const x = P.xs[i] * w;
        return (
          '<g data-i="' +
          keep.indexOf(i) +
          '">' +
          L.map((q, k) => {
            const half = (Math.max(0.3, Math.min(1, q.w.min / long)) * room) / 2;
            return (
              '<path d="M' +
              twoDigits(x - half) +
              " " +
              twoDigits(y(k + 1)) +
              "h" +
              twoDigits(half * 2) +
              '" stroke="' +
              kindColour(q.w.kind) +
              '" stroke-width="' +
              twoDigits(Math.min(4.5, gap * 0.42)) +
              '" stroke-linecap="round"/>'
            );
          }).join("") +
          "</g>"
        );
      }).join("");
    } else {
      // over an hour and a half the scale gets closer, so one long day doesn't make all the others small
      const near = v => (v <= 90 ? v : 90 + (v - 90) * 0.4),
        most = near(Math.max(60, ...C.map(time))) * 1.06,
        wide = Math.min(slot * 0.9, 34);
      y = v => h - (near(v) / most) * h;
      marks = [30, 60, 90, 180, 300].filter(v => near(v) < most);
      text = v => (v % 60 ? v + "m" : v / 60 + "h");
      body = C.map((L, i) => {
        let from = 0;
        return (
          '<g data-i="' +
          keep.indexOf(i) +
          '">' +
          L.map(q => {
            const g = workoutWave(q.w, P.xs[i] * w - wide / 2, y(from), y(from) - y(from + q.w.min), wide, {
              step: r === "W" ? 4.4 : 4,
              thick: r === "W" ? 2.75 : 2.25,
              col: kindColour(q.w.kind),
              most: mostHeart(q.d),
            });
            from += q.w.min + 4;
            return g;
          }).join("") +
          "</g>"
        );
      }).join("");
    }
    healthGlides[key] = {
      xs: keep.map(i => P.xs[i]),
      head: j => {
        const L = C[keep[j]],
          name = pieceName(P.g[keep[j]], many ? "months" : r);
        return many
          ? headOf(name, L.length, L.length === 1 ? "workout" : "workouts", ["Time", hoursMinutesHtml(time(L))])
          : headOf(name, hoursMinutesHtml(time(L)), "", [
              hourClock(L[0].w.at / 60).join(" "),
              '<span style="color:' + kindColour(L[0].w.kind) + '">' + L[0].w.kind + "</span>",
            ]);
      },
    };
    return {
      label: "Workouts",
      value: String(all.length),
      side: ["Time", hoursMinutesHtml(time(all))],
      html: !all.length
        ? ""
        : '<div class="h-plot">' +
          glideBox(key, graphSvg(w, h, hairlines(w, h, P.lines, marks.map(y)) + body)) +
          '<div class="h-side">' +
          marks.map(v => '<span style="top:' + twoDigits(y(v)) + 'px">' + text(v) + "</span>").join("") +
          "</div>" +
          axisWords(P.words) +
          "</div>" +
          '<div class="h-sides h-kinds">' +
          kinds.map(k => '<span style="color:' + kindColour(k) + '">' + k + "</span>").join("") +
          "</div>",
      below:
        r === "W"
          ? '<div class="n4-list h-rows">' + all.map(workoutRow).join("") + "</div>"
          : pieceRows("wos", r, ds => {
              const L = workoutsIn(ds);
              return L.length ? L.length + "<q>in</q>" + hoursMinutesHtml(time(L)) : "";
            }),
    };
  },
});
