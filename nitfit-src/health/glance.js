// The three dots beside "Summary": At a glance. Sleep, heart, steps, energy and stress lie under each other on one clock, so a whole day is
// one picture: today, yesterday, or the seven days before today side by side. A finger on it reads all five at that hour. Under it stand the
// cards of Summary as tiny pictures: a lit one is on Summary, a dark one is hidden.

const GLANCE_TABS = ["Today", "Yesterday", "Last week"];
const GLANCE_SIDE = 78; // the room on the left for the names and the numbers
const STAGE_WORD = { deep: "Deep", light: "Light", rem: "Dream", awake: "Awake" };
// which days stand next to each other
const glanceDays = t => (t === 2 ? daysBefore(TODAY, 7) : [shiftDay(TODAY, -t)]);

// One strip is { name, colour, high, draw(G) }. G: { R: the days with their numbers (null: none), X(day, minute): where that is, one: a
// single day, live: it is today, w, key }. draw gives { value, svg, at(day, minute): the number under a finger }
const GLANCE_STRIPS = [
  {
    name: "Sleep",
    colour: "#8f9bff",
    high: 96,
    draw({ R, X, one, key, next }) {
      const h = this.high,
        deepAt = { awake: 0.05, rem: 0.36, light: 0.68, deep: 1 },
        y = v => 6 + v * (h - 20),
        lines = [],
        // a night inside a day: how it went, minute by minute. from: where it starts on this day
        night = (i, n, from) => {
          const P = n.seg.map(q => [from + q[1] + q[2] / 2, deepAt[q[0]]]),
            end = from + (n.up - n.bed) * 60;
          return [[from, 0.05]]
            .concat(P, [[end, 0.05]])
            .filter(p => p[0] >= 0 && p[0] <= 1440)
            .map(p => [X(i, p[0]), y(p[1])]);
        };
      let light = "";
      R.forEach((r, i) => {
        const n = r && r.night;
        if (!n || n.bed == null) return;
        const bed = (n.bed - 24) * 60,
          up = (n.up - 24) * 60;
        if (one) {
          if (n.seg) lines.push(night(i, n, bed));
          if (n.nap && n.napAt != null)
            lines.push(
              [0, 0.25, 0.5, 0.75, 1].map(f => [
                X(i, n.napAt * 60 + f * n.nap),
                y(0.05 + 0.63 * Math.pow(Math.sin(Math.PI * Math.min(f, 0.999)), 0.6)),
              ])
            );
          return;
        }
        // a week: every night is one dip, wider and deeper the longer he slept
        const a = X(i, Math.max(0, bed)),
          b = X(i, up + 150),
          deep = 0.3 + 0.65 * between(((n.asleep || 0) - 330) / 190, 0, 1),
          P = [...Array(13)].map((_, k) => [a + ((b - a) * k) / 12, y(0.05 + deep * Math.pow(Math.sin((Math.PI * k) / 12.001), 0.7))]);
        lines.push(P);
        light += areaUnder(P, y(0.05));
      });
      // in the evening of a past day the next night has already begun
      if (one && next && next.bed != null && next.bed < 24 && next.seg) lines.push(night(0, next, next.bed * 60));
      return {
        value: hoursMinutesHtml(meanOf(R.filter(r => r && r.night && r.night.asleep != null).map(r => r.night.asleep))),
        svg:
          "<defs>" +
          upDownColour(
            key,
            h,
            STAGES.map(s => [y(deepAt[s[0]]), s[2]])
          ) +
          "</defs>" +
          (light ? '<path d="' + light + '" fill="url(#' + key + ')" opacity=".16"/>' : "") +
          lines
            .filter(P => P.length > 1)
            .map(P => strokePath(smoothLine(P), "url(#" + key + ")"))
            .join(""),
        at(i, m) {
          const n = R[i] && R[i].night,
            stage = (q, t) => {
              const s = q.seg && q.seg.filter(z => z[1] <= t).pop();
              return s ? STAGE_WORD[s[0]] : "In bed";
            };
          if (!n || n.bed == null) return "";
          const t = m - (n.bed - 24) * 60;
          if (t >= 0 && m <= (n.up - 24) * 60) return stage(n, t);
          if (n.nap && n.napAt != null && m >= n.napAt * 60 && m <= n.napAt * 60 + n.nap) return "Nap";
          const e = one ? next : R[i + 1] && R[i + 1].night;
          return e && e.bed != null && m >= e.bed * 60 ? stage(e, m - e.bed * 60) : "Up";
        },
      };
    },
  },
  {
    name: "Heart",
    colour: "#ff5f68",
    high: 124,
    draw({ R, X, one, live, w, key }) {
      const h = this.high,
        all = R.flatMap(r => (r ? r.day.heart : [])),
        a = 44,
        b = Math.max(118, ...all) + 4,
        y = v => h - 8 - ((v - a) / (b - a)) * (h - 18),
        n = one ? 3 : 18, // points of five minutes that become one
        L = glanceRuns(R, r => r.day.heart).map(q => {
          const P = calmed(
            inPieces(q.V, n).map(p => p[0]),
            1
          ).map((v, i) => [Math.min(w, X(q.i, Math.min((i + 0.5) * n, q.V.length) * 5)), y(v)]);
          P[0][0] = X(q.i, 0);
          return P;
        }),
        stops = beatStops(y);
      if (!L.length) return { value: "", svg: "", at: () => "" };
      return {
        value: Math.round(live ? all[all.length - 1] : meanOf(all)) + smallUnit("bpm"),
        svg:
          "<defs>" +
          upDownColour(key, h, stops) +
          lightUnder(key + "f", h, stops, Math.min(...L.flat().map(p => p[1])), 0.3) +
          "</defs>" +
          L.map(
            P => '<path d="' + areaUnder(P, h - 4) + '" fill="url(#' + key + 'f)"/>' + strokePath(smoothLine(P), "url(#" + key + ")")
          ).join(""),
        at(i, m) {
          const H = R[i] ? R[i].day.heart : [];
          return H.length ? H[Math.min(H.length - 1, Math.floor(m / 5))] + smallUnit("bpm") : "";
        },
      };
    },
  },
  {
    name: "Steps",
    colour: "#5fe08a",
    high: 100,
    draw({ R, X, one, key }) {
      const h = this.high,
        n = one ? 1 : 8, // quarter hours in one line
        L = R.flatMap((r, i) => (r ? inPieces(r.day.quarters, n).map((q, k) => [X(i, (k + 0.5) * n * 15), q[0] * n]) : [])),
        top = Math.max(300, ...L.map(p => p[1])) * 1.05;
      return {
        value: settingNumber(Math.round(meanOf(R.filter(Boolean).map(r => r.day.steps)))),
        svg:
          "<defs>" +
          upDownColour(key, h, [
            [0, STEP_HIGH],
            [h * 0.5, "#4fe07a"],
            [h, STEP_LOW],
          ]) +
          '</defs><path d="' +
          L.filter(p => p[1])
            .map(p => "M" + twoDigits(p[0]) + " " + (h - 8) + "V" + twoDigits(Math.min(h - 9, h - 8 - (p[1] / top) * (h - 18))))
            .join("") +
          '" stroke="url(#' +
          key +
          ')" stroke-width="2" stroke-linecap="round"/>',
        at: (i, m) =>
          R[i]
            ? settingNumber(
                R[i].day.quarters.slice(0, Math.floor(m / 15) + 1).reduce((a, b) => a + b, 0) // how many he had by then
              )
            : "",
      };
    },
  },
  {
    name: "Energy",
    colour: "#ffd83a",
    high: 96,
    draw({ R, X, one, live, now, key }) {
      const h = this.high,
        y = v => h - 8 - (v / 100) * (h - 16),
        stops = ENERGY_STOPS(h),
        all = R.flatMap(r => (r ? r.day.energy : [])),
        n = one ? 1 : 4,
        L = glanceRuns(R, r => r.day.energy).map(q => {
          const P = inPieces(q.V, n).map((p, i) => [X(q.i, (i + 0.5) * n * 30), y(p[0])]);
          P.unshift([X(q.i, 0), P[0][1]]);
          const end = live ? now : q.V.length * 30;
          return P.filter(p => p[0] < X(q.i, end) - 1).concat([[X(q.i, end), P[P.length - 1][1]]]);
        });
      if (!L.length) return { value: "", svg: "", at: () => "" };
      return {
        value: Math.round(live ? all[all.length - 1] : meanOf(all)),
        svg:
          "<defs>" +
          upDownColour(key, h, stops) +
          lightUnder(key + "f", h, stops, Math.min(...L.flat().map(p => p[1])), 0.32) +
          "</defs>" +
          L.map(
            P => '<path d="' + areaUnder(P, h - 4) + '" fill="url(#' + key + 'f)"/>' + strokePath(smoothLine(P), "url(#" + key + ")")
          ).join(""),
        at(i, m) {
          const E = R[i] ? R[i].day.energy : [];
          return E.length ? E[Math.min(E.length - 1, Math.floor(m / 30))] : "";
        },
      };
    },
  },
  {
    name: "Stress",
    colour: "#a98bff",
    high: 84,
    draw({ R, X, one, key }) {
      const h = this.high,
        n = one ? 1 : 6, // half hours in one ray
        rays = glanceRuns(R, r => r.day.stress)
          .map((q, k) => {
            // the mean of the numbers there are: while he moves a lot there is none
            const V = inPieces(q.V, n).map((_, i) => meanOf(q.V.slice(i * n, i * n + n).filter(Boolean)) || 0),
              wide = X(q.i, one ? 1440 : V.length * n * 30) - X(q.i, 0),
              P = stressPoints(V, wide, one ? 48 : V.length);
            return P.length
              ? '<g transform="translate(' + twoDigits(X(q.i, 0)) + ' 0)">' + auroraRays(P, wide, h, key + "r" + k) + "</g>"
              : "";
          })
          .join("");
      return {
        value: Math.round(meanOf(R.filter(r => r && r.day.stressAvg).map(r => r.day.stressAvg))) || "",
        svg: rays,
        at(i, m) {
          const S = R[i] ? R[i].day.stress : [];
          return S.length ? S[Math.min(S.length - 1, Math.floor(m / 30))] || "Moving" : "";
        },
      };
    },
  },
];
// days without a gap between them become one line: [{ i: the first day, V: all their numbers }]
const glanceRuns = (R, of) => {
  const out = [];
  R.forEach((r, i) => {
    const V = r ? of(r) : [];
    if (!V.length) return;
    if (i && R[i - 1] && of(R[i - 1]).length && out.length) out[out.length - 1].V = out[out.length - 1].V.concat(V);
    else out.push({ i, V });
  });
  return out;
};

// the whole picture, and what the finger reads on it
function glancePicture(t) {
  const ds = glanceDays(t),
    N = ds.length,
    R = ds.map(d => bandDay(d)),
    one = N === 1,
    live = t === 0,
    w = healthWidth() - 32 - GLANCE_SIDE,
    now = live ? dayPart(TODAY) * 1440 : 1440,
    X = (i, m) => ((i * 1440 + m) / (N * 1440)) * w,
    key = "hgl" + t,
    after = !live && one && bandDay(shiftDay(ds[0], 1)),
    words = one ? DAY_WORDS : ds.map((d, i) => [(i + 0.5) / N, DAYS_SHORT[dateOf(d).getDay()]]);
  if (!R.some(Boolean)) return '<div class="h-nothing">No numbers yet</div>';
  let H = 0;
  const S = GLANCE_STRIPS.map((s, i) => {
    const o = Object.assign({ s, y: H }, s.draw({ R, X, one, live, now, w, key: key + i, next: after && after.night }));
    H += s.high;
    return o;
  });
  // the workouts go through all of it, as a soft light
  let before = -99;
  const bands = R.map((r, i) =>
    ((r && r.day.workouts) || [])
      .map(q => {
        const a = X(i, q.at),
          b = Math.max(a + 4, X(i, q.at + q.min)),
          mid = (a + b) / 2,
          word = one && mid - before > 48;
        if (word) before = mid;
        return (
          '<path d="M' +
          twoDigits(mid) +
          " 0V" +
          H +
          '" stroke="url(#' +
          key +
          'w)" stroke-width="' +
          twoDigits(b - a) +
          '"/>' +
          (word ? '<text class="h-tx h-what" x="' + twoDigits(between(mid, 22, w - 22)) + '" y="-10">' + q.kind + "</text>" : "")
        );
      })
      .join("")
  ).join("");
  const n = one ? 96 : N * 24, // where a finger can stand: every quarter of an hour, or every hour of the week
    part = GLANCE_SIDE / (w + GLANCE_SIDE);
  healthGlides.glance = {
    xs: [...Array(live ? Math.ceil((now / 1440) * n) : n)].map((_, i) => part + ((i + 0.5) / n) * (1 - part)),
    live(i, box) {
      const day = one || i == null ? 0 : Math.floor(i / 24),
        m = i == null ? 0 : one ? i * 15 : (i % 24) * 60;
      $$(".h-reads b", box).forEach((e, k) => (e.innerHTML = i == null ? S[k].value : S[k].at(day, m + (one ? 7 : 30))));
      if (i == null) return;
      const e = $(".h-hour", box);
      e.textContent = (one ? "" : DAYS_SHORT[dateOf(ds[day]).getDay()] + " ") + minuteClock(m);
      e.style.transform =
        "translateX(" +
        twoDigits(between(GLANCE_SIDE + ((i + 0.5) / n) * w, GLANCE_SIDE + 30, GLANCE_SIDE + w - 34)) +
        "px) translateX(-50%)";
    },
  };
  return (
    (t ? '<p class="h-mean">' + (one ? "All day" : "Average day") + "</p>" : "") +
    glideBox(
      "glance",
      '<div class="h-reads">' +
        S.map(
          s =>
            '<div style="top:' +
            (s.y + s.s.high / 2 - 24) +
            'px"><span style="color:' +
            s.s.colour +
            '">' +
            s.s.name +
            "</span><b>" +
            s.value +
            "</b></div>"
        ).join("") +
        '</div><div class="h-strips">' +
        graphSvg(
          w,
          H,
          '<defs><linearGradient id="' +
            key +
            'w" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="' +
            H +
            '"><stop offset="0" stop-color="#a57bff" stop-opacity=".3"/><stop offset="1" stop-color="#a57bff" stop-opacity=".02"/></linearGradient></defs><path class="h-hair" d="' +
            (one ? DAY_LINES : [...Array(N + 1)].map((_, i) => i / N))
              .map(x => "M" + twoDigits(between(x * w, 0.25, w - 0.25)) + " 0V" + H)
              .join("") +
            '"/>' +
            bands +
            S.map(s => '<g transform="translate(0 ' + s.y + ')">' + s.svg + "</g>").join("") +
            (live ? '<path class="h-now" d="M' + twoDigits(X(0, now)) + " 0V" + H + '"/>' : "")
        ) +
        '</div><em class="h-hour"></em>'
    ) +
    '<div class="h-strips">' +
    axisWords(words) +
    "</div>"
  );
}

// ---------- The cards ----------
const TINY_NAMES = { load: "Balance", ox: "Oxygen", zones: "Zones", rest: "Resting", still: "Sitting", skin: "Skin" };
// the drawing of a card alone, as small as a stamp. "" when the card has no number
function tinyCard(id, on) {
  const html = healthShown[id] || healthCardHtml(id),
    t = document.createElement("div");
  if (!html) return "";
  t.innerHTML = cardCopy(html);
  const g = $("svg.h-g", t) || $(".h-rip", t),
    W = (g && +g.getAttribute("width")) || 150,
    H = (g && +g.getAttribute("height")) || 150,
    k = Math.min(84 / W, 40 / H);
  if (g && !g.getAttribute("width")) g.style.cssText += ";width:150px;height:150px;margin:0";
  return (
    '<button class="h-tiny' +
    (on ? " on" : "") +
    '" data-a="glanceCard" data-id="' +
    id +
    '" aria-pressed="' +
    on +
    '"><div><i style="transform:scale(' +
    k.toFixed(3) +
    ");width:" +
    W +
    "px;height:" +
    H +
    "px;margin:" +
    twoDigits(-(H - H * k) / 2) +
    "px " +
    twoDigits(-(W - W * k) / 2) +
    'px">' +
    (g ? g.outerHTML : "") +
    "</i></div><span>" +
    (TINY_NAMES[id] || HEALTH_NAMES[id]) +
    "</span></button>"
  );
}
ACT.glanceCard = el => {
  const id = el.dataset.id,
    L = healthOrder(),
    on = !L.includes(id);
  haptic();
  saveHealthOrder(on ? L.concat(id) : L.filter(x => x !== id));
  el.classList.toggle("on", on);
  el.setAttribute("aria-pressed", on);
};
ACT.glanceDay = el => {
  const t = +el.dataset.i;
  if (!PAGE || PAGE.t === t) return;
  haptic();
  PAGE.t = t;
  $$("#page .h-when button").forEach((b, i) => b.classList.toggle("on", i === t));
  $("#page .h-glance").innerHTML = glancePicture(t);
};
ACT.glance = () => {
  haptic();
  openPage({ kind: "n4b_glance", t: bandDay(TODAY) ? 0 : 1 }); // before he is up, today has no numbers
};
ACT.glanceMove = () => {
  ACT.pageBack();
  ACT.healthEdit();
};
PAGE_VIEWS.n4b_glance = () => {
  const on = healthOrder(),
    row = (act, text) =>
      '<button class="n4-li h-li" data-a="' + act + '"><div class="n4-m"><b>' + text + "</b></div>" + ROW_ARROW + "</button>";
  return wrapHomePage(
    "n4b_glance",
    pageShell(
      "At a glance",
      "h-pg n4-glow h-look",
      '<div class="h-when">' +
        GLANCE_TABS.map(
          (q, i) => '<button data-a="glanceDay" data-i="' + i + '"' + (i === PAGE.t ? ' class="on"' : "") + ">" + q + "</button>"
        ).join("") +
        '</div><div class="h-glance">' +
        glancePicture(PAGE.t) +
        '</div><h2 class="h-head">On your Summary</h2><p class="h-tap">Tap one to hide it or bring it back</p><div class="h-tinies">' +
        on
          .concat(healthHidden())
          .map(id => tinyCard(id, on.includes(id)))
          .join("") +
        '</div><div class="n4-list h-rows">' +
        row("glanceMove", "Change their order") +
        row("bandPage", "Garmin CIRQA") +
        "</div>"
    )
  );
};
// the button itself
const GLANCE_BUTTON =
  '<button class="h-more" data-a="glance" aria-label="At a glance and your cards"><svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5.6" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="18.4" cy="12" r="1.9"/></svg></button>';
