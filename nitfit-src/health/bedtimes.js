// Bedtimes: a clock face for the whole day, midnight on top. A day shows its own night, and its nap in the same light, and a hand that goes
// with the finger. Longer times have one thin arc for every night, the newest outside.

const CLOCK_WORDS = [
  [0, "12 AM"],
  [6, "6 AM"],
  [12, "12 PM"],
  [18, "6 PM"],
];
// how bright each night stands when no finger is on them
const arcLight = (n, i) => twoDigits(n > 8 ? 0.5 + (0.5 * (i + 1)) / n : i === n - 1 ? 1 : 0.62);
// a nap has the colours of a night, only warmer, laid over the afternoon
const napColour = (id, c, r) =>
  '<linearGradient id="' +
  id +
  '" gradientUnits="userSpaceOnUse" x1="' +
  twoDigits(c + r * 0.55) +
  '" y1="' +
  twoDigits(c + r) +
  '" x2="' +
  twoDigits(c - r * 0.9) +
  '" y2="' +
  twoDigits(c + r * 0.4) +
  '"><stop offset="0" stop-color="#ffd98a"/><stop offset=".6" stop-color="#ffc9a8"/><stop offset="1" stop-color="#f6e7ff"/></linearGradient>';
// N: nights from old to new, size: how wide the face is, words: write the hours
function clockFace(N, size, key, words) {
  const c = size / 2,
    R = c - (words ? 34 : 8),
    at = (hour, r) => {
      const a = ((hour % 24) / 24) * 2 * Math.PI;
      return twoDigits(c + Math.sin(a) * r) + " " + twoDigits(c - Math.cos(a) * r);
    },
    first = R - 9,
    gap = Math.min(words ? 15 : 8.5, (first - R * 0.26) / Math.max(1, N.length - 1)),
    thick = Math.min(3, Math.max(1.4, gap * 0.5)); // every night the same
  let ticks = "";
  for (let i = 0; i < 48; i++) ticks += "M" + at(i / 2, R) + "L" + at(i / 2, R - (i % 12 ? (i % 2 ? 2.5 : 4) : 7));
  const G = N.map((n, i) => ({ r: first - (N.length - 1 - i) * gap, i }));
  // the nights stand in their own light: soft, with no edge anywhere. Warm where they start, blue where they end
  const from = meanOf(N.map(n => n.bed)) + 24,
    to = meanOf(N.map(n => n.up)) + 24,
    glow = (k, colour, strong) => {
      const [x, y] = at(from + (to - from) * (k === 1 ? 0.3 : 0.72), first * 0.62).split(" ");
      return (
        '<radialGradient id="' +
        key +
        k +
        '" gradientUnits="userSpaceOnUse" cx="' +
        x +
        '" cy="' +
        y +
        '" r="' +
        twoDigits(first * 0.62) +
        '"><stop offset="0" stop-color="' +
        colour +
        '" stop-opacity="' +
        strong +
        '"/><stop offset=".5" stop-color="' +
        colour +
        '" stop-opacity="' +
        strong * 0.4 +
        '"/><stop offset="1" stop-color="' +
        colour +
        '" stop-opacity="0"/></radialGradient>'
      );
    };
  healthClocks[key] = { c, first, gap, n: N.length, thick };
  return graphSvg(
    size,
    size,
    '<defs><linearGradient id="' +
      key +
      '" gradientUnits="userSpaceOnUse" x1="' +
      c * 0.72 +
      '" y1="0" x2="' +
      size * 0.94 +
      '" y2="' +
      size * 0.5 +
      '"><stop offset="0" stop-color="#ffd98a"/><stop offset=".35" stop-color="#f6e7ff"/><stop offset="1" stop-color="#6fb4ff"/></linearGradient>' +
      napColour(key + "n", c, first) +
      glow(1, "#cdbcff", 0.17) +
      glow(2, "#6fb4ff", 0.2) +
      '</defs><circle cx="' +
      c +
      '" cy="' +
      c +
      '" r="' +
      c +
      '" fill="url(#' +
      key +
      '1)"/><circle cx="' +
      c +
      '" cy="' +
      c +
      '" r="' +
      c +
      '" fill="url(#' +
      key +
      '2)"/><path d="' +
      ticks +
      '" stroke="rgba(235,235,245,.28)" stroke-width="1" stroke-linecap="round"/><g fill="none">' +
      G.map(g => {
        const n = N[g.i],
          arc = (from, to) =>
            '<path d="M' +
            at(from + 24, g.r) +
            "A" +
            twoDigits(g.r) +
            " " +
            twoDigits(g.r) +
            " 0 " +
            (to - from > 12 ? 1 : 0) +
            " 1 " +
            at(to + 24, g.r) +
            '" ',
          look = ' stroke-linecap="round"/>';
        return (
          '<g class="h-arc" data-n="' +
          g.i +
          '" stroke-width="' +
          twoDigits(thick) +
          '" opacity="' +
          arcLight(N.length, g.i) +
          '">' +
          arc(n.bed, n.up) +
          'stroke="url(#' +
          key +
          ')"' +
          look +
          (n.nap && n.napAt != null ? arc(n.napAt, n.napAt + n.nap / 60) + 'stroke="url(#' + key + 'n)"' + look : "") +
          "</g>"
        );
      }).join("") +
      "</g>" +
      (words
        ? CLOCK_WORDS.map(
            x =>
              '<text class="h-tx" x="' +
              at(x[0], R + (x[0] % 12 ? 19 : 14)).split(" ")[0] +
              '" y="' +
              (+at(x[0], R + 14).split(" ")[1] + 4) +
              '">' +
              x[1] +
              "</text>"
          ).join("")
        : "")
  );
}
const healthClocks = {};
// A finger starts on the arc under it, the one as far from the middle. From there it goes through the nights: to the right are the newer
// ones, to the left the older ones. The light runs softly over the arcs with the finger, it never jumps from one to the next
const arcUnder = key => {
  const C = healthClocks[key];
  return {
    pick(x, y, G) {
      const f = G
        ? (G.f0 == null ? (G.f0 = C.at) : G.f0) + G.dx / between((C.c * 1.7) / C.n, 5, 34)
        : x < C.c - C.first * 0.35 || y > C.c + C.first * 0.6
          ? (x / (2 * C.c)) * C.n - 0.5 // beside the lines: the old nights are left, the new ones right
          : C.n - 1 - (C.first - Math.hypot(x - C.c, y - C.c)) / C.gap;
      return Math.round((C.at = between(f, 0, C.n - 1)));
    },
    flow(box, end) {
      const L = $$(".h-arc", box);
      if (end) {
        box.__run = null;
        L.forEach((e, i) => {
          e.setAttribute("opacity", arcLight(C.n, i));
          e.setAttribute("stroke-width", twoDigits(C.thick));
        });
        return;
      }
      runTo(box, C.at, C.at, f => {
        if (!box.classList.contains("on")) return;
        const wide = Math.max(0.7, C.n / 26);
        L.forEach((e, i) => {
          const near = Math.exp(-Math.pow((i - f) / wide, 2));
          e.setAttribute("opacity", twoDigits(0.24 + 0.76 * near));
          e.setAttribute("stroke-width", twoDigits(C.thick * (1 + 0.55 * near)));
        });
      });
    },
  };
};

// ---------- One day ----------
// the night, and the nap if there was one, each as one arc with thinner and thinner echoes inside of it
function dayFace(n, size, key) {
  const c = size / 2,
    R = c - 34,
    r = R - 16,
    at = (hour, q) => {
      const a = ((hour % 24) / 24) * 2 * Math.PI;
      return twoDigits(c + Math.sin(a) * q) + " " + twoDigits(c - Math.cos(a) * q);
    },
    sleep = (from, to, colour, echoes) =>
      [...Array(echoes + 1)]
        .map((_, k) => {
          const q = r - k * 8.5 - (k ? 3 : 0),
            less = Math.min(0.42, k * 0.05 + (k ? 0.02 : 0)) * (to - from), // an echo is shorter at both ends
            a = from + less,
            b = to - less;
          return (
            '<path d="M' +
            at(a + 24, q) +
            "A" +
            twoDigits(q) +
            " " +
            twoDigits(q) +
            " 0 " +
            (b - a > 12 ? 1 : 0) +
            " 1 " +
            at(b + 24, q) +
            '" stroke="url(#' +
            colour +
            ')" stroke-width="' +
            (k ? 1.25 : 5) +
            '" opacity="' +
            twoDigits(k ? 0.5 * Math.pow(1 - k / (echoes + 1), 1.2) : 1) +
            '"/>'
          );
        })
        .join(""),
    // the light in which it lies
    light = (id, from, to, colour, strong) => {
      const [x, y] = at((from + to) / 2 + 24, r * 0.62).split(" "),
        far = twoDigits(r * between((to - from) / 8, 0.3, 0.85));
      return [
        '<radialGradient id="' +
          id +
          '" gradientUnits="userSpaceOnUse" cx="' +
          x +
          '" cy="' +
          y +
          '" r="' +
          far +
          '"><stop offset="0" stop-color="' +
          colour +
          '" stop-opacity="' +
          strong +
          '"/><stop offset=".5" stop-color="' +
          colour +
          '" stop-opacity="' +
          strong * 0.4 +
          '"/><stop offset="1" stop-color="' +
          colour +
          '" stop-opacity="0"/></radialGradient>',
        '<circle cx="' + x + '" cy="' + y + '" r="' + far + '" fill="url(#' + id + ')"/>',
      ];
    },
    nap = n.nap && n.napAt != null,
    A = light(key + "1", n.bed, n.up, "#8fa8ff", 0.2),
    B = nap ? light(key + "2", n.napAt, n.napAt + n.nap / 60, "#ffcf8a", 0.13) : ["", ""];
  let ticks = "";
  for (let i = 0; i < 96; i++) ticks += "M" + at(i / 4, R) + "L" + at(i / 4, R - (i % 24 ? (i % 4 ? 2.5 : 4.5) : 7));
  return graphSvg(
    size,
    size,
    '<defs><linearGradient id="' +
      key +
      '" gradientUnits="userSpaceOnUse" x1="' +
      c * 0.72 +
      '" y1="0" x2="' +
      size * 0.94 +
      '" y2="' +
      size * 0.5 +
      '"><stop offset="0" stop-color="#ffd98a"/><stop offset=".35" stop-color="#f6e7ff"/><stop offset="1" stop-color="#6fb4ff"/></linearGradient>' +
      napColour(key + "n", c, r) +
      A[0] +
      B[0] +
      "</defs>" +
      A[1] +
      B[1] +
      '<path d="' +
      ticks +
      '" stroke="rgba(235,235,245,.28)" stroke-width="1" stroke-linecap="round"/><g fill="none" stroke-linecap="round">' +
      sleep(n.bed, n.up, key, 6) +
      (nap ? sleep(n.napAt, n.napAt + n.nap / 60, key + "n", 6) : "") +
      '</g><g class="h-hand"><path d="M' +
      c +
      " " +
      twoDigits(c - r * 0.42) +
      "V" +
      twoDigits(c - R + 1) +
      '"/></g><text class="h-tm" x="' +
      c +
      '" y="' +
      (c + (nap ? 1 : 5)) +
      '">' +
      plainMinutes(n.inBed || (n.up - n.bed) * 60) +
      '</text><text class="h-tx" x="' +
      c +
      '" y="' +
      (c + (nap ? 18 : 23)) +
      '">in bed</text>' +
      (nap ? '<text class="h-tx h-napt" x="' + c + '" y="' + (c + 38) + '">Nap ' + plainMinutes(n.nap) + "</text>" : "") +
      CLOCK_WORDS.map(
        x =>
          '<text class="h-tx" x="' +
          at(x[0], R + (x[0] % 12 ? 19 : 14)).split(" ")[0] +
          '" y="' +
          (+at(x[0], R + 14).split(" ")[1] + 4) +
          '">' +
          x[1] +
          "</text>"
      ).join("")
  );
}
const SLEEP_WORDS = { deep: "Deep sleep", light: "Light sleep", rem: "Dreaming", awake: "Awake" };
// the hour the finger points at, and what he did then
function hourOnFace(d, n, size) {
  const c = size / 2;
  let h = 0; // 0 to 24, in small steps
  return {
    pick(x, y) {
      h = ((Math.atan2(x - c, c - y) / (2 * Math.PI)) * 24 + 24) % 24;
      return Math.round(h * 12) % 288;
    },
    head(i) {
      const t = i / 12,
        night = t < n.bed % 24 && n.bed >= 24 ? t + 24 : t >= n.bed ? t : t + 24, // on the scale of the night
        name = hourClock(t).join(" "),
        nap = n.nap && n.napAt != null && t >= n.napAt - 0.04 && t <= n.napAt + n.nap / 60 + 0.04;
      if (nap) return headOf(name, "Nap", "", ["Length", hoursMinutesHtml(n.nap)]);
      if (night >= n.bed && night <= n.up) {
        const m = (night - n.bed) * 60,
          s = n.seg && n.seg.filter(q => q[1] <= m).pop();
        return headOf(name, s ? SLEEP_WORDS[s[0]] : "In bed", "", ["In bed for", hoursMinutesHtml(m)]);
      }
      const later = d === TODAY && t > dayPart(d) * 24;
      return headOf(name, later ? "Not yet" : "Up", "");
    },
    flow(box, end) {
      const hand = $(".h-hand", box);
      if (end) return;
      const now = box.__run ? box.__run.v : h,
        to = h + Math.round((now - h) / 24) * 24; // the short way round
      runTo(box, to, h, v => hand.setAttribute("transform", "rotate(" + twoDigits(v * 15) + " " + c + " " + c + ")"));
      if (!box.__run.on) hand.setAttribute("transform", "rotate(" + twoDigits(h * 15) + " " + c + " " + c + ")");
    },
  };
}
const NAP = "#ffcf8a";
const bedAndUp = n => clockHtml(n.bed) + "<q>to</q>" + clockHtml(n.up);
const lastNights = (d, k) =>
  daysBefore(shiftDay(d, 1), k)
    .map(x => bandDay(x) && bandDay(x).night)
    .filter(n => n && n.bed != null);
const bedCard = d => {
  const n = bandDay(d).night;
  if (n.bed == null) return "";
  return healthCard(
    "bed",
    "Bedtimes",
    hourClock(n.bed)[0],
    hourClock(n.bed)[1],
    '<p class="h-two">Up at <b>' +
      hourClock(n.up).join(" ") +
      '</b></p><div class="h-right">' +
      clockFace(lastNights(d, 7), Math.min(168, cardGraphWidth() - 156), "hbc") +
      "</div>"
  );
};
const sameHoursRow = v => v != null && ["Same hours every night", Math.round(v) + smallUnit("of 100")];
addHealthPage("bed", {
  title: "Bedtimes",
  day(d) {
    const n = bandDay(d).night,
      size = Math.min(340, pageGraphWidth());
    healthGlides.bedD = hourOnFace(d, n, size);
    return {
      label: "In bed",
      value: bedAndUp(n),
      html: '<div class="h-plot h-round">' + glideBox("bedD", dayFace(n, size, "hbp") + '<i class="h-own"></i>') + "</div>",
      below: simpleRows([
        ["Time in bed", hoursMinutesHtml(n.inBed || (n.up - n.bed) * 60)],
        n.nap &&
          n.napAt != null && ['<span style="color:' + NAP + '">Nap</span>', clockHtml(n.napAt) + "<q>for</q>" + hoursMinutesHtml(n.nap)],
      ]),
    };
  },
  range(r) {
    const P = rangePieces(r),
      size = Math.min(330, pageGraphWidth()),
      L = P.g
        .map(q => ({ q, N: q.map(d => bandDay(d) && bandDay(d).night).filter(n => n && n.bed != null) }))
        .filter(x => x.N.length)
        .map(x =>
          Object.assign(
            { q: x.q, bed: meanOf(x.N.map(n => n.bed)), up: meanOf(x.N.map(n => n.up)) },
            x.q.length === 1 && { nap: x.N[0].nap, napAt: x.N[0].napAt }
          )
        ),
      key = "hb" + r,
      days = P.g.flat(),
      bed = bandMean(days, x => x.night.bed),
      up = bandMean(days, x => x.night.up),
      face = clockFace(L, size, key, true);
    healthGlides["bed" + r] = Object.assign(arcUnder(key), { head: i => headOf(pieceName(L[i].q, r), bedAndUp(L[i])) });
    return {
      label: "Average",
      value: bedAndUp({ bed, up }),
      html: '<div class="h-plot h-round">' + glideBox("bed" + r, face + '<i class="h-own"></i>') + "</div>",
      below:
        (r === "W" ? simpleRows([sameHoursRow(rhythmOf(TODAY))]) : "") +
        pieceRows("bed", r, ds => {
          const a = bandMean(ds, x => x.night.bed);
          return a == null ? "" : bedAndUp({ bed: a, up: bandMean(ds, x => x.night.up) });
        }),
    };
  },
});
