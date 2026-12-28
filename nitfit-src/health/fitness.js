// Fitness (VO2 max): a mountain as high as his number. Every line round it is one point of VO2 max. Behind it stand the levels, so he sees
// which one its top has reached, and the white line is how high the mountain was a year before.

const vo2Of = r => r.day.vo2;
const LAND = [
  [0, [98, 88, 70]],
  [0.35, [232, 214, 160]],
  [0.7, [120, 214, 170]],
  [1, [60, 220, 220]],
];
// Where the levels start, for men and women from 20 to 79, ten years each: Fair, Good, Excellent, Superior. From the owner's manuals of
// Garmin, which take them from The Cooper Institute. There is none for under 20: then the first one is shown, and called what it is
const VO2_LEVELS = {
  Male: [
    [41.7, 45.4, 51.1, 55.4],
    [40.5, 44, 48.3, 54],
    [38.5, 42.4, 46.4, 52.5],
    [35.6, 39.2, 43.4, 48.9],
    [32.3, 35.5, 39.5, 45.7],
    [29.4, 32.3, 36.7, 42.1],
  ],
  Female: [
    [36.1, 39.5, 43.9, 49.6],
    [34.4, 37.8, 42.4, 47.4],
    [33, 36.3, 39.7, 45.3],
    [30.1, 33, 36.7, 41.1],
    [27.5, 30, 33, 37.8],
    [25.9, 28.1, 30.9, 36.7],
  ],
};
const VO2_WORDS = ["Fair", "Good", "Excellent", "Superior"];
// his own table. null: his birthday or his sex is not in his body details, then no level is claimed
function vo2Table() {
  const b = homeSettings().body,
    born = b.bd ? new Date(b.bd) : null;
  if (!born || isNaN(born) || !VO2_LEVELS[b.sex]) return null;
  const age = (dateOf(TODAY) - born) / 31557600000;
  return { L: VO2_LEVELS[b.sex][between(Math.floor(age / 10) - 2, 0, 5)], young: age < 20 };
}
const vo2Word = (v, L) => {
  const n = L.filter(q => v >= q).length;
  return n ? VO2_WORDS[n - 1] : "Low";
};

// ---------- The mountain ----------
// how the picture is laid out: foot is the VO2 max at its foot, y(v) the height of a number
function mountainPlan(v, w, h) {
  const T = vo2Table(),
    foot = (T ? Math.min(T.L[0], v) : v - 8) - 10,
    top = T ? Math.max(T.L[3] + 0.6, v + 2.4) : v + 6,
    L = T ? T.L : [0, 1, 2].map(k => Math.floor(top / 5) * 5 - 5 * (2 - k)), // without a table: plain numbers
    low = h * 0.88; // under it is only the front of the foot
  return { T, L, foot, low, w, h, r: w * 0.355, x: w * 0.41, y: q => low - ((q - foot) / (top - foot)) * (low - 12) };
}
// the lines from the foot to the top, one for every whole point, and thin ones between them that make the slopes
function mountainRings(v, M, fine = 40) {
  const O = [],
    n = Math.ceil(v) - Math.ceil(M.foot);
  for (let k = 0; k < n * 3; k++) {
    const q = Math.ceil(M.foot) + k / 3 - 1;
    if (q < M.foot || q > v - 0.12) continue;
    const f = (v - q) / (v - M.foot), // 1 at the foot, 0 at the top
      P = [];
    for (let i = 0; i < fine; i++) {
      const a = (i / fine) * 2 * Math.PI,
        ridge = Math.pow(0.5 + 0.5 * Math.cos(1.5 * (a - 0.5) + 0.5 * Math.sin(a)), 2), // two long arms run down to the plain
        bump = 0.8 + (0.12 + 0.34 * f) * ridge + 0.05 * f * Math.sin(5 * a + 1.4 * f) + 0.03 * Math.sin(8 * a - 2 * f),
        r = M.r * (0.42 * f + 0.58 * Math.pow(f, 1.9)) * bump;
      P.push([Math.cos(a) * r - M.r * 0.1 * f * (1 - f), Math.sin(a) * r]);
    }
    O.push({ P, q, whole: k % 3 === 0, five: k % 3 === 0 && Math.round(q) % 5 === 0, colour: mixColour(LAND, 1 - f) });
  }
  return O;
}
const MOUNTAIN_FLAT = 0.34; // how much of its depth is seen: he looks at it from a little above
const ringPoints = (R, M, spin, up) => {
  const ss = Math.sin(spin),
    cs = Math.cos(spin),
    y = M.low - (M.low - M.y(R.q)) * up;
  return R.P.map(p => [M.x + p[0] * cs - p[1] * ss, y + (p[0] * ss + p[1] * cs) * MOUNTAIN_FLAT]);
};
const darkOf = c => "rgb(" + c.match(/\d+/g).map((v, i) => Math.round(v * 0.2 + [20, 22, 23][i] * 0.8)) + ")";
// the lines of the levels behind the mountain, with their words at the side
const levelLines = M => '<path class="h-hair" d="' + M.L.map(q => "M0 " + twoDigits(M.y(q)) + "H" + M.w).join("") + '"/>';
const levelWords = (M, v) =>
  '<div class="h-levels">' +
  M.L.map((q, i) => {
    const here = M.T && v >= q && !(v >= M.L[i + 1]);
    return '<span style="top:' + twoDigits(M.y(q)) + 'px"' + (here ? ' class="on"' : "") + ">" + (M.T ? VO2_WORDS[i] : q) + "</span>";
  }).join("") +
  "</div>";
const mountain = (v, M) =>
  mountainRings(v, M, 24) // the card is small: fewer points, the same shape
    .map(R => {
      let d = "";
      aroundPoints(ringPoints(R, M, 0, 1), (c, V) => (d += c + V.map(q => Math.round(q * 10) / 10).join(" ")));
      return (
        '<path d="' +
        d +
        'Z" fill="' +
        darkOf(R.colour) +
        '" stroke="' +
        R.colour +
        '" stroke-width="' +
        (R.whole ? (R.five ? 1.75 : 1.1) : 0.6) +
        '"' +
        (R.whole ? "" : ' stroke-opacity=".28"') +
        "/>"
      );
    })
    .join("");
// smooth and closed through its points. go(name, numbers) draws it
function aroundPoints(P, go) {
  const n = P.length;
  go("M", P[0]);
  for (let i = 0; i < n; i++) {
    const a = P[(i + n - 1) % n],
      b = P[i],
      e = P[(i + 1) % n],
      g = P[(i + 2) % n];
    go("C", [b[0] + (e[0] - a[0]) / 6, b[1] + (e[1] - a[1]) / 6, e[0] - (g[0] - b[0]) / 6, e[1] - (g[1] - b[1]) / 6, e[0], e[1]]);
  }
}

// On the page he can turn it with a finger. When the page opens, it grows from its foot up to his number. Nothing runs while it stands still
HEALTH_LIVE["h-turn"] = box => {
  const v = +box.dataset.v,
    was = +box.dataset.was,
    w = +box.dataset.w,
    h = +box.dataset.h,
    sharp = Math.min(3, devicePixelRatio || 1),
    cv = document.createElement("canvas"),
    X = cv.getContext("2d"),
    M = mountainPlan(v, w, h),
    L = mountainRings(v, M),
    S = { spin: 0, vs: 0, up: 1 },
    room = 40, // under it, for the front of the foot
    side = 16; // and beside it, up to the edge of the page
  cv.width = (w + side * 2) * sharp;
  cv.height = (h + room) * sharp;
  cv.style.cssText = "left:" + -side + "px;width:" + (w + side * 2) + "px;height:" + (h + room) + "px";
  L.forEach(q => (q.solid = darkOf(q.colour)));
  // how high it was a year before: the line nearest to that number is drawn white
  const old = was ? L.reduce((a, q) => (Math.abs(q.q - was) < Math.abs(a.q - was) ? q : a)) : null;
  function draw() {
    X.setTransform(sharp, 0, 0, sharp, side * sharp, 0);
    X.clearRect(-side, 0, w + side * 2, h + room);
    X.lineJoin = "round";
    L.forEach(q => {
      X.beginPath();
      aroundPoints(ringPoints(q, M, S.spin, S.up), (c, V) =>
        c === "M" ? X.moveTo(V[0], V[1]) : X.bezierCurveTo(V[0], V[1], V[2], V[3], V[4], V[5])
      );
      X.closePath();
      X.globalAlpha = 1;
      X.fillStyle = q.solid;
      X.fill();
      X.globalAlpha = q === old ? 1 : q.whole ? 1 : 0.28;
      X.strokeStyle = q === old ? "#fff" : q.colour;
      X.lineWidth = q === old ? 2 : q.whole ? (q.five ? 1.75 : 1.1) : 0.6;
      X.stroke();
    });
    X.globalAlpha = 1;
  }
  let running = false,
    last = 0,
    P = null,
    grow = 0; // when it began to grow
  function run() {
    if (running) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(step);
  }
  function step(now) {
    if (!box.isConnected) return (running = false);
    const dt = between((now - last) / 1000, 0.001, 0.032);
    last = now;
    if (grow) {
      const f = between((now - grow) / 1000, 0, 1);
      S.up = 1 - Math.pow(1 - f, 3.2);
      S.spin = -1.1 * Math.pow(1 - f, 3);
      if (f === 1) grow = 0;
    }
    if (P) {
      const d = S.to - S.spin;
      S.vs = d * 14;
      S.spin += d * Math.min(1, dt * 24);
    } else if (S.vs) {
      S.spin += S.vs * dt;
      S.vs *= Math.exp(-2.2 * dt); // it runs out softly
      if (Math.abs(S.vs) < 0.02) S.vs = 0;
    }
    draw();
    if (!grow && !S.vs && !P) return (running = false);
    if (!grow && P && Math.abs(S.to - S.spin) < 0.002) return (running = false); // a finger that rests holds it still
    requestAnimationFrame(step);
  }
  box.prepend(cv);
  $(".h-g", box).remove();
  if (!wantsNoMotion() && !document.documentElement.classList.contains("n4calm") && Date.now() - ($("#page").__slideAt || 0) < 600) {
    S.up = 0.02;
    draw();
    setTimeout(() => {
      grow = performance.now();
      run();
    }, 180);
  } else draw();
  box.addEventListener("pointerdown", e => {
    if (e.button > 0 || P) return;
    try {
      box.setPointerCapture(e.pointerId);
    } catch (_) {}
    grow = 0;
    S.up = 1;
    P = { id: e.pointerId, x: e.clientX, spin: S.spin };
    S.to = S.spin;
    run();
  });
  box.addEventListener("pointermove", e => {
    if (!P || e.pointerId !== P.id) return;
    S.to = P.spin - ((e.clientX - P.x) / w) * 4.4;
    run();
  });
  const up = e => {
    if (!P || e.pointerId !== P.id) return;
    P = null;
    run();
  };
  box.addEventListener("pointerup", up);
  box.addEventListener("pointercancel", up);
};
let cardMountain = ["", ""]; // the last one drawn for the card: his number changes about once a week
const vo2Card = d => {
  const D = bandDay(d).day;
  if (D.vo2 == null) return "";
  const w = cardGraphWidth(),
    h = 226,
    M = mountainPlan(D.vo2, w, h),
    key = [D.vo2, w, M.L].join();
  if (cardMountain[0] !== key) cardMountain = [key, mountain(D.vo2, M)];
  return healthCard(
    "vo2",
    "Fitness",
    D.vo2.toFixed(1),
    "VO2 max",
    '<div class="h-in">' + graphSvg(w, h + 16, levelLines(M) + cardMountain[1]) + levelWords(M, D.vo2) + "</div>"
  );
};
addHealthPage("vo2", {
  title: "Fitness",
  day(d) {
    const D = bandDay(d).day,
      w = pageGraphWidth(),
      h = 300,
      v = D.vo2,
      M = mountainPlan(v, w, h),
      was = bandValue(shiftDay(d, -365), vo2Of),
      T = M.T,
      body = homeSettings().body,
      next = T ? T.L.findIndex(q => q > v) : -1,
      show = was != null && was < v - 0.3 && was > M.foot + 1; // only when the mountain has grown
    return {
      label: "VO2 max",
      value: v.toFixed(1),
      side: T ? [T.young ? "For age 20 to 29" : "For your age", vo2Word(v, T.L)] : D.fitAge != null ? ["As fit as at age", D.fitAge] : null,
      html:
        '<div class="h-plot h-whole"><div class="h-peak">' +
        graphSvg(w, h, levelLines(M)) +
        levelWords(M, v) +
        '<div class="h-turn" style="height:' +
        h +
        'px" data-w="' +
        w +
        '" data-h="' +
        h +
        '" data-v="' +
        v +
        '" data-was="' +
        (show ? was : "") +
        '">' +
        graphSvg(w, h, mountain(v, M)) +
        "</div></div></div>" +
        (show ? '<p class="h-white"><i></i>A year ago ' + was.toFixed(1) + "</p>" : ""),
      below:
        '<p class="h-say">How much oxygen your body can use when you go all out. A higher top means a fitter heart and lungs.</p>' +
        (T
          ? ""
          : '<div class="n4-list h-rows"><button class="n4-li h-li" data-a="n4go" data-k="n4body"><div class="n4-m"><b>Your level</b></div><em class="h-word">Add ' +
            [!body.bd && "birthday", !VO2_LEVELS[body.sex] && "sex"].filter(Boolean).join(" and ") +
            "</em>" +
            ROW_ARROW +
            "</button></div>") +
        simpleRows(
          [
            next >= 0 && ["To " + VO2_WORDS[next], (M.L[next] - v).toFixed(1) + smallUnit("more")],
            T && D.fitAge != null && ["As fit as at age", D.fitAge],
          ].concat(
            [30, 90, 180, 365].map(k => {
              const q = bandValue(shiftDay(d, -k), vo2Of);
              return q == null
                ? null
                : [{ 30: "A month before", 90: "3 months before", 180: "6 months before", 365: "A year before" }[k], q.toFixed(1)];
            })
          )
        ),
    };
  },
  range(r) {
    return measureRange("vo2", r, {
      of: vo2Of,
      show: v => v.toFixed(1),
      markText: v => v.toFixed(1).replace(".0", ""),
      edge: true,
      calm: true,
      pad: [2.4, 0.4],
      // the line of the way up, and its echo down the mountain
      draw: (P, F) => {
        const L = P.map(p => [p.x, p.y]),
          n = 15;
        return [...Array(n)]
          .map((_, i) => {
            const k = n - 1 - i,
              drop = k * 5 + k * k * 0.55,
              flat = Math.max(0.3, 1 - k * 0.05),
              mid = meanOf(L.map(p => p[1]));
            return strokePath(
              smoothLine(L.map(p => [p[0], mid + (p[1] - mid) * flat + drop])),
              mixColour(LAND, 1 - k / n),
              'opacity="' + twoDigits(k ? 0.62 * (1 - k / n) : 1) + '"' + (k ? ' style="stroke-width:1.1"' : "")
            );
          })
          .join("");
      },
    });
  },
});
