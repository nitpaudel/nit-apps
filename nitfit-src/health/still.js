// Time sitting: a chair for every time he sat down. The long floor is his day from morning to evening. Where he sat, a chair stands on it, as
// wide as the time took and higher the longer it was; a short sit is only a low stool. The band sends no sitting time: it is worked out from
// the steps of every quarter hour.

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
  ],
  STOOL = CHAIR.slice(0, 4);
// o: { h, tall: how high the highest chair can be }. The turn is the same for all of them
const chairSpace = h => ({ deep: h * 0.3, rise: h * 0.1, floor: h - 3, tall: h * 0.86 });
// one line of a chair. x: where it stands on the floor, s: how high, 0 to 1
function chairLine(x, s, C, back) {
  const P = (back ? CHAIR : STOOL).map(p => [x + p[0] * C.deep, C.floor - p[0] * C.rise - p[1] * s * (C.tall - C.rise)]);
  let d = "M" + P[0].map(twoDigits).join(" ");
  for (let j = 1; j < P.length - 1; j++) {
    const end = j === P.length - 2 ? P[j + 1] : [(P[j][0] + P[j + 1][0]) / 2, (P[j][1] + P[j + 1][1]) / 2];
    d += "Q" + P[j].concat(end).map(twoDigits).join(" ");
  }
  return d;
}
const floorLine = (x, C) => "M" + twoDigits(x) + " " + twoDigits(C.floor) + "l" + twoDigits(C.deep) + " " + twoDigits(-C.rise);
const chairColour = (key, C) =>
  "<defs>" +
  upDownColour(key, C.floor, [
    [C.floor - C.tall, "#efffa6"],
    [C.floor - C.tall * 0.5, "#a9e85c"],
    [C.floor, "#2f9e7e"],
  ]) +
  "</defs>";
const chairLook = key => ' fill="none" stroke="url(#' + key + ')" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';
// The day grows with him: there is always a little room ahead, never half an empty day
const stillUntil = (L, d) => {
  const a = L[0].a,
    b = L[L.length - 1].b;
  return d === TODAY ? Math.min(96, Math.max(b + 2, a + 28)) : b;
};
// the hours he was awake from left to right, with their chairs. Gives { svg, at(x): which piece lies there }
function dayOfChairs(L, d, w, h, key) {
  const C = chairSpace(h),
    a = L[0].a,
    b = stillUntil(L, d),
    s = (w - C.deep) / (b - a),
    X = q => (q - a) * s,
    each = 1, // a line for every quarter of an hour
    most = Math.max(5, ...L.filter(p => p.sat).map(p => p.b - p.a)),
    svg = L.map((p, i) => {
      let q = "";
      const n = p.b - p.a;
      for (let k = p.a + each / 2; k < p.b; k += each)
        q += p.sat ? chairLine(X(k), n > 2 ? 0.44 + 0.56 * Math.pow(n / most, 0.8) : 0.34 + n * 0.05, C, n > 2) : floorLine(X(k), C);
      return (
        '<path data-i="' +
        i +
        '" d="' +
        q +
        '"' +
        (p.sat ? chairLook(key) + (n > 2 ? "" : ' opacity=".62"') : ' fill="none" stroke="rgba(235,235,245,.24)" stroke-width="1"') +
        "/>"
      );
    }).join("");
  let ahead = "";
  for (let k = L[L.length - 1].b + each / 2; k < b; k += each) ahead += floorLine(X(k), C);
  return {
    // the chairs in front stand before those behind them
    svg: chairColour(key, C) + '<path d="' + ahead + '" stroke="rgba(235,235,245,.09)" stroke-width="1"/>' + svg,
    at: x => {
      const i = L.findIndex(p => X(p.b) > x - C.deep * 0.4);
      return i < 0 ? L.length - 1 : i;
    },
    part: (w - C.deep) / w,
  };
}
const awakeWords = (L, d, part) => {
  const a = L[0].a / 4,
    b = stillUntil(L, d) / 4;
  return axisWords(
    (b - a > 9 ? [9, 12, 15, 18, 21] : [8, 10, 12, 14, 16, 18, 20, 22])
      .filter(v => v > a + 0.8 && v < b - 0.3)
      .map(v => [((v - a) / (b - a)) * part, hourClock(v)[0].replace(":00", "") + " " + hourClock(v)[1]])
  );
};
const stillCard = d => {
  const r = bandDay(d);
  if (!r.day.quarters) return "";
  const w = cardGraphWidth(),
    L = sittings(r, d);
  if (!L.length) return "";
  const G = dayOfChairs(L, d, w, 124, "hsc2");
  return healthCard(
    "still",
    "Time sitting",
    hoursMinutesHtml(stillOf(r, d)),
    "",
    '<div class="h-in">' + graphSvg(w, 124, G.svg) + awakeWords(L, d, G.part) + "</div>"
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
      G = L.length && dayOfChairs(L, d, w, 210, "hsd");
    // a finger goes from one piece of the day to the next: sitting, or up
    healthGlides.stillD = {
      pick: x => G.at(x),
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
        ? '<div class="h-plot h-whole">' + glideBox("stillD", graphSvg(w, 210, G.svg)) + awakeWords(L, d, G.part) + "</div>"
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
        for (let k = 0; k < n; k++) q += chairLine((w - C.deep * 1.16) / 2 + (k - (n - 1) / 2) * gap, s, C, true);
        return chairColour(key, C) + '<path d="' + q + '"' + chairLook(key) + "/>";
      },
    });
  },
});
