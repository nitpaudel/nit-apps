// Time sitting: a chair for every long sit of his day, in a row, with the time he sat down under it. A longer sit is a
// higher and a wider chair. On the page, under them lies his whole day from getting up to now: what is filled he sat. The band sends no
// sitting time: it is worked out from the steps of every quarter hour.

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
const stillOf = (r, d) => (r.day.quarters ? sittings(r, d).reduce((a, p) => a + (p.sat ? (p.b - p.a) * 15 : 0), 0) : null);

// ---------- The chairs ----------
// A chair seen from the side is one bent line: up from the floor, over the seat, up the back. Many of them behind each other are a chair.
// Everything stands a little turned, so what is further away lies further right and higher
const CHAIR = [
  [0.16, 0],
  [0.24, 0.42],
  [0.32, 0.48],
  [0.68, 0.42],
  [0.78, 0.48],
  [1, 1],
];
// o: { h, tall: how high the highest chair can be }. The turn is the same for all of them
const chairSpace = h => ({ deep: h * 0.3, rise: h * 0.1, floor: h - 3, tall: h * 0.86 });
// one line of a chair. x: where it stands on the floor, s: how high, 0 to 1
function chairLine(x, s, C) {
  const P = CHAIR.map(p => [x + p[0] * C.deep, C.floor - p[0] * C.rise - p[1] * s * (C.tall - C.rise)]);
  let d = "M" + P[0].map(twoDigits).join(" ");
  for (let j = 1; j < P.length - 1; j++) {
    const end = j === P.length - 2 ? P[j + 1] : [(P[j][0] + P[j + 1][0]) / 2, (P[j][1] + P[j + 1][1]) / 2];
    d += "Q" + P[j].concat(end).map(twoDigits).join(" ");
  }
  return d;
}
const chairColour = (key, C) =>
  "<defs>" +
  upDownColour(key, C.floor, [
    [C.floor - C.tall, "#efffa6"],
    [C.floor - C.tall * 0.5, "#a9e85c"],
    [C.floor, "#2f9e7e"],
  ]) +
  "</defs>";
const chairLook = key => ' fill="none" stroke="url(#' + key + ')" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';
// the long sits of a day, in the order of the day: 45 minutes or more, as many as have room for their times.
// A day of short sits shows its three longest
const LONG_SIT = 3;
function longSits(L, room) {
  const S = L.map((p, i) => ({ i, a: p.a, n: p.b - p.a, sat: p.sat }))
      .filter(p => p.sat)
      .sort((a, b) => b.n - a.n || a.a - b.a),
    long = S.filter(p => p.n >= LONG_SIT).length;
  return S.slice(0, between(long, 3, room)).sort((a, b) => a.a - b.a);
}
// Gives { svg, mid: [[x, piece]] }
function chairsOfDay(L, w, h, key) {
  const S = longSits(L, Math.min(6, Math.floor(w / 58))),
    cw = Math.min(w / Math.max(S.length, 1), 96),
    x0 = (w - cw * S.length) / 2,
    ch = h - 22, // the word stands under the chair
    C = Object.assign(chairSpace(ch), { deep: Math.min(ch * 0.27, cw * 0.46) }),
    most = Math.max(6, ...S.map(p => p.n)),
    mid = S.map((p, j) => [x0 + (j + 0.5) * cw, p.i]);
  return {
    mid,
    svg:
      chairColour(key, C) +
      S.map((p, j) => {
        const n = Math.min(p.n, 6),
          gap = Math.min(4.6, (cw * 0.42) / n),
          s = 0.34 + 0.66 * Math.pow(p.n / most, 0.8);
        let q = "";
        for (let k = 0; k < n; k++) q += chairLine(mid[j][0] - C.deep * 0.58 + (k - (n - 1) / 2) * gap, s, C);
        return (
          '<g data-i="' +
          p.i +
          '"><path d="' +
          q +
          '"' +
          chairLook(key) +
          '/><text class="h-tx" x="' +
          twoDigits(mid[j][0]) +
          '" y="' +
          (h - 4) +
          '">' +
          minuteClock(p.a * 15).replace(":00", "") +
          "</text></g>"
        );
      }).join(""),
  };
}
// his whole day in one bar. y: where it lies, h: how high
const SIT_COLOURS = [
  [1, [47, 158, 126]],
  [4, [150, 225, 95]],
  [8, [239, 255, 166]],
];
const dayX = (L, w) => {
  const a = L[0].a,
    s = w / (L[L.length - 1].b - a);
  return q => (q - a) * s;
};
function sitBar(L, w, y, h) {
  const X = dayX(L, w);
  return L.map((p, i) => {
    const x = X(p.a) + 0.75,
      wide = Math.max(1, X(p.b) - X(p.a) - 1.5),
      up = p.sat ? 0 : (h - 2) / 2;
    return (
      '<rect data-i="' +
      i +
      '" x="' +
      twoDigits(x) +
      '" y="' +
      twoDigits(y + up) +
      '" width="' +
      twoDigits(wide) +
      '" height="' +
      twoDigits(h - 2 * up) +
      '" rx="' +
      (p.sat ? twoDigits(Math.min(3, wide / 2)) : 1) +
      '" fill="' +
      (p.sat ? mixColour(SIT_COLOURS, between(p.b - p.a, 1, 8)) : "rgba(235,235,245,.2)") +
      '"/>'
    );
  }).join("");
}
const dayTimes = L =>
  threeTimes(...[L[0].a, (L[0].a + L[L.length - 1].b) / 2, L[L.length - 1].b].map(q => minuteClock(Math.round(q * 15))));
const stillCard = d => {
  const r = bandDay(d);
  if (!r.day.quarters) return "";
  const w = cardGraphWidth(),
    L = sittings(r, d);
  if (!L.length) return "";
  return healthCard(
    "still",
    "Time sitting",
    hoursMinutesHtml(stillOf(r, d)),
    "",
    L.some(p => p.sat) ? '<div class="h-in">' + graphSvg(w, 134, chairsOfDay(L, w, 134, "hsc2").svg) + "</div>" : ""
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
      high = 196, // the chairs, and under them the bar of the day
      G = L.length && chairsOfDay(L, w, high, "hsd");
    // on the chairs a finger goes from chair to chair, on the bar from one piece of the day to the next: sitting, or up
    healthGlides.stillD = {
      pick: (x, y) => {
        if (y < high + 8 && G.mid.length) return G.mid.reduce((a, q) => (Math.abs(q[0] - x) < Math.abs(a[0] - x) ? q : a))[1];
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
        ? '<div class="h-plot h-whole">' +
          glideBox("stillD", graphSvg(w, high + 40, G.svg + sitBar(L, w, high + 18, 20))) +
          dayTimes(L) +
          "</div>"
        : "",
      below: simpleRows([
        most && [
          "Longest without a break<i>" + minuteClock(most.a * 15) + " to " + minuteClock(most.b * 15) + "</i>",
          hoursMinutesHtml((most.b - most.a) * 15),
        ],
        S.length && ["Usually you got up after", hoursMinutesHtml(typicalSit(S))],
        ["Breaks from sitting<i>Counted from your steps</i>", String(L.filter(p => !p.sat).length)],
        ["Hours you moved<i>250 steps or more</i>", String(movedHours(r))],
      ]).replace("h-rows", "h-rows h-under"),
    };
  },
  // many days: a chair for every day or month. The more he sat, the higher it is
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
      cells: { W: 150, M: 58, "6M": 130, Y: 90 },
      cell(ds, v, w, h, key) {
        const C = Object.assign(chairSpace(h), { deep: Math.min(h * 0.3, w * 0.5) }),
          n = h > 100 ? 6 : 4,
          gap = Math.min(4.6, (w * 0.42) / n),
          s = 0.42 + 0.58 * between((v - a) / (b - a || 1), 0, 1);
        let q = "";
        for (let k = 0; k < n; k++) q += chairLine((w - C.deep * 1.16) / 2 + (k - (n - 1) / 2) * gap, s, C);
        return chairColour(key, C) + '<path d="' + q + '"' + chairLook(key) + "/>";
      },
    });
  },
});
