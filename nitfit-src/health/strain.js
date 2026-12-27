// Strain, behind its circle: the same ring, cut in the three things that made it. Longer times are ridges, one behind the other.

const STRAIN_PARTS = [
  ["workouts", "Workouts", "#ffc53d"],
  ["heart", "Heart, rest of the day", "#ff5a66"],
  ["steps", "Steps", "#3ddc97"],
];
// where the light of each piece starts and ends
const STRAIN_LIGHT = [
  [
    [226, 150, 22],
    [255, 214, 92],
  ],
  [
    [222, 44, 74],
    [255, 122, 130],
  ],
  [
    [18, 176, 114],
    [104, 240, 180],
  ],
];
// The ring of one day, as thick as the one on Home. Each piece gets brighter as it goes and lies over the next one with a soft shadow. A day over
// 100 goes on over its own start, like a second lap. arcs: [from, how much, which part], 1 is once round. upTo: how far it has run.
// It is drawn on a canvas: running round costs the phone nothing that way
function drawStrainRing(cv, arcs, size, upTo) {
  const q = Math.min(upTo < 9 ? 2 : 3, devicePixelRatio || 1), // while it runs a little less fine, nobody can see it
    g = cv.getContext("2d"),
    t = size * 0.192,
    R = (size - t) / 2,
    c = size / 2,
    turn = f => f * 2 * Math.PI - Math.PI / 2,
    at = f => [c + Math.cos(turn(f)) * R, c + Math.sin(turn(f)) * R],
    end = arcs.length ? arcs[arcs.length - 1][0] + arcs[arcs.length - 1][1] : 0,
    all = Math.min(upTo, end);
  if (cv.width !== Math.round(size * q)) cv.width = cv.height = Math.round(size * q);
  g.setTransform(q, 0, 0, q, 0, 0);
  g.clearRect(0, 0, size, size);
  g.lineWidth = t;
  g.lineCap = "butt";
  g.strokeStyle = "#2a2213";
  g.beginPath();
  g.arc(c, c, R, 0, 2 * Math.PI);
  g.stroke();
  const inRing = f => {
      g.save();
      g.beginPath();
      g.arc(c, c, R + t / 2, 0, 2 * Math.PI);
      g.arc(c, c, R - t / 2, 0, 2 * Math.PI, true);
      g.clip();
      f();
      g.restore();
    },
    cap = (f, colour) => {
      g.fillStyle = colour;
      g.beginPath();
      g.arc(at(f)[0], at(f)[1], t / 2, 0, 2 * Math.PI);
      g.fill();
    },
    piece = (a, b, x) => {
      const [from, to] = STRAIN_LIGHT[x[2]].map(q => "rgb(" + q + ")"),
        long = Math.max(x[1], 0.05),
        tone = f =>
          mixColour(
            [0, 1].map(i => [i, STRAIN_LIGHT[x[2]][i]]),
            between((f - x[0]) / long, 0, 1)
          );
      let paint = to;
      if (g.createConicGradient) {
        paint = g.createConicGradient(turn(x[0]), c, c);
        paint.addColorStop(0, from);
        paint.addColorStop(Math.min(long, 1), to);
      }
      if (b > 0.03)
        inRing(() => {
          const [px, py] = at(b + 0.02),
            sh = g.createRadialGradient(px, py, t * 0.3, px, py, t * 0.72);
          sh.addColorStop(0, "rgba(0,0,0,.42)");
          sh.addColorStop(1, "rgba(0,0,0,0)");
          g.fillStyle = sh;
          g.fillRect(px - t, py - t, 2 * t, 2 * t);
        });
      if (a <= x[0] + 1e-6) cap(a, tone(a));
      g.strokeStyle = paint;
      g.beginPath();
      g.arc(c, c, R, turn(a), turn(b));
      g.stroke();
      cap(b, tone(b));
    },
    lap = (from, to) =>
      arcs
        .map(x => [Math.max(x[0], from), Math.min(x[0] + x[1], to, all), x])
        .filter(x => x[1] > x[0])
        .reverse() // the last one first, so every round end lies over the next piece
        .forEach(x => piece(...x));
  lap(0, 1);
  lap(1, 9);
  // the small arrow on its tip, as on Home
  if (all < 0.04) return;
  g.save();
  g.translate(...at(all));
  g.rotate(all * 2 * Math.PI);
  g.scale(t / 19, t / 19);
  g.strokeStyle = "#000";
  g.lineWidth = 1.65;
  g.lineCap = g.lineJoin = "round";
  g.beginPath();
  g.moveTo(-4.4, 0);
  g.lineTo(3.2, 0);
  g.moveTo(0.2, -3.4);
  g.lineTo(3.6, 0);
  g.lineTo(0.2, 3.4);
  g.stroke();
  g.restore();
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
  // a piece that is shorter than the ring is thick would lie under its neighbour, so it borrows a little length from the longest one
  const L = strainShares(r)
      .map((v, i) => ({ part: v / 100, i }))
      .filter(x => x.part > 0.004),
    longest = L.reduce((a, x) => (x.part > a.part ? x : a), { part: 0 });
  L.forEach(x => {
    const lend = Math.min(0.1 - x.part, longest.part - 0.2);
    if (x === longest || lend <= 0) return;
    x.part += lend;
    longest.part -= lend;
  });
  let from = 0;
  const arcs = L.map(x => {
    const a = from;
    from += x.part;
    return [a, x.part, x.i];
  });
  return (
    '<div class="h-lap" data-size="' +
    size +
    '" data-arcs="' +
    arcs.map(a => a.join(",")).join(";") +
    '" style="width:' +
    size +
    "px;height:" +
    size +
    'px"><canvas></canvas></div>'
  );
}
// it runs round once, when the page has come to rest
HEALTH_LIVE["h-lap"] = box => {
  const cv = $("canvas", box),
    size = +box.dataset.size,
    arcs = box.dataset.arcs ? box.dataset.arcs.split(";").map(a => a.split(",").map(Number)) : [],
    end = arcs[arcs.length - 1],
    all = end ? end[0] + end[1] : 0,
    draw = v => drawStrainRing(cv, arcs, size, v),
    ms = 700 + 500 * all;
  if (wantsNoMotion() || !(all > 0)) return draw(9);
  draw(0);
  const t0 = performance.now() + Math.max(60, 400 - (Date.now() - ($("#page").__slideAt || 0)));
  const step = now => {
    const f = between((now - t0) / ms, 0, 1);
    if (f > 0) draw(f < 1 ? all * (1 - Math.pow(1 - f, 3)) : 9);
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
      html: '<div class="h-plot h-round">' + strainRing(r, 256) + "</div>",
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
