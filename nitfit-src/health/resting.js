// Resting heart: ripples round one point. They leave the middle at his own beat, so the picture is as quick or as slow as his heart.

const restOf = r => r.day.rest;
function ripples(bpm, size) {
  const beat = 60 / bpm;
  return (
    '<div class="h-rip" style="width:' +
    size +
    "px;height:" +
    size +
    "px;--t:" +
    twoDigits(beat * 4) +
    's">' +
    [0, 1, 2, 3].map(i => '<i style="animation-delay:' + twoDigits(-i * beat) + 's"></i>').join("") +
    '<u style="--t:' +
    twoDigits(beat) +
    's"></u></div>'
  );
}
const restCard = d => {
  const v = bandValue(d, restOf);
  if (v == null) return "";
  return healthCard("rest", "Resting heart", Math.round(v), "bpm", '<div class="h-right">' + ripples(v, CARD_PICTURE) + "</div>");
};
// a range is one round line: further out is a quicker heart, the thin circle is the middle of all days
function restRound(id, r) {
  const P = rangePieces(r),
    size = Math.min(330, pageGraphWidth()),
    c = size / 2,
    V = P.g.map(q => bandMean(q, restOf)),
    keep = V.map((_, i) => i).filter(i => V[i] != null),
    L = calmed(
      keep.map(i => V[i]),
      r === "Y" ? 6 : r === "6M" ? 2 : r === "M" ? 1 : 0
    ),
    mid = meanOf(L),
    far = Math.max(1.2, ...L.map(v => Math.abs(v - mid))),
    R = v => c * 0.62 + ((v - mid) / far) * c * 0.17,
    open = 0.05, // the ring stays open on top, there the oldest and the newest day meet
    ang = i => (open + (1 - 2 * open) * P.xs[keep[i]]) * 2 * Math.PI,
    at = (a, q) => [c + Math.sin(a) * q, c - Math.cos(a) * q],
    Q = L.map((v, i) => at(ang(i), R(v))),
    key = id + r;
  // a smooth round line through all points
  let d = "M" + Q[0].map(twoDigits).join(" ");
  for (let i = 0; i < Q.length - 1; i++) {
    const a = Q[Math.max(0, i - 1)],
      b = Q[i],
      e = Q[i + 1],
      f = Q[Math.min(Q.length - 1, i + 2)];
    d +=
      "C" +
      [b[0] + (e[0] - a[0]) / 6, b[1] + (e[1] - a[1]) / 6, e[0] - (f[0] - b[0]) / 6, e[1] - (f[1] - b[1]) / 6, e[0], e[1]]
        .map(twoDigits)
        .join(" ");
  }
  healthGlides[key] = {
    pick: (x, y) => {
      let a = Math.atan2(x - c, c - y) / 2 / Math.PI;
      if (a < 0) a++;
      let k = 0;
      keep.forEach((_, i) => {
        if (Math.abs(ang(i) / 2 / Math.PI - a) < Math.abs(ang(k) / 2 / Math.PI - a)) k = i;
      });
      return k;
    },
    head: i => headOf(pieceName(P.g[keep[i]], r), beats(V[keep[i]])),
  };
  return (
    '<div class="h-plot h-round">' +
    glideBox(
      key,
      graphSvg(
        size,
        size,
        '<circle cx="' +
          c +
          '" cy="' +
          c +
          '" r="' +
          twoDigits(R(mid)) +
          '" fill="none" stroke="rgba(235,235,245,.22)" stroke-width="1"/><path d="' +
          d +
          "L" +
          at(ang(Q.length - 1), R(mid))
            .map(twoDigits)
            .join(" ") +
          "A" +
          twoDigits(R(mid)) +
          " " +
          twoDigits(R(mid)) +
          " 0 " +
          (ang(Q.length - 1) - ang(0) > Math.PI ? 1 : 0) +
          " 0 " +
          at(ang(0), R(mid)).map(twoDigits).join(" ") +
          'Z" fill="#ff3b57" fill-opacity=".2" fill-rule="evenodd"/>' +
          strokePath(d, "#ff5068") +
          Q.map(
            (q, i) =>
              '<path class="h-spk" data-i="' +
              i +
              '" d="M' +
              at(ang(i), c * 0.3)
                .map(twoDigits)
                .join(" ") +
              "L" +
              at(ang(i), c * 0.86)
                .map(twoDigits)
                .join(" ") +
              '"/>'
          ).join("") +
          P.words
            .map(x => {
              const q = at((open + (1 - 2 * open) * x[0]) * 2 * Math.PI, c - 9);
              return '<text class="h-tx" x="' + twoDigits(q[0]) + '" y="' + twoDigits(q[1] + 4) + '">' + x[1] + "</text>";
            })
            .join("")
      )
    ) +
    "</div>"
  );
}
addHealthPage("rest", {
  title: "Resting heart",
  day(d) {
    const v = bandValue(d, restOf),
      u = usualFor("rest", restOf, d),
      week = daysBefore(shiftDay(d, 1), 7);
    return {
      label: "Beats a minute",
      value: String(Math.round(v)),
      unit: "bpm",
      side: u && ["Usual", beats(u.mid)],
      html: '<div class="h-plot h-round">' + ripples(v, Math.min(300, pageGraphWidth())) + "</div>",
      below: simpleRows([
        bandDay(d).night.hr != null && ["While asleep", beats(bandDay(d).night.hr)],
        ["Average of 7 days", beats(bandMean(week, restOf))],
      ]),
    };
  },
  range(r) {
    return {
      label: "Average",
      value: beats(bandMean(rangePieces(r).g.flat(), restOf)),
      html: restRound("rest", r),
      below: pieceRows("rest", r, ds => {
        const v = bandMean(ds, restOf);
        return v == null ? "" : beats(v);
      }),
    };
  },
});
