// The Progress tab: what his band sees, in five groups. Every card opens its own page (body/measures.js, body/pages.js).
// All numbers come from bandDay() in body/band.js. Until he has a band they are examples, and every group says so.

const bodyCard = (id, sub, inner) =>
  smallCard("bk-" + BAND_MEASURES[id].c, opensPage("n4b_" + id), CARD_TITLES[id] || BAND_MEASURES[id].t, sub, inner);
const CARD_TITLES = { rest: "Resting heart", breath: "Breathing", breaks: "Breath shifts", temp: "Skin temp" }; // the long names don't fit a small card
const bodyNumber = (v, u) => '<b class="n4-big n4-cc">' + v + unitHtml(u) + "</b>";

// two weeks as a line, his usual range as a soft field behind it
let bodyLineId = 0;
function bodyLine(L, u, o) {
  const V = L.filter(v => v != null),
    a = Math.min(...V, u ? u.lo : Infinity),
    b = Math.max(...V, u ? u.hi : -Infinity),
    d = Math.max(b - a, 0.5),
    Y = v => 58 - ((v - a) / d) * 50,
    P = L.map((v, i) => (v == null ? null : [2 + (i * 134) / (L.length - 1), Y(v)])).filter(Boolean),
    p = smoothPath(P),
    g = "bln" + bodyLineId++;
  return (
    '<svg class="n6-ln" viewBox="0 0 138 64" preserveAspectRatio="none">' +
    (u
      ? '<rect x="0" width="138" y="' +
        Y(u.hi).toFixed(1) +
        '" height="' +
        (Y(u.lo) - Y(u.hi)).toFixed(1) +
        '" rx="3" fill="var(--c)" opacity=".13"/>'
      : "") +
    (o && o.fill
      ? '<defs><linearGradient id="' +
        g +
        '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--c)" stop-opacity=".3"/><stop offset="1" stop-color="var(--c)" stop-opacity="0"/></linearGradient></defs><path d="' +
        p +
        " L" +
        P[P.length - 1][0].toFixed(1) +
        " 64 L" +
        P[0][0].toFixed(1) +
        ' 64 Z" fill="url(#' +
        g +
        ')"/>'
      : "") +
    '<path d="' +
    p +
    '" fill="none" stroke="var(--c)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>'
  );
}
const lastDays = (d, n) => daysBefore(shiftDay(d, 1), n);
const lineOf = (id, d, n, o) =>
  bodyLine(
    lastDays(d, n || 14).map(x => bandValue(x, BAND_MEASURES[id].of)),
    usualOf(id, d),
    o
  );
// the small graphs show the last 7 days, not the calendar week: that way no card stands empty on the first morning of a week
const cardDays = () => lastDays(newestBandDay(), 7);
const cardLetters = () =>
  '<div class="n4-wx">' +
  cardDays()
    .map((d, i) => "<span" + (i === 6 ? ' class="n4-on"' : "") + ">" + "SMTWTFS"[dateOf(d).getDay()] + "</span>")
    .join("") +
  "</div>";
const cardLettersRow = () => '<div class="n4-wk n7-wx">' + cardLetters() + "</div>";
function cardBars(f) {
  const V = cardDays().map(f),
    top = Math.max(1, ...V) * 1.1;
  return (
    '<div class="n4-wk"><div class="n4-wp">' +
    V.map(v => "<i>" + (v ? '<em style="height:' + Math.round((v / top) * 100) + '%"></em>' : "") + "</i>").join("") +
    "</div>" +
    cardLetters() +
    "</div>"
  );
}
const weekOf7 = id => cardBars(x => bandValue(x, BAND_MEASURES[id].of) || 0);
// one soft pill a day, from its lowest to its highest number
function weekSpans(of, a, b) {
  const y = v => between(((v - a) / (b - a)) * 100, 0, 100);
  return (
    '<div class="b-sp">' +
    cardDays()
      .map(d => {
        const v = bandValue(d, of);
        return (
          "<span>" +
          (v
            ? '<i style="bottom:' +
              y(v[0]).toFixed(1) +
              "%;height:" +
              Math.max(7, y(v[1]) - y(v[0])).toFixed(1) +
              '%"' +
              (d === newestBandDay() ? ' class="on"' : "") +
              "></i>"
            : "") +
          "</span>"
        );
      })
      .join("") +
    "</div>" +
    cardLettersRow()
  );
}
const dayAxisRow = '<div class="b-hx"><span>12 AM</span><span>12 PM</span><span></span></div>';

const BODY_CARDS = {
  ready(d) {
    const s = readiness(d);
    return (
      '<a class="n4-card n4-ring bk-ready n4-w2" ' +
      opensPage("n4b_ready") +
      '><b class="n4-ct">Readiness</b>' +
      CARD_ARROW +
      '<div class="n4-rw"><div class="n4-rd">' +
      ringDial(108, 21, s ? s.score / 100 : 0, "bk-ready", true) +
      '</div><div class="n4-rm"><span>' +
      dayWordOf(d) +
      '</span><b class="n4-cc">' +
      (s ? s.score + "<i>/100</i>" : "--") +
      '</b><span class="b-rw">' +
      (s
        ? { High: "Ready for a hard day", Moderate: "A normal day is fine", Low: "Your body wants rest" }[readyWord(s.score)]
        : "Needs a few nights first") +
      "</span></div></div></a>"
    );
  },
  hrv: d => bodyCard("hrv", nightWord(d), bodyNumber(bandDay(d).night.hrv, "ms") + lineOf("hrv", d)),
  rest: d => bodyCard("rest", dayWordOf(d), bodyNumber(bandDay(d).day.rest, "bpm") + lineOf("rest", d)),
  energy(d) {
    const V = bandDay(d).day.energy;
    return bodyCard(
      "energy",
      d === TODAY ? "Now" : dayWordOf(d),
      bodyNumber(V[V.length - 1]) +
        '<div class="b-half">' +
        bodyLine(
          [...Array(48)].map((_, i) => (V[i] == null ? null : V[i])),
          null,
          { fill: 1 }
        ) +
        "</div>" +
        dayAxisRow
    );
  },
  stress(d) {
    const V = bandDay(d).day.stress;
    return bodyCard(
      "stress",
      dayWordOf(d),
      bodyNumber(bandDay(d).day.stressAvg) +
        '<div class="b-st">' +
        [...Array(48)].map((_, i) => (V[i] ? '<i style="height:' + V[i] + '%"></i>' : "<i></i>")).join("") +
        "</div>" +
        dayAxisRow
    );
  },
  sleep(d) {
    const n = bandDay(d).night;
    return (
      '<a class="n4-card n4-w2 n4-scw b-sleepcard bk-sleep" ' +
      opensPage("n4b_sleep") +
      '><b class="n4-ct">Sleep</b>' +
      CARD_ARROW +
      '<span class="n4-cs">' +
      nightWord(d) +
      '</span><div class="n4-scs"><div><span>Asleep</span><b class="n4-cc">' +
      hoursMinutesHtml(n.asleep) +
      "</b></div><div><span>Sleep need</span><b>" +
      hoursMinutesHtml(n.need) +
      "</b></div></div>" +
      nightSteps(n, 21, 11) +
      nightAxis(n) +
      '<div class="b-legend">' +
      ["deep", "rem", "light", "awake"]
        .map(s => '<span><i class="s-' + s + '"></i>' + stageName(s) + "<b>" + plainMinutes(n.min[s]) + "</b></span>")
        .join("") +
      "</div></a>"
    );
  },
  sscore: d =>
    bodyCard(
      "sscore",
      nightWord(d),
      bodyNumber(bandDay(d).night.score) + cardBars(x => Math.max(0, (bandValue(x, BAND_MEASURES.sscore.of) || 0) - 40))
    ),
  bank(d) {
    const ds = lastDays(d, 7),
      got = bandMean(ds, r => r.night.asleep) * 7,
      need = bandMean(ds, r => r.night.need) * 7,
      x = need - got,
      bar = (t, v, c) =>
        "<p><span>" +
        t +
        "</span><b>" +
        Math.round(v / 60) +
        "h</b></p><em><i" +
        c +
        ' style="width:' +
        ((v / Math.max(need, got)) * 100).toFixed(1) +
        '%"></i></em>';
    return smallCard(
      "bk-sleep",
      opensPage("n4b_need"),
      x > 0 ? "Sleep missing" : "Sleep need",
      "Last 7 nights",
      bodyNumber(hoursMinutesHtml(Math.abs(x))) +
        '<div class="b-bank">' +
        bar("Slept", got, "") +
        bar("Needed", need, ' class="q"') +
        "</div>"
    );
  },
  deep: d => bodyCard("deep", nightWord(d), bodyNumber(hoursMinutesHtml(bandDay(d).night.min.deep)) + weekOf7("deep")),
  bed(d) {
    const L = cardDays().map(x => bandDay(x) && bandDay(x).night),
      all = L.filter(Boolean),
      a = Math.min(...all.map(n => n.bed)) - 0.3,
      b = Math.max(...all.map(n => n.up)) + 0.3;
    return bodyCard(
      "bed",
      nightWord(d),
      bodyNumber(clockHtml(bandDay(d).night.bed)) +
        '<div class="b-sp">' +
        L.map(
          (n, i) =>
            "<span>" +
            (n
              ? '<i style="top:' +
                (((n.bed - a) / (b - a)) * 100).toFixed(1) +
                "%;height:" +
                (((n.up - n.bed) / (b - a)) * 100).toFixed(1) +
                '%"' +
                (cardDays()[i] === d ? ' class="on"' : "") +
                "></i>"
              : "") +
            "</span>"
        ).join("") +
        "</div>" +
        cardLettersRow()
    );
  },
  heart(d) {
    const r = bandDay(d),
      V = r.day.heart,
      lo = 40,
      hi = Math.max(104, ...V) + 6,
      P = V.map((v, i) => [(i / 287) * 318, 168 - ((v - lo) / (hi - lo)) * 160]),
      p = smoothPath(P.filter((_, i) => i % 2 === 0)), // every ten minutes is enough for the card
      e = P[(V.length - 1) & ~1][0],
      up = ((r.night.up % 24) / 24) * 318;
    return (
      '<a class="n4-card n4-w2 n4-scw bk-heart" ' +
      opensPage("n4b_heart") +
      '><b class="n4-ct">Heart rate</b>' +
      CARD_ARROW +
      '<span class="n4-cs">' +
      dayWordOf(d) +
      '</span><div class="n4-scs"><div><span>Lowest to highest</span><b class="n4-cc">' +
      spanText(Math.min(...V), Math.max(...V)) +
      "</b></div><div><span>Resting</span><b>" +
      r.day.rest +
      "<small>bpm</small></b></div></div>" +
      '<svg class="n4-scg b-hrg" viewBox="0 0 318 220" preserveAspectRatio="none" width="100%" height="220"><defs><linearGradient id="bhrf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--c)" stop-opacity=".34"/><stop offset="1" stop-color="var(--c)" stop-opacity="0"/></linearGradient></defs>' +
      '<rect x="0" y="0" width="' +
      up.toFixed(1) +
      '" height="192" rx="8" fill="#8fa2ff" opacity=".07"/><text x="' +
      (up / 2).toFixed(1) +
      '" y="17" class="n4-sct" text-anchor="middle">Asleep</text>' +
      '<path d="' +
      p +
      " L" +
      e.toFixed(1) +
      ' 192 L0 192 Z" fill="url(#bhrf)"/><path d="' +
      p +
      '" fill="none" stroke="var(--c)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
      [...Array(25)]
        .map((_, i) =>
          i % 6 === 0
            ? '<line x1="' +
              (1 + (i * 316) / 24).toFixed(1) +
              '" x2="' +
              (1 + (i * 316) / 24).toFixed(1) +
              '" y1="196" y2="203" stroke="rgba(235,235,245,.45)" stroke-width="1" stroke-linecap="round"/>'
            : '<circle cx="' + (1 + (i * 316) / 24).toFixed(1) + '" cy="199.500" r=".9" fill="rgba(235,235,245,.32)"/>'
        )
        .join("") +
      '<text x="0" y="217" class="n4-sct">12 AM</text><text x="80" y="217" class="n4-sct" text-anchor="middle">6 AM</text><text x="159" y="217" class="n4-sct" text-anchor="middle">12 PM</text><text x="238" y="217" class="n4-sct" text-anchor="middle">6 PM</text></svg></a>'
    );
  },
  zmin() {
    const v = thisWeekDays().reduce((a, d) => a + (d > TODAY ? 0 : bandValue(d, r => r.day.zoneMin) || 0), 0),
      f = Math.min(1, v / ZONE_GOAL),
      L = 2 * Math.PI * 42;
    return bodyCard(
      "zmin",
      "This week",
      '<div class="n7-rg"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" class="t"/>' +
        (f > 0.01 ? '<circle cx="50" cy="50" r="42" class="v" stroke-dasharray="' + (L * f).toFixed(1) + " " + L.toFixed(1) + '"/>' : "") +
        "</svg><p><b>" +
        v +
        "</b><span>of " +
        ZONE_GOAL +
        "</span></p></div>"
    );
  },
  zones(d) {
    const Z = bandDay(d).day.zones,
      top = Math.max(5, ...Z);
    return bodyCard(
      "zones",
      dayWordOf(d),
      '<div class="b-zn">' +
        [4, 3, 2, 1, 0]
          .map(
            i =>
              "<p><span>" +
              (i + 1) +
              '</span><em><i class="s-z' +
              (i + 1) +
              '" style="width:' +
              (Z[i] ? Math.max(4, (Z[i] / top) * 100) : 0).toFixed(1) +
              '%"></i></em><b>' +
              (Z[i] ? plainMinutes(Z[i]) : "0m") +
              "</b></p>"
          )
          .join("") +
        "</div>"
    );
  },
  vo2: d =>
    bodyCard(
      "vo2",
      "Latest",
      bodyNumber(round1(bandDay(d).day.vo2)) +
        bodyLine(
          [...Array(13)].map((_, i) => bandMean(lastDays(shiftDay(d, (i - 12) * 14), 7), BAND_MEASURES.vo2.of)),
          null,
          { fill: 1 }
        )
    ),
  alerts() {
    const ds = rangeBuckets(0).month,
      n = ds.reduce((a, d) => a + (bandDay(d) ? bandDay(d).day.alerts.length : 0), 0);
    return smallCard(
      "bk-heart",
      opensPage("n4b_alerts"),
      "Heart alerts",
      "Last 30 days",
      '<b class="n4-big ' +
        (n ? "n4-cc" : "b-none") +
        '">' +
        (n || "None") +
        '</b><div class="b-dots">' +
        ds.map(d => "<i" + (bandDay(d) ? (bandDay(d).day.alerts.length ? ' class="a"' : ' class="y"') : "") + "></i>").join("") +
        "</div>"
    );
  },
  breath: d => bodyCard("breath", nightWord(d), bodyNumber(round1(bandDay(d).night.br), "a min") + lineOf("breath", d)),
  ox: d =>
    bodyCard(
      "ox",
      nightWord(d),
      bodyNumber(round0(bandDay(d).night.ox), "%") +
        weekSpans(r => [Math.min(...r.night.curves.ox), Math.max(...r.night.curves.ox)], 89, 100)
    ),
  breaks(d) {
    return bodyCard(
      "breaks",
      nightWord(d),
      bodyNumber(BAND_MEASURES.breaks.f(bandDay(d).night.breaks)) +
        '<div class="b-lv">' +
        cardDays()
          .map(x => {
            const v = bandValue(x, r => r.night.breaks) || 0;
            return "<span>" + [3, 2, 1].map(i => "<i" + (v >= i ? ' class="y"' : "") + "></i>").join("") + "</span>";
          })
          .join("") +
        "</div>" +
        cardLettersRow()
    );
  },
  temp(d) {
    // two weeks around his own normal, the thin line in the middle
    const V = lastDays(d, 14).map(x => bandValue(x, r => r.night.temp)),
      m = Math.max(0.3, ...V.map(v => Math.abs(v || 0)));
    return bodyCard(
      "temp",
      nightWord(d),
      bodyNumber(signed1(bandDay(d).night.temp), "°C") +
        '<svg class="n6-ln" viewBox="0 0 138 64" preserveAspectRatio="none"><line x1="0" x2="138" y1="33" y2="33" stroke="rgba(235,235,245,.22)" stroke-width="1" vector-effect="non-scaling-stroke"/><path d="' +
        smoothPath(V.map((v, i) => (v == null ? null : [2 + (i * 134) / 13, 33 - (v / m) * 25])).filter(Boolean)) +
        '" fill="none" stroke="var(--c)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>'
    );
  },
  load(d) {
    const L = loadNumbers(d);
    return (
      '<a class="n4-card n4-mini n4-w2 bk-load" ' +
      opensPage("n4b_load") +
      '><b class="n4-ct">Training load</b>' +
      CARD_ARROW +
      '<span class="n4-cs">Last 7 days</span><b class="n4-big n4-cc">' +
      round0(L.wk) +
      "<q>" +
      loadWord(L) +
      "</q></b>" +
      loadLine(L) +
      "</a>"
    );
  },
  steps(d) {
    const H = bandDay(d).day.hours,
      top = Math.max(1, ...H);
    return bodyCard(
      "steps",
      dayWordOf(d),
      bodyNumber(settingNumber(bandDay(d).day.steps)) +
        '<div class="b-st b-h24">' +
        H.map(v => (v ? '<i style="height:' + Math.max(4, (v / top) * 100).toFixed(0) + '%"></i>' : "<i></i>")).join("") +
        "</div>" +
        dayAxisRow
    );
  },
  km: () =>
    bodyCard(
      "km",
      "Last 7 days",
      bodyNumber(
        cardDays()
          .reduce((a, d) => a + (bandValue(d, BAND_MEASURES.km.of) || 0), 0)
          .toFixed(1),
        "km"
      ) + weekOf7("km")
    ),
  kcal(d) {
    // the dim part is what the body burns anyway, the bright part is what he moved
    const L = cardDays().map(x => bandDay(x) && bandDay(x).day),
      top = Math.max(1, ...L.map(x => (x ? x.kcal : 0)));
    return bodyCard(
      "kcal",
      dayWordOf(d),
      bodyNumber(settingNumber(bandDay(d).day.kcal), "kcal") +
        '<div class="b-kc">' +
        L.map(
          x =>
            "<span>" +
            (x
              ? '<i style="height:' +
                ((x.active / top) * 100).toFixed(1) +
                '%"></i><i class="q" style="height:' +
                (((x.kcal - x.active) / top) * 100).toFixed(1) +
                '%"></i>'
              : "") +
            "</span>"
        ).join("") +
        "</div>" +
        cardLettersRow()
    );
  },
  still(d) {
    const r = bandDay(d),
      a = Math.floor(r.night.up % 24),
      H = r.day.hours,
      now = d === TODAY ? new Date().getHours() : 23;
    return bodyCard(
      "still",
      dayWordOf(d),
      bodyNumber(hoursMinutesHtml(r.day.still)) +
        '<div class="b-mv">' +
        H.map((v, h) => '<i class="' + (h < a || h > now ? "z" : v >= 250 ? "y" : "") + '"></i>').join("") +
        "</div>" +
        '<span class="n6-ft">' +
        H.filter(v => v >= 250).length +
        " hours moved</span>"
    );
  },
  workout() {
    const x = bandWorkouts(1)[0];
    if (!x) return "";
    const V = x.w.heart,
      lo = Math.min(...V),
      hi = Math.max(...V, lo + 20),
      p = smoothPath(V.map((v, i) => [2 + (i / Math.max(1, V.length - 1)) * 314, 58 - ((v - lo) / (hi - lo)) * 50]));
    return (
      '<a class="n4-card n4-mini n4-w2 bk-load b-wcard" ' +
      opensPage("n4b_wos") +
      '><b class="n4-ct">Workouts</b>' +
      CARD_ARROW +
      '<span class="n4-cs">' +
      x.w.kind +
      ", " +
      (x.d === TODAY ? "today" : x.d === shiftDay(TODAY, -1) ? "yesterday" : dateLine(x.d)) +
      '</span><div class="b-w3"><b class="n4-big n4-cc">' +
      x.w.min +
      '<small>min</small></b><b class="n4-big">' +
      x.w.avg +
      '<small>bpm</small></b><b class="n4-big">' +
      x.w.kcal +
      '<small>kcal</small></b></div><svg class="n6-ln" viewBox="0 0 318 64" preserveAspectRatio="none"><path d="' +
      p +
      '" fill="none" stroke="var(--c)" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg></a>'
    );
  },
};
const BODY_GROUPS = [
  ["", ["ready", "hrv", "rest", "energy", "stress"]],
  ["Sleep", ["sleep", "sscore", "bank", "deep", "bed"]],
  ["Heart", ["heart", "zmin", "zones", "vo2", "alerts"]],
  ["Breathing", ["breath", "ox", "breaks", "temp"]],
  ["Moving", ["load", "steps", "km", "kcal", "still", "workout"]],
];

function progressTabHtml() {
  const d = newestBandDay(),
    ex = bandIsExample();
  bodyLineId = 0;
  return wrapHomePage(
    "n4body2",
    '<div class="n4-dhead"><h1 class="n4-lt">Progress</h1>' +
      (ex ? '<button class="b-ex" data-a="bandInfo">Example numbers</button>' : "") +
      '</div><div class="n4-dpad b-tab">' +
      (bandDay(d)
        ? BODY_GROUPS.map(
            g =>
              (g[0] ? '<h2 class="b-h">' + g[0] + (ex ? "<span>Example</span>" : "") + "</h2>" : "") +
              '<div class="n4-dg">' +
              g[1].map(c => BODY_CARDS[c](d)).join("") +
              "</div>"
          ).join("")
        : "") +
      '<button class="n4-card b-band" data-a="bandPage"><b class="n4-ct">Your band</b>' +
      CARD_ARROW +
      '<span class="n4-cs">What a Fitbit Air or Garmin CIRQA can fill</span></button></div>'
  );
}
