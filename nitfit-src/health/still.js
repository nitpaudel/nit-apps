// Time sitting: his day is the ground. Where he was up grass grows, and where he sat he put down roots: the longer he sat in one go, the
// deeper they are. Every root is one clean curve and none crosses another. The band sends no sitting time: it is worked out from the
// steps of every quarter hour.

const MOVED = 250, // steps in an hour that count as moving
  GOT_UP = 100; // steps in a quarter of an hour that count as getting up
const movedHours = r => (r.day.hours ? r.day.hours.filter(s => s >= MOVED).length : null);
// from when he got up until he went to bed again, or until now, in quarters of an hour
const awakeQuarters = (r, d) => {
  const n = d < TODAY && bandDay(shiftDay(d, 1)),
    bed = n && n.night.bed != null ? n.night.bed : 24;
  return [Math.ceil(((r.night.up || 0) % 24) * 4), Math.floor(Math.min(d === TODAY ? dayPart(d) * 24 : 24, bed) * 4)];
};
// the day in pieces: { a, b (quarters), sat, steps }
function sittings(r, d) {
  if (!r.day.quarters) return [];
  const [from, to] = awakeQuarters(r, d),
    busy = q => (r.day.workouts || []).some(w => q * 15 + 15 > w.at && q * 15 < w.at + w.min),
    L = [];
  for (let q = from; q < to; q++) {
    const s = r.day.quarters[q] || 0,
      sat = s < GOT_UP && !busy(q),
      z = L[L.length - 1];
    if (z && z.sat === sat) {
      z.b = q + 1;
      z.steps += s;
    } else L.push({ a: q, b: q + 1, sat, steps: s });
  }
  return L;
}
// a band that knows only how long he sat in the whole day sends it as sat
const stillOf = (r, d) => (r.day.quarters ? sittings(r, d).reduce((a, p) => a + (p.sat ? (p.b - p.a) * 15 : 0), 0) : r.day.sat);

// ---------- The roots ----------
const rootColours = (key, y0, h) =>
  "<defs>" +
  upDownColour(key, h, [
    [y0, "#fff0a8"],
    [y0 + (h - y0) * 0.2, "#d3e06a"],
    [y0 + (h - y0) * 0.55, "#46b98f"],
    [h, "#2b8fb8"],
  ]) +
  "</defs>";
// a line that gets thinner on its way, from a to b wide
function thinning(P, a, b) {
  const last = P.length - 1,
    side = s =>
      P.map((p, i) => {
        const q = P[Math.max(0, i - 1)],
          z = P[Math.min(last, i + 1)],
          l = Math.hypot(z[0] - q[0], z[1] - q[1]) || 1,
          t = ((a + (b - a) * Math.pow(i / last, 0.8)) / 2) * s;
        return [p[0] - ((z[1] - q[1]) / l) * t, p[1] + ((z[0] - q[0]) / l) * t];
      });
  return smoothRun(side(1)) + "L" + smoothRun(side(-1).reverse()).slice(1) + "Z";
}
// The roots of one sit. x, y: the middle of where it stands, half: half as wide as it stands, deep: how far down, room: how far they may
// go to each side, n: how many. All of them flow the same way and only get further apart, so they never cross
function rootsOf(x, y, half, deep, room, n, seed) {
  const R = seededRandom(seed),
    turn = R() < 0.5 ? -1 : 1,
    wide = Math.max(1, Math.min(room * 0.84, half * 0.75 + deep * 0.2, 7 * n)),
    gap = (2 * wide) / Math.max(1, n - 1), // between two roots where they are widest
    waves = [...Array(n)].map(() => R() * 6),
    sway = t => turn * Math.min(9, room * 0.16, deep * 0.07) * Math.sin(t * 4.6) * Math.sqrt(t),
    // from the middle of the piece they bow outwards first and then go down
    at = (u, t) => {
      const open = 1 - Math.exp((-t * deep) / (wide * 0.8 + 6)),
        k = Math.round(((u + 1) / 2) * (n - 1));
      return [
        x +
          sway(t) +
          u * (half * 0.3 + Math.max(0, wide - half * 0.3) * open) +
          Math.sin((t * deep) / 17 + waves[k]) * Math.min(2.6, gap * 0.2) * open,
        y + t * deep,
      ];
    },
    ends = [...Array(n)].map((_, k) => {
      const u = n < 2 ? 0 : (k / (n - 1)) * 2 - 1;
      return u ? (0.84 - 0.46 * Math.pow(Math.abs(u), 1.2)) * (0.8 + R() * 0.32) : 1;
    });
  let d = "";
  ends.forEach((end, k) => {
    const u = n < 2 ? 0 : (k / (n - 1)) * 2 - 1,
      m = Math.max(4, Math.round((deep * end) / 9)),
      thick = between(deep / 60, 0.55, 1) * (u ? 1.9 : 2.7);
    d += thinning(
      [...Array(m + 1)].map((_, i) => at(u, (i / m) * end)),
      thick,
      0.6
    );
    // small ones on the outer side, only below where the root beside it has ended
    const sides = u ? [Math.sign(u)] : [-1, 1];
    sides.forEach((s, j) => {
      const next = ends[k + s],
        from = next == null ? end * 0.4 : next + 0.04;
      for (let t = from + (j ? 0.08 : 0); t < end - 0.06; t += (17 + R() * 13) / deep) {
        const p = at(u, t),
          l = Math.min((end - t) * deep * 0.7, 11 + R() * 13, Math.abs(x + s * room - p[0]) - 1);
        if (l < 5) continue;
        d += thinning(
          [0, 0.3, 0.6, 1].map(f => [p[0] + s * l * 0.9 * Math.pow(f, 0.75), p[1] + l * (0.25 * f + 1.05 * f * f)]),
          1.15,
          0.5
        );
      }
    });
  });
  return d;
}
const dayX = (L, w) => {
  const a = L[0].a,
    s = w / (L[L.length - 1].b - a);
  return q => (q - a) * s;
};
// a whole day of w by h
function groundOf(L, w, h, key) {
  const y0 = 16, // the ground
    X = dayX(L, w),
    most = Math.max(4, ...L.map(p => (p.sat ? p.b - p.a : 0))),
    Y = q => y0 + (q / most) * (h - y0 - 3),
    S = L.map((p, i) => ({ i, p, x: X((p.a + p.b) / 2), half: Math.max(1.2, (X(p.b) - X(p.a)) / 2 - 1) })).filter(q => q.p.sat),
    step = most > 12 ? 8 : 4; // an hour, or two on a day with a very long sit
  // the lines of the hours, and their words at the side where no root is
  let lines = "",
    words = "";
  for (let q = step; q <= most; q += step) {
    const free = s => !S.some(z => Y(z.p.b - z.p.a) > Y(q) - 18 && (s ? w - z.x : z.x) < 34 + z.half),
      right = !free(0) && free(1);
    lines += "M0 " + twoDigits(Y(q)) + "H" + w;
    words +=
      '<text class="h-tx" style="text-anchor:' +
      (right ? "end" : "start") +
      '" x="' +
      (right ? w : 0) +
      '" y="' +
      twoDigits(Y(q) - 6) +
      '">' +
      q / 4 +
      "h</text>";
  }
  const roots = S.map((q, k) => {
    const len = q.p.b - q.p.a,
      left = k ? ((q.x - S[k - 1].x) * (q.half + 4)) / (q.half + S[k - 1].half + 8) : q.x,
      right = k < S.length - 1 ? ((S[k + 1].x - q.x) * (q.half + 4)) / (q.half + S[k + 1].half + 8) : w - q.x,
      room = Math.min(left, right) - 1.5;
    return (
      '<g data-i="' +
      q.i +
      '"><path d="' +
      rootsOf(
        q.x,
        y0,
        q.half,
        Y(len) - y0,
        room,
        Math.min([1, 1, 3, 5, 5, 7, 7][len] || 9, Math.max(1, Math.floor(room / 5) * 2 + 1)),
        7 + q.p.a
      ) +
      '" fill="url(#' +
      key +
      ')"/><path d="M' +
      twoDigits(q.x - q.half) +
      " " +
      y0 +
      "H" +
      twoDigits(q.x + q.half) +
      '" stroke="#fff0a8" stroke-width="2.5" stroke-linecap="round"/></g>'
    );
  }).join("");
  // grass where he was up
  const grass = L.map((p, i) => {
    if (p.sat) return "";
    const R = seededRandom(p.a + 3),
      a = X(p.a) + 2.5,
      b = X(p.b) - 2.5,
      n = Math.max(1, Math.round((b - a) / 4.4));
    let d = "";
    for (let k = 0; k < n; k++) {
      const x = n < 2 ? (a + b) / 2 : a + ((b - a) * k) / (n - 1),
        l = 5 + R() * 7,
        s = (R() - 0.4) * 5;
      d +=
        "M" +
        twoDigits(x) +
        " " +
        (y0 - 1) +
        "q" +
        twoDigits(s * 0.1) +
        " " +
        twoDigits(-l * 0.6) +
        " " +
        twoDigits(s) +
        " " +
        twoDigits(-l);
    }
    return '<path data-i="' + i + '" d="' + d + '" fill="none" stroke="#7fe08a" stroke-width="1.1" stroke-linecap="round"/>';
  }).join("");
  return (
    rootColours(key, y0, h) +
    '<path d="' +
    lines +
    '" class="h-hair"/>' +
    '<path d="M0 ' +
    y0 +
    "H" +
    w +
    '" stroke="#7fe08a" stroke-opacity=".35"/>' +
    roots +
    grass +
    words
  );
}
const dayTimes = L =>
  threeTimes(...[L[0].a, (L[0].a + L[L.length - 1].b) / 2, L[L.length - 1].b].map(q => minuteClock(Math.round(q * 15))));
// the roots of one whole day, w wide and as deep as his sitting was long between a and b
const dayRoots = (v, a, b, w, h, key, seed) => {
  const deep = (h - 6) * (0.4 + 0.6 * between((v - a) / (b - a || 1), 0, 1)),
    half = w * 0.26;
  return (
    rootColours(key, 2, h) +
    '<path d="' +
    rootsOf(w / 2, 2, half, deep, w * 0.44, h > 100 ? 7 : 5, seed) +
    '" fill="url(#' +
    key +
    ')"/><path d="M' +
    twoDigits(w / 2 - half) +
    " 2H" +
    twoDigits(w / 2 + half) +
    '" stroke="#fff0a8" stroke-width="2.25" stroke-linecap="round"/>'
  );
};
const stillWeek = (w, key) => (P, h) => {
  const V = P.map(p => p.v);
  return P.map(
    (p, i) =>
      '<g transform="translate(' +
      twoDigits(p.x - w / 14) +
      ' 0)">' +
      dayRoots(p.v, Math.min(...V) * 0.8, Math.max(...V), w / 7, h - 4, key + i, 3 + dateOf(p.d).getDate()) +
      "</g>"
  ).join("");
};
const stillCard = d => {
  const r = bandDay(d),
    w = cardGraphWidth(),
    L = sittings(r, d);
  if (!L.length)
    return stillOf(r, d) == null
      ? ""
      : healthCard(
          "still",
          "Time sitting",
          hoursMinutesHtml(stillOf(r, d)),
          "",
          '<div class="h-in">' + weekOfTotals(d, stillOf, w, CARD_PLOT.hours, stillWeek(w, "hsc3")) + "</div>"
        );
  return healthCard(
    "still",
    "Time sitting",
    hoursMinutesHtml(stillOf(r, d)),
    "",
    '<div class="h-in">' + graphSvg(w, CARD_PLOT.ruler, groundOf(L, w, CARD_PLOT.ruler, "hsc2")) + "</div>" + dayTimes(L)
  );
};
// the middle one of all his sits, so one long film doesn't move it
const typicalSit = S => {
  const V = S.map(p => (p.b - p.a) * 15).sort((a, b) => a - b);
  return V[Math.floor(V.length / 2)];
};
addHealthPage("still", {
  title: "Time sitting",
  day(d) {
    const r = bandDay(d),
      w = pageGraphWidth(),
      L = sittings(r, d),
      S = L.filter(p => p.sat),
      most = S.reduce((a, p) => (!a || p.b - p.a > a.b - a.a ? p : a), null),
      usual = bandMean(daysBefore(d, 28), stillOf),
      h = 290;
    if (stillOf(r, d) == null) return null;
    // a finger goes from one piece of the day to the next: sitting, or up
    healthGlides.stillD = {
      pick: x => {
        const X = dayX(L, w),
          i = L.findIndex(p => X(p.b) > x);
        return i < 0 ? L.length - 1 : i;
      },
      head: i => {
        const p = L[i];
        return headOf(
          minuteClock(p.a * 15) + " to " + minuteClock(p.b * 15),
          hoursMinutesHtml((p.b - p.a) * 15),
          "",
          p.sat ? ["You were", "Sitting"] : ["You were", "Up"]
        );
      },
    };
    return {
      label: "You sat for",
      value: hoursMinutesHtml(stillOf(r, d)),
      side: usual != null && ["Usual day", hoursMinutesHtml(usual)],
      html: L.length
        ? '<div class="h-plot h-whole">' + glideBox("stillD", graphSvg(w, h, groundOf(L, w, h, "hsd"))) + dayTimes(L) + "</div>"
        : '<div class="h-plot h-whole">' + weekOfTotals(d, stillOf, w, 200, stillWeek(w, "hsd")) + "</div>",
      below: simpleRows([
        most && [
          "Longest without a break<i>" + minuteClock(most.a * 15) + " to " + minuteClock(most.b * 15) + "</i>",
          hoursMinutesHtml((most.b - most.a) * 15),
        ],
        S.length && ["Usually you got up after", hoursMinutesHtml(typicalSit(S))],
        L.length && ["Breaks from sitting<i>Counted from your steps</i>", String(L.filter(p => !p.sat).length)],
        movedHours(r) != null && ["Hours you moved<i>250 steps or more</i>", String(movedHours(r))],
      ]).replace("h-rows", "h-rows h-under"),
    };
  },
  // many days: roots for every day or month. The more he sat, the deeper they are
  range(r) {
    const long = r === "6M" || r === "Y",
      V = (long ? monthPieces(r === "Y" ? 12 : 6) : rangePieces(r)).g.map(q => bandMean(q, stillOf)).filter(v => v != null),
      a = Math.min(...V) * 0.8,
      b = Math.max(...V);
    return measureCells("still", r, {
      of: stillOf,
      show: v => hoursMinutesHtml(v),
      label: "Average a day",
      grows: true,
      beside: ds => {
        const m = bandMean(ds, movedHours);
        return m == null ? null : ["Hours you moved", Math.round(m) + (ds.length > 1 ? smallUnit("a day") : "")];
      },
      cells: { W: 170, M: 60, "6M": 150, Y: 100 },
      cell(ds, v, w, h, key) {
        return dayRoots(v, a, b, w, h, key, 3 + (parseInt(key.replace(/\D+/g, "").slice(-2)) || 0));
      },
    });
  },
});
