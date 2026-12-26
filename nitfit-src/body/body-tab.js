// The Body tab: what his band sees, on one page he scrolls through. Three circles on top (sleep, recovery, strain), then four parts:
// Today, Sleep, Heart and Training. Every card opens its own page (body/measures.js, body/pages.js).
// All numbers come from bandDay() in body/band.js. A card whose number the band doesn't send is not there.

const CARD_TITLES = { rest: "Resting heart", breath: "Breathing", breaks: "Breath shifts", temp: "Skin temp", ox: "Blood oxygen" }; // the long names don't fit a small card
const bodyCard = (id, sub, inner) =>
  smallCard("bk-" + BAND_MEASURES[id].c, opensPage("n4b_" + id), CARD_TITLES[id] || BAND_MEASURES[id].t, sub, inner);
const wideCard = (c, page, title, sub, inner) =>
  '<a class="n4-card n4-w2 b-w bk-' +
  c +
  '" ' +
  opensPage("n4b_" + page) +
  '><b class="n4-ct">' +
  title +
  "</b>" +
  CARD_ARROW +
  (sub ? '<span class="n4-cs">' + sub + "</span>" : "") +
  inner +
  "</a>";
const bodyNumber = (v, u) => '<b class="n4-big n4-cc">' + v + unitHtml(u) + "</b>";
// two numbers next to each other: [name, number], the first one in the colour of the card
const twoNumbers = (a, b) =>
  '<div class="n4-scs"><div><span>' +
  a[0] +
  '</span><b class="n4-cc">' +
  a[1] +
  "</b></div>" +
  (b && b[1] != null ? "<div><span>" + b[0] + "</span><b>" + b[1] + "</b></div>" : "") +
  "</div>";

// ---------- Small graphs ----------
// Thin bars are one drawing with whole screen dots, so every bar on the page is exactly as wide as the next one. V: the numbers,
// o: { w: how wide the card is inside, h: how high, bar: how thick, top: the number that reaches the top, cls(i): a class for bar i,
//      lo: [where bar i starts], or mid: true for bars that go up or down from the middle }
let loneCard = false; // true while a small card without a neighbour is drawn: it takes the whole row
const insideCard = wide => (wide || loneCard ? screenWidth() - 72 : (screenWidth() - 50) / 2 - 32);
const barStep = (w, n) => {
  const q = Math.min(3, window.devicePixelRatio || 2);
  return Math.floor((w / n) * q) / q;
};
function thinBars(V, o) {
  const n = V.length,
    P = barStep(o.w, n),
    b = toDots(o.bar),
    H = o.h || 46,
    lines = {},
    y = v => H - (v / o.top) * H;
  V.forEach((v, i) => {
    if (v == null || (!v && !o.lo)) return;
    let a, z;
    if (o.mid) {
      a = H / 2;
      z = H / 2 - (v / o.top) * (H / 2);
      if (Math.abs(a - z) < b) z = a + (v < 0 ? b : -b);
    } else {
      a = o.lo ? y(o.lo[i]) : H;
      z = Math.min(y(v), a - b); // never flatter than a dot
    }
    // the round ends stay inside the bar
    const s = a > z ? 1 : -1,
      c = o.cls ? o.cls(i) || "" : "";
    lines[c] =
      (lines[c] || "") +
      "M" +
      (Math.round((i * P + P / 2) * 3) / 3).toFixed(2) +
      " " +
      (a - (s * b) / 2).toFixed(1) +
      "V" +
      (z + (s * b) / 2).toFixed(1);
  });
  const W = (P * n).toFixed(2);
  return (
    '<svg class="b-bars" width="' +
    W +
    '" height="' +
    H +
    '" viewBox="0 0 ' +
    W +
    " " +
    H +
    '" stroke-width="' +
    b +
    '">' +
    (o.mid ? '<line x1="0" x2="' + W + '" y1="' + H / 2 + '" y2="' + H / 2 + '" class="mid"/>' : "") +
    Object.keys(lines)
      .map(c => '<path class="' + c + '" d="' + lines[c] + '"/>')
      .join("") +
    "</svg>"
  );
}
// the small graphs show the last 7 days, not the calendar week: that way no card stands empty on the first morning of a week
const cardDays = () => lastDays(newestBandDay(), 7);
const lastDays = (d, n) => daysBefore(shiftDay(d, 1), n);
const cardLetters = wide =>
  '<div class="b-lt" style="grid-template-columns:repeat(7,' +
  barStep(insideCard(wide), 7).toFixed(3) +
  'px)">' +
  cardDays()
    .map((d, i) => "<span" + (i === 6 ? ' class="on"' : "") + ">" + "SMTWTFS"[dateOf(d).getDay()] + "</span>")
    .join("") +
  "</div>";
const todayBright = i => (i === 6 ? "" : "q");
const dayAxisRow = '<div class="b-hx"><span>12 AM</span><span>12 PM</span><span></span></div>';

// two weeks as a line, his usual range as a soft field behind it
function bodyLine(L, u, o) {
  const V = L.filter(v => v != null),
    a = Math.min(...V, u ? u.lo : Infinity),
    b = Math.max(...V, u ? u.hi : -Infinity),
    d = Math.max(b - a, 0.5),
    Y = v => 58 - ((v - a) / d) * 50,
    P = L.map((v, i) => (v == null ? null : [2 + (i * 134) / (L.length - 1), Y(v)])).filter(Boolean);
  if (!P.length) return '<svg class="n6-ln" viewBox="0 0 138 64"></svg>';
  const p = smoothPath(P);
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
      ? '<defs><linearGradient id="bf-' +
        o.fill +
        '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--c)" stop-opacity=".3"/><stop offset="1" stop-color="var(--c)" stop-opacity="0"/></linearGradient></defs><path d="' +
        p +
        " L" +
        P[P.length - 1][0].toFixed(1) +
        " 64 L" +
        P[0][0].toFixed(1) +
        ' 64 Z" fill="url(#bf-' +
        o.fill +
        ')"/>'
      : "") +
    '<path d="' +
    p +
    '" fill="none" stroke="var(--c)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>'
  );
}
const lineOf = (id, d) =>
  bodyLine(
    lastDays(d, 14).map(x => bandValue(x, BAND_MEASURES[id].of)),
    usualOf(id, d)
  );
// where one number stands in his normal: the soft part is normal, the mark is last night
const normalScale = x => {
  const w = (x.hi - x.lo) * 1.9,
    a = x.id === "ox" ? 100 - w : x.lo - (x.hi - x.lo) * 0.45, // oxygen ends at 100
    p = v => (between((v - a) / w, 0.03, 0.97) * 100).toFixed(1);
  return { lo: p(x.lo), hi: x.id === "ox" ? 100 : p(x.hi), v: p(x.v) };
};

// a line with his normal lit on it, and a mark where last night was
const normalLine = (x, f) => {
  const p = normalScale(x);
  return (
    '<div class="b-norm"><i style="left:' +
    p.lo +
    "%;right:" +
    (100 - p.hi).toFixed(1) +
    '%"></i><b style="left:' +
    p.v +
    '%"></b></div><p class="b-normx"><span style="left:' +
    p.lo +
    '%">' +
    f(x.lo) +
    "</span><span" +
    (p.hi === 100 ? ' class="end"' : "") +
    ' style="left:' +
    p.hi +
    '%">' +
    f(x.hi) +
    "</span></p>"
  );
};

// ---------- The top: three circles ----------
let bodyStill = false; // true while numbers are swapped in place: nothing moves then
function topCircles(d) {
  const r = bandDay(d),
    s = readiness(d),
    k = Math.min(1.12, (screenWidth() - 40) / 350),
    one = (id, c, size, v, name, word) =>
      '<a class="b-c bk-' +
      c +
      '" ' +
      opensPage("n4b_" + id) +
      '><span class="b-cr">' +
      ringDial(Math.round(size * k), size > 100 ? 12 : 9.5, (v || 0) / 100, "bk-" + c, false, bodyStill) +
      "<b>" +
      (v == null ? "--" : v) +
      "</b></span><b>" +
      name +
      "</b><span>" +
      word +
      "</span></a>",
    sl = sleepScore(r, d),
    st = strainOf(r);
  return (
    '<div class="b-top">' +
    one("sscore", "sleep", 96, sl, "Sleep", sleepWord(sl)) +
    one(
      "ready",
      "ready",
      128,
      s && s.score,
      "Recovery",
      s ? { High: "Ready", Normal: "All right", Low: "Tired" }[readyWord(s.score)] : "Learning"
    ) +
    one("strain", "load", 96, st, "Strain", strainWord(st)) +
    "</div>" +
    '<p class="b-line">' +
    dayLine(d, s, st) +
    '</p><p class="b-foot"><span>' +
    (sleepScoreIsOwn(r) ? "All three are NitFit's own numbers" : "Recovery and strain are NitFit's own") +
    "</span><span>Updated " +
    minuteClock((bandSource().at() - new Date(new Date().setHours(0, 0, 0, 0))) / 60000) +
    "</span></p>"
  );
}
// one plain sentence for the day
function dayLine(d, s, st) {
  const g = strainGoal(d);
  if (!s) return "NitFit needs a week of nights to know your normal.";
  if (d !== TODAY) return "Today starts here when your night is over.";
  if (st > g[1]) return "You did more today than your recovery asked for. Take the evening easy.";
  if (st >= g[0]) return "You did what fits your recovery today. More is a bonus, not a must.";
  return s.score >= 65
    ? "You are ready for a hard workout today."
    : s.score >= 40
      ? "A normal workout fits today. Leave the records for another day."
      : "Your body wants rest today. A walk is enough.";
}

// ---------- The cards ----------
// each one: { has(record, day): is its number there, html(day) }
const has = of => r => {
  const v = of(r);
  return v != null && v !== false;
};
const BODY_CARDS = {
  // ----- Today
  check: {
    has: (r, d) => bodyCheck(d).length > 1,
    html(d) {
      const L = bodyCheck(d),
        far = L.filter(x => x.off);
      return wideCard(
        "ready",
        "check",
        "Body check",
        nightWord(d),
        '<b class="n4-big">' +
          checkTitle(L) +
          '</b><div class="b-chk" style="grid-template-columns:repeat(' +
          L.length +
          ',1fr)">' +
          L.map(x => {
            const M = BAND_MEASURES[x.id],
              p = normalScale(x);
            return (
              '<div class="bk-' +
              M.c +
              (x.off ? " o" : "") +
              '"><em><i style="bottom:' +
              p.lo +
              "%;top:" +
              (100 - p.hi).toFixed(1) +
              '%"></i><u style="bottom:' +
              p.v +
              '%"></u></em><b>' +
              M.f(x.v) +
              "</b><span>" +
              CHECK_NAMES[x.id].replace("Resting heart", "Resting").replace("Skin temp", "Skin") +
              "</span></div>"
            );
          }).join("") +
          "</div>" +
          (far.length
            ? '<p class="b-tx">' +
              far.map(x => CHECK_NAMES[x.id] + " is " + (x.off > 0 ? "above" : "under") + " your normal").join(". ") +
              ".</p>"
            : "")
      );
    },
  },
  energy: {
    has: has(r => r.day.energy),
    html(d) {
      const V = bandDay(d).day.energy;
      return bodyCard(
        "energy",
        d === TODAY ? "Now" : dayWordOf(d),
        bodyNumber(V[V.length - 1]) +
          '<div class="b-half">' +
          bodyLine(
            [...Array(48)].map((_, i) => (V[i] == null ? null : V[i])),
            null,
            { fill: "energy" }
          ) +
          "</div>" +
          dayAxisRow
      );
    },
  },
  stress: {
    has: has(r => r.day.stressAvg),
    html(d) {
      const S = bandDay(d).day.stress || [],
        V = [...Array(24)].map((_, h) => {
          const L = [S[h * 2], S[h * 2 + 1]].filter(Boolean);
          return L.length ? meanOf(L) : null;
        });
      return bodyCard(
        "stress",
        dayWordOf(d),
        bodyNumber(bandDay(d).day.stressAvg) +
          thinBars(V, { w: insideCard(), bar: 3, top: 100, cls: i => "lv" + (V[i] > 75 ? 4 : V[i] > 50 ? 3 : V[i] > 25 ? 2 : 1) }) +
          dayAxisRow
      );
    },
  },
  steps: {
    has: has(r => r.day.steps),
    html(d) {
      const D = bandDay(d).day,
        H = D.hours;
      return wideCard(
        "steps",
        "steps",
        "Steps",
        "",
        twoNumbers([dayWordOf(d), settingNumber(D.steps)], ["Distance", fx(D.km, v => v.toFixed(1) + "<small>km</small>")]) +
          (H
            ? thinBars(
                H.map(v => v || null),
                { w: insideCard(1), h: 60, bar: 6, top: Math.max(1, ...H) }
              ) + '<div class="b-hx b-hx4"><span>12 AM</span><span>6 AM</span><span>12 PM</span><span>6 PM</span></div>'
            : thinBars(
                cardDays().map(x => bandValue(x, r => r.day.steps)),
                {
                  w: insideCard(1),
                  h: 60,
                  bar: 6,
                  top: Math.max(...cardDays().map(x => bandValue(x, r => r.day.steps) || 1)),
                  cls: todayBright,
                }
              ) + cardLetters(1))
      );
    },
  },
  kcal: {
    has: has(r => r.day.kcal),
    html(d) {
      // the dim part is what the body burns anyway, the bright part on top is what he moved
      const L = cardDays().map(x => (bandDay(x) || { day: {} }).day),
        top = Math.max(1, ...L.map(x => x.kcal || 0)),
        o = { w: insideCard(), bar: 6, top };
      return bodyCard(
        "kcal",
        dayWordOf(d),
        bodyNumber(settingNumber(bandDay(d).day.kcal), "kcal") +
          '<div class="b-over">' +
          thinBars(
            L.map(x => x.kcal || null),
            o
          ) +
          thinBars(
            L.map(x => (x.kcal ? x.kcal - (x.active || 0) : null)),
            Object.assign({ cls: () => "dk" }, o)
          ) +
          "</div>" +
          cardLetters()
      );
    },
  },
  still: {
    has: has(r => r.day.still),
    html(d) {
      const r = bandDay(d),
        a = Math.floor(r.night.up % 24),
        H = r.day.hours || [],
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
  },
  own: {
    // what the band's company worked out itself, exactly as it sends it
    has: has(r => r.own && r.own.recovery != null),
    html(d) {
      const o = bandDay(d).own;
      return wideCard(
        "app",
        "ready",
        bandName() ? bandName() + "'s own scores" : "Your band's own scores",
        "Shown as the band sends them, apart from NitFit's",
        '<div class="n4-scs">' +
          ["recovery", "strain"]
            .filter(k => o[k] != null)
            .map(k => "<div><span>" + OWN_NAMES[k][0] + "</span><b>" + OWN_NAMES[k][1](o[k], o) + "</b></div>")
            .join("") +
          "</div>"
      );
    },
  },
  // ----- Sleep
  sleep: {
    has: has(r => r.night.asleep),
    html(d) {
      const r = bandDay(d),
        n = r.night;
      return wideCard(
        "sleep",
        "sleep",
        nightWord(d),
        "",
        twoNumbers(["Asleep", hoursMinutesHtml(n.asleep)], ["You needed", hoursMinutesHtml(needOf(r))]) +
          (n.seg ? nightSteps(n, 21, 11) + nightAxis(n) : plainNight(n, 34)) +
          (n.min
            ? '<div class="b-legend">' +
              ["deep", "rem", "light", "awake"]
                .map(s => '<span><i class="s-' + s + '"></i>' + stageName(s) + "<b>" + plainMinutes(n.min[s]) + "</b></span>")
                .join("") +
              "</div>"
            : "")
      );
    },
  },
  tonight: {
    has: has(r => r.night.asleep),
    html(d) {
      const T = tonight(d),
        B = T.by,
        P = B
          ? [
              ["Normal night", B.base, "n1"],
              ["Sleep missing", B.debt, "n2"],
              ["Hard day", B.strain, "n3"],
            ]
          : [["Your need", T.need, "n1"]];
      return wideCard(
        "sleep",
        "need",
        "Tonight",
        "",
        twoNumbers(["Be in bed at", clockHtml(T.bed)], ["You need", hoursMinutesHtml(T.need)]) +
          '<div class="b-need">' +
          P.map(p => (p[1] ? '<i class="s-' + p[2] + '" style="flex:' + p[1] + '"></i>' : "")).join("") +
          "</div>" +
          (B
            ? '<div class="b-legend b-l3">' +
              P.map(
                (p, i) => '<span><i class="s-' + p[2] + '"></i>' + p[0] + "<b>" + (i ? "+" : "") + plainMinutes(p[1]) + "</b></span>"
              ).join("") +
              "</div>"
            : "")
      );
    },
  },
  debt: {
    has: has(r => r.night.asleep),
    html() {
      const V = cardDays().map(x => bandValue(x, r => r.night.asleep - needOf(r))),
        x = V.reduce((a, v) => a + (v || 0), 0);
      return smallCard(
        "bk-sleep",
        opensPage("n4b_debt"),
        x < 0 ? "Sleep missing" : "Extra sleep",
        "Last 7 nights",
        bodyNumber(hoursMinutesHtml(Math.abs(x))) +
          thinBars(V, {
            w: insideCard(),
            bar: 6,
            mid: true,
            top: Math.max(30, ...V.map(v => Math.abs(v || 0))),
            cls: i => (V[i] < 0 ? "" : "q"),
          }) +
          cardLetters()
      );
    },
  },
  bed: {
    has: has(r => r.night.up),
    html(d) {
      const L = cardDays().map(x => (bandDay(x) || {}).night),
        all = L.filter(Boolean),
        a = Math.min(...all.map(n => n.bed)) - 0.2,
        b = Math.max(...all.map(n => n.up)) + 0.2;
      return bodyCard(
        "bed",
        nightWord(d),
        bodyNumber(clockHtml(bandDay(d).night.bed)) +
          thinBars(
            L.map(n => (n ? b - n.bed : null)),
            { w: insideCard(), bar: 6, top: b - a, lo: L.map(n => (n ? b - n.up : 0)), cls: todayBright }
          ) +
          cardLetters()
      );
    },
  },
  night: {
    // the smaller numbers of the night, each with its place between bad and good
    has: has(r => r.night.asleep),
    html(d) {
      const r = bandDay(d),
        n = r.night,
        R = rhythmOf(d),
        row = (id, name, v, text, f) =>
          v == null
            ? ""
            : "<a " +
              opensPage("n4b_" + id) +
              "><span>" +
              name +
              '</span><em><i style="width:' +
              (between(f, 0.04, 1) * 100).toFixed(1) +
              '%"></i></em><b>' +
              text +
              "</b>" +
              ROW_ARROW +
              "</a>",
        eff = asleepPart(r),
        m = n.min || {},
        part = s => (m[s] == null ? null : (m[s] / n.asleep) * 100);
      return (
        '<div class="n4-card n4-w2 b-w b-rows bk-sleep">' +
        row("eff", "Asleep in bed", eff, round0(eff) + "<small>%</small>", (eff - 60) / 40) +
        row("rhythm", "Same hours", R, R + "<small>%</small>", (R - 40) / 60) +
        row("deep", "Deep sleep", part("deep"), round0(part("deep")) + "<small>%</small>", part("deep") / 35).replace(
          "<a ",
          '<a class="bk-deep" '
        ) +
        row("rem", "REM sleep", part("rem"), round0(part("rem")) + "<small>%</small>", part("rem") / 35).replace(
          "<a ",
          '<a class="bk-rem" '
        ) +
        row("wakes", "Woke up", n.wakes, n.wakes + "<small>x</small>", n.wakes / 10).replace("<a ", '<a class="bk-awake" ') +
        (n.nap ? row("sleep", "Nap", n.nap, n.nap + "<small>min</small>", n.nap / 90) : "") +
        "</div>"
      );
    },
  },
  // ----- Heart
  heart: {
    has: has(r => r.day.heart || r.day.heartAvg),
    html(d) {
      const r = bandDay(d),
        V = r.day.heart;
      if (!V)
        // only the average and the top: no line of the day
        return wideCard(
          "heart",
          "heart",
          "Heart rate",
          dayWordOf(d),
          twoNumbers(["Average", r.day.heartAvg + "<small>bpm</small>"], ["Highest", r.day.heartTop + "<small>bpm</small>"]) +
            thinBars(
              cardDays().map(x =>
                fx(
                  bandValue(x, q => q.day.heartTop),
                  v => v - 40
                )
              ),
              {
                w: insideCard(1),
                h: 60,
                bar: 8,
                top: Math.max(...cardDays().map(x => bandValue(x, q => q.day.heartTop) || 41)) - 40,
                lo: cardDays().map(x => (bandValue(x, q => q.day.heartAvg) || 40) - 40),
                cls: todayBright,
              }
            ) +
            cardLetters(1)
        );
      const lo = 40,
        hi = Math.max(104, ...V) + 6,
        P = V.map((v, i) => [(i / 287) * 318, 150 - ((v - lo) / (hi - lo)) * 142]),
        p = smoothPath(P.filter((_, i) => i % 2 === 0)), // every ten minutes is enough for the card
        e = P[(V.length - 1) & ~1][0],
        up = ((r.night.up % 24) / 24) * 318;
      return wideCard(
        "heart",
        "heart",
        "Heart rate",
        dayWordOf(d),
        twoNumbers(
          ["Lowest to highest", spanText(Math.min(...V), Math.max(...V))],
          ["Resting", fx(r.day.rest, v => v + "<small>bpm</small>")]
        ) +
          '<svg class="b-hrg" viewBox="0 0 318 176" preserveAspectRatio="none"><defs><linearGradient id="bhrf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--c)" stop-opacity=".34"/><stop offset="1" stop-color="var(--c)" stop-opacity="0"/></linearGradient></defs>' +
          '<rect x="0" y="0" width="' +
          up.toFixed(1) +
          '" height="174" rx="8" fill="#8fa2ff" opacity=".075"/><path d="' +
          p +
          " L" +
          e.toFixed(1) +
          ' 174 L0 174 Z" fill="url(#bhrf)"/><path d="' +
          p +
          '" fill="none" stroke="var(--c)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg><span class="b-zz" style="width:' +
          ((up / 318) * 100).toFixed(1) +
          '%">Asleep</span><div class="b-hx b-hx4"><span>12 AM</span><span>6 AM</span><span>12 PM</span><span>6 PM</span></div>'
      );
    },
  },
  hrv: { has: has(r => r.night.hrv), html: d => bodyCard("hrv", nightWord(d), bodyNumber(bandDay(d).night.hrv, "ms") + lineOf("hrv", d)) },
  rest: {
    has: has(r => r.day.rest),
    html: d => bodyCard("rest", dayWordOf(d), bodyNumber(bandDay(d).day.rest, "bpm") + lineOf("rest", d)),
  },
  zones: {
    has: has(r => r.day.zones),
    html(d) {
      const ds = cardDays().filter(x => bandDay(x)),
        Z = [0, 1, 2, 3, 4].map(i => ds.reduce((a, x) => a + bandDay(x).day.zones[i], 0)),
        top = Math.max(1, ...Z),
        max = bandDay(d).day.maxHeart;
      return wideCard(
        "zones",
        "zones",
        "Heart zones",
        "Last 7 days",
        '<div class="b-zn">' +
          Z.map(
            (v, i) =>
              "<div><b>" +
              (v ? plainMinutes(v) : "0m") +
              '</b><em><i class="s-z' +
              (i + 1) +
              (v ? "" : " no") +
              '" style="height:' +
              Math.max(v ? 7 : 3, (v / top) * 100).toFixed(1) +
              '%"></i></em><span>Zone ' +
              (i + 1) +
              "</span><small>" +
              Math.round(max * (0.5 + i * 0.1)) +
              "+</small></div>"
          ).join("") +
          "</div>"
      );
    },
  },
  breath: {
    has: has(r => r.night.br),
    html(d) {
      const x = bodyCheck(d).find(q => q.id === "breath");
      return bodyCard(
        "breath",
        nightWord(d),
        bodyNumber(round1(bandDay(d).night.br), "a min") + (x ? normalLine(x, round1) : lineOf("breath", d))
      );
    },
  },
  ox: {
    has: has(r => r.night.ox),
    html(d) {
      const L = cardDays().map(x => bandValue(x, BAND_MEASURES.ox.span)),
        x = bodyCheck(d).find(q => q.id === "ox");
      return bodyCard(
        "ox",
        nightWord(d),
        bodyNumber(round0(bandDay(d).night.ox), "%") +
          (L.some(Boolean)
            ? thinBars(
                L.map(v => (v ? v[1] - 88 : null)),
                { w: insideCard(), bar: 6, top: 12, lo: L.map(v => (v ? Math.max(0, v[0] - 88) : 0)), cls: todayBright }
              ) + cardLetters()
            : x
              ? normalLine(x, round0) // a band that sends one number a night
              : lineOf("ox", d))
      );
    },
  },
  temp: {
    has: has(r => r.night.temp),
    html(d) {
      const V = lastDays(d, 14).map(x => bandValue(x, r => r.night.temp));
      return bodyCard(
        "temp",
        nightWord(d),
        bodyNumber(signed1(bandDay(d).night.temp), "°C") +
          thinBars(V, {
            w: insideCard(),
            h: 46,
            bar: 4,
            mid: true,
            top: Math.max(0.4, ...V.map(v => Math.abs(v || 0))),
            cls: i => (V[i] < 0 ? "cool" : ""),
          }) +
          '<p class="b-ends"><span>2 weeks ago</span><span>Now</span></p>'
      );
    },
  },
  breaks: {
    has: has(r => r.night.breaks),
    html: d =>
      bodyCard(
        "breaks",
        nightWord(d),
        bodyNumber(BAND_MEASURES.breaks.f(bandDay(d).night.breaks)) +
          '<div class="b-lv" style="grid-template-columns:repeat(7,' +
          barStep(insideCard(), 7).toFixed(3) +
          'px)">' +
          cardDays()
            .map(x => {
              const v = bandValue(x, r => r.night.breaks) || 0;
              return "<span>" + [3, 2, 1].map(i => "<i" + (v >= i ? ' class="y"' : "") + "></i>").join("") + "</span>";
            })
            .join("") +
          "</div>" +
          cardLetters()
      ),
  },
  alerts: {
    has: has(r => r.day.alerts),
    html() {
      const ds = rangeBuckets(0).month,
        n = ds.reduce((a, d) => a + (bandValue(d, r => (r.day.alerts || []).length) || 0), 0);
      return wideCard(
        "heart",
        "alerts",
        "Heart alerts",
        "Last 30 days",
        '<b class="n4-big ' +
          (n ? "n4-cc" : "") +
          '">' +
          (n || "No alerts") +
          '</b><div class="b-dots">' +
          ds.map(d => "<i" + (bandDay(d) ? (bandDay(d).day.alerts.length ? ' class="a"' : ' class="y"') : "") + "></i>").join("") +
          "</div>"
      );
    },
  },
  // ----- Training
  load: {
    has: () => true,
    html(d) {
      const L = loadNumbers(d);
      return wideCard(
        "load",
        "load",
        "Training balance",
        "Last 7 days",
        '<b class="n4-big">' + loadWord(L) + "</b>" + loadLine(L) + '<p class="b-tx">The lit part is your usual week.</p>'
      );
    },
  },
  strain: {
    has: () => true,
    html(d) {
      // how full each day was
      const V = cardDays().map(x => bandValue(x, strainOf)),
        o = { w: insideCard(), bar: 8, top: 100 };
      return bodyCard(
        "strain",
        dayWordOf(d),
        bodyNumber(strainOf(bandDay(d))) +
          '<div class="b-over">' +
          thinBars(
            V.map(() => 100),
            Object.assign({ cls: () => "tr" }, o)
          ) +
          thinBars(V, o) +
          "</div>" +
          cardLetters()
      );
    },
  },
  rested: {
    has: (r, d) => !!restLeft(d),
    html(d) {
      const x = restLeft(d),
        f = between(1 - x.left / x.of, 0, 1);
      return smallCard(
        "bk-load",
        'data-a="bandWorkout" data-d="' + x.from.d + '" data-i="' + bandDay(x.from.d).day.workouts.indexOf(x.from.w) + '"',
        "Rest needed",
        { Strength: "After lifting", Run: "After your run", Walk: "After your walk" }[x.from.w.kind] || "After your workout",
        (x.left ? bodyNumber(x.left, "hours") : '<b class="n4-big">Rested</b>') +
          '<div class="b-count"><i style="width:' +
          (f * 100).toFixed(1) +
          '%"></i></div><p class="b-countx"><span>0</span><span>' +
          x.of +
          "h</span></p>"
      );
    },
  },
  zmin: {
    has: has(r => r.day.zoneMin),
    html() {
      // one piece a day, side by side towards the 150 of a week
      const W = thisWeekDays().map(d => (d > TODAY ? 0 : bandValue(d, r => r.day.zoneMin) || 0)),
        v = W.reduce((a, b) => a + b, 0),
        top = Math.max(ZONE_GOAL, v);
      return wideCard(
        "load",
        "zmin",
        "Hard minutes",
        "This week",
        '<b class="n4-big n4-cc">' +
          v +
          "<q>of " +
          ZONE_GOAL +
          '</q></b><div class="b-seg">' +
          W.map((m, i) =>
            m
              ? '<i style="width:' +
                ((m / top) * 100).toFixed(2) +
                '%"><span>' +
                (m / top > 0.05 ? "SMTWTFS"[dateOf(thisWeekDays()[i]).getDay()] : "") +
                "</span></i>"
              : ""
          ).join("") +
          (v > ZONE_GOAL ? '<b style="left:' + ((ZONE_GOAL / top) * 100).toFixed(1) + '%"></b>' : "") +
          "</div>"
      );
    },
  },
  vo2: {
    has: has(r => r.day.vo2),
    html(d) {
      const D = bandDay(d).day;
      return wideCard(
        "load",
        "vo2",
        "VO2 max",
        "Last 6 months",
        twoNumbers([D.vo2Word || "Latest", round1(D.vo2)], ["Fitness age", D.fitAge]) +
          '<div class="b-long">' +
          bodyLine(
            [...Array(14)].map((_, i) => bandMean(lastDays(shiftDay(d, (i - 13) * 14), 7), BAND_MEASURES.vo2.of)),
            null,
            { fill: "vo2" }
          ) +
          "</div>"
      );
    },
  },
  workout: {
    has: () => bandWorkouts(1).length > 0,
    html() {
      const L = bandWorkouts(3);
      return (
        '<div class="n4-card n4-w2 b-w b-wos bk-load"><a ' +
        opensPage("n4b_wos") +
        '><b class="n4-ct">Workouts your band saw</b>' +
        CARD_ARROW +
        "</a>" +
        L.map(
          x =>
            '<button data-a="bandWorkout" data-d="' +
            x.d +
            '" data-i="' +
            x.i +
            '"><span class="b-ic">' +
            WORKOUT_ICONS[x.w.kind] +
            "</span><div><b>" +
            x.w.kind +
            "</b><span>" +
            (x.d === TODAY ? "Today" : x.d === shiftDay(TODAY, -1) ? "Yesterday" : dateLine(x.d)) +
            ", " +
            x.w.avg +
            ' bpm</span></div><em class="n4-cc">' +
            x.w.min +
            "<small>min</small></em>" +
            ROW_ARROW +
            "</button>"
        ).join("") +
        "</div>"
      );
    },
  },
};

// ---------- The page ----------
const inWords = (v, u) => (!u ? "" : v > u.hi ? "above your usual" : v < u.lo ? "under your usual" : "your usual");
const BODY_SECTIONS = [
  [
    "Today",
    d =>
      bodyCheck(d).length
        ? bodyCheck(d).some(x => x.off)
          ? "One look at what is different"
          : "Your night numbers are all normal"
        : "NitFit is still learning your normal",
    ["check", "energy", "stress", "steps", "kcal", "still", "own"],
  ],
  [
    "Sleep",
    d => {
      const r = bandDay(d),
        x = needOf(r) - r.night.asleep;
      return x > 5
        ? plainMinutes(x) + " less than you needed"
        : x < -5
          ? plainMinutes(-x) + " more than you needed"
          : "Just what you needed";
    },
    ["sleep", "tonight", "debt", "bed", "night"],
  ],
  [
    "Heart",
    d => {
      const v = bandValue(d, r => r.day.rest);
      return v == null
        ? "From your heart rate and your nights"
        : "Resting at " + v + ", " + (inWords(v, usualOf("rest", d)) || "still learning your usual");
    },
    ["heart", "hrv", "rest", "zones", "breath", "ox", "temp", "breaks", "alerts"],
  ],
  [
    "Training",
    d => {
      const g = strainGoal(d);
      return g ? "A strain of " + g[0] + " to " + g[1] + " fits your recovery" : "Against your own last weeks";
    },
    ["load", "strain", "rested", "zmin", "vo2", "workout"],
  ],
];
// every piece of the page with its own name, so a new number can be swapped in alone: [name, html]
function bodyPieces(d) {
  const r = bandDay(d);
  if (!r) return [["top", '<p class="b-line">Wear your band tonight. Your first numbers stand here in the morning.</p>']];
  const L = [["top", topCircles(d)]];
  BODY_SECTIONS.forEach(([t, line, cards]) => {
    L.push(["h-" + t, '<h2 class="b-h">' + t + "<span>" + line(d) + "</span></h2>"]);
    const S = cards.filter(c => BODY_CARDS[c].has(r, d)).map(c => [c, BODY_CARDS[c].html(d)]);
    // a small card that has lost its neighbour takes the whole row
    const wide = h => /^<\w+ class="[^"]*n4-w2/.test(h);
    for (let i = 0; i < S.length; i++) {
      if (wide(S[i][1])) continue;
      if (S[i + 1] && !wide(S[i + 1][1])) i++;
      else {
        loneCard = true;
        S[i][1] = BODY_CARDS[S[i][0]].html(d).replace('class="n4-card', 'class="n4-w2 n4-card');
        loneCard = false;
      }
    }
    L.push(...S);
  });
  return L;
}
let bodyShown = {}; // what stands on the page, by name
const bodyPiece = x => '<div class="b-p" data-bp="' + x[0] + '">' + x[1] + "</div>";
function bodyTabHtml() {
  const L = bodyPieces(newestBandDay());
  bodyShown = {};
  L.forEach(x => (bodyShown[x[0]] = x[1]));
  return wrapHomePage(
    "n4body2",
    '<div class="n4-dhead"><h1 class="n4-lt">Body</h1>' +
      (bandIsExample()
        ? '<button class="b-ex" data-a="bandInfo">' + (bandName() ? "Example, " + bandName() : "Example numbers") + "</button>"
        : "") +
      '</div><div class="n4-dpad b-tab"><div class="n4-dg">' +
      L.map(bodyPiece).join("") +
      '</div><button class="n4-card b-band" data-a="bandPage"><b class="n4-ct">Your band</b>' +
      CARD_ARROW +
      '<span class="n4-cs">What Garmin, Fitbit, WHOOP and Helio can fill</span></button></div>'
  );
}

// ---------- New numbers come in quietly ----------
// Once a minute, while the app is open and no finger is on it, the page looks if the band has something newer. Only the pieces that
// changed are swapped, where they stand: nothing moves, nothing says that it is loading.
function freshenBody() {
  if (document.hidden || Date.now() - lastTouch < 1500 || openSheetName || glide || nightGlide) return;
  const pane = TAB === "levels" ? $("#main") : null;
  if (pane && $(".b-tab", pane)) {
    bodyStill = true;
    const L = bodyPieces(newestBandDay());
    bodyStill = false;
    if (L.length !== Object.keys(bodyShown).length || L.some(x => !(x[0] in bodyShown))) {
      if (!PAGE) render(); // a card came or went, like in the morning when the night is in
    } else
      L.forEach(x => {
        if (bodyShown[x[0]] === x[1]) return;
        const el = $('[data-bp="' + x[0] + '"]', pane);
        if (!el) return;
        el.innerHTML = x[1];
        bodyShown[x[0]] = x[1];
      });
  }
  // the page of one number, when it shows today and nothing is picked
  const k = PAGE && PAGE.kind;
  if (k && k.startsWith("n4b_") && BAND_MEASURES[k.slice(4)] && (!PAGE.day || PAGE.day === TODAY)) {
    const st = graphState(k),
      box = $(".b-night");
    if (st.r !== "D" || st.pick != null || st.avg || (box && box.classList.contains("on"))) return;
    fillBodyPage(k);
    drawStill = bodyStill = true;
    redrawGraph();
    drawStill = bodyStill = false;
  }
}
setInterval(freshenBody, 60000);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) setTimeout(freshenBody, 1600);
});
// back on this tab after a while: the same quiet look
document.addEventListener("pointerup", e => {
  if (e.target.closest && e.target.closest('[data-tab="levels"]')) setTimeout(freshenBody, 1700);
});
