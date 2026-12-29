// Heart zones: how hard the heart worked. A day is a land of fine lines on five floors, one for every zone; longer times are streams.

const ZONES = [
  ["Very easy", "#4a7bff"],
  ["Easy", "#27c4e8"],
  ["Medium", "#35d58a"],
  ["Hard", "#ffd84a"],
  ["Very hard", "#ff4d5a"],
];
const zoneTime = r => (r.day.zones ? r.day.zones.reduce((a, b) => a + b, 0) : null);
// The day as a land of fine lines: every line is as high as his heart was then, and it goes through the colours of the zones. n: how many lines
function heartLand(r, w, h, n, key, floors) {
  const top = r.day.maxHeart || 196,
    W = r.day.workouts || [],
    B = r.day.heart.flatMap(b => [b, b, b, b, b]), // by the minute, and a workout knows every minute
    low = 40,
    y = v => h - ((v - low) / (top - low)) * h;
  W.forEach(q =>
    (q.heart || []).forEach((b, m) => {
      if (q.at + m < B.length) B[Math.round(q.at + m)] = b;
    })
  );
  let d = "";
  for (let i = 0; i < n; i++) {
    const L = B.slice(Math.floor((i / n) * 1440), Math.ceil(((i + 1) / n) * 1440)).filter(Boolean);
    if (L.length) d += "M" + twoDigits(((i + 0.5) / n) * w) + " " + h + "V" + twoDigits(between(y(Math.max(...L)), 1, h - 2));
  }
  return {
    y: i => y(top * (0.5 + i / 10)),
    svg:
      "<defs>" +
      upDownColour(
        key,
        h,
        [
          [y(top * 0.44), "#7c8bd0", 0.8],
          [h, "#4a5590", 0.22],
        ].concat(ZONES.map((q, i) => [y(top * (0.53 + i / 10)), q[1]]))
      ) +
      "</defs>" +
      (floors
        ? ZONES.map(
            (q, i) => '<path d="M0 ' + twoDigits(y(top * (0.5 + i / 10))) + "H" + w + '" stroke="' + q[1] + '" stroke-opacity=".3"/>'
          ).join("")
        : "") +
      '<path d="' +
      d +
      '" stroke="url(#' +
      key +
      ')" stroke-width="1.5" stroke-linecap="round"/>',
  };
}
// five pieces of one line, as long as the time in each zone
function zoneBand(V, w) {
  const L = V.map((v, i) => [v, i]).filter(x => x[0]),
    all = L.reduce((a, x) => a + x[0], 0) || 1,
    gap = 3,
    t = 12,
    room = w - gap * (L.length - 1) - t * L.length;
  let x = 0;
  return graphSvg(
    w,
    t,
    L.map(q => {
      const long = t + (q[0] / all) * room,
        s =
          '<rect x="' +
          twoDigits(x) +
          '" width="' +
          twoDigits(long) +
          '" height="' +
          t +
          '" rx="' +
          t / 2 +
          '" fill="' +
          ZONES[q[1]][1] +
          '"/>';
      x += long + gap;
      return s;
    }).join("")
  );
}
const zoneWords = V =>
  '<div class="h-st h-five">' +
  ZONES.map((z, i) => '<div><span style="color:' + z[1] + '">' + z[0] + "</span><b>" + hoursMinutesHtml(V[i]) + "</b></div>").join("") +
  "</div>";
// top: how high his heart can go, then each zone says from which beat to which it is
const zoneRows = (V, top) =>
  simpleRows(
    ZONES.map((z, i) => [
      '<span style="color:' +
        z[1] +
        '">' +
        z[0] +
        "</span>" +
        (top ? "<i>" + Math.ceil(top * (0.5 + i / 10)) + " to " + (i === 4 ? top : Math.ceil(top * (0.6 + i / 10)) - 1) + " bpm</i>" : ""),
      hoursMinutesHtml(V[i]),
    ]).reverse()
  );
const zonesCard = d => {
  const r = bandDay(d),
    w = cardGraphWidth();
  if (!r.day.zones || !r.day.heart) return "";
  return healthCard(
    "zones",
    "Heart zones",
    hoursMinutesHtml(zoneTime(r)),
    "",
    '<div class="h-in">' + graphSvg(w, CARD_PLOT.hours, heartLand(r, w, CARD_PLOT.hours, 118, "hzc").svg) + axisWords(DAY_WORDS) + "</div>"
  );
};
const zoneMean = ds => ZONES.map((_, i) => bandMean(ds, r => r.day.zones && r.day.zones[i]) || 0);
addHealthPage("zones", {
  title: "Heart zones",
  day(d) {
    const r = bandDay(d),
      V = r.day.zones || [0, 0, 0, 0, 0],
      top = r.day.maxHeart || 196,
      w = pageGraphWidth(),
      h = 340,
      H = r.day.heart,
      L = H && heartLand(r, w, h, 150, "hzf", true),
      zoneAt = b => ZONES[Math.min(4, Math.floor((b / top) * 10 - 5 + 1e-9))];
    if (H)
      healthGlides.zonesD = {
        xs: H.map((_, i) => (i + 0.5) / 288),
        head: i => {
          const q = zoneAt(H[i]);
          return headOf(minuteClock(i * 5), H[i], "bpm", ["Zone", q ? '<span style="color:' + q[1] + '">' + q[0] + "</span>" : "Calm"]);
        },
      };
    return {
      label: "Heart at work",
      value: hoursMinutesHtml(zoneTime(r) || 0),
      html: !H
        ? ""
        : '<div class="h-plot h-whole">' +
          glideBox("zonesD", graphSvg(w, h, L.svg)) +
          ZONES.map(
            (q, i) =>
              '<span class="h-floor" style="top:' +
              twoDigits(L.y(i) - 22) +
              "px;color:" +
              q[1] +
              '">' +
              q[0] +
              " <i>" +
              Math.ceil(top * (0.5 + i / 10)) +
              "+</i></span>"
          ).join("") +
          axisWords(DAY_WORDS) +
          "</div>",
      below:
        '<div class="h-zlist">' +
        ZONES.map(
          (q, i) =>
            "<div" +
            (V[i] ? "" : ' class="h-nil"') +
            '><span style="color:' +
            q[1] +
            '">' +
            q[0] +
            "</span><b>" +
            hoursMinutesHtml(V[i]) +
            "</b></div>"
        )
          .reverse()
          .join("") +
        "</div>",
    };
  },
  range(r) {
    const M = measureRange("zones", r, {
      of: zoneTime,
      show: v => hoursMinutesHtml(v),
      label: "Average a day",
      from: 0,
      mark: false,
      grid: false,
      edge: true,
      grows: true,
      h: 260,
      // the zones run on through the days, as thick as each day was
      draw(P, F) {
        const Z = ZONES.map((_, k) =>
            calmed(
              P.map(p => bandMean(p.ds, x => x.day.zones && x.day.zones[k]) || 0),
              r === "W" ? 0 : r === "M" ? 1 : 2
            )
          ),
          S = P.map((_, i) => Z.reduce((a, z) => a + z[i], 0)),
          most = Math.max(1, ...S) * 1.04;
        return layeredStreams(
          Z,
          ZONES.map(z => z[1]),
          P,
          F,
          v => F.h - 2 - (v / most) * (F.h - 6),
          0.42
        );
      },
    });
    const V = zoneMean(rangePieces(r).g.flat());
    M.below = zoneRows(V) + M.below;
    return M;
  },
});
