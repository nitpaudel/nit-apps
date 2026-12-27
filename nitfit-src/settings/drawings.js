// The drawings of the profile and Settings. All of them are his own numbers:
// the iris (every exercise of a year is one hair line round his photo), the spring of his weeks, the shape of his body from the tape,
// and the small drawings on the doors of Settings.

const DAY_INK = { b: "#a192ff", c: "#e6405c", l: "#ffc02e", x: "#c4cad6" }; // back, chest, legs, and any other workout
const ringInk = (k, clear) => {
  const h = DAY_INK[k];
  return "rgba(" + parseInt(h.slice(1, 3), 16) + "," + parseInt(h.slice(3, 5), 16) + "," + parseInt(h.slice(5, 7), 16) + "," + clear + ")";
};

// ---------- The iris ----------
// Each day of the last 52 weeks has its own place on the circle, today at the top and the past running back against the clock.
// A day is a small fan, one line for each exercise, longer when he did more reps. Legs lie inside, chest in the middle, back outside.
const IRIS_DAYS = 364;
const irisDays = () =>
  makeMemo("iris" + TODAY, () => {
    const from = shiftDay(TODAY, 1 - IRIS_DAYS),
      out = {};
    finishedWorkouts(sessionsSorted()).forEach(s => {
      if (s.d < from || s.d > TODAY) return;
      const by = {};
      sessionSets(s.id)
        .filter(x => !x.w)
        .forEach(x => (by[x.exId] = (by[x.exId] || 0) + (+x.reps || 0)));
      const reps = Object.values(by);
      if (reps.length) (out[s.d] = out[s.d] || []).push({ s, k: dayKindOf(s.dayKey) || "x", reps });
    });
    return out;
  });
const IRIS_RINGS = { l: [0.335, 0.315], c: [0.497, 0.335], b: [0.66, 0.312], x: [0.497, 0.335] }; // where a line starts and how long it gets
const irisAngle = back => -Math.PI / 2 - ((back + 3.5) / (IRIS_DAYS + 7)) * 2 * Math.PI;
const irisBack = a => {
  const f = (-Math.PI / 2 - a) / (2 * Math.PI);
  return Math.round((f - Math.floor(f)) * (IRIS_DAYS + 7) - 3.5);
};

function sharpCanvas(cv, w, h) {
  const r = Math.min(3, window.devicePixelRatio || 2);
  if (cv.width !== Math.round(w * r)) {
    cv.width = Math.round(w * r);
    cv.height = Math.round(h * r);
  }
  const g = cv.getContext("2d");
  g.setTransform(r, 0, 0, r, 0, 0);
  g.clearRect(0, 0, w, h);
  return g;
}
// one colour that is clear at the photo, full in its own ring and soft at the tips
function irisInk(g, k, R, x, y, bright) {
  const [a, l] = IRIS_RINGS[k],
    end = Math.min(1, a + l * 1.12),
    c = g.createRadialGradient(x, y, 0, x, y, end * R);
  c.addColorStop(0, ringInk(k, bright ? 0.5 : 0));
  c.addColorStop(a / end, ringInk(k, bright ? 0.5 : 0));
  c.addColorStop((a + l * 0.34) / end, ringInk(k, 1));
  c.addColorStop((a + l * 0.62) / end, ringInk(k, 0.92));
  c.addColorStop(1, ringInk(k, bright ? 1 : 0.4));
  return c;
}
// the lines of one workout round the angle a. wide: how much room the day has, in radians
function irisFan(g, W, a, wide, R, x, y) {
  const [r0, l] = IRIS_RINGS[W.k],
    n = W.reps.length;
  W.reps.forEach((reps, j) => {
    const f = n > 1 ? (j / (n - 1)) * 2 - 1 : 0,
      b = a + (f * wide) / 2,
      long = l * (1 - Math.abs(f) * 0.42) * Math.min(1.12, 0.38 + reps / 48),
      cs = Math.cos(b),
      sn = Math.sin(b);
    g.moveTo(x + cs * r0 * R, y + sn * r0 * R);
    g.lineTo(x + cs * (r0 + long) * R, y + sn * (r0 + long) * R);
  });
}
// R: how far the longest line reaches. only: draw just this day, bright
function drawIris(cv, size, R, only) {
  const g = sharpCanvas(cv, size, size),
    x = size / 2,
    D = irisDays(),
    step = (2 * Math.PI) / (IRIS_DAYS + 7);
  const thin = { l: 0.54, c: 0.6, x: 0.6, b: 0.66 };
  if (!only) {
    // every day has its place, so a year that has just begun is a circle that waits to be filled
    g.beginPath();
    for (let i = 0; i < IRIS_DAYS; i += 2) {
      const a = irisAngle(i),
        cs = Math.cos(a),
        sn = Math.sin(a);
      g.moveTo(x + cs * 0.335 * R, x + sn * 0.335 * R);
      g.lineTo(x + cs * 0.36 * R, x + sn * 0.36 * R);
    }
    g.lineWidth = 0.5;
    g.strokeStyle = "rgba(235,235,245,.2)";
    g.stroke();
  }
  ["b", "c", "x", "l"].forEach(k => {
    g.beginPath();
    for (let i = 0; i < IRIS_DAYS; i++) {
      const d = shiftDay(TODAY, -i);
      if (only && d !== only) continue;
      (D[d] || []).filter(W => W.k === k).forEach(W => irisFan(g, W, irisAngle(i), step * (only ? 3.2 : 2.3), R, x, x));
    }
    g.strokeStyle = irisInk(g, k, R, x, x, !!only);
    g.lineWidth = (only ? 1.6 : thin[k]) * Math.max(0.6, R / 186);
    g.stroke();
  });
}
// a piece of the same iris, opened up: the seven days ds side by side, seen from far under it
function drawIrisWeek(cv, w, h, ds) {
  const g = sharpCanvas(cv, w, h),
    D = irisDays(),
    R = h * 1.42,
    y = R + 6,
    x = w / 2,
    open = Math.asin(Math.min(0.99, (w * 0.5 - 22) / (R * 0.86))) * 2,
    step = open / 7;
  g.lineWidth = 1.8;
  ["b", "c", "x", "l"].forEach(k => {
    g.beginPath();
    ds.forEach((d, i) =>
      (D[d] || []).filter(W => W.k === k).forEach(W => irisFan(g, W, -Math.PI / 2 + (i - 3) * step, step * 0.86, R, x, y))
    );
    g.strokeStyle = irisInk(g, k, R, x, y);
    g.stroke();
  });
}
const irisHtml = (size, photo, act) =>
  '<div class="pf-iris" style="width:' +
  size +
  "px;height:" +
  size +
  'px"><canvas class="pf-ic" style="width:' +
  size +
  "px;height:" +
  size +
  'px"></canvas><canvas class="pf-id" style="width:' +
  size +
  "px;height:" +
  size +
  'px"></canvas><button data-a="' +
  act[0] +
  '"' +
  (act[1] || "") +
  ' aria-label="Your details">' +
  avatarHtml(photo) +
  "</button></div>";
const irisReach = size => size / 2 - 3;

// SPEED: 1,600 lines take a moment, so the eye is drawn once, as large as the screen, and kept until the log changes. The first time it waits
// until the sheet has come up, and then the eye opens
let irisKept = null;
const irisReady = () => !!irisKept && irisKept.D === irisDays() && irisKept.w === profileWidth();
function paintIris(cv, size) {
  if (!irisReady()) {
    const w = profileWidth(),
      big = Math.min(w, 460),
      c = document.createElement("canvas");
    drawIris(c, big, irisReach(big));
    irisKept = { D: irisDays(), w, c };
  }
  sharpCanvas(cv, size, size).drawImage(irisKept.c, 0, 0, size, size);
  cv.classList.add("in");
}

// draw every iris that stands in root, and let a finger read the big one
function wakeIris(root) {
  $$(".pf-iris", root).forEach(b => {
    const size = b.clientWidth || parseFloat(b.style.width);
    const cv = $(".pf-ic", b);
    if (irisReady()) paintIris(cv, size);
    else setTimeout(() => cv.isConnected && paintIris(cv, size), 380);
    if (b.closest('[data-v="root"]')) bindIris(b, size);
  });
  $$("canvas.pf-wk", root).forEach(c => drawIrisWeek(c, parseFloat(c.style.width), parseFloat(c.style.height), c.dataset.d.split(",")));
}
let irisHeld = false; // a finger reads the iris: the sheet must not move with it
function bindIris(box, size) {
  const R = irisReach(size),
    name = $(".pf-name", box.parentNode),
    first = name.innerHTML;
  let shown = null,
    timer = 0,
    x0 = 0,
    y0 = 0,
    down = false;
  const show = d => {
    if (d === shown) return;
    shown = d;
    box.classList.toggle("on", !!d);
    if (!d) return (name.innerHTML = first);
    const L = irisDays()[d],
      n = L.reduce((a, W) => a + W.reps.length, 0),
      sets = L.reduce((a, W) => a + sessionSets(W.s.id).filter(z => !z.w).length, 0);
    drawIris($(".pf-id", box), size, R, d);
    name.innerHTML =
      "<b>" +
      esc(L.map(W => sessionName(W.s)).join(" and ")) +
      "</b><span>" +
      irisDate(d) +
      "</span><span>" +
      plural(n, "exercise") +
      ", " +
      plural(sets, "set") +
      "</span>";
    haptic();
  };
  // the trained day closest to the finger
  const dayAt = t => {
    const r = box.getBoundingClientRect(),
      dx = t.clientX - r.left - size / 2,
      dy = t.clientY - r.top - size / 2;
    if (!irisHeld && Math.hypot(dx, dy) < R * 0.33) return null;
    const i = irisBack(Math.atan2(dy, dx)),
      D = irisDays();
    for (let q = 0; q < 40; q++)
      for (const j of [i - q, i + q]) if (j >= 0 && j < IRIS_DAYS && D[shiftDay(TODAY, -j)]) return shiftDay(TODAY, -j);
    return null;
  };
  box.addEventListener(
    "touchstart",
    e => {
      const t = e.touches[0];
      x0 = t.clientX;
      y0 = t.clientY;
      down = true;
      clearTimeout(timer);
      if (dayAt(t))
        timer = setTimeout(() => {
          irisHeld = true;
          show(dayAt(t));
        }, 130);
    },
    { passive: true }
  );
  box.addEventListener(
    "touchmove",
    e => {
      const t = e.touches[0];
      if (!irisHeld) {
        if (Math.hypot(t.clientX - x0, t.clientY - y0) > 8) {
          clearTimeout(timer);
          down = false;
        }
        return;
      }
      if (e.cancelable) e.preventDefault();
      const d = dayAt(t);
      if (d) show(d);
    },
    { passive: false }
  );
  const up = e => {
    clearTimeout(timer);
    if (!irisHeld && down && e.type === "touchend" && e.changedTouches[0]) {
      const d = dayAt(e.changedTouches[0]);
      if (d) show(d === shown ? null : d);
    } else if (irisHeld) show(null);
    irisHeld = down = false;
  };
  box.addEventListener("touchend", up);
  box.addEventListener("touchcancel", up);
}
const irisDate = d => {
  const x = dateOf(d);
  return DAYS_SHORT[x.getDay()] + " " + dateText(d);
};

// ---------- The spring of his weeks ----------
// one loop for every week, taller with every day he trained. A week without training leaves a gap, so an unbroken spring is an unbroken run
function weekLoops() {
  const n = 53,
    a = weekStartOf(TODAY),
    days = exerciseHistory().days,
    out = [];
  for (let i = n - 1; i >= 0; i--) {
    const f = shiftDay(a, -7 * i),
      e = shiftDay(f, 6);
    out.push(days.filter(d => d >= f && d <= e).length);
  }
  return out;
}
function springSvg(w, h) {
  const L = weekLoops(),
    rx = 11,
    gap = (w - 2 * rx - 2) / (L.length - 1);
  return graphSvg(
    w,
    h,
    '<defs><linearGradient id="pfsp" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="' +
      w +
      '" y2="0"><stop offset="0" stop-color="#a192ff"/><stop offset=".5" stop-color="#e6405c"/><stop offset="1" stop-color="#ffc02e"/></linearGradient></defs><g fill="none" stroke="url(#pfsp)" stroke-width="1.1">' +
      L.map((n, i) =>
        n
          ? '<ellipse cx="' +
            twoDigits(rx + 1 + i * gap) +
            '" cy="' +
            h / 2 +
            '" rx="' +
            rx +
            '" ry="' +
            twoDigits(((h - 2) / 2) * (0.16 + (0.84 * n) / 7)) +
            '"/>'
          : ""
      ).join("") +
      "</g>"
  );
}

// ---------- His shape ----------
// every line is a tape round the body. The widths are his own sizes, the lines between two sizes run smoothly from one to the other
const SHAPE_PARTS = [
  ["shoulders", 0.17],
  ["chest", 0.42],
  ["waist", 0.88],
];
const shapeSizes = () => {
  const M = homeSettings().meas,
    of = id => +(M.find(m => m.id === id) || {}).v || 0;
  return SHAPE_PARTS.map(p => of(p[0]));
};
function shapePaths(cx, w, h, S, n) {
  const P = SHAPE_PARTS.map((p, i) => [p[1], S[i] / S[0]]);
  P.unshift([0, 0.3]); // the neck
  P.push([1, P[3][1] * 1.05]); // under the waist it opens again a little
  const wide = f => {
    let i = 0;
    while (i < P.length - 2 && f > P[i + 1][0]) i++;
    const t = between((f - P[i][0]) / (P[i + 1][0] - P[i][0]), 0, 1);
    return P[i][1] + (P[i + 1][1] - P[i][1]) * (i ? t * t * (3 - 2 * t) : Math.pow(Math.sin((t * Math.PI) / 2), 0.8));
  };
  let d = "";
  for (let j = 0; j < n; j++) {
    const f = j / (n - 1),
      r = (w / 2) * wide(f),
      y = 4 + f * (h - 26),
      sag = 2 + r * 0.09;
    d +=
      "M" + twoDigits(cx - r) + " " + twoDigits(y) + "Q" + cx + " " + twoDigits(y + sag * 2) + " " + twoDigits(cx + r) + " " + twoDigits(y);
  }
  return d;
}
const shapeInk = (id, x0, x1) =>
  '<linearGradient id="' +
  id +
  '" gradientUnits="userSpaceOnUse" x1="' +
  x0 +
  '" y1="0" x2="' +
  x1 +
  '" y2="0"><stop offset="0" stop-color="#e6405c" stop-opacity=".25"/><stop offset=".5" stop-color="#ff6f7f"/><stop offset="1" stop-color="#e6405c" stop-opacity=".25"/></linearGradient>';

// ---------- The doors of Settings ----------
const doorSvg = (id, w, h) => {
  const c = homeSettings(),
    line = (x1, y1, x2, y2, col, wd, op) =>
      '<path d="M' +
      twoDigits(x1) +
      " " +
      twoDigits(y1) +
      "L" +
      twoDigits(x2) +
      " " +
      twoDigits(y2) +
      '" stroke="' +
      col +
      '" stroke-width="' +
      (wd || 1.4) +
      '"' +
      (op ? ' stroke-opacity="' + op + '"' : "") +
      "/>";
  let s = "";
  if (id === "train") {
    // seven days as rays of the iris, the ones he wants to train are lit
    const cx = w / 2,
      r1 = h * 0.72,
      r2 = h * 1.62,
      y = r2 + 1;
    for (let i = 0; i < 7; i++)
      for (let j = -3; j <= 3; j++) {
        const a = -Math.PI / 2 + (i - 3) * 0.172 + j * 0.0165,
          on = i < c.goal,
          e = r2 - Math.abs(j) * (r2 - r1) * 0.16 - ((i * 5) % 3) * 3;
        s += line(
          cx + Math.cos(a) * r1,
          y + Math.sin(a) * r1,
          cx + Math.cos(a) * e,
          y + Math.sin(a) * e,
          on ? DAY_INK["lcb"[i % 3]] : "#fff",
          1.1,
          on ? 1 - Math.abs(j) * 0.1 : 0.16
        );
      }
  }
  if (id === "logging") {
    // the sets of an exercise, filled one after the other
    [1, 1, 0.56, 0, 0].forEach((f, i) => {
      const y = 10 + i * ((h - 20) / 4);
      s += line(2, y, w - 2, y, "#fff", 1.4, 0.16) + (f ? line(2, y, 2 + (w - 4) * f, y, "#a192ff", 1.8) : "");
    });
  }
  if (id === "body") {
    const S = shapeSizes();
    s =
      "<defs>" +
      shapeInk("pfdb", w / 2 - 52, w / 2 + 52) +
      '</defs><path stroke="url(#pfdb)" stroke-width="1.1" d="' +
      shapePaths(w / 2, 102, h, S[0] && S[2] ? (S[1] ? S : [S[0], (S[0] + S[2]) / 2, S[2]]) : [47, 40, 32], 13) +
      '"/>';
  }
  if (id === "notif") {
    // the day from midnight to midnight, a tall line where something will be said
    const at = t => {
        const m = /(\d+):(\d+) (AM|PM)/.exec(t || "");
        return m ? (+m[1] % 12) + +m[2] / 60 + (m[3] === "PM" ? 12 : 0) : null;
      },
      N = c.notif,
      T = N.all ? [N.wo ? at(N.woT) : null, N.wi ? at(N.wiT) : null, N.wk ? 20 : null].filter(x => x != null) : [];
    for (let i = 0; i <= 48; i++) {
      const x = 2 + (i / 48) * (w - 4),
        hr = i / 2,
        on = T.some(t => Math.abs(t - hr) < 0.26);
      s += line(x, h - 4, x, h - 4 - (on ? h - 14 : i % 12 ? 8 : 15), on ? "#6fd9c8" : "#fff", on ? 1.8 : 1, on ? 1 : 0.2);
    }
  }
  if (id === "look") {
    // his Home, only its outlines
    const r = (x, y, a, b, on) =>
        '<rect x="' +
        x +
        '" y="' +
        y +
        '" width="' +
        a +
        '" height="' +
        b +
        '" rx="5" stroke="' +
        (on ? "#5aa2f2" : "#fff") +
        '" stroke-opacity="' +
        (on ? 1 : 0.24) +
        '" stroke-width="1.2"/>',
      x = w / 2 - 42;
    s = r(x, 1, 84, 24, 1) + r(x, 31, 39, 24) + r(x + 45, 31, 39, 24) + r(x, 61, 39, 24) + r(x + 45, 61, 39, 24);
  }
  if (id === "data") {
    // his months on top of each other, a line as long as the sets he did in it
    const M = {};
    exerciseHistory().days.forEach(d => (M[d.slice(0, 7)] = (M[d.slice(0, 7)] || 0) + exerciseHistory().day[d]));
    const k = Object.keys(M).sort().slice(-12),
      top = Math.max(1, ...k.map(q => M[q]));
    for (let i = 0; i < 12; i++) {
      const v = k[i] ? M[k[i]] / top : 0,
        y = h - 4 - i * ((h - 8) / 11);
      s += line(
        w / 2 - (w / 2 - 2) * Math.max(0.04, v),
        y,
        w / 2 + (w / 2 - 2) * Math.max(0.04, v),
        y,
        "#dfe3ea",
        1.4,
        v ? 0.35 + (i / 11) * 0.6 : 0.16
      );
    }
  }
  return (
    '<svg class="pf-ds" width="' +
    w +
    '" height="' +
    h +
    '" viewBox="0 0 ' +
    w +
    " " +
    h +
    '" fill="none" stroke-linecap="round" aria-hidden="true">' +
    s +
    "</svg>"
  );
};
