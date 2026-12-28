// The Trump card, the story: where every blade of glass, the big body, the eye and the light stand at any moment.
// Only numbers, no drawing (workout/trump-paint.js draws them). Every number follows from how long he has been holding,
// so when he lets go the whole story simply runs back into the closed card.
// The card is cut into one blade of glass for each exercise of today. He holds: the blades turn, his body grows behind them until it
// fills the screen, and one blade after the other faces him with the muscle of its exercise. What the plan leaves out turns to dust,
// what stays closes into one card.

const trumpStep01 = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const trumpEase = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * t * (t * (6 * t - 15) + 10);
};
const trumpMix = (a, b, k) => (a.length ? a.map((v, i) => v * (1 - k) + b[i] * k) : a * (1 - k) + b * k);

// Where to look for each muscle: front 0 or back 1, x and y in the picture of the body, dots for one unit (the width of the card)
const TRUMP_LOOK = {
  Chest: [0, 238, 266, 241, 250, 276, 215, 352, 276, 198],
  "Front Delts": [0, 192, 262, 292, 404, 262, 240],
  "Side Delts": [0, 162, 276, 190, 435, 276, 190],
  Biceps: [0, 162, 349, 185, 433, 349, 185],
  Abs: [0, 298, 430, 284],
  Obliques: [0, 236, 420, 240],
  Neck: [0, 298, 174, 198],
  Quads: [0, 225, 664, 297, 208, 694, 178, 372, 704, 178],
  Adductors: [0, 272, 610, 215],
  Lats: [1, 240, 399, 241, 246, 414, 275, 356, 399, 260],
  "Upper Back": [1, 246, 272, 258, 356, 276, 198],
  Traps: [1, 300, 214, 258],
  "Rear Delts": [1, 172, 240, 185, 424, 238, 250],
  Triceps: [1, 156, 344, 260, 446, 344, 198],
  Forearms: [1, 116, 484, 189, 483, 484, 189],
  "Lower Back": [1, 299, 446, 240],
  Glutes: [1, 246, 559, 284, 352, 559, 236],
  Hamstrings: [1, 206, 710, 284, 392, 710, 220],
  Calves: [1, 190, 939, 284, 410, 939, 230],
};
// how the body stands on the closed card: big and half out of the picture
const TRUMP_BASE = [
  [250, 312, 280],
  [250, 292, 280],
  [298, 715, 345],
  [299, 700, 345],
];

// what the drawing has to know about today's exercises
function trumpCast(items) {
  const seen = {},
    votes = [0, 0, 0, 0],
    ex = items.map(it => {
      const tags = tagsOf(it.ex).filter(m => TRUMP_LOOK[m]),
        L = TRUMP_LOOK[tags[0]];
      if (!L) return { id: it.ex, side: -1, at: null, m: [], n: it.n, left: it.left };
      const views = (L.length - 1) / 3,
        k = (seen[tags[0]] = (seen[tags[0]] || 0) + 1) - 1,
        v = 1 + (k % views) * 3,
        at = [L[v], L[v + 1], L[v + 2] * (k >= views ? 0.86 : 1)],
        name = L[0] ? "back" : "front";
      votes[L[0] + (["Quads", "Adductors", "Glutes", "Hamstrings", "Calves"].includes(tags[0]) ? 2 : 0)] += it.n;
      return {
        id: it.ex,
        side: L[0],
        at,
        n: it.n,
        left: it.left,
        m: tags.filter(m => BODY_VIEWS[name].includes(m)).map((m, i) => [m, i ? (i > 1 ? 0.25 : 0.4) : 1]),
      };
    }),
    b = votes.indexOf(Math.max(...votes));
  ex.forEach(e => {
    // an exercise of his own without a known muscle: the body as it stands on the card, nothing lit
    if (e.side < 0) {
      e.side = b % 2;
      e.at = TRUMP_BASE[b];
    }
  });
  return { ex, side: b % 2, base: TRUMP_BASE[b], keep: ex.map((e, i) => i).filter(i => ex[i].n) };
}

// A card he has used: his body with everything that workout trained. body: the body of its largest part, m: its muscles
function trumpUsedCast(items) {
  const c = trumpCast(items.map(it => ({ ex: it.ex, n: it.n || 1, left: 1 }))),
    m = {};
  c.ex.forEach(e => e.side === c.side && e.m.forEach(([k, v]) => (m[k] = Math.max(m[k] || 0, v))));
  return { side: c.side, at: c.base, m: Object.entries(m) };
}

// the times of the story, in seconds. hold = how long he has to hold
function trumpTimes(cast, hold) {
  const N = cast.ex.length,
    open = Math.min(2.4, Math.max(1.1, hold * 0.085)),
    close = Math.min(3, Math.max(1.35, hold * 0.105)),
    from = open,
    to = hold - close * 0.86,
    w = cast.ex.map(e => (e.n ? 1 : 0.86)),
    all = w.reduce((a, v) => a + v, 0),
    at = [];
  let t = from;
  w.forEach(v => {
    at.push(t);
    t += (v / all) * (to - from);
  });
  at.push(to);
  return { N, hold, open, close, at };
}
// which exercise stands in front, as a smooth number, and how far its moment is
function trumpWalk(T, t) {
  const N = T.N;
  if (t <= T.at[0]) return { w: 0, i: 0, p: 0 };
  for (let i = 0; i < N; i++)
    if (t < T.at[i + 1]) {
      const d = T.at[i + 1] - T.at[i],
        p = (t - T.at[i]) / d,
        turn = Math.min(0.6, 0.95 / d);
      return { w: i + (i < N - 1 ? 0.05 * p + 0.95 * trumpEase(1 - turn, 1, p) : 0), i, p };
    }
  return { w: N - 1, i: N - 1, p: 1 };
}
// how far exercise i has turned to dust
function trumpGone(T, i, t) {
  const d = T.at[i + 1] - T.at[i],
    from = T.at[i] + Math.min(0.34, Math.max(0, (d - 0.78) * 0.22)),
    long = Math.min(1.9, 1.08 + Math.max(0, d - 0.78) * 0.5);
  return Math.min(1, Math.max(0, (t - from) / long));
}

const TRUMP_TILT = [0.2, -0.13, 0.3, 0.05, -0.25, 0.15, 0.35, -0.1, 0.2, -0.18, 0.12, -0.22];
const TRUMP_LINGER = 1.5; // the words stay this long before the card flies to its place

function trumpEye(eye, at, F, cy, focus, ap) {
  const f = at.map((v, i) => v - eye[i]),
    l = Math.hypot(...f);
  f.forEach((v, i) => (f[i] = v / l));
  const rl = Math.hypot(f[2], f[0]),
    r = [f[2] / rl, 0, -f[0] / rl],
    u = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]];
  return { eye, r, u, f, F, cy, focus, ap };
}
const trumpSub = (p, eye) => [p[0] - eye[0], p[1] - eye[1], p[2] - eye[2]];
const trumpDot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const trumpDepth = (c, p) => trumpDot(trumpSub(p, c.eye), c.f);
// a point of the room on the screen
function trumpOnScreen(c, W, H, p) {
  const d = trumpSub(p, c.eye),
    z = Math.max(0.001, trumpDot(d, c.f));
  return [(trumpDot(d, c.r) / z) * c.F + W / 2, (-trumpDot(d, c.u) / z) * c.F + c.cy * H];
}

// view: W and H of the screen, cardY the middle of the resting card (part of the height), cardH its height, sign where it lands (x, y, height)
// used: one card of this week is gone, what is left of it lies behind. t: seconds he holds, after: seconds since the card closed, clock: seconds this page is open, two: a second card lies behind
function trumpScene(cast, T, view, t, after, clock, two, used) {
  const { W, H } = view,
    { ex, keep, base } = cast,
    N = T.N,
    K = keep.length,
    hold = T.hold,
    e = after > 0 ? after : t - hold, // seconds around the moment it locks
    o = T.open / 1.15,
    c = T.close / 1.5,
    S = trumpStep01,
    E = trumpEase,
    L = TRUMP_LINGER,
    { w, p } = trumpWalk(T, t),
    eo = E(0.08 * o, 1.4 * o, t),
    ec = E(hold - 1.6 * c, hold + 0.05, t + Math.max(0, after)),
    hit = S(-0.085, 0.03, e) * Math.exp(-Math.max(0, e - 0.03) * 4.5),
    fl = 0.05 * Math.sin(clock * 0.8),
    push = 0.13 * S(0, 0.5, p) * (1 - S(0.62, 1, p)) * S(0.2, 1, t / T.open),
    Fw = Math.min(2.083 * W, 0.985 * H),
    zc = -3.1;
  // the eye: the page, along the blades, then straight in front
  let eye = [-1.25 + fl, 0.28 + 0.4 * fl, -3.55],
    at = [0, 0, 0],
    F = (view.cardH * 3.774) / 1.4,
    cy = view.cardY,
    ap = 0.006,
    fo = 3.68;
  const to = (e2, a2, F2, cy2, ap2, fo2, k) => {
    eye = trumpMix(eye, e2, k);
    at = trumpMix(at, a2, k);
    F = trumpMix(F, F2, k);
    cy = trumpMix(cy, cy2, k);
    ap = trumpMix(ap, ap2, k);
    fo = trumpMix(fo, fo2, k);
  };
  to(
    [-0.34 + 0.16 * Math.sin(w * 0.9) + 0.03 * Math.sin(clock * 0.6), 0.16 + 0.08 * Math.sin(w * 0.6 + 1), -2.24 + push],
    [0, 0.03, 0.12],
    Fw,
    0.43,
    0.018,
    2.26 - push,
    eo
  );
  to([-0.3 * (1 - E(-0.5, 0.5, e)), 0.02, zc], [0, 0.02, 0], Math.min(2.211 * W, 1.05 * H), 0.42, 0.003, 3.08, ec);
  const cam = trumpEye(eye, at, F, cy, fo, ap),
    on = eo * (1 - ec),
    out = {
      cam,
      hit,
      page: S(1.08 + L, 1.72 + L, e), // the real workout page comes through
      glow: { x: 0.05 * on, y: 0.03 + 0.09 * on, r: 0.46 - 0.06 * on, k: 0.44 + 0.12 * hit + 0.08 * on },
      sheets: [],
      dust: [],
      lines: null,
      big: null,
      border:
        E(0.5, 0.95, e) * (1 + 0.9 * Math.exp(-Math.max(0, e - 0.95) * 3)) * (1 - 0.72 * S(1.2, 2.2, e)) * (1 - S(1.5 + L, 2.2 + L, e)),
    };

  // ----- the big body: as large as it must be to line up with what the blade in front shows -----
  const i0 = Math.floor(w),
    j0 = Math.min(N - 1, i0 + 1),
    f = w - i0,
    A = ex[i0],
    B = ex[j0],
    far = Math.min(1, Math.hypot(A.at[0] - B.at[0], A.at[1] - B.at[1]) / 300),
    crop = trumpMix(A.at, B.at, S(0, 1, f));
  crop[2] *= 1 - 0.16 * far * Math.sin(Math.PI * S(0, 1, f));
  const look = trumpMix(trumpMix(base, crop, E(0.1 * o, 1.4 * o, t)), base, ec),
    Z = 1.55,
    r = (Z - eye[2]) / -eye[2],
    G = [eye[0] * (1 - r), eye[1] * (1 - r), Z],
    lit = (i, side) =>
      ex.map((q, n) => {
        if (q.side !== side) return 0;
        if (n === i) return q.n ? 1 : 1 - Math.min(1, Math.max(0, (trumpGone(T, n, t) - 0.12) / 0.55));
        return n < i && q.n ? 0.34 : 0;
      }),
    last = S(T.at[N] - 0.05, T.at[N] + 0.4 * c, t),
    kept = ex.map(q => (q.side === cast.side && q.n ? 1 : 0)),
    all = ex.map(q => (q.side === cast.side ? 1 : 0)),
    ga = S(0.2 * o, 1.25 * o, t) * (1 - E(-0.85 * c, -0.15 * c, e)),
    back = 1.1; // the glass makes what lies behind it a little larger
  if (ga > 0.004) {
    out.big = {
      pos: G,
      scale: r,
      crop: [look[0], look[1], look[2] * back],
      sides: last > 0 ? [ex[N - 1].side, cast.side] : [A.side, B.side],
      w: last > 0 ? [lit(N - 1, ex[N - 1].side), kept] : [lit(i0, A.side), lit(j0, B.side)],
      mix: last > 0 ? last : S(0.25, 0.75, f),
      a: ga,
    };
    ex.forEach((q, n) => {
      if (q.n) return;
      const g = Math.min(1, Math.max(0, trumpGone(T, n, t) * 1.04 - 0.04));
      if (g > 0 && g < 1) out.dust.push({ i: n, big: 1, pos: G, yaw: 0, scale: r / back, gone: g, a: 0.85 * ga, wind: [-0.25, 0.5, -0.4] });
    });
  }

  // ----- the blades -----
  // one blade stands in front, wide. The others stand close beside it, turned, like the pages of a book
  const row = q => {
      const a = Math.abs(q),
        s = q > 0 ? 1 : -1,
        k = S(0, 1, a),
        b = Math.max(0, a - 1);
      return {
        x: s * (0.352 * k + 0.088 * b),
        z: 0.17 * k + 0.115 * b,
        yaw: -s * 1.06 * k * (1 + 0.02 * Math.min(a, 4)),
        hw: TRUMP_HALF * (1 - k) + 0.105 * k,
      };
    },
    fly = E(1.02 + L, 1.78 + L, e),
    gs = 1 - (1 - view.sign.h / ((1.4 * cam.F) / trumpDepth(cam, [0, 0, 0]))) * fly,
    z0 = trumpDepth(cam, [0, 0, 0]),
    gp = [((view.sign.x - W / 2) / cam.F) * z0 * fly, (0.02 - ((view.sign.y - cy * H) / cam.F) * z0) * fly, 0],
    al = 1 - S(1.66 + L, 1.86 + L, e),
    Q = Math.PI / 2,
    slow = Math.min(0.09, 0.45 / N) * o;
  ex.forEach((q, i) => {
    const d = i - w,
      gone = q.n ? 0 : trumpGone(T, i, t);
    if (gone >= 1) return;
    const tilt = TRUMP_TILT[i % 12],
      xc = -0.5 + (i + 0.5) / N,
      home = [xc, 0, -0.03 * tilt],
      R = row(gone > 0 ? Math.max(d, -0.6) : d),
      k = E(0.08 * o + slow * i, 0.7 * o + slow * i, t),
      st = E(0.1 * o, 1.35 * o, t);
    let hw = 0.5 / N - 0.0009,
      yaw = k < 0.5 ? tilt * (1 - 2 * k) - Q * 2 * k : Q * (2 - 2 * k) + R.yaw * (2 * k - 1),
      pos = trumpMix(home, [R.x, 0, R.z], st),
      own = k >= 0.5, // it has turned: now it shows its own muscle
      x = xc,
      kk = 0,
      a = 1 - S(6.5, 7.8, Math.abs(d)) * st;
    hw += ((gone > 0 && d < 0 ? TRUMP_HALF : R.hw) - hw) * st;
    if (q.n && t > hold - 2 * c) {
      // the closing: one after the other they turn once more and land side by side, wider now
      const j = keep.indexOf(i),
        land = -0.12 * c * (K - 1 - j) * Math.min(1, 5 / K);
      kk = E(land - c, land, e);
      x = kk < 0.5 ? x : -0.5 + (j + 0.5) / K;
      yaw = kk < 0.5 ? yaw + (-Q - yaw) * 2 * kk : Q * (2 - 2 * kk);
      if (kk >= 0.5) own = false;
      pos = trumpMix(pos, [-0.5 + (j + 0.5) / K, 0, 0], kk);
      pos[2] -= 0.1 * Math.sin(kk * Math.PI);
      hw = hw * (1 - kk) + (0.5 / K - 0.0018 * (1 - 0.75 * E(-0.02, 0.1, e))) * kk;
      a = Math.max(a, S(0.05, 0.4, kk));
    }
    const near = Math.exp(-d * d * 4) * st * (1 - kk),
      whole = Math.min(1, 1 - st + kk),
      fin = kk * (t > hold - 2 * c ? 1 : 0);
    out.sheets.push({
      i0: i,
      z: trumpDepth(cam, pos),
      pos: pos.map((v, n) => v * gs + gp[n]),
      yaw,
      hw,
      r: 0.014 + 0.02 * (1 - whole),
      scale: gs,
      seed: i * 0.137,
      a: a * al,
      side: own ? q.side : cast.side,
      crop: own ? q.at : base,
      w: own ? ex.map((_, n) => (n === i ? 1 : 0)) : fin > 0 ? kept : all,
      card: own ? 0 : 1,
      x: own ? 0 : x,
      mag: own ? 1 : 0.95 * (1 - kk) + kk,
      turn: own ? 0 : Math.tan(Math.max(-1, Math.min(1, yaw))) * 0.08 * (1 - kk),
      lit: 0.55 + 0.45 * whole + 0.75 * near,
      hot: 1.95 + 0.5 * kk + 1.2 * hit,
      dim: 1.5 * whole + 1.2 * near + 0.35 + 0.9 * fin,
      edge: 1.05 + 0.5 * near + 0.5 * hit,
      dark: 0.55 + 0.25 * near,
      gone,
      flash: 0.5 * hit,
    });
    if (gone > 0)
      out.dust.push({ i, big: 0, pos: out.sheets[out.sheets.length - 1].pos, yaw, scale: 1, gone, a: 1.25 * a, wind: [-0.3, 0.62, -0.26] });
  });
  // the second card of the week waits behind the first
  if (two && eo < 0.9)
    for (let j = 0; j < 5; j++) {
      const yaw = 0.34,
        dx = -0.4 + 0.2 * j,
        q = [0.6 + 0.5 * eo + dx * Math.cos(yaw), 0.12, 0.95 + 0.6 * eo - dx * Math.sin(yaw)];
      out.sheets.push({
        z: trumpDepth(cam, q) + 1,
        pos: q,
        yaw,
        hw: 0.0991,
        r: 0.014,
        scale: 1,
        seed: j * 0.21,
        a: 1 - S(0.2, 0.85, eo),
        side: cast.side,
        crop: base,
        w: all,
        card: 1,
        x: dx,
        mag: 1,
        turn: 0,
        lit: 0.6,
        hot: 1.5,
        dim: 0.8,
        edge: 0.7,
        dark: 0.8,
        gone: 0,
        flash: 0,
      });
    }
  if (used && eo < 0.9) {
    const q = trumpUsedSheet(used, [0.6 + 0.5 * eo, 0.12, 0.95 + 0.6 * eo], 0.34, clock, 1 - S(0.2, 0.85, eo));
    q.z = 9;
    out.sheets.push(q);
    out.dust.push(q.dust);
  }
  out.sheets.sort((a, b) => b.z - a.z);

  // ----- the light leaves through the gaps between the blades, up and down -----
  const run = Math.min(1, Math.max(0, (e - 0.03) / 0.8)),
    off = 1 - S(0.95 + L, 1.2 + L, e);
  if (run > 0 && off > 0 && fly < 0.02) {
    const list = [];
    for (let j = 0; j <= K; j++) {
      const x = Math.max(-0.455, Math.min(0.455, -0.5 + j / K));
      [-1, 1].forEach(s => {
        const p0 = trumpOnScreen(cam, W, H, [x, s * 0.7, 0]),
          ox = Math.abs(trumpOnScreen(cam, W, H, [0.455, s * 0.7, 0])[0] - W / 2),
          y1 = s > 0 ? -6 : H + 6;
        list.push({ x0: p0[0], y0: p0[1], y1, bow: (p0[0] - W / 2) * ((W / 2 - W * 0.006) / ox - 1) });
      });
    }
    out.lines = { list, head: 1.12 * E(0, 1, run), k: off * (1 - 0.35 * run) * (1 - 0.72 * S(0.9, 1.6, e)) };
  }
  out.mark = t < hold / 2 ? 1 - S(0, 0.25, t) : S(-0.25, 0, e) * al;
  out.markAt = [gp[0], gp[1], -0.03 * gs];
  out.markScale = gs;
  return out;
}
// He let go and the card is whole again: a light runs over the blades from left to right. t: seconds since then
function trumpWhole(scene, t) {
  if (t > 1.2) return scene;
  scene.glow.k += 0.3 * trumpStep01(0, 0.1, t) * Math.exp(-3.2 * t);
  scene.sheets.forEach(q => {
    if (q.i0 == null || !q.card) return;
    const d = (t - 0.04 - 0.42 * (q.x + 0.5)) / (t < 0.04 + 0.42 * (q.x + 0.5) ? 0.06 : 0.2),
      k = Math.exp(-d * d);
    q.flash += 0.42 * k;
    q.edge += 0.9 * k;
    q.hot += 1.1 * k;
  });
  return scene;
}
// A used card comes back until Sunday: every day less of it is dust. used: {k the number of its picture, side, at, col, back 0 to 1}
function trumpUsedSheet(used, pos, yaw, clock, a) {
  const rest = 0.47 - 0.34 * used.back + 0.012 * Math.sin(clock * 0.55 + used.k),
    gone = rest * trumpEase(0.35, 2.4, clock);
  return {
    i0: used.k,
    pos,
    yaw,
    hw: 0.5,
    r: 0.11,
    scale: 1,
    seed: used.k * 0.31,
    a,
    side: used.side,
    crop: used.at,
    w: Array.from({ length: 12 }, (_, i) => (i === used.k ? 1 : 0)),
    card: 0,
    x: 0,
    mag: 1,
    turn: 0,
    lit: 1,
    hot: 2.4,
    dim: 1.3,
    edge: 1.15,
    dark: 0.8,
    gone,
    flash: 0,
    col: used.col,
    dust: { i: used.k, used, big: 0, pos, yaw, scale: 1, gone, a: 1.2 * a, wind: [-0.24, 0.5, -0.26], col: used.col },
  };
}
// no card left: the two used ones stand there, in the colours of their days
function trumpUsedScene(list, view, clock) {
  const n = list.length,
    fl = 0.05 * Math.sin(clock * 0.8),
    cam = trumpEye([-0.5 + fl, 0.24 + 0.4 * fl, -4.6], [0, 0, 0], (view.cardH * 4.63) / 1.4, view.cardY, 4.6, 0.004),
    sheets = list.map((u, i) =>
      trumpUsedSheet(u, [n > 1 ? (i ? 0.57 : -0.57) : 0, 0, n > 1 ? 0.1 : 0], n > 1 ? (i ? 0.24 : -0.24) : 0.1, clock - 0.25 * i, 1)
    );
  return {
    cam,
    hit: 0,
    page: 0,
    glow: { x: 0, y: 0.03, r: 0.5, k: 0.34 },
    sheets,
    dust: sheets.map(q => q.dust),
    lines: null,
    big: null,
    border: 0,
    mark: 0,
  };
}
const TRUMP_HALF = 0.27; // half the width of the blade in front
