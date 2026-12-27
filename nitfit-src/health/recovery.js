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
const riverGraph = (P, F) =>
  layeredStreams(
    READY_PARTS.map(p =>
      calmed(
        P.map(q => bandMean(q.ds, readyShare(p.id)) || 0),
        F.r === "W" ? 0 : 1
      )
    ).reverse(),
    READY_PARTS.map(p => FLOWS[p.id][1]).reverse(),
    P,
    F,
    F.y
  );
// Last night against his usual nights: one soft hill for each number. The hill is where his last four weeks were, high where most of them
// lay; the bright line on it is last night. To the right is more, to the left less. L: [name, colour, text, last night, the nights before]
function usualHills(L, w, key) {
  const row = 66,
    x0 = w * 0.36,
    span = w - x0,
    h = row * L.length;
  return graphSvg(
    w,
    h,
    L.map((q, i) => {
      const [name, colour, text, v, before] = q,
        mid = meanOf(before),
        sd = Math.sqrt(meanOf(before.map(b => (b - mid) * (b - mid)))) || 1,
        z = before.map(b => (b - mid) / sd),
        N = 48,
        far = 3.1,
        high = f => z.reduce((a, b) => a + Math.exp(-Math.pow((f - b) / 0.55, 2) / 2), 0),
        H = [...Array(N + 1)].map((_, k) => high(-far + (2 * far * k) / N)),
        most = Math.max(...H),
        base = row * (i + 1) - 14,
        X = f => x0 + ((f + far) / (2 * far)) * span,
        y = c => base - (c / most) * (row - 26),
        P = H.map((c, k) => [X(-far + (2 * far * k) / N), y(c)]),
        at = between((v - mid) / sd, -far + 0.15, far - 0.15),
        k = key + i,
        x = twoDigits(X(at));
      return (
        '<linearGradient id="' +
        k +
        '" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="' +
        (base - row + 26) +
        '" y2="' +
        base +
        '"><stop offset="0" stop-color="' +
        colour +
        '" stop-opacity=".5"/><stop offset="1" stop-color="' +
        colour +
        '" stop-opacity="0"/></linearGradient><linearGradient id="' +
        k +
        'l" gradientUnits="userSpaceOnUse" y1="0" y2="0" x1="' +
        twoDigits(x0) +
        '" x2="' +
        w +
        '">' +
        [0, 0.2, 0.5, 0.8, 1]
          .map((f, j) => '<stop offset="' + f + '" stop-color="' + colour + '" stop-opacity="' + [0, 0.35, 0.8, 0.35, 0][j] + '"/>')
          .join("") +
        '</linearGradient><path d="' +
        smoothLine(P) +
        "L" +
        w +
        " " +
        base +
        "L" +
        twoDigits(x0) +
        " " +
        base +
        'Z" fill="url(#' +
        k +
        ')"/>' +
        strokePath(smoothLine(P), "url(#" + k + "l)", 'style="stroke-width:1.5"') +
        '<path d="M' +
        x +
        " " +
        twoDigits(base) +
        "V" +
        twoDigits(Math.min(base - 12, y(high(at)) - 5)) +
        '" stroke="' +
        mixColour(
          [
            [0, hexParts(colour)],
            [1, [255, 255, 255]],
          ],
          0.45
        ) +
        '" stroke-width="3" stroke-linecap="round"/><text class="h-tl" x="0" y="' +
        (base - 22) +
        '">' +
        name +
        '</text><text class="h-tl h-ts" x="0" y="' +
        (base - 4) +
        '">' +
        text +
        "</text>"
      );
    }).join("")
  );
}
const hexParts = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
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
    const usual = (name, colour, of, f) => {
        const v = bandValue(d, of),
          L = daysBefore(d, 28)
            .map(x => bandValue(x, of))
            .filter(x => x != null);
        return v == null || L.length < 7 ? null : [name, colour, plainWords(f(v)), v, L];
      },
      hills = [
        usual("HRV", FLOWS.hrv[1], hrvOf, v => Math.round(v) + smallUnit("ms")),
        usual("Resting heart", FLOWS.rest[1], restOf, beats),
        usual("Asleep", FLOWS.sleep[1], hoursAsleep, hoursMinutesHtml),
        usual("Breathing", "#a9e6d2", breathOf, v => v.toFixed(1) + " a minute"),
        usual("Blood oxygen", "#4cc3ff", oxOf, v => Math.round(v) + "%"),
        usual("Skin", "#ff9a6b", tempOf, v => heatText(v) + "°C"),
      ].filter(Boolean);
    return {
      label: "Recovery",
      value: String(S.score),
      html: '<div class="h-plot h-whole">' + graphSvg(w, 66 * S.parts.length, flowGraph(S, w, 66 * S.parts.length, "hfl")) + "</div>",
      below: hills.length
        ? '<div class="h-usuals"><div class="h-duo"><b>Last night</b><span>Less<i></i>Usual<i></i>More</span></div>' +
          usualHills(hills, w, "huh") +
          "</div>"
        : "",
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
