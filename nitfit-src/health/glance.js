// At a glance: sleep, heart, steps, energy and stress under each other on one clock, so a whole day is one picture: today, yesterday, or the seven
// days before today side by side. A finger on it reads all five at that hour. It opens from the three lines beside Summary (health/menu.js).

const GLANCE_TABS = ["Today", "Yesterday", "Last week"];
const GLANCE_SIDE = 78, // the room on the left for the names and the numbers
  GLANCE_EDGE = 17; // and on the right, so the last hour stands right under its own line
const STAGE_WORD = { deep: "Deep", light: "Light", rem: "Dream", awake: "Awake" };
// which days stand next to each other
const glanceDays = t => (t === 2 ? daysBefore(TODAY, 7) : [shiftDay(TODAY, -t)]);

// how deep each stage is, 0 is awake and 1 the deepest, and the colours on the way down
const SLEEP_DEEP = { awake: 0, rem: 0.36, light: 0.68, deep: 1 };
const SLEEP_LIGHT = [
  [0, "#ffdf7a"],
  [0.12, "#ffdf7a"],
  [0.36, "#52d3f5"],
  [0.68, "#4f8dff"],
  [1, "#8a5cff"],
];
// how deep he was at a minute of a day. next: the night after it, that can begin before midnight
function sleepDepth(r, m, next) {
  const n = r && r.night,
    at = (q, t) => {
      if (!q || q.bed == null || t < 0 || t > (q.up - q.bed) * 60) return null;
      const s = q.seg && q.seg.filter(z => z[1] <= t).pop();
      return q.seg ? (s ? SLEEP_DEEP[s[0]] : 0.1) : SLEEP_DEEP.light;
    };
  let v = n && n.bed != null ? at(n, m - (n.bed - 24) * 60) : null;
  if (v == null && n && n.nap && n.napAt != null && m >= n.napAt * 60 && m <= n.napAt * 60 + n.nap) v = 0.62;
  if (v == null && next && next.bed != null) v = at(next, m - next.bed * 60);
  return v || 0;
}
// numbers in a row, each mixed with its neighbours. wide: how far they reach
const softened = (V, wide) => {
  const n = Math.ceil(wide * 3);
  return V.map((_, i) => {
    let sum = 0,
      all = 0;
    for (let j = -n; j <= n; j++) {
      const g = Math.exp((-j * j) / (2 * wide * wide));
      sum += V[between(i + j, 0, V.length - 1)] * g;
      all += g;
    }
    return sum / all;
  });
};

// All drawings are exactly as high as each other, from their highest point to their lowest, and the same room is between them
const STRIP_HIGH = 82,
  STRIP_ROOM = 34;
// One strip is { name, colour, draw(G) }. G: { R: the days with their numbers (null: none), X(day, minute): where that is, one: a
// single day, live: it is today, w, key }. draw gives { value, svg, at(day, minute): the number under a finger }
const GLANCE_STRIPS = [
  {
    // One day: a single line that is up in the light while he is awake and dives as deep as his sleep was. A week is too narrow for that, there
    // every night hangs down from the light as thin rays, as deep as it was long
    name: "Sleep",
    colour: "#8f9bff",
    draw({ R, X, one, live, now, w, key, next }) {
      const h = STRIP_HIGH,
        y = deep => 1 + deep * (h - 2),
        end = X(R.length - 1, live ? now : 1440),
        stops = SLEEP_LIGHT.map(q => [y(q[0]), q[1]]),
        value = hoursMinutesHtml(meanOf(R.filter(r => r && r.night && r.night.asleep != null).map(r => r.night.asleep)));
      let svg = "<defs>" + upDownColour(key, h, stops);
      if (!R.some(r => r && r.night && r.night.bed != null)) return { value: "", svg: "", at: () => "" };
      if (one) {
        const last = live ? now : 1440,
          D = [...Array(Math.floor(last / 6) + 1)].map((_, i) => sleepDepth(R[0], i * 6, next)),
          S = softened(D, 2.1),
          deepest = Math.max(0.2, ...S),
          P = S.map((v, i) => [X(0, i * 6), y(v / deepest)]).filter((_, i) => i % 2 === 0 || i === D.length - 1);
        P[P.length - 1][0] = end;
        svg +=
          upDownColour(key + "f", h, [
            [1, SLEEP_LIGHT[0][1], 0],
            [h * 0.3, "#52d3f5", 0.1],
            [h, "#8a5cff", 0.42],
          ]) +
          '</defs><path d="' +
          smoothRun(P) +
          "L" +
          twoDigits(end) +
          " " +
          y(0) +
          "L" +
          twoDigits(P[0][0]) +
          " " +
          y(0) +
          'Z" fill="url(#' +
          key +
          'f)"/>' +
          strokePath(smoothRun(P), "url(#" + key + ")");
      } else {
        const L = ["", ""],
          share = n => (n.asleep || (n.up - n.bed) * 60) / Math.max(...R.map(r => (r && r.night && r.night.asleep) || 1));
        R.forEach((r, i) => {
          const n = r && r.night;
          if (!n || n.bed == null) return;
          const ray = (x, deep, k) => (L[k % 2] += "M" + twoDigits(x) + " " + y(0) + "V" + twoDigits(y(deep))),
            hang = (a, b, deep) => {
              const count = Math.max(1, Math.round((b - a) / 1.9)),
                gap = (b - a) / count;
              for (let k = 0; k < count; k++) {
                const f = count > 1 ? k / (count - 1) : 0.5;
                ray(a + (k + 0.5) * gap, deep * (0.8 + 0.2 * Math.sin(Math.PI * f)) * (k % 2 ? 0.94 : 1), k);
              }
            };
          hang(Math.max(0.8, X(i, (n.bed - 24) * 60)), X(i, (n.up - 24) * 60), between(Math.pow(share(n), 1.5), 0.2, 1));
          if (n.nap && n.napAt != null) hang(X(i, n.napAt * 60) - 1, X(i, n.napAt * 60 + n.nap) + 1, 0.12 + 0.3 * Math.min(1, n.nap / 60));
        });
        svg +=
          '</defs><path d="M0 ' +
          y(0) +
          "H" +
          twoDigits(end) +
          '" stroke="' +
          SLEEP_LIGHT[0][1] +
          '" stroke-width="1.4" stroke-linecap="round" opacity=".55"/>' +
          L.map(
            (d, k) =>
              '<path d="' + d + '" stroke="url(#' + key + ')" stroke-width="1.5" stroke-linecap="round" opacity="' + (k ? 0.5 : 1) + '"/>'
          ).join("");
      }
      return {
        value,
        svg,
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
    draw({ R, X, one, live, w, key }) {
      const h = STRIP_HIGH,
        all = R.flatMap(r => (r && r.day.heart) || []),
        n = one ? 3 : 18, // points of five minutes that become one
        runs = glanceRuns(R, r => r.day.heart).map(q => ({
          q,
          V: calmed(
            inPieces(q.V, n).map(p => p[0]),
            1
          ),
        })),
        a = Math.min(...runs.flatMap(z => z.V)),
        b = Math.max(a + 30, ...runs.flatMap(z => z.V)),
        y = v => h - 1 - ((v - a) / (b - a)) * (h - 2),
        L = runs.map(({ q, V }) => {
          const P = V.map((v, i) => [Math.min(w, X(q.i, Math.min((i + 0.5) * n, q.V.length) * 5)), y(v)]);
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
          L.map(P => '<path d="' + areaUnder(P, h) + '" fill="url(#' + key + 'f)"/>' + strokePath(smoothLine(P), "url(#" + key + ")")).join(
            ""
          ),
        at(i, m) {
          const H = (R[i] && R[i].day.heart) || [];
          return H.length ? H[Math.min(H.length - 1, Math.floor(m / 5))] + smallUnit("bpm") : "";
        },
      };
    },
  },
  {
    name: "Steps",
    colour: "#5fe08a",
    has: r => r.day.quarters,
    total: r => r.day.steps,
    draw({ R, X, one, key }) {
      const h = STRIP_HIGH,
        n = one ? 1 : 8, // quarter hours in one line
        L = R.flatMap((r, i) =>
          !r
            ? []
            : r.day.quarters
              ? inPieces(r.day.quarters, n).map((q, k) => [X(i, (k + 0.5) * n * 15), q[0] * n])
              : [[X(i, 720), r.day.steps || 0]]
        ),
        top = Math.max(300, ...L.map(p => p[1]));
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
            .map(p => "M" + twoDigits(p[0]) + " " + (h - 1) + "V" + twoDigits(Math.min(h - 2, h - 1 - (p[1] / top) * (h - 2))))
            .join("") +
          '" stroke="url(#' +
          key +
          ')" stroke-width="2" stroke-linecap="round"/>',
        at: (i, m) =>
          !R[i]
            ? ""
            : R[i].day.quarters
              ? settingNumber(
                  R[i].day.quarters.slice(0, Math.floor(m / 15) + 1).reduce((a, b) => a + b, 0) // how many he had by then
                )
              : settingNumber(R[i].day.steps || 0),
      };
    },
  },
  {
    // a beam that is as thick as he has energy, and has its colour
    name: "Energy",
    colour: "#ffd83a",
    draw({ R, X, one, live, now, key }) {
      const mid = STRIP_HIGH / 2,
        all = R.flatMap(r => (r && r.day.energy) || []),
        n = one ? 1 : 4,
        widest = { v: 1 },
        half = v => 1.5 + (v / widest.v) * (mid - 2.5),
        L = glanceRuns(R, r => r.day.energy).map(q => {
          const V = calmed(
              inPieces(q.V, n).map(p => p[0]),
              one ? 2 : 1
            ),
            end = X(q.i, live ? now : q.V.length * 30),
            P = V.map((v, i) => [X(q.i, (i + 0.5) * n * 30), v]).filter(p => p[0] < end - 1);
          return [[X(q.i, 0), V[0]]].concat(P, [[end, V[V.length - 1]]]);
        });
      if (!L.length) return { value: "", svg: "", at: () => "" };
      widest.v = Math.max(20, ...L.flat().map(p => p[1]));
      return {
        value: Math.round(live ? all[all.length - 1] : meanOf(all)),
        svg: L.map((P, k) => {
          const id = key + "e" + k,
            x0 = P[0][0],
            long = P[P.length - 1][0] - x0 || 1,
            edge = f => P.map(p => [p[0], mid + f * half(p[1])]),
            line = (f, more) => strokePath(smoothLine(edge(f)), "url(#" + id + ")", more);
          return (
            '<linearGradient id="' +
            id +
            '" gradientUnits="userSpaceOnUse" x1="' +
            twoDigits(x0) +
            '" y1="0" x2="' +
            twoDigits(x0 + long) +
            '" y2="0">' +
            P.filter((_, i) => i % 3 === 0 || i === P.length - 1)
              .map(p => '<stop offset="' + twoDigits(((p[0] - x0) / long) * 100) + '%" stop-color="' + energyColour(p[1]) + '"/>')
              .join("") +
            '</linearGradient><path d="' +
            areaBetween(edge(-1), edge(1)) +
            '" fill="url(#' +
            id +
            ')" opacity=".2"/>' +
            [-0.5, 0, 0.5].map(f => line(f, 'opacity=".45" style="stroke-width:1"')).join("") +
            line(-1, 'style="stroke-width:1.75"') +
            line(1, 'style="stroke-width:1.75"')
          );
        }).join(""),
        at(i, m) {
          const E = (R[i] && R[i].day.energy) || [];
          return E.length ? E[Math.min(E.length - 1, Math.floor(m / 30))] : "";
        },
      };
    },
  },
  {
    name: "Stress",
    colour: "#a98bff",
    has: r => r.day.stress,
    total: r => r.day.stressAvg,
    draw({ R, X, one, w, key }) {
      const h = STRIP_HIGH,
        n = one ? 1 : 6, // half hours in one ray
        T = glanceRuns(R, r => r.day.stress).map(q => {
          // the mean of the numbers there are: while he moves a lot there is none
          const V = inPieces(q.V, n).map((_, i) => meanOf(q.V.slice(i * n, i * n + n).filter(Boolean)) || 0),
            wide = X(q.i, one ? 1440 : V.length * n * 30) - X(q.i, 0);
          return { q, wide, P: stressPoints(V, wide, one ? 48 : V.length) };
        }),
        most = Math.max(0.1, ...T.flatMap(t => t.P.map(p => p[1]))),
        // the lights of Stress stand on a foot that moves a little; here they get room for it and are cut to the height of the others
        rays = T.map(({ q, wide, P }, k) =>
          P.length
            ? '<g transform="translate(' +
              twoDigits(X(q.i, 0)) +
              ' 0)">' +
              auroraRays(
                P.map(p => [p[0], p[1] / most]),
                wide,
                h,
                key + "r" + k,
                true
              ) +
              "</g>"
            : ""
        ).join("");
      const D = T.length ? [] : R.map((r, i) => ({ x: X(i, 720), v: r && r.day.stressAvg })).filter(p => p.v);
      return {
        value: Math.round(meanOf(R.filter(r => r && r.day.stressAvg).map(r => r.day.stressAvg))) || "",
        svg: D.length > 1 ? stressWeek(w, key + "r")(D, h) : rays,
        at(i, m) {
          const S = (R[i] && R[i].day.stress) || [];
          if (!S.length) return (R[i] && R[i].day.stressAvg) || "";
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
    const V = (r && of(r)) || [];
    if (!V.length) return;
    if (i && R[i - 1] && (of(R[i - 1]) || []).length && out.length) out[out.length - 1].V = out[out.length - 1].V.concat(V);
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
    w = healthWidth() - 32 - GLANCE_SIDE - GLANCE_EDGE,
    now = live ? dayPart(TODAY) * 1440 : 1440,
    X = (i, m) => ((i * 1440 + m) / (N * 1440)) * w,
    key = "hgl" + t,
    after = !live && one && bandDay(shiftDay(ds[0], 1)),
    words = one ? DAY_WORDS : ds.map((d, i) => [(i + 0.5) / N, DAYS_SHORT[dateOf(d).getDay()]]);
  if (!R.some(Boolean)) return '<div class="h-nothing">No numbers yet</div>';
  // one day needs its hours; a week can also stand on the totals of its days
  const G = GLANCE_STRIPS.filter(s => !s.has || R.some(r => r && (s.has(r) || (!one && s.total(r) != null)))),
    S = G.map((s, i) =>
      Object.assign(
        { s, y: STRIP_ROOM / 2 + i * (STRIP_HIGH + STRIP_ROOM) },
        s.draw({ R, X, one, live, now, w, key: key + i, next: after && after.night })
      )
    ),
    H = G.length * (STRIP_HIGH + STRIP_ROOM);
  const n = one ? 96 : N * 24, // where a finger can stand: every quarter of an hour, or every hour of the week
    whole = GLANCE_SIDE + w + GLANCE_EDGE;
  healthGlides.glance = {
    xs: [...Array(live ? Math.ceil((now / 1440) * n) : n)].map((_, i) => (GLANCE_SIDE + ((i + 0.5) / n) * w) / whole),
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
    '<p class="h-mean">' +
    ["So far", "All day", "Daily average"][t] +
    "</p>" +
    glideBox(
      "glance",
      '<div class="h-reads">' +
        S.map(
          s =>
            '<div style="top:' +
            (s.y + STRIP_HIGH / 2 - 23) +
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
          '<path class="h-hair" d="' +
            (one ? DAY_LINES : [...Array(N + 1)].map((_, i) => i / N))
              .map(x => "M" + twoDigits(between(x * w, 0.25, w - 0.25)) + " 0V" + H)
              .join("") +
            '"/>' +
            S.map(s => '<g transform="translate(0 ' + s.y + ')">' + s.svg + "</g>").join("")
        ) +
        '</div><em class="h-hour"></em>'
    ) +
    '<div class="h-strips">' +
    axisWords(words) +
    "</div>"
  );
}

// ---------- The page ----------
ACT.glanceDay = el => {
  const t = +el.dataset.i,
    seg = $("#page .n4-seg");
  if (!PAGE || PAGE.t === t || !seg) return;
  haptic();
  PAGE.t = t;
  $(".n4-th", seg).style.transform = "translateX(" + t * 100 + "%)";
  $$("button", seg).forEach((b, i) => {
    b.style.fontWeight = i === t ? "600" : "500";
    b.classList.toggle("on", i === t);
  });
  $("#page .h-glance").innerHTML = glancePicture(t);
};
const openGlance = () => openPage({ kind: "n4b_glance", t: bandDay(TODAY) ? 0 : 1 }); // before he is up, today has no numbers
PAGE_VIEWS.n4b_glance = () =>
  wrapHomePage(
    "n4b_glance",
    pageShell(
      "At a glance",
      "h-pg n4-glow h-look",
      // the same switch as on every other page, so the three stand evenly from edge to edge
      '<div class="n4-seg" style="grid-template-columns:repeat(3,1fr)"><i class="n4-th" style="width:calc((100% - 4px) / 3);transform:translateX(' +
        PAGE.t * 100 +
        '%)"></i>' +
        GLANCE_TABS.map(
          (q, i) =>
            '<button data-a="glanceDay" data-i="' +
            i +
            '"' +
            (i === PAGE.t ? ' class="on"' : "") +
            ' style="font-weight:' +
            (i === PAGE.t ? 600 : 500) +
            '">' +
            q +
            "</button>"
        ).join("") +
        '</div><div class="h-glance">' +
        glancePicture(PAGE.t) +
        "</div>"
    )
  );
