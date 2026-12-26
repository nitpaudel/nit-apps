// Recovery, behind its circle: streams that flow together. Each stream is one thing from the night, as wide as what it gave.

const FLOWS = {
  hrv: ["HRV", "#7df0c8", v => Math.round(v) + smallUnit("ms")],
  rest: ["Resting heart", "#ff6478", v => beats(v)],
  sleep: ["Last night", "#7d8bff", v => hoursMinutesHtml(v)],
  sleep3: ["Last 3 nights", "#56c5ff", v => hoursMinutesHtml(v)],
  load: ["Training, 7 days", "#ffd35c", v => Math.round(v) + smallUnit("points")],
  stress: ["Stress yesterday", "#c58bff", v => String(Math.round(v))],
};
// their names under a week, a month or a year
const FLOW_SHORT = { hrv: "HRV", rest: "Resting heart", sleep: "The night", sleep3: "3 nights", load: "Training", stress: "Stress" };
// a number with its small unit, as plain words for inside an SVG
const plainWords = t => t.replace(/<[^>]+>/g, "").replace(/(\d)([a-z]{2,})/, "$1 $2");
function flowGraph(S, w, h, key) {
  const L = S.parts,
    total = L.reduce((a, x) => a + x.p * x.part.w, 0),
    full = h * 0.5, // how thick all streams are together
    row = h / L.length,
    x0 = w * 0.37,
    x1 = w * 0.84;
  let y = (h - full) / 2;
  return (
    L.map((x, i) => {
      const t = Math.max(1.5, ((x.p * x.part.w) / total) * full),
        from = row * (i + 0.5),
        a = from - t / 2,
        b = from + t / 2,
        c = y,
        e = y + t - 1.2,
        col = FLOWS[x.part.id][1],
        k = key + i;
      y += t;
      return (
        '<linearGradient id="' +
        k +
        '" gradientUnits="userSpaceOnUse" x1="' +
        twoDigits(x0) +
        '" y1="0" x2="' +
        w +
        '" y2="0"><stop offset="0" stop-color="' +
        col +
        '" stop-opacity="0"/><stop offset=".3" stop-color="' +
        col +
        '" stop-opacity=".55"/><stop offset=".72" stop-color="' +
        col +
        '" stop-opacity=".95"/><stop offset="1" stop-color="' +
        col +
        '" stop-opacity=".95"/></linearGradient><path fill="url(#' +
        k +
        ')" d="M' +
        [x0, a].map(twoDigits).join(" ") +
        "C" +
        [x0 + (x1 - x0) * 0.6, a, x0 + (x1 - x0) * 0.4, c, x1, c].map(twoDigits).join(" ") +
        "H" +
        w +
        "V" +
        twoDigits(e) +
        "H" +
        twoDigits(x1) +
        "C" +
        [x0 + (x1 - x0) * 0.4, e, x0 + (x1 - x0) * 0.6, b, x0, b].map(twoDigits).join(" ") +
        'Z"/>'
      );
    }).join("") +
    L.map(
      (x, i) =>
        '<text class="h-tl" x="0" y="' +
        twoDigits(row * (i + 0.5) - 2) +
        '">' +
        FLOWS[x.part.id][0] +
        '</text><text class="h-tl h-ts" x="0" y="' +
        twoDigits(row * (i + 0.5) + 16) +
        '">' +
        plainWords(FLOWS[x.part.id][2](x.v)) +
        "</text>"
    ).join("")
  );
}
// how many of the day's points came from one part
const readyShare = id => (r, d) => {
  const S = readiness(d);
  if (!S) return null;
  const x = S.parts.find(q => q.part.id === id);
  return x ? (x.p * x.part.w) / S.parts.reduce((a, q) => a + q.part.w, 0) : 0;
};
// the same streams, running on through the days. Together they are as high as the score
function riverGraph(P, F) {
  const Z = READY_PARTS.map(p =>
      calmed(
        P.map(q => bandMean(q.ds, readyShare(p.id)) || 0),
        F.r === "W" ? 0 : 1
      )
    ).reverse(),
    ids = READY_PARTS.map(p => p.id).reverse(),
    edge = k => P.map((q, i) => [q.x, F.y(Z.slice(0, k).reduce((a, z) => a + z[i], 0))]);
  return Z.map((z, k) => {
    if (Math.max(...z) < 0.4) return "";
    const top = edge(k + 1).map(q => [q[0], q[1] + 2]), // a little dark between two streams
      low = edge(k).reverse(),
      col = FLOWS[ids[k]][1],
      g = F.key + k;
    const side = (id, from, to) =>
      '<linearGradient id="' +
      id +
      '" gradientUnits="userSpaceOnUse" x1="0" x2="' +
      F.w +
      '" y1="0" y2="0"><stop offset="0" stop-color="' +
      col +
      '" stop-opacity="' +
      from +
      '"/><stop offset="1" stop-color="' +
      col +
      '" stop-opacity="' +
      to +
      '"/></linearGradient>';
    return (
      side(g, 0.04, 0.24) +
      side(g + "l", 0.4, 1) +
      '<path fill="url(#' +
      g +
      ')" d="' +
      smoothLine(top) +
      "L" +
      smoothLine(low).slice(1) +
      'Z"/>' +
      strokePath(smoothLine(top), "url(#" + g + "l)", 'style="stroke-width:1.75"')
    );
  }).join("");
}
// Six numbers of the night beside his usual ones. The soft band is where they mostly are; a stem grows up or down from the middle as far
// as last night was from it. L: [name, colour, { text, far: how many usual steps away }]
function usualStems(L, w) {
  const h = 132,
    mid = h / 2,
    step = 21, // one usual step
    s = w / L.length;
  return (
    '<div class="h-stems">' +
    graphSvg(
      w,
      h,
      '<defs><radialGradient id="hus"><stop offset="0" stop-color="#fff" stop-opacity=".13"/><stop offset=".55" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><rect x="-6" y="' +
        (mid - step * 1.9) +
        '" width="' +
        (w + 12) +
        '" height="' +
        step * 3.8 +
        '" rx="10" fill="url(#hus)"/><path class="h-hair" d="M-6 ' +
        mid +
        "H" +
        (w + 6) +
        '"/>' +
        L.map((x, i) => {
          const far = between(x[2].far, -2.7, 2.7) * step;
          return (
            '<path d="M' +
            twoDigits(s * (i + 0.5)) +
            " " +
            mid +
            "v" +
            twoDigits(-far || 0.1) +
            '" stroke="' +
            x[1] +
            '" stroke-width="6" stroke-linecap="round"/>'
          );
        }).join("")
    ) +
    "<div>" +
    L.map(x => '<p><span style="color:' + x[1] + '">' + x[0] + "</span><b>" + x[2].text + "</b></p>").join("") +
    "</div></div>"
  );
}
const readyScore = (r, d) => {
  const s = readiness(d);
  return s ? s.score : null;
};
addHealthPage("ready", {
  title: "Recovery",
  day(d) {
    const S = readiness(d),
      w = pageGraphWidth(),
      R = bandDay(d);
    if (!S) return { label: dayName(d), value: "Not yet", html: "", below: "" };
    const usual = (id, of, f) => {
      const v = bandValue(d, of),
        u = v == null ? null : usualFor(id, of, d);
      return u && { text: f(v), far: (v - u.mid) / u.sd };
    };
    return {
      label: "Recovery",
      value: String(S.score),
      html: '<div class="h-plot h-whole">' + graphSvg(w, 66 * S.parts.length, flowGraph(S, w, 66 * S.parts.length, "hfl")) + "</div>",
      below:
        '<div class="n4-card h-box"><span class="h-label">Last night against your usual</span>' +
        usualStems(
          [
            ["HRV", "#7df0c8", usual("hrv", hrvOf, v => Math.round(v))],
            ["Heart", "#ff6478", usual("rest", restOf, v => Math.round(v))],
            ["Asleep", "#7d8bff", usual("asleep", hoursAsleep, v => plainMinutes(v))],
            ["Breath", "#a9e6d2", usual("c-breath", breathOf, v => v.toFixed(1))],
            ["Oxygen", "#4cc3ff", usual("c-ox", oxOf, v => Math.round(v) + "%")],
            ["Skin", "#ff9a6b", usual("c-temp", tempOf, heatText)],
          ].filter(x => x[2]),
          w - 32
        ) +
        "</div>",
    };
  },
  range: r => {
    const M = measureRange("ready", r, {
        of: readyScore,
        show: v => String(Math.round(v)),
        from: 0,
        to: 100,
        edge: true,
        calm: true,
        months: "Y",
        h: 270,
        draw: riverGraph,
      }),
      days = rangePieces(r).g.flat();
    M.below =
      '<div class="h-sides h-kinds h-six">' +
      READY_PARTS.filter(p => bandMean(days, readyShare(p.id)))
        .map(p => '<span style="color:' + FLOWS[p.id][1] + '">' + FLOW_SHORT[p.id] + "</span>")
        .join("") +
      "</div>" +
      M.below;
    return M;
  },
});
