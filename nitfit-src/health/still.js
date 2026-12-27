// Time sitting: hammocks. The straight line on top is the day. Every time he sits down it hangs through, and the longer he sits the deeper
// it hangs; when he gets up it is tight again, with a small hop for the steps. The band sends no sitting time: it is worked out from the
// steps of every quarter hour.

const HOP = "#c4f25a";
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
const hangDown = (a, b, y, D) =>
  "M" +
  [a, y].map(twoDigits).join(" ") +
  "C" +
  [a + (b - a) * 0.24, y + D * 1.333, b - (b - a) * 0.24, y + D * 1.333, b, y].map(twoDigits).join(" ");
const HANG_COLOURS = (y, h) => [
  [y, HOP],
  [y + (h - y) * 0.35, "#63d6b4"],
  [h, "#6f86ff"],
];
// one hammock: its edge, three threads in it, and a little light
const hammock = (a, b, y, D, key, i) =>
  '<g data-i="' +
  i +
  '"><path d="' +
  hangDown(a, b, y, D) +
  'Z" fill="url(#' +
  key +
  ')" opacity=".12"/>' +
  [1, 0.76, 0.52, 0.28]
    .map(
      (k, j) =>
        '<path d="' +
        hangDown(a, b, y, D * k) +
        '" stroke-width="' +
        (j ? 1 : 2) +
        '" opacity="' +
        twoDigits(j ? 0.62 - j * 0.12 : 1) +
        '"/>'
    )
    .join("") +
  "</g>";
// The hours he was awake from left to right. A hammock is as wide as its time, so a long one hangs deep and a short one is only a dip.
// Today grows with him: there is always a little room ahead, never half an empty day
const stillUntil = (L, d) => {
  const a = L[0].a,
    b = L[L.length - 1].b;
  return d === TODAY ? Math.min(96, Math.max(b + 3, a + 28)) : b;
};
// say: write in the deepest one how long he sat there
function hammocks(L, r, d, w, h, key, say) {
  const y = 12,
    a = L.length ? L[0].a : 0,
    b = stillUntil(L, d),
    s = w / (b - a),
    deep = (p, i) => {
      const n = p.b - p.a;
      return hammock(X(p.a), X(p.b), y, Math.min((h - y - 3) * Math.pow(n / Math.max(6, most), 0.7), n * Math.min(s * 2.6, 15)), key, i);
    },
    most = Math.max(...L.filter(p => p.sat).map(p => p.b - p.a), 1),
    X = q => (q - a) * s,
    end = L.length ? X(L[L.length - 1].b) : 0;
  return (
    "<defs>" +
    upDownColour(key, h, HANG_COLOURS(y, h)) +
    "</defs>" +
    (end < w - 6 ? '<path class="h-hair" style="stroke-width:1" d="M' + twoDigits(end + 4) + " " + y + "H" + w + '"/>' : "") +
    '<g fill="none" stroke="url(#' +
    key +
    ')" stroke-width="2" stroke-linecap="round">' +
    L.map((p, i) =>
      p.sat
        ? deep(p, i)
        : '<path data-i="' +
          i +
          '" stroke="' +
          HOP +
          '" d="' +
          hangDown(X(p.a), X(p.b), y, -between(2 + p.steps / (p.b - p.a) / 90, 2, 8)) +
          '"/>'
    ).join("") +
    "</g>" +
    (say ? hammockWords(L, X, w) : "")
  );
}
// the length of each long sit, written in its hammock where there is room for it
const hammockWords = (L, X) =>
  L.map((p, i) => {
    const wide = X(p.b) - X(p.a),
      m = plainMinutes((p.b - p.a) * 15),
      t = [m + " sitting", m].find(x => wide > x.length * 7 + 16);
    return p.sat && p.b - p.a > 2 && t
      ? '<text class="h-tl h-in-it" data-i="' + i + '" x="' + twoDigits((X(p.a) + X(p.b)) / 2) + '" y="29">' + t + "</text>"
      : "";
  }).join("");
const awakeWords = (L, d) => {
  const a = L[0].a / 4,
    b = stillUntil(L, d) / 4;
  return axisWords(
    (b - a > 9 ? [9, 12, 15, 18, 21] : [8, 10, 12, 14, 16, 18, 20, 22])
      .filter(v => v > a + 0.8 && v < b - 0.8)
      .map(v => [(v - a) / (b - a), hourClock(v)[0].replace(":00", "") + " " + hourClock(v)[1]])
  );
};
// The page: one hammock for every time he sat half an hour or longer, from morning to evening, all hung on the same post. The longer, the
// further it reaches. What he walked before the next one stands on the post
function hangRows(S, w, h, key) {
  const row = h / S.length,
    x0 = 70,
    most = Math.max(8, ...S.map(p => p.b - p.a)),
    room = w - x0 - 62;
  return (
    '<defs><linearGradient id="' +
    key +
    '" gradientUnits="userSpaceOnUse" x1="' +
    x0 +
    '" y1="0" x2="' +
    (w - 60) +
    '" y2="0"><stop offset="0" stop-color="' +
    HOP +
    '"/><stop offset=".34" stop-color="#63d6b4"/><stop offset="1" stop-color="#7c8cff"/></linearGradient></defs><path d="M' +
    x0 +
    " 2V" +
    h +
    '" stroke="rgba(235,235,245,.2)" stroke-width="1"/><g fill="none" stroke="url(#' +
    key +
    ')" stroke-linecap="round">' +
    S.map((p, i) => {
      const long = ((p.b - p.a) / most) * room,
        y = row * i + 9;
      return hammock(x0 + 2, x0 + 2 + long, y, Math.min(row - 15, 5 + long * 0.14), key, i).replace(
        "</g>",
        '<text class="h-tl h-ts" stroke="none" x="0" y="' +
          twoDigits(y + 5) +
          '">' +
          minuteClock(p.a * 15) +
          "</text>" +
          '<text class="h-tl" stroke="none" x="' +
          twoDigits(x0 + long + 12) +
          '" y="' +
          twoDigits(y + 5) +
          '">' +
          plainMinutes((p.b - p.a) * 15) +
          "</text></g>"
      );
    }).join("") +
    "</g>"
  );
}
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
    '<div class="h-in">' + graphSvg(w, 104, hammocks(L, r, d, w, 104, "hsc2", true)) + awakeWords(L, d) + "</div>"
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
      long = S.filter(p => p.b - p.a > 1),
      wide = w - 32,
      h = long.length * between(330 / Math.max(1, long.length), 34, 48),
      most = S.reduce((a, p) => (!a || p.b - p.a > a.b - a.a ? p : a), null),
      usual = bandMean(daysBefore(d, 28), stillOf),
      from = L.length ? L[0].a : 0,
      each = L.length ? w / (stillUntil(L, d) - from) : 1;
    // a finger goes from one piece of the day to the next: sitting, or up
    healthGlides.stillD = {
      xs: L.map(p => ((p.a + p.b) / 2 - from) / (stillUntil(L, d) - from)),
      pick(x) {
        const i = L.findIndex(p => from + x / each < p.b);
        return i < 0 ? L.length - 1 : i;
      },
      head: i => {
        const p = L[i];
        return headOf(
          minuteClock(p.a * 15) + " to " + minuteClock(p.b * 15),
          hoursMinutesHtml((p.b - p.a) * 15),
          "",
          p.sat
            ? ["You were", "Sitting"]
            : ["Up and moving", '<span style="color:' + HOP + '">' + settingNumber(p.steps) + smallUnit("steps") + "</span>"]
        );
      },
    };
    return {
      label: "You sat for",
      value: hoursMinutesHtml(stillOf(r, d)),
      side: usual != null && ["Usual day", hoursMinutesHtml(usual)],
      html: L.length
        ? '<div class="h-plot h-whole">' +
          glideBox("stillD", graphSvg(w, 150, hammocks(L, r, d, w, 150, "hsd", true))) +
          awakeWords(L, d) +
          "</div>"
        : "",
      below:
        simpleRows([
          most && [
            "Longest without a break<i>" + minuteClock(most.a * 15) + " to " + minuteClock(most.b * 15) + "</i>",
            hoursMinutesHtml((most.b - most.a) * 15),
          ],
          S.length && ["Usually you got up after", hoursMinutesHtml(typicalSit(S))],
          ["Breaks from sitting<i>Counted from your steps</i>", String(L.filter(p => !p.sat).length)],
          ["Hours you moved<i>250 steps or more</i>", String(movedHours(r))],
        ]).replace("h-rows", "h-rows h-under") +
        (long.length
          ? '<div class="n4-card h-box"><span class="h-label">Every time you sat for half an hour or longer</span><div class="h-hang">' +
            graphSvg(wide, h, hangRows(long, wide, h, "hst")) +
            "</div></div>"
          : ""),
    };
  },
  // many days: every day, week or month is one hammock on the same line
  range(r) {
    return measureRange("still", r, {
      of: stillOf,
      show: v => hoursMinutesHtml(v),
      label: "Average a day",
      mark: false,
      grid: false,
      h: 230,
      months: "Y",
      grows: true,
      beside: ds => {
        const m = bandMean(ds, movedHours);
        return m == null ? null : ["Hours you moved", '<span style="color:' + HOP + '">' + Math.round(m) + smallUnit("a day") + "</span>"];
      },
      draw(P, F) {
        const V = P.map(p => p.v),
          a = Math.min(...V) * 0.72,
          b = Math.max(...V),
          y = 6,
          slot = P.length > 1 ? P[1].x - P[0].x : F.w,
          half = slot * (P.length > 14 ? 0.5 : 0.46);
        return (
          "<defs>" +
          upDownColour(F.key, F.h, HANG_COLOURS(y, F.h)) +
          '</defs><g fill="none" stroke="url(#' +
          F.key +
          ')" stroke-linecap="round">' +
          P.map((p, i) =>
            hammock(p.x - half, p.x + half, y, (0.16 + 0.84 * between((p.v - a) / (b - a || 1), 0, 1)) * (F.h - y - 4), F.key, i)
          ).join("") +
          "</g>"
        );
      },
    });
  },
});
