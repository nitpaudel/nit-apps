// Naps: a sleep in the daytime has a place of its own, away from the clock of the nights. The day is a field of golden lines, and where he napped
// they sink into the colours of sleep and come back up. The longer the nap, the deeper they go. Longer times have such a dip for each day, and a
// year one for each month. The card is only on Summary on a day with a nap.

const NAP_GOLD = "#ffd884";
const napOf = r => (r.night.nap && r.night.napAt != null ? r.night.nap : 0);
const napTimes = n => minuteClock(n.napAt * 60) + " to " + minuteClock(n.napAt * 60 + n.nap);
// how deep a nap goes, 0 to 1: an hour and a quarter is all the way down
const napDepth = min => (min ? 0.4 + 0.6 * Math.sqrt(between(min / 75, 0, 1)) : 0);
// The field: lines from top to bottom, w wide, h high. count: how many lines, deep: 0 to 1, side: how far it runs over each edge. Every line has
// its own height by a transform, so all of them share one colour that runs from the gold of the day down to the violet of deep sleep. The first
// lines are nearly gone and all of them fade out at both ends (.h-dip), so there is no edge anywhere
function napField(w, h, count, deep, key, side) {
  side = side || 0;
  const big = count > 12,
    full = h * 0.52, // how far the lowest line can sink
    room = h - full * deep - 3,
    whole = w + side * 2,
    points = big ? 26 : 14;
  let lines = "";
  for (let k = 0; k < count; k++) {
    const f = count > 1 ? k / (count - 1) : 1,
      y = big ? h * 0.09 + f * (h * 0.33) + f * f * h * 0.05 : 2 + f * Math.min(room, h * 0.4),
      sink = full * deep * Math.pow(Math.sin((f * Math.PI) / 2), 0.8) * Math.min(1, 0.12 + f * 1.1),
      wide = big ? 0.25 + 0.09 * f : 0.3,
      P = [];
    for (let i = 0; i <= points; i++) {
      const t = (i / points) * 2 - 1,
        q = (t - (big ? 0.02 * Math.sin(k * 0.3) : 0)) / wide;
      P.push([w / 2 + (t * whole) / 2, sink * Math.exp(-0.6 * q * q) + (big ? Math.sin(t * 3.2 + k * 0.2) * 1.5 : 0)]);
    }
    const strong = big ? k % 6 === 1 && k > 1 : k === count - 1;
    lines +=
      '<path transform="translate(0 ' +
      twoDigits(y) +
      ')" d="' +
      smoothRun(P) +
      '" stroke-width="' +
      (strong ? (big ? 1.7 : 1.5) : 0.85) +
      '" opacity="' +
      twoDigits((big ? Math.pow(f, 0.7) : 0.25 + 0.75 * f) * (strong ? 1 : 0.72)) +
      '"/>';
  }
  return (
    "<defs>" +
    upDownColour(key, full, [
      [0, NAP_GOLD],
      [full * 0.12, "#f3cf9a"],
      [full * 0.34, "#62c9f2"],
      [full * 0.66, "#4f86ff"],
      [full, "#9a63ff"],
    ]) +
    '</defs><g fill="none" stroke="url(#' +
    key +
    ')" stroke-linecap="round">' +
    lines +
    "</g>"
  );
}
// a soft line through points that stand close together, in as few letters as there are
function smoothRun(P) {
  let d = "M" + twoDigits(P[0][0]) + " " + twoDigits(P[0][1]);
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i - 1] || P[i],
      b = P[i],
      c = P[i + 1],
      e = P[i + 2] || c;
    d +=
      (i ? "S" : "C" + twoDigits(b[0] + (c[0] - a[0]) / 6) + " " + twoDigits(b[1] + (c[1] - a[1]) / 6) + " ") +
      [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map(twoDigits).join(" ");
  }
  return d;
}
const napClocks = n => threeTimes(...[0, n.nap / 2, n.nap].map(m => minuteClock(n.napAt * 60 + m)));
const napCard = d => {
  const r = bandDay(d);
  if (!napOf(r)) return "";
  const w = cardGraphWidth();
  return healthCard(
    "nap",
    "Nap",
    hoursMinutesHtml(napOf(r)),
    "",
    '<div class="h-in h-dip">' + graphSvg(w, 206, napField(w, 206, 34, napDepth(napOf(r)), "hnc", 16)) + napClocks(r.night) + "</div>"
  );
};
// the naps of some days: how many, and how long together
const napsIn = ds => {
  const L = ds.filter(d => d <= TODAY && bandDay(d) && napOf(bandDay(d)));
  return { L, min: L.reduce((a, d) => a + napOf(bandDay(d)), 0) };
};
const napCount = n => n + (n === 1 ? " nap" : " naps");
const napRow = d =>
  '<button class="n4-li h-li" data-a="healthDay" data-d="' +
  d +
  '" data-k="nap"><div class="n4-m"><b>' +
  dayName(d) +
  "<i>" +
  napTimes(bandDay(d).night) +
  "</i></b></div><em>" +
  hoursMinutesHtml(napOf(bandDay(d))) +
  "</em>" +
  ROW_ARROW +
  "</button>";
const napRows = L => (L.length ? '<div class="n4-list h-rows h-under">' + L.map(napRow).join("") + "</div>" : "");
addHealthPage("nap", {
  title: "Naps",
  day(d) {
    const n = bandDay(d).night,
      m = napOf(bandDay(d)),
      w = pageGraphWidth(),
      before = napsIn(daysBefore(d, 28)),
      field = graphSvg(w, m ? 300 : 170, napField(w, 300, 44, napDepth(m), "hnp", 16));
    // the finger reads the clock and how long he was asleep by then
    if (m)
      healthGlides.napD = {
        xs: [...Array(m + 1)].map((_, i) => i / m),
        head: i => headOf(minuteClock(n.napAt * 60 + i), hoursMinutesHtml(i)),
      };
    return {
      label: m ? napTimes(n) : dayName(d),
      value: m ? hoursMinutesHtml(m) : "No nap",
      html: '<div class="h-plot h-whole h-dip">' + (m ? glideBox("napD", field) + napClocks(n) : field) + "</div>",
      below:
        simpleRows([
          m && n.asleep != null && ["Together with the night", hoursMinutesHtml(n.asleep + m)],
          before.L.length && ["Your usual nap", hoursMinutesHtml(before.min / before.L.length)],
        ]) + napRows(before.L.slice().reverse().slice(0, 6)),
    };
  },
  // a dip for every day with a nap. On the other days the lines stay level
  range(r) {
    const long = r === "6M" || r === "Y",
      G = (long ? monthPieces(r === "Y" ? 12 : 6) : rangePieces(r)).g,
      all = napsIn(G.flat()),
      beside = ds => {
        const N = napsIn(ds);
        return N.L.length ? ["Naps", String(N.L.length)] : null;
      },
      M = measureCells("nap", r, {
        of: x => napOf(x),
        show: v => (v ? hoursMinutesHtml(v) : "No nap"),
        cells: { W: 74, M: 44, "6M": 104, Y: 76 },
        cell(ds, v, w, h, key) {
          const N = napsIn(ds);
          return napField(w, h, 6, napDepth(N.L.length ? N.min / (long ? N.L.length : 1) : 0), key);
        },
      }),
      G2 = healthGlides["nap" + r];
    if (G2)
      G2.head = i => {
        const N = napsIn(G[i]);
        return headOf(pieceName(G[i], long ? "months" : r), N.min ? hoursMinutesHtml(N.min) : "No nap", "", long ? beside(G[i]) : null);
      };
    return Object.assign(M, {
      label: napCount(all.L.length),
      value: all.L.length ? hoursMinutesHtml(all.min) : "No nap",
      side: all.L.length > 1 ? ["Usual nap", hoursMinutesHtml(all.min / all.L.length)] : null,
      below: long
        ? pieceRows(
            "nap",
            r,
            ds => (napsIn(ds).min ? hoursMinutesHtml(napsIn(ds).min) : ""),
            ds => napCount(napsIn(ds).L.length)
          ).replace("h-rows", "h-rows h-under")
        : napRows(all.L.slice().reverse()),
    });
  },
});
// the row on the page of Bedtimes that opens the naps of the same time
ACT.napPage = el => {
  const r = el.dataset.r;
  openHealthSpan(el, r, r === "D" ? { day: PAGE.day || newestBandDay() } : { per: PAGE.per, at: PAGE.at });
};
const napLink = (r, ds) => {
  const N = napsIn(ds);
  return N.L.length
    ? '<button class="n4-li h-li" data-a="napPage" data-k="nap" data-r="' +
        r +
        '"><div class="n4-m"><b>' +
        (r === "D" ? "Nap" : napCount(N.L.length)) +
        "</b></div><em>" +
        hoursMinutesHtml(N.min) +
        "</em>" +
        ROW_ARROW +
        "</button>"
    : "";
};
// more rows at the end of a list
const rowsWith = (list, more) =>
  !more ? list : list ? list.replace(/<\/div>$/, more + "</div>") : '<div class="n4-list h-rows">' + more + "</div>";
