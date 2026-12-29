// Strain, behind its circle: a day climbs in fine lines towards the level of that day. Longer times are ridges, one behind the other.

const STRAIN_PARTS = [
  ["workouts", "Workout"],
  ["heart", "Heart, rest of day"],
  ["steps", "Steps"],
  ["stress", "Stress"],
];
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
// How the strain of a day grew: what it had reached after every five minutes, up to the last number of the band
function strainGrows(r) {
  const D = r.day,
    W = D.workouts || [],
    top = D.maxHeart || 196,
    P = effortParts(r),
    all = dayEffort(r),
    lifts = W.filter(w => w.kind === "Strength"),
    liftMin = lifts.reduce((a, w) => a + w.min, 0),
    lifting = P.workouts - W.reduce((a, w) => a + zoneEffort(w.zones), 0),
    H = D.heart,
    Q = D.quarters || (D.hours || []).flatMap(v => [v / 4, v / 4, v / 4, v / 4]),
    S = stressEfforts(r),
    weight = b => (b < top * 0.5 ? 0 : ZONE_WEIGHT[Math.min(4, Math.floor((b / top) * 10 - 5 + 1e-9))]),
    clock = new Date(),
    now = H ? H.length : r.date === TODAY ? Math.ceil((clock.getHours() * 60 + clock.getMinutes()) / 5) : 288;
  // lifting that the band didn't notice stands where the sets are in his log
  const own = {};
  if (!lifts.length)
    setsDone(r).forEach(x => {
      const t = new Date(x.ts || r.date + "T12:00"),
        i = Math.min(now - 1, Math.floor((t.getHours() * 60 + t.getMinutes()) / 5));
      own[i] = (own[i] || 0) + setEffort(x);
    });
  let sum = 0;
  const L = [...Array(Math.min(288, now))].map((_, i) => {
    const w = W.find(x => (i + 1) * 5 > x.at && i * 5 < x.at + x.min);
    if (w) {
      const from = Math.max(w.at, i * 5),
        min = Math.min(w.at + w.min, i * 5 + 5) - from;
      sum += w.heart
        ? w.heart.slice(Math.round(from - w.at), Math.round(from - w.at + min)).reduce((a, b) => a + weight(b), 0)
        : (zoneEffort(w.zones) * min) / w.min;
      if (w.kind === "Strength") sum += (lifting * min) / liftMin;
    } else if (H) sum += weight(H[i]) * 5;
    sum += (own[i] || 0) + (((Q[Math.floor(i / 3)] || 0) / 1000) * 1.3) / 3 + (S[Math.floor(i / 6)] || 0) / 6;
    return sum;
  });
  return L.map(v => strainScale(sum ? (v / sum) * all : 0)); // it ends exactly on the number of the day
}
// The day climbs in fine lines, and one thin line lies across at the level of the day. What stands over it is red
function strainClimb(r, level, w, h) {
  const V = strainGrows(r),
    all = strainOf(r),
    most = Math.max(100, all + 4),
    y = v => h - (v / most) * (h - 10),
    n = 120,
    top = level == null ? 1e9 : level;
  let under = "",
    over = "";
  for (let i = 0; i < n; i++) {
    const at = Math.round((i / n) * 288),
      v = V[at],
      x = twoDigits(((i + 0.5) / n) * w);
    if (v == null) break;
    if (v < 0.6) continue;
    under += "M" + x + " " + h + "V" + twoDigits(y(Math.min(v, top)));
    if (v > top + 0.5) over += "M" + x + " " + twoDigits(y(top) - 1) + "V" + twoDigits(y(v));
  }
  const yl = level == null ? 0 : y(level);
  return (
    graphSvg(
      w,
      h,
      "<defs>" +
        upDownColour("hslin", h, [
          [y(most), "#f6b93b"],
          [y(43), "#e8a531", 0.8],
          [h, "#7a5a1c", 0.25],
        ]) +
        '<linearGradient id="hslev" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/></linearGradient></defs>' +
        '<path class="h-hair" d="M0 ' +
        (h - 0.5) +
        "H" +
        w +
        '"/><g stroke-width="1.5" stroke-linecap="round"><path d="' +
        under +
        '" stroke="url(#hslin)"/><path d="' +
        over +
        '" stroke="#ff5a4d"/></g>' +
        (level == null ? "" : '<rect y="' + twoDigits(yl - 0.6) + '" width="' + w + '" height="1.2" fill="url(#hslev)"/>')
    ) +
    (level == null
      ? ""
      : '<span class="h-level" style="top:' +
        twoDigits(yl - 25) +
        'px">' +
        (r.date === TODAY ? "Today's level" : "Level") +
        " <b>" +
        level +
        "</b></span>")
  );
}
const strainDay = r => strainOf(r);
addHealthPage("strain", {
  title: "Strain",
  day(d) {
    const r = bandDay(d),
      S = strainShares(r),
      all = strainOf(r),
      level = strainLevel(d),
      w = pageGraphWidth(),
      V = strainGrows(r);
    healthGlides.strainD = {
      xs: V.map((_, i) => (i + 0.5) / 288),
      head: i => headOf(minuteClock(i * 5), String(Math.round(V[i])), "", level == null ? null : ["Level", level]),
    };
    return {
      label: "Strain",
      value: String(all),
      side:
        level == null
          ? null
          : all > level
            ? ["Over by", '<span class="h-over">' + (all - level) + "</span>"]
            : [d === TODAY ? "Left today" : "Under by", String(level - all)],
      html: '<div class="h-plot h-whole">' + glideBox("strainD", strainClimb(r, level, w, 330)) + axisWords(DAY_WORDS) + "</div>",
      below:
        '<div class="h-gave">' + STRAIN_PARTS.map((p, i) => "<div><b>" + S[i] + "</b><span>" + p[1] + "</span></div>").join("") + "</div>",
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
