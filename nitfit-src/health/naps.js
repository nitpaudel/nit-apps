// Naps: a sleep in the daytime has a place of its own, away from the clock of the nights. The sun goes over his day from morning to evening, and
// it stands where he napped. Every ray is one minute, so a long nap is a sun with many rays. Longer times have a sun for each day, and a year one
// for each month. The card is only on Summary on a day with a nap.

const NAP_GOLD = "#ffcf66",
  NAP_FROM = 6, // the sun comes up and goes down at these hours in the picture
  NAP_TO = 20;
const napOf = r => (r.night.nap && r.night.napAt != null ? r.night.nap : 0);
const napTimes = n => minuteClock(n.napAt * 60) + " to " + minuteClock(n.napAt * 60 + n.nap);
// the sun itself. n: how many rays, r: its size without them, long: how long a ray is
function napSun(x, y, n, r, long, key) {
  let d = "";
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * Math.PI,
      far = r * 1.42 + long * (i % 2 ? 0.62 : 1);
    d +=
      "M" +
      [x + Math.sin(a) * r * 1.42, y - Math.cos(a) * r * 1.42].map(twoDigits).join(" ") +
      "L" +
      [x + Math.sin(a) * far, y - Math.cos(a) * far].map(twoDigits).join(" ");
  }
  return (
    '<radialGradient id="' +
    key +
    '" gradientUnits="userSpaceOnUse" cx="' +
    twoDigits(x) +
    '" cy="' +
    twoDigits(y) +
    '" r="' +
    twoDigits(r * 1.42 + long) +
    '"><stop offset="0" stop-color="#fff3c4"/><stop offset=".45" stop-color="' +
    NAP_GOLD +
    '"/><stop offset="1" stop-color="' +
    NAP_GOLD +
    '" stop-opacity=".25"/></radialGradient><circle cx="' +
    twoDigits(x) +
    '" cy="' +
    twoDigits(y) +
    '" r="' +
    twoDigits(r) +
    '" fill="#ffe08f"/><path d="' +
    d +
    '" stroke="url(#' +
    key +
    ')" stroke-width="' +
    (r > 9 ? 1.6 : 1.2) +
    '" stroke-linecap="round" fill="none"/>'
  );
}
// the way of the sun over his day, and the sun where the nap was
function napSky(n, w, h, key) {
  const base = h - 1,
    big = h > 180,
    r = big ? 21 : 12,
    long = big ? 36 : 20,
    high = h - (r * 1.42 + long + 4), // how high the way goes
    at = f => [w / 2 - Math.cos(Math.PI * f) * (w / 2 - 1), base - Math.sin(Math.PI * f) * high],
    way = (a, b, k) => [...Array(k + 1)].map((_, i) => at(a + ((b - a) * i) / k)),
    part = hour => between((hour - NAP_FROM) / (NAP_TO - NAP_FROM), 0.06, 0.94),
    all = way(0, 1, 40);
  let nap = "";
  if (n) {
    const p = at(part(n.napAt + n.nap / 120)),
      free = r * 1.42 + long + 5; // the way stops before the rays
    nap = napSun(p[0], p[1], n.nap, r, long, key + "s");
    all.forEach(q => (q.off = Math.hypot(q[0] - p[0], q[1] - p[1]) < free));
  }
  const runs = [[]];
  all.forEach(q => (q.off ? runs.push([]) : runs[runs.length - 1].push(q)));
  return (
    "<defs>" +
    upDownColour(key, h, [
      [h - high, NAP_GOLD, 0.16],
      [h, NAP_GOLD, 0],
    ]) +
    '</defs><path d="' +
    areaUnder(all, base) +
    '" fill="url(#' +
    key +
    ')"/><path d="' +
    runs
      .filter(q => q.length > 1)
      .map(q => smoothLine(q))
      .join("") +
    '" fill="none" stroke="rgba(255,224,160,.5)" stroke-width="1.25" stroke-linecap="round" stroke-dasharray="1 5"/>' +
    nap
  );
}
const NAP_HOURS = () =>
  threeTimes(...[NAP_FROM, (NAP_FROM + NAP_TO) / 2, NAP_TO].map(h => hourClock(h)[0].replace(":00", "") + " " + hourClock(h)[1]));
const napCard = d => {
  const r = bandDay(d);
  if (!napOf(r)) return "";
  const w = cardGraphWidth();
  return healthCard(
    "nap",
    "Nap",
    hoursMinutesHtml(napOf(r)),
    "",
    '<p class="h-two">' +
      napTimes(r.night) +
      '</p><div class="h-in h-sun">' +
      graphSvg(w, 126, napSky(r.night, w, 126, "hnc")) +
      NAP_HOURS() +
      "</div>"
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
      before = napsIn(daysBefore(d, 28));
    return {
      label: m ? napTimes(n) : dayName(d),
      value: m ? hoursMinutesHtml(m) : "No nap",
      html:
        '<div class="h-plot h-whole">' +
        graphSvg(w, 230, napSky(m ? n : null, w, 230, "hnp")) +
        NAP_HOURS() +
        (m ? '<p class="h-each">One ray is one minute</p>' : "") +
        "</div>",
      below:
        simpleRows([
          m && n.asleep != null && ["Together with the night", hoursMinutesHtml(n.asleep + m)],
          before.L.length && ["Your usual nap", hoursMinutesHtml(before.min / before.L.length)],
        ]) + napRows(before.L.slice().reverse().slice(0, 6)),
    };
  },
  // a sun for every day with a nap. The other days are only a small ring
  range(r) {
    const long = r === "6M" || r === "Y",
      G = (long ? monthPieces(r === "Y" ? 12 : 6) : rangePieces(r)).g,
      all = napsIn(G.flat()),
      each = long ? 10 : 1, // minutes in a ray
      beside = ds => {
        const N = napsIn(ds);
        return N.L.length ? ["Naps", String(N.L.length)] : null;
      },
      M = measureCells("nap", r, {
        of: x => napOf(x),
        show: v => (v ? hoursMinutesHtml(v) : "No nap"),
        cells: { W: 74, M: 44, "6M": 104, Y: 76 },
        cell(ds, v, w, h, key) {
          const N = napsIn(ds),
            s = Math.min(w, h) / 2;
          return N.min
            ? napSun(w / 2, h / 2, Math.max(4, Math.round(N.min / each)), s * 0.3, s * 0.5, key)
            : '<circle cx="' +
                twoDigits(w / 2) +
                '" cy="' +
                twoDigits(h / 2) +
                '" r="' +
                twoDigits(s * 0.16) +
                '" fill="none" stroke="rgba(235,235,245,.3)"/>';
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
      html: M.html.replace(
        /<\/div>$/,
        all.L.length ? '<p class="h-each">One ray is ' + (each === 1 ? "one minute" : each + " minutes") + "</p></div>" : "</div>"
      ),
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
