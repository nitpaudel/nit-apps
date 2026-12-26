// Fitness (VO2 max): a mountain seen from above, like on a hiking map. Every line is one point higher, so more lines is fitter.

const vo2Of = r => r.day.vo2;
const LAND = [
  [0, [98, 88, 70]],
  [0.35, [232, 214, 160]],
  [0.7, [120, 214, 170]],
  [1, [60, 220, 220]],
];
// the lines of the mountain, from its foot to its top: { P points around the middle, up 0 to 1, colour, thick }
function mountainLines(v, w, h) {
  const n = between(Math.round(v - 36), 4, 24),
    R = Math.min(w, h) / 2 - 3,
    wide = w / h;
  return [...Array(n)].map((_, k) => {
    const f = 1 - (k + (v % 1) * 0.6) / (n + 0.8), // from the foot, 1, to the top, 0
      P = [],
      cx = (1 - f) * w * 0.1,
      cy = (f - 1) * h * 0.09;
    for (let i = 0; i < 44; i++) {
      const a = (i / 44) * 2 * Math.PI,
        bump = 1 + 0.15 * Math.sin(2 * a + 0.7 + f) + 0.1 * Math.sin(3 * a - 1.1 + 1.6 * f) + 0.045 * Math.sin(5 * a + 2 * f),
        r = (R * Math.pow(f, 0.9) * bump) / 1.27;
      P.push([cx + Math.cos(a) * r * wide, cy + Math.sin(a) * r]);
    }
    return { P, up: 1 - f, colour: mixColour(LAND, 1 - f), thick: k % 5 ? 1 : 1.75 };
  });
}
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
const mountain = (v, w, h) =>
  mountainLines(v, w, h)
    .map(L => {
      let d = "";
      aroundPoints(
        L.P.map(p => [p[0] + w / 2, p[1] + h / 2]),
        (c, V) => (d += c + V.map(twoDigits).join(" "))
      );
      return '<path d="' + d + 'Z" fill="' + L.colour + '" fill-opacity=".055" stroke="' + L.colour + '" stroke-width="' + L.thick + '"/>';
    })
    .join("");

// ---------- The mountain he can turn ----------
// On the page of a day the same lines are drawn on a canvas. Seen from above it looks like the card. A finger lifts it up, so every line
// stands at its own height, and turns it; let go, it turns on a little and lies down again. Nothing runs while it lies still.
HEALTH_LIVE["h-turn"] = box => {
  const w = +box.dataset.w,
    h = +box.dataset.h,
    room = 46, // over and under it, for the top and the foot when it stands
    sharp = Math.min(3, devicePixelRatio || 1),
    cv = document.createElement("canvas"),
    X = cv.getContext("2d"),
    base = mountainLines(+box.dataset.v, w, h),
    tall = h * 0.46,
    rgb = c => c.match(/\d+/g).map(Number),
    S = { tilt: 0, spin: 0, vt: 0, vs: 0, held: false, lift: 0 };
  cv.width = w * sharp;
  cv.height = (h + room * 2) * sharp;
  cv.style.cssText = "width:" + w + "px;height:" + (h + room * 2) + "px;top:" + -room + "px";
  // two lines more between two lines, only seen when it stands: they make its sides
  const L = base.flatMap((a, i) => {
    const b = base[i + 1],
      mid = f => ({
        P: a.P.map((p, k) => [p[0] + (b.P[k][0] - p[0]) * f, p[1] + (b.P[k][1] - p[1]) * f]),
        up: a.up + (b.up - a.up) * f,
        colour: a.colour,
        thin: true,
      });
    return b ? [a, mid(1 / 3), mid(2 / 3)] : [a];
  });
  L.forEach(q => (q.solid = "rgb(" + rgb(q.colour).map((v, i) => Math.round(v * 0.42 + [9, 12, 12][i] * 0.58)) + ")"));
  // one light for all of it, from the left
  const light = X.createLinearGradient(-w * 0.42, 0, w * 0.42, 0);
  light.addColorStop(0, "rgba(6,9,9,0)");
  light.addColorStop(0.55, "rgba(6,9,9,.24)");
  light.addColorStop(1, "rgba(6,9,9,.48)");
  function draw() {
    const t = S.tilt,
      st = Math.sin(t),
      ct = Math.cos(t),
      ss = Math.sin(S.spin),
      cs = Math.cos(S.spin),
      stands = between(t / 0.5, 0, 1),
      far = w * 2.6;
    X.setTransform(sharp, 0, 0, sharp, 0, 0);
    X.clearRect(0, 0, w, h + room * 2);
    X.translate(w / 2, h / 2 + room + st * tall * 0.42);
    X.lineJoin = "round";
    L.forEach(q => {
      if (q.thin && stands < 0.03) return;
      const z = q.up * tall,
        P = q.P.map(p => {
          const x = p[0] * cs - p[1] * ss,
            y = p[0] * ss + p[1] * cs,
            k = far / (far - (y * st + z * ct) * stands); // what is nearer is a little bigger
          return [x * k, (y * ct - z * st) * k];
        });
      X.beginPath();
      aroundPoints(P, (c, V) => (c === "M" ? X.moveTo(V[0], V[1]) : X.bezierCurveTo(V[0], V[1], V[2], V[3], V[4], V[5])));
      X.closePath();
      if (stands > 0) {
        // solid
        X.globalAlpha = stands;
        X.fillStyle = q.solid;
        X.fill();
      }
      if (!q.thin && stands < 1) {
        X.globalAlpha = 0.055;
        X.fillStyle = q.colour;
        X.fill();
      }
      X.globalAlpha = q.thin ? stands * 0.2 : 1;
      X.strokeStyle = q.colour;
      X.lineWidth = q.thin ? 0.75 : q.thick;
      X.stroke();
    });
    if (stands > 0) {
      X.globalCompositeOperation = "source-atop";
      X.globalAlpha = stands;
      X.fillStyle = light;
      X.fillRect(-w / 2, -h, w, h * 2);
      X.globalCompositeOperation = "source-over";
    }
    X.globalAlpha = 1;
  }
  let running = false,
    last = 0;
  function run() {
    if (running) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(step);
  }
  function step(now) {
    if (!box.isConnected) return (running = false);
    const dt = Math.min(0.032, Math.max(0.001, (now - last) / 1000));
    last = now;
    // two soft springs: how far it stands, and how far it has turned
    const goal = S.held ? S.lift : 0,
      full = 2 * Math.PI,
      home = Math.round(S.spin / full) * full;
    S.vt += ((goal - S.tilt) * (S.held ? 90 : 14) - S.vt * (S.held ? 17 : 7.4)) * dt;
    S.tilt += S.vt * dt;
    if (S.held) {
      const d = S.to - S.spin;
      S.vs = d * 16;
      S.spin += d * Math.min(1, dt * 22);
    } else {
      S.vs += (-(S.spin - home) * 6 - S.vs * 3.4) * dt;
      S.spin += S.vs * dt;
    }
    if (!S.held && Math.abs(S.tilt) < 0.002 && Math.abs(S.vt) < 0.01 && Math.abs(S.spin - home) < 0.002 && Math.abs(S.vs) < 0.01) {
      S.tilt = S.spin = S.vt = S.vs = 0;
      draw();
      return (running = false);
    }
    draw();
    // a finger that rests holds it still: nothing to draw until it moves
    if (S.held && Math.abs(goal - S.tilt) < 0.003 && Math.abs(S.vt) < 0.02 && Math.abs(S.to - S.spin) < 0.003) return (running = false);
    requestAnimationFrame(step);
  }
  box.replaceChildren(cv);
  draw();
  let P = null;
  box.addEventListener("pointerdown", e => {
    if (e.button > 0 || P) return;
    try {
      box.setPointerCapture(e.pointerId);
    } catch (_) {}
    P = { id: e.pointerId, x: e.clientX, y: e.clientY, spin: S.spin, t: Date.now() };
    S.held = true;
    S.lift = 1.02;
    S.to = S.spin;
    run();
  });
  const move = e => {
    if (!P || e.pointerId !== P.id) return;
    P.far = Math.max(P.far || 0, Math.abs(e.clientX - P.x));
    S.to = P.spin - ((e.clientX - P.x) / w) * 4.4;
    S.lift = between(1.02 - (e.clientY - P.y) / 260, 0.45, 1.3);
    run();
  };
  const up = e => {
    if (!P || e.pointerId !== P.id) return;
    // a tap without a turn: it stands up and goes once round by itself
    if (e.type === "pointerup" && !(P.far > 8) && Date.now() - P.t < 350) {
      S.vt = 5;
      S.vs = 9;
    }
    P = null;
    S.held = false;
    run();
  };
  box.addEventListener("pointermove", move);
  box.addEventListener("pointerup", up);
  box.addEventListener("pointercancel", up);
  // when the page opens it stands for a moment and lies down, so he sees that it can
  if (!wantsNoMotion() && Date.now() - ($("#page").__slideAt || 0) < 600)
    setTimeout(() => {
      if (!box.isConnected || S.held) return;
      S.vt = 4.6;
      S.vs = -1.6;
      run();
    }, 420);
};
const vo2Card = d => {
  const D = bandDay(d).day;
  if (D.vo2 == null) return "";
  const w = cardGraphWidth();
  return healthCard(
    "vo2",
    "Fitness",
    D.vo2.toFixed(1),
    "VO2 max",
    '<div class="h-in">' + graphSvg(w, 196, mountain(D.vo2, w, 196)) + "</div>"
  );
};
addHealthPage("vo2", {
  title: "Fitness",
  day(d) {
    const D = bandDay(d).day,
      w = pageGraphWidth();
    return {
      label: "VO2 max",
      value: D.vo2.toFixed(1),
      side: D.fitAge != null && ["As fit as at age", D.fitAge],
      html:
        '<div class="h-plot h-whole"><div class="h-turn" style="height:310px" data-w="' +
        w +
        '" data-h="310" data-v="' +
        D.vo2 +
        '">' +
        graphSvg(w, 310, mountain(D.vo2, w, 310)) +
        "</div></div>",
      below: simpleRows(
        [30, 90, 180, 365].map(k => {
          const v = bandValue(shiftDay(d, -k), vo2Of);
          return v == null
            ? null
            : [{ 30: "A month before", 90: "3 months before", 180: "6 months before", 365: "A year before" }[k], v.toFixed(1)];
        })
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
