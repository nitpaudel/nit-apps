// Strain, behind its circle: the same ring, cut in the three things that made it. Longer times are ridges, one behind the other.

const STRAIN_PARTS = [
  ["workouts", "Workouts", "#ffc53d"],
  ["heart", "Heart, rest of the day", "#ff5a66"],
  ["steps", "Steps", "#3ddc97"],
];
// The ring of one day. A day over 100 goes on over its own start, like a second lap. arcs: [from, how much, colour], 1 is once round.
// upTo: how far it has run
function strainRingBody(arcs, size, upTo) {
  const t = size * 0.13,
    R = (size - t) / 2,
    c = size / 2,
    C = 2 * Math.PI * R,
    ring = (from, part, col) =>
      '<circle cx="' +
      c +
      '" cy="' +
      c +
      '" r="' +
      twoDigits(R) +
      '" fill="none" stroke="' +
      col +
      '" stroke-width="' +
      twoDigits(t) +
      '" stroke-linecap="round" stroke-dasharray="' +
      twoDigits(Math.max(0.1, part * C)) +
      " " +
      twoDigits(C) +
      '" transform="rotate(' +
      twoDigits(from * 360 - 90) +
      " " +
      c +
      " " +
      c +
      ')"/>',
    // the pieces between two points of the way, the last one first, so every round end lies over the next piece
    lap = (a, b) =>
      arcs
        .map(x => [Math.max(x[0], a), Math.min(x[0] + x[1], b, upTo), x[2]])
        .filter(x => x[1] > x[0])
        .reverse()
        .map(x => ring(x[0], x[1] - x[0], x[2]))
        .join(""),
    all = Math.min(upTo, arcs.length ? arcs[arcs.length - 1][0] + arcs[arcs.length - 1][1] : 0),
    ahead = (all + 0.016) * 2 * Math.PI; // the shadow lies a little in front of the tip
  return (
    '<circle cx="' +
    c +
    '" cy="' +
    c +
    '" r="' +
    twoDigits(R) +
    '" fill="none" stroke="#2b2412" stroke-width="' +
    twoDigits(t) +
    '"/>' +
    lap(0, 1) +
    (all > 0.95
      ? '<defs><radialGradient id="hrt"><stop offset=".45" stop-opacity=".62"/><stop offset="1" stop-opacity="0"/></radialGradient><clipPath id="hrc"><path clip-rule="evenodd" d="M0 ' +
        c +
        "a" +
        [c, c, 0, 1, 0, size, 0].join(" ") +
        "a" +
        [c, c, 0, 1, 0, -size, 0].join(" ") +
        "M" +
        twoDigits(t) +
        " " +
        c +
        "a" +
        [c - t, c - t, 0, 1, 0, size - 2 * t, 0].map(twoDigits).join(" ") +
        "a" +
        [c - t, c - t, 0, 1, 0, 2 * t - size, 0].map(twoDigits).join(" ") +
        '"/></clipPath></defs><g clip-path="url(#hrc)"><circle cx="' +
        twoDigits(c + Math.sin(ahead) * R) +
        '" cy="' +
        twoDigits(c - Math.cos(ahead) * R) +
        '" r="' +
        twoDigits(t * 0.74) +
        '" fill="url(#hrt)"/></g>'
      : "") +
    lap(1, 9)
  );
}
// what each thing gave to the number of the day, in whole numbers that add up to exactly that number
function strainShares(r) {
  const P = effortParts(r),
    all = strainOf(r),
    sum = STRAIN_PARTS.reduce((a, p) => a + P[p[0]], 0) || 1,
    exact = STRAIN_PARTS.map(p => (P[p[0]] / sum) * all),
    S = exact.map(Math.floor);
  exact
    .map((v, i) => [v - S[i], i])
    .sort((a, b) => b[0] - a[0])
    .slice(0, all - S.reduce((a, v) => a + v, 0))
    .forEach(x => S[x[1]]++);
  return S;
}
function strainRing(r, size) {
  const S = strainShares(r);
  let from = 0;
  const arcs = STRAIN_PARTS.map((p, i) => {
    const part = S[i] / 100,
      a = from;
    from += part;
    return [a, part, p[2]];
  }).filter(x => x[1] > 0.004);
  return (
    '<div class="h-lap" data-size="' +
    size +
    '" data-arcs="' +
    arcs.map(a => a.join(",")).join(";") +
    '">' +
    graphSvg(size, size, strainRingBody(arcs, size, wantsNoMotion() ? 9 : 0.001)) +
    "</div>"
  );
}
// it runs round once, when the page has come to rest
HEALTH_LIVE["h-lap"] = box => {
  const svg = $("svg", box),
    size = +box.dataset.size,
    arcs = box.dataset.arcs.split(";").map(a => a.split(",").map((v, i) => (i < 2 ? +v : v))),
    end = arcs[arcs.length - 1],
    all = end[0] + end[1],
    draw = v => (svg.innerHTML = strainRingBody(arcs, size, v)),
    ms = 700 + 500 * all;
  if (wantsNoMotion() || !(all > 0)) return draw(9);
  let t0 = performance.now() + Math.max(60, 380 - (Date.now() - ($("#page").__slideAt || 0)));
  const step = now => {
    const f = between((now - t0) / ms, 0, 1);
    draw(f < 1 ? Math.max(0.001, all * (1 - Math.pow(1 - f, 3))) : 9);
    if (f < 1 && box.isConnected) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};
const strainDay = r => strainOf(r);
addHealthPage("strain", {
  title: "Strain",
  day(d) {
    const r = bandDay(d),
      S = strainShares(r),
      left = restLeft(d);
    return {
      label: "Strain",
      value: String(strainOf(r)),
      html: '<div class="h-plot h-round">' + strainRing(r, 250) + "</div>",
      below:
        simpleRows(STRAIN_PARTS.map((p, i) => ['<span style="color:' + p[2] + '">' + p[1] + "</span>", S[i]])) +
        simpleRows([left && left.left > 0 && ["Rest left after your workout", left.left + smallUnit(left.left === 1 ? "hour" : "hours")]]),
    };
  },
  range(r) {
    const T = dateOf(TODAY),
      w = pageGraphWidth() - 44,
      days = rangePieces(r).g.flat(),
      R =
        r === "W"
          ? [{ ds: days, name: "" }]
          : r === "M"
            ? healthWeeks().map((q, i) => ({ ds: q, name: "Week " + (i + 1) }))
            : [...Array(r === "Y" ? 12 : 6)].map((_, i, L) => {
                const m = new Date(T.getFullYear(), T.getMonth() - L.length + 1 + i, 1, 12);
                return {
                  ds: [...Array(new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate())].map((_, j) => shiftDay(dstr(m), j)),
                  name: MONTHS_SHORT[m.getMonth()],
                };
              }),
      step = r === "W" ? 0 : r === "M" ? 58 : r === "6M" ? 44 : 27,
      tall = r === "W" ? 220 : r === "Y" ? 62 : 84,
      h = tall + step * (R.length - 1) + 8,
      most = r === "W" || r === "M" ? 7 : 31,
      top = r === "W" ? Math.max(100, ...days.map(d => (d <= TODAY && bandValue(d, strainDay)) || 0)) : 100,
      key = "strain" + r,
      flat = [],
      calm = r === "Y" ? 2 : r === "6M" ? 1 : 0,
      ridge = (q, i) => {
        const base = tall + step * i + 4,
          half = w / most / 2,
          P = [[0, base]];
        q.ds.forEach((d, j) => {
          const v = d <= TODAY ? bandValue(d, strainDay) : null;
          if (v == null) return;
          const x = ((j + 0.5) / most) * w;
          flat.push({ d, v, x, base, y: base - 4 - (v / top) * (tall - 10) });
          if (most === 7) P.push([x - half, base - 3]);
          P.push([x, base - 4 - (v / top) * (tall - 10)]);
        });
        if (calm)
          calmed(
            P.map(p => p[1]),
            calm
          ).forEach((v, k) => {
            if (k) flat[flat.length - P.length + k].y = P[k][1] = v;
          });
        const last = P[P.length - 1][0];
        P.push([Math.min(w, last + half), base]);
        const c = mixColour(
          [
            [0, [150, 92, 20]],
            [1, [255, 216, 100]],
          ],
          (i + 1) / R.length
        );
        return (
          '<linearGradient id="g' +
          key +
          i +
          '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' +
          c +
          '" stop-opacity=".42"/><stop offset="1" stop-color="' +
          c +
          '" stop-opacity="0"/></linearGradient><path d="' +
          smoothLine(P) +
          'Z" fill="#0b0a08"/><path d="' +
          smoothLine(P) +
          'Z" fill="url(#g' +
          key +
          i +
          ')"/>' +
          strokePath(smoothLine(P), c, 'style="stroke-width:1.75"')
        );
      },
      body = R.map(ridge).join("");
    healthGlides[key] = {
      pick: (x, y) => {
        let k = 0,
          best = 1e9;
        flat.forEach((p, i) => {
          const far =
            Math.abs(p.x - x) +
            (y < p.base - tall * 0.75 || y > p.base + 4 ? 400 + Math.abs(p.base - tall / 3 - y) * 3 : Math.abs(p.base - tall / 3 - y));
          if (far < best) ((best = far), (k = i));
        });
        return k;
      },
      head: i => headOf(dayName(flat[i].d), String(flat[i].v)),
    };
    return {
      label: "Average",
      value: String(Math.round(bandMean(days, strainDay) || 0)),
      html:
        '<div class="h-plot h-ridge">' +
        glideBox(
          key,
          graphSvg(
            w,
            h,
            body +
              flat
                .map((p, i) => '<circle class="h-spk" data-i="' + i + '" cx="' + twoDigits(p.x) + '" cy="' + twoDigits(p.y) + '" r="5"/>')
                .join("")
          )
        ) +
        '<div class="h-side">' +
        R.map((q, i) => (q.name ? '<span style="top:' + (tall + step * i) + 'px">' + q.name + "</span>" : "")).join("") +
        "</div>" +
        axisWords(
          most === 7
            ? r === "W"
              ? rangePieces("W").words
              : R[0].ds.map((d, i) => [(i + 0.5) / 7, DAYS_SHORT[dateOf(d).getDay()]])
            : [1, 8, 15, 22, 29].map(n => [(n - 0.5) / 31, String(n)])
        ) +
        "</div>",
      below: pieceRows("strain", r, ds => {
        const v = bandMean(ds, strainDay);
        return v == null ? "" : String(Math.round(v));
      }),
    };
  },
});
