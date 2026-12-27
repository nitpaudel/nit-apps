// Training balance: a star of seven rays, one for each of the last seven days. The white circle is his usual day. A ray that stays inside it
// was an easier day, and what goes over it turns gold. So a star that fills the circle is a usual week.

const WEEK_NOW = "#5cc0ff",
  WEEK_USUAL = "#ffd35c";
const loadWeek = d => {
  const L = daysBefore(shiftDay(d, 1), 7)
    .map(x => bandValue(x, dayEffort))
    .filter(v => v != null);
  return L.length < 4 ? null : meanOf(L) * 7;
};
const loadUsual = d => {
  const L = daysBefore(shiftDay(d, 1), 28)
    .map(x => bandValue(x, dayEffort))
    .filter(v => v != null);
  return L.length < 14 ? null : meanOf(L) * 7;
};
const againstWeek = (a, b) => Math.round((a / b - 1) * 100);
const signed = v => (v > 0 ? "+" : "") + v;
// How far a day reaches: the circle is a usual day. Twice as much training is not twice as long, or one hard day would fill the page
const rayReach = q => between(Math.pow(q, 0.72), 0.14, 1.85);
// V: the days, each against a usual day (1 is usual, null: no numbers). size: how wide the picture is, words: under each ray, rings: lines in a ray
function weekStar(V, size, key, rings, words) {
  const c = size / 2,
    R = c / (words ? 2.02 : 1.86), // the circle
    r0 = R * 0.1,
    n = V.length,
    fat = R * 0.33 * Math.sqrt(7 / Math.max(n, 5)),
    at = (a, r, side) => twoDigits(c + Math.sin(a) * r + Math.cos(a) * side) + " " + twoDigits(c - Math.cos(a) * r + Math.sin(a) * side);
  const rays = V.map((q, i) => {
    if (q == null) return "";
    const a = (i / n) * 2 * Math.PI,
      far = rayReach(q),
      l = R * far - r0;
    let g = "";
    for (let k = 1; k <= rings; k++) {
      const s = fat * Math.sqrt(far) * (k / rings),
        last = k === rings;
      g +=
        '<path d="M' +
        at(a, r0, 0) +
        "C" +
        [at(a, r0 + l * 0.25, s * 0.7), at(a, r0 + l * 0.62, s * 1.25), at(a, r0 + l, 0)].join(" ") +
        "C" +
        [at(a, r0 + l * 0.62, -s * 1.25), at(a, r0 + l * 0.25, -s * 0.7), at(a, r0, 0)].join(" ") +
        'Z"' +
        (last
          ? ' fill="url(#' + key + ')" fill-opacity=".14" stroke-width="' + (size > 150 ? 1.75 : 1.4) + '"'
          : ' opacity="' + twoDigits(0.35 + (0.4 * k) / rings) + '"') +
        "/>";
    }
    return (
      '<g data-i="' +
      i +
      '" fill="none" stroke="url(#' +
      key +
      ')" stroke-width="1" stroke-linejoin="round">' +
      g +
      "</g>" +
      (words
        ? '<text class="h-tx" x="' +
          twoDigits(c + Math.sin(a) * (c - 8)) +
          '" y="' +
          twoDigits(c - Math.cos(a) * (c - 8) + 4) +
          '">' +
          words[i] +
          "</text>"
        : "")
    );
  }).join("");
  return (
    '<radialGradient id="' +
    key +
    '" gradientUnits="userSpaceOnUse" cx="' +
    c +
    '" cy="' +
    c +
    '" r="' +
    twoDigits(R * 1.85) +
    '"><stop offset="0" stop-color="#3557ff"/><stop offset=".5" stop-color="' +
    WEEK_NOW +
    '"/><stop offset=".535" stop-color="#b5e0ff"/><stop offset=".56" stop-color="' +
    WEEK_USUAL +
    '"/><stop offset="1" stop-color="#fff2bd"/></radialGradient>' +
    rays +
    '<circle cx="' +
    c +
    '" cy="' +
    c +
    '" r="' +
    twoDigits(R) +
    '" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="' +
    (size > 150 ? 1.25 : 1) +
    '"/>'
  );
}
// the seven days up to d, each against his usual day
const starDays = d => weekUpTo(d);
const againstDay = (days, usual) =>
  days.map(x => {
    const v = bandValue(x, dayEffort);
    return v == null || !usual ? null : v / (usual / 7);
  });
const balanceCard = d => {
  const a = loadWeek(d),
    b = loadUsual(d);
  if (a == null || !b) return "";
  return healthCard(
    "load",
    "Training balance",
    signed(againstWeek(a, b)),
    "%",
    '<div class="h-pair"><p><span>Last 7 days</span><b>' +
      Math.round(a) +
      "</b></p><p><span>Usual</span><b>" +
      Math.round(b) +
      '</b></p></div><div class="h-right">' +
      graphSvg(196, 196, weekStar(againstDay(starDays(d), b), 196, "hsc3", 5)) +
      "</div>"
  );
};
addHealthPage("load", {
  title: "Training balance",
  day(d) {
    const a = loadWeek(d),
      b = loadUsual(d),
      size = Math.min(344, pageGraphWidth()),
      days = starDays(d);
    if (a == null || !b) return { label: "Training balance", value: "Not yet", html: "" };
    healthGlides.loadD = {
      // the ray that points to the finger
      pick(x, y, G) {
        const r = G && G.box ? (G.box.clientWidth - size) / 2 : (pageGraphWidth() - size) / 2,
          t = Math.atan2(x - r - size / 2, size / 2 - y);
        return Math.round((t / (2 * Math.PI)) * 7 + 7) % 7;
      },
      head: i =>
        headOf(dayName(days[i]), Math.round(bandValue(days[i], dayEffort) || 0), "points", [
          "Usual day",
          Math.round(b / 7) + smallUnit("points"),
        ]),
    };
    return {
      label: againstWeek(a, b) < 0 ? "Less than your usual week" : "More than your usual week",
      value: String(Math.abs(againstWeek(a, b))),
      unit: "%",
      html:
        '<div class="h-plot h-whole h-close">' +
        glideBox(
          "loadD",
          '<div class="h-mid-box">' +
            graphSvg(
              size,
              size,
              weekStar(
                againstDay(days, b),
                size,
                "hsp3",
                7,
                days.map(x => DAYS_SHORT[dateOf(x).getDay()])
              )
            ) +
            "</div>"
        ) +
        '<p class="h-keys"><span><i class="ring"></i>Your usual day</span><span><i class="gold"></i>Over it</span></p></div>',
      below: simpleRows([
        ["Last 7 days", Math.round(a) + smallUnit("points")],
        ["Your usual week", Math.round(b) + smallUnit("points")],
        [dayName(d), Math.round(bandValue(d, dayEffort)) + smallUnit("points")],
      ]),
    };
  },
  // Longer times: a star for each week, or for each month with its weeks as rays. A week shows how each day changed the balance
  range(r) {
    // a year asks for the same weeks again and again, so each is counted once
    const once = f => {
        const M = {};
        return (x, d) => (d in M ? M[d] : (M[d] = f(d)));
      },
      now = once(loadWeek),
      usual = once(loadUsual),
      of = (x, d) => (now(x, d) == null || !usual(x, d) ? null : (now(x, d) / usual(x, d) - 1) * 100);
    const show = v => signed(Math.round(v)) + smallUnit("%"),
      beside = ds => {
        const b = bandMean(ds, usual);
        return b == null ? null : ["Usual week", Math.round(b) + smallUnit("points")];
      };
    if (r === "W")
      return measureRange("load", r, {
        of,
        show,
        label: "Average against your usual",
        beside,
        h: 280,
        from: a => Math.min(-20, a - 12),
        to: b => Math.max(20, b + 12),
        markText: v => signed(v) + "%",
        // every day a star, as high over or as low under his usual week as it was
        draw(P, F) {
          const y0 = F.y(0),
            size = Math.min(66, F.w / 5.2);
          return (
            '<path class="h-mid" d="M0 ' +
            twoDigits(y0) +
            "H" +
            F.w +
            '"/>' +
            P.map(
              (p, i) =>
                '<g data-i="' +
                i +
                '"><path d="M' +
                twoDigits(p.x) +
                " " +
                twoDigits(y0) +
                "V" +
                twoDigits(p.y) +
                '" stroke="' +
                (p.v > 0 ? WEEK_USUAL : WEEK_NOW) +
                '" stroke-width="1.25" opacity=".6"/><g transform="translate(' +
                twoDigits(p.x - size / 2) +
                " " +
                twoDigits(p.y - size / 2) +
                ')">' +
                weekStar(againstDay(starDays(p.ds[0]), loadUsual(p.ds[0])), size, F.key + i, 2).replace(/ data-i="\d+"/g, "") +
                "</g></g>"
            ).join("")
          );
        },
      });
    const M = measureRange("load", r, { of, show, label: "Average against your usual", beside, months: "6M Y", draw: () => "" }),
      weeks = r === "M",
      G = weeks ? healthWeeks() : monthPieces(r === "Y" ? 12 : 6).g,
      cols = weeks ? 2 : r === "Y" ? 4 : 3,
      w = pageGraphWidth(),
      cw = w / cols,
      size = Math.min(cw - 4, 168),
      row = size + (weeks ? 40 : 34),
      key = "load" + r,
      L = G.map((ds, i) => {
        const D = ds.filter(x => x <= TODAY && bandDay(x));
        if (!D.length) return null;
        const b = loadUsual(D[D.length - 1]) || loadUsual(newestBandDay()),
          mean = ds2 => {
            const v = bandMean(ds2, dayEffort);
            return v == null || !b ? null : v / (b / 7);
          },
          V = weeks
            ? ds.map(x => mean([x]))
            : [0, 7, 14, 21, 28]
                .map(k => D.slice(k, k + 7))
                .filter(q => q.length > 2)
                .map(mean);
        return { i, V, v: bandMean(D, of), ds: D, all: bandMean(D, dayEffort) };
      }).filter(q => q && q.v != null),
      mid = i => [((i % cols) + 0.5) * cw, Math.floor(i / cols) * row + size / 2],
      name = q => (weeks ? "Week " + (q.i + 1) : pieceName(q.ds, "months"));
    if (!L.length) return M;
    healthGlides[key] = {
      pick: (x, y) =>
        L.reduce((a, q) => {
          const far = i => Math.hypot(mid(i)[0] - x, mid(i)[1] - y);
          return far(q.i) < far(a) ? q.i : a;
        }, L[0].i),
      head: i => {
        const q = L.find(z => z.i === i);
        return headOf(name(q), show(q.v), "", ["A day", Math.round(q.all) + smallUnit("points")]);
      },
    };
    M.html =
      '<div class="h-plot h-whole">' +
      glideBox(
        key,
        graphSvg(
          w,
          Math.ceil(G.length / cols) * row - 10,
          L.map(q => {
            const [x, y] = mid(q.i);
            return (
              '<g data-i="' +
              q.i +
              '"><g transform="translate(' +
              twoDigits(x - size / 2) +
              " " +
              twoDigits(y - size / 2) +
              ')">' +
              weekStar(q.V, size, "hst" + key + q.i, size > 120 ? 5 : 3).replace(/ data-i="\d+"/g, "") +
              '</g><text class="h-tx" x="' +
              twoDigits(x) +
              '" y="' +
              twoDigits(y + size / 2 + 16) +
              '">' +
              (weeks ? name(q) : MONTHS_SHORT[dateOf(q.ds[0]).getMonth()]) +
              "</text></g>"
            );
          }).join("")
        )
      ) +
      "</div>";
    return M;
  },
});
