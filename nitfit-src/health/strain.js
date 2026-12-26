// Strain, behind its circle: the same ring, cut in the three things that made it. Longer times are ridges, one behind the other.

const STRAIN_PARTS = [
  ["workouts", "Workouts", "#ffc53d"],
  ["heart", "Heart, rest of the day", "#ff5a66"],
  ["steps", "Steps", "#3ddc97"],
];
function strainRing(r, size) {
  const P = effortParts(r),
    sum = STRAIN_PARTS.reduce((a, p) => a + P[p[0]], 0) || 1,
    s = strainOf(r),
    t = size * 0.13,
    R = (size - t) / 2,
    c = size / 2,
    C = 2 * Math.PI * R;
  let from = 0;
  const arcs = STRAIN_PARTS.map(p => {
    const part = ((P[p[0]] / sum) * s) / 100,
      a = from;
    from += part;
    return { a, part, col: p[2] };
  }).filter(x => x.part > 0.004);
  return graphSvg(
    size,
    size,
    '<circle cx="' +
      c +
      '" cy="' +
      c +
      '" r="' +
      twoDigits(R) +
      '" fill="none" stroke="#2b2412" stroke-width="' +
      twoDigits(t) +
      '"/>' +
      arcs
        .slice()
        .reverse()
        .map(
          x =>
            '<circle cx="' +
            c +
            '" cy="' +
            c +
            '" r="' +
            twoDigits(R) +
            '" fill="none" stroke="' +
            x.col +
            '" stroke-width="' +
            twoDigits(t) +
            '" stroke-linecap="round" stroke-dasharray="' +
            twoDigits(Math.max(0.1, x.part * C)) +
            " " +
            twoDigits(C) +
            '" transform="rotate(' +
            twoDigits(x.a * 360 - 90) +
            " " +
            c +
            " " +
            c +
            ')"/>'
        )
        .join("")
  );
}
const strainDay = r => strainOf(r);
addHealthPage("strain", {
  title: "Strain",
  day(d) {
    const r = bandDay(d),
      P = effortParts(r),
      own = r.own && r.own.strain,
      left = restLeft(d);
    return {
      label: "Strain",
      value: String(strainOf(r)),
      side: own != null && bandName() && ["In the " + bandName() + " app", own.toFixed(1) + "<q>of</q>" + r.own.strainMax],
      html: '<div class="h-plot h-round">' + strainRing(r, 250) + "</div>",
      below:
        simpleRows(
          STRAIN_PARTS.map(p => ['<span style="color:' + p[2] + '">' + p[1] + "</span>", Math.round(P[p[0]]) + smallUnit("points")])
        ) +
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
          flat.push({ d, v, x, base, y: base - 4 - (v / 100) * (tall - 10) });
          if (most === 7) P.push([x - half, base - 3]);
          P.push([x, base - 4 - (v / 100) * (tall - 10)]);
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
