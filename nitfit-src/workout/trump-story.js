// The Trump card, the story: where every blade of glass, the big body, the eye and the light stand at any moment.
// Only numbers, no drawing (workout/trump-paint.js draws them). The card is cut into one blade of glass for each exercise of today.
// He holds: the card opens, his body grows behind the blades until it fills the screen, and one blade after the other faces him with the
// muscle of its exercise. What the plan leaves out turns to dust, what stays closes into one card.
// He lets go: from wherever they are, all blades fall straight back into the closed card.

const trumpStep01 = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const trumpEase = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * t * (t * (6 * t - 15) + 10);
};
// starts at once and gets slower: the answer to his finger has to be there in the first picture
const trumpQuick = (a, b, x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, (x - a) / (b - a))), 3);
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
const TRUMP_HALF = 0.27; // half the width of the blade in front
const TRUMP_LINGER = 1.05; // the last words stay this long before the card flies to its place
// the places of the muscle pictures: 0 to 9 the exercises, then the whole card, what stays, and both for the other side of the body
const TRUMP_ALL = 10,
  TRUMP_KEPT = 11,
  TRUMP_ALL_BACK = 12,
  TRUMP_KEPT_BACK = 13;

// what the drawing has to know about today's exercises
function trumpCast(items) {
  const seen = {},
    votes = [0, 0, 0, 0],
    on = (tags, side) => tags.filter(m => BODY_VIEWS[side ? "back" : "front"].includes(m)).map((m, i) => [m, i ? (i > 1 ? 0.25 : 0.4) : 1]),
    ex = items.map(it => {
      const tags = tagsOf(it.ex).filter(m => TRUMP_LOOK[m]),
        L = TRUMP_LOOK[tags[0]];
      if (!L) return { id: it.ex, side: -1, at: null, m: [], other: [], n: it.n, left: it.left };
      const views = (L.length - 1) / 3,
        k = (seen[tags[0]] = (seen[tags[0]] || 0) + 1) - 1,
        v = 1 + (k % views) * 3,
        at = [L[v], L[v + 1], L[v + 2] * (k >= views ? 0.86 : 1)];
      votes[L[0] + (["Quads", "Adductors", "Glutes", "Hamstrings", "Calves"].includes(tags[0]) ? 2 : 0)] += it.n || 0;
      return { id: it.ex, side: L[0], at, n: it.n, left: it.left, m: on(tags, L[0]), other: on(tags, 1 - L[0]) };
    }),
    b = votes.indexOf(Math.max(...votes));
  ex.forEach(e => {
    // an exercise of his own without a known muscle: the body as it stands on the card, nothing lit
    if (e.side < 0) {
      e.side = b % 2;
      e.at = TRUMP_BASE[b];
    }
  });
  const side = b % 2,
    base = TRUMP_BASE[b],
    // every muscle of these exercises that can be seen from this side
    sum = (list, s) => {
      const m = {};
      list.forEach(e => (e.side === s ? e.m : e.other).forEach(([k, v]) => (m[k] = Math.max(m[k] || 0, e.side === s ? v : v * 0.7))));
      return { side: s, m: Object.entries(m) };
    },
    kept = ex.filter(e => e.n),
    masks = ex.slice(0, 10).map(e => ({ side: e.side, m: e.m }));
  masks[TRUMP_ALL] = sum(ex, side);
  masks[TRUMP_KEPT] = sum(kept, side);
  masks[TRUMP_ALL_BACK] = sum(ex, 1 - side);
  masks[TRUMP_KEPT_BACK] = sum(kept, 1 - side);
  // turned around, the card shows the same place of the body from behind
  return { ex, side, base, behind: [598 - base[0], base[1], base[2]], masks, keep: ex.map((e, i) => i).filter(i => ex[i].n) };
}

// A card he has used: his body with everything that workout trained. side: the side of its largest part, m: its muscles
function trumpUsedCast(items) {
  const c = trumpCast(items.map(it => ({ ex: it.ex, n: it.n || 1, left: 1 })));
  return { side: c.side, at: c.base, m: c.masks[TRUMP_KEPT].m };
}

// the times of the story, in seconds. hold = how long he has to hold
function trumpTimes(cast, hold) {
  const N = cast.ex.length,
    open = Math.min(1.25, Math.max(0.85, hold * 0.05)),
    close = Math.min(2.6, Math.max(1.35, hold * 0.095)),
    from = open * 0.9,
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
// Which exercise stands in front, as a smooth number, and how far its moment is.
// While a blade shows its muscle it does not turn at all: what is in the glass lies exactly on the body behind it
function trumpWalk(T, t) {
  const N = T.N;
  if (t <= T.at[0]) return { w: 0, i: 0, p: 0 };
  for (let i = 0; i < N; i++)
    if (t < T.at[i + 1]) {
      const d = T.at[i + 1] - T.at[i],
        p = (t - T.at[i]) / d;
      return { w: i + (i < N - 1 ? trumpEase(1 - Math.min(0.6, 0.9 / d), 1, p) : 0), i, p };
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
// turned to the side, then tipped. Nine numbers, column by column, as the graphics chip wants them
function trumpTurn(side, tip) {
  const c = Math.cos(side),
    s = Math.sin(side),
    a = Math.cos(tip || 0),
    b = Math.sin(tip || 0);
  return [c, b * s, -a * s, 0, a, b, s, -b * c, a * c];
}
const trumpApply = (m, p) => [
  m[0] * p[0] + m[3] * p[1] + m[6] * p[2],
  m[1] * p[0] + m[4] * p[1] + m[7] * p[2],
  m[2] * p[0] + m[5] * p[1] + m[8] * p[2],
];

// How the whole card is turned by his finger. Every blade follows with its own small delay, so the card bends softly like a fan.
// t.want: where it should be (side, tip), t.at: where each of the twelve places of the card is now
const trumpNewTurn = () => ({ want: [0, 0], speed: [0, 0], at: Array.from({ length: 12 }, () => [0, 0]), held: false });
function trumpTurnStep(t, dt, home) {
  const s = Math.min(dt, 0.05);
  if (!t.held) {
    // it swings on a little, then a soft spring brings the nearer side of the card to the front. It never leaves its place
    const half = Math.round((t.want[0] + t.speed[0] * 0.16) / Math.PI) * Math.PI,
      goal = [home ? Math.round(t.want[0] / (2 * Math.PI)) * 2 * Math.PI : half, 0],
      k = home ? 90 : 26;
    [0, 1].forEach(i => {
      t.speed[i] += ((goal[i] - t.want[i]) * k - t.speed[i] * 2 * Math.sqrt(k) * 0.82) * s;
      t.want[i] += t.speed[i] * s;
    });
    // whole rounds are forgotten, so it never turns back through all of them
    if (Math.abs(t.want[0]) > 2 * Math.PI) {
      const r = Math.trunc(t.want[0] / (2 * Math.PI)) * 2 * Math.PI;
      t.want[0] -= r;
      t.at.forEach(a => (a[0] -= r));
    }
  }
  t.at.forEach((a, i) => {
    const far = Math.abs(i - 5.5) / 5.5,
      k = 1 - Math.exp(-s * (home ? 60 : 34 - 21 * far));
    a[0] += (t.want[0] - a[0]) * k;
    a[1] += (t.want[1] - a[1]) * k;
  });
}

// One moment. view: W and H of the screen, cardY the middle of the resting card (part of the height), cardH its height, sign where it
// lands (x, y, height). m: t seconds he has held, back 1 to 0 while everything falls shut again, after seconds since the card closed,
// clock seconds this page is open, turn how his finger has turned the card
function trumpScene(cast, T, view, m) {
  const { W, H } = view,
    { t, after, clock } = m,
    { ex, keep, base } = cast,
    N = T.N,
    K = keep.length,
    hold = T.hold,
    e = after > 0 ? after : t - hold, // seconds around the moment it locks
    o = T.open,
    c = T.close / 1.5,
    S = trumpStep01,
    E = trumpEase,
    L = TRUMP_LINGER,
    bk = m.back == null ? 1 : m.back,
    // the blades fall shut one after the other, from the right to the left
    shut = x => 0.4 * trumpQuick(0, 1, x) + 0.6 * E(0, 1, x), // it moves in the very first picture
    fall = i => (bk >= 1 ? 1 : 1 - shut((1 - bk - (0.24 * (N - 1 - i)) / Math.max(1, N - 1)) / 0.7)),
    all = bk >= 1 ? 1 : 1 - shut((1 - bk) / 0.92),
    { w, p } = trumpWalk(T, t),
    eo = (0.45 * trumpQuick(0, o, t) + 0.55 * E(0, o, t)) * all,
    ec = E(hold - 1.6 * c, hold + 0.05, t + Math.max(0, after)) * all,
    hit = S(-0.085, 0.03, e) * Math.exp(-Math.max(0, e - 0.03) * 4.5),
    touch = t > 0 && bk >= 1 ? Math.exp(-t * 6) * Math.min(1, t * 30) : 0,
    fl = 0.05 * Math.sin(clock * 0.8),
    push = 0.12 * S(0, 0.55, p) * (1 - S(0.62, 1, p)) * S(0.2, 1, t / o) * all,
    Fw = Math.min(2.083 * W, 0.985 * H);
  // the eye: the page, along the blades, then straight in front
  // in the hand the card looks straight at him and its strips stand side by side. Front: 1 in the hand, 0 on its own
  const front = m.front || 0;
  let eye = trumpMix([-1.25 + fl, 0.28 + 0.4 * fl, -3.55], [0.5 * fl, 0.3 * fl, -3.774], front),
    at = [0, 0, 0],
    F = (view.cardH * 3.774) / 1.4,
    cy = view.cardY,
    fo = 3.68;
  const to = (e2, a2, F2, cy2, fo2, k) => {
    eye = trumpMix(eye, e2, k);
    at = trumpMix(at, a2, k);
    F = trumpMix(F, F2, k);
    cy = trumpMix(cy, cy2, k);
    fo = trumpMix(fo, fo2, k);
  };
  to(
    [-0.3 + 0.12 * Math.sin(w * 0.9) + 0.02 * Math.sin(clock * 0.6), 0.12 + 0.05 * Math.sin(w * 0.6 + 1), -2.24 + push],
    [0, 0.03, 0.12],
    Fw,
    0.43,
    2.26 - push,
    eo
  );
  to([-0.3 * (1 - E(-0.5, 0.5, e)), 0.02, -3.1], [0, 0.02, 0], Math.min(2.211 * W, 1.05 * H), 0.42, 3.08, ec);
  const cam = trumpEye(eye, at, F, cy, fo, 0.006 * (1 - Math.max(eo, ec))),
    on = eo * (1 - ec),
    out = {
      cam,
      hit,
      page: S(1.08 + L, 1.62 + L, e), // the real workout page comes through
      glow: { x: 0.05 * on, y: 0.03 + 0.09 * on, r: 0.46 - 0.06 * on, k: 0.44 + 0.2 * hit + 0.08 * on + 0.22 * touch },
      sheets: [],
      dust: [],
      marks: [],
      big: null,
    };

  // ----- the big body: what the blade in front shows lies exactly on it -----
  const i0 = Math.floor(w),
    j0 = Math.min(N - 1, i0 + 1),
    f = w - i0,
    A = ex[i0],
    B = ex[j0],
    far = Math.min(1, Math.hypot(A.at[0] - B.at[0], A.at[1] - B.at[1]) / 300),
    crop = trumpMix(A.at, B.at, S(0, 1, f));
  crop[2] *= 1 - 0.16 * far * Math.sin(Math.PI * S(0, 1, f));
  const look = trumpMix(trumpMix(base, crop, Math.min(1, eo * 1.04)), base, ec),
    Z = 1.55,
    face = -0.025, // the front of the glass
    r = (Z - eye[2]) / (face - eye[2]),
    G = [eye[0] * (1 - r), eye[1] * (1 - r), Z],
    // an exercise that is out goes dark while its blade turns to dust
    lit = n => (ex[n].n ? 1 : 1 - Math.min(1, Math.max(0, (trumpGone(T, n, t) - 0.12) / 0.55))),
    last = S(T.at[N] - 0.05, T.at[N] + 0.4 * c, t),
    ga = S(0.12, 0.95, eo) * (1 - E(-0.85 * c, -0.15 * c, e));
  if (ga > 0.004) {
    const turning = Math.sin(Math.PI * S(0, 1, f));
    out.big = {
      pos: G,
      scale: r,
      crop: look,
      sides: last > 0 ? [ex[N - 1].side, cast.side] : [A.side, B.side],
      ch: last > 0 ? [N - 1, TRUMP_KEPT] : [i0, j0],
      lit: last > 0 ? [lit(N - 1), 1] : [lit(i0), lit(j0)],
      mix: last > 0 ? last : S(0.25, 0.75, f),
      a: ga * (1 - 0.35 * turning * (last > 0 ? 0 : 1)),
    };
    ex.forEach((q, n) => {
      if (q.n || bk < 1) return;
      const g = Math.min(1, Math.max(0, trumpGone(T, n, t) * 1.04 - 0.04));
      if (g > 0 && g < 1)
        out.dust.push({ key: n, big: 1, ch: n, pos: G, rm: trumpTurn(0), scale: r, gone: g, a: 0.85 * ga, wind: [-0.25, 0.5, -0.4] });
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
    fly = E(1.02 + L, 1.68 + L, e),
    z0 = trumpDepth(cam, [0, 0, 0]),
    gs = 1 - (1 - view.sign.h / ((1.4 * cam.F) / z0)) * fly,
    gp = [((view.sign.x - W / 2) / cam.F) * z0 * fly, (0.02 - ((view.sign.y - cy * H) / cam.F) * z0) * fly, 0],
    al = 1 - S(1.56 + L, 1.74 + L, e),
    Q = Math.PI / 2,
    slow = Math.min(0.05, 0.3 / N) * o,
    // the finger's turn, or the one round the card makes for joy when it has closed
    turn = x => {
      if (e > 0) return [2 * Math.PI * E(0.16 + 0.1 * Math.abs(x), 1.42 + 0.12 * Math.abs(x), e), 0];
      if (!m.turn || eo >= 0.98) return [0, 0];
      const q = m.turn.at[Math.max(0, Math.min(11, Math.round((x + 0.5) * 11)))];
      return [q[0] * (1 - eo), q[1] * (1 - eo)];
    };
  ex.forEach((q, i) => {
    const d = i - w,
      down = fall(i),
      gone = q.n ? 0 : trumpGone(T, i, t) * (bk < 1 ? Math.min(1, down * 1.05) : 1);
    if (gone >= 1) return;
    const tilt = TRUMP_TILT[i % 12] * (1 - front),
      xc = -0.5 + (i + 0.5) / N,
      home = [xc, 0, -0.03 * tilt],
      R = row(gone > 0 && bk >= 1 ? Math.max(d, -0.6) : d),
      quick = trumpQuick(slow * i, 0.72 * o + slow * i, t),
      k = (0.4 * quick + 0.6 * E(slow * i, 0.72 * o + slow * i, t)) * down,
      st = E(0, o, t) * down;
    let hw = 0.5 / N - 0.0009,
      yaw = k < 0.5 ? tilt * (1 - 2 * k) - Q * 2 * k : Q * (2 - 2 * k) + R.yaw * (2 * k - 1),
      pos = trumpMix(home, [R.x, 0, R.z], st),
      own = k >= 0.5, // it has turned: now it shows its own muscle
      x = xc,
      kk = 0,
      a = 1 - S(6.5, 7.8, Math.abs(d)) * st;
    hw += ((gone > 0 && d < 0 && bk >= 1 ? TRUMP_HALF : R.hw) - hw) * st;
    if (q.n && t > hold - 2 * c) {
      // the closing: one after the other they turn once more and land side by side, wider now
      const j = keep.indexOf(i),
        land = -0.12 * c * (K - 1 - j) * Math.min(1, 5 / K);
      kk = E(land - c, land, e) * down;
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
      fin = kk * (t > hold - 2 * c ? 1 : 0),
      g = turn(own ? 0 : x),
      G3 = trumpTurn(g[0], g[1]),
      z3 = trumpApply(G3, [Math.sin(yaw), 0, Math.cos(yaw)]),
      put = trumpApply(G3, pos),
      // his finger, or the round at the end, has turned the card so far that its other side looks at him
      behind = !own && Math.abs(g[0]) > 0.02 && trumpDot(trumpSub(put, eye), z3) < 0,
      done = fin > 0.5;
    out.sheets.push({
      key: i,
      i,
      z: trumpDepth(cam, put),
      pos: put.map((v, n) => v * gs + gp[n]),
      rm: g[0] || g[1] ? trumpMul(G3, trumpTurn(yaw)) : trumpTurn(yaw),
      hw,
      r: 0.014 + 0.02 * (1 - whole),
      scale: gs,
      seed: i * 0.137,
      a: a * al,
      side: own ? q.side : behind ? 1 - cast.side : cast.side,
      crop: own ? q.at : behind ? cast.behind : base,
      flip: behind ? -1 : 1,
      ch: own ? i : done ? (behind ? TRUMP_KEPT_BACK : TRUMP_KEPT) : behind ? TRUMP_ALL_BACK : TRUMP_ALL,
      card: own ? 0 : 1,
      x: own ? 0 : x,
      mag: own ? 1 : 0.95 * (1 - kk) + kk,
      turn: own ? 0 : Math.tan(Math.max(-1, Math.min(1, yaw))) * 0.08 * (1 - kk),
      hot: (1.95 + 0.5 * kk + 1.2 * hit) * (0.55 + 0.45 * whole + 0.75 * near),
      dim: 1.35 * whole + 0.82 * near + 0.3 + 0.5 * fin,
      edge: 1.05 + 0.5 * near + 0.5 * hit + 0.35 * touch,
      dark: 0.1 + 0.5 * whole + 0.34 * near * (1 - whole), // open, it is clear glass: the room and the body behind it stay in sight
      gone,
      flash: 0.5 * hit + 0.05 * touch,
      sheen: 0.35 * whole,
    });
    if (gone > 0) {
      const s = out.sheets[out.sheets.length - 1];
      out.dust.push({ key: i, big: 0, ch: i, pos: s.pos, rm: s.rm, scale: 1, gone, a: 1.25 * a, wind: [-0.3, 0.62, -0.26] });
    }
  });
  // the number, in the corner of the first and of the last blade
  const mark = Math.max(1 - S(0, 0.16, eo), S(-0.25, 0, e)) * al * (t > hold / 2 && bk >= 1 ? S(-0.25, 0, e) : 1);
  if (mark > 0.004)
    [0, 1].forEach(part => {
      const g = turn(part ? 0.5 : -0.5),
        G3 = trumpTurn(g[0], g[1]),
        n = trumpApply(G3, [0, 0, 1]),
        behind = Math.abs(g[0]) > 0.02 && trumpDot(trumpSub([0, 0, 0], eye), n) < 0,
        q = trumpApply(G3, [0, 0, behind ? 0.03 : -0.03]);
      out.marks.push({ part, flip: behind ? -1 : 1, rm: G3, pos: q.map((v, i) => v * gs + gp[i]), scale: gs, a: mark });
    });
  out.sheets.sort((a, b) => b.z - a.z);
  return out;
}
const trumpMul = (a, b) => [0, 3, 6].flatMap(i => trumpApply(a, [b[i], b[i + 1], b[i + 2]]));
// The card is whole again, or has just come in: a light runs over the blades from left to right. t: seconds since then
function trumpWhole(scene, t) {
  if (t > 1.2) return scene;
  scene.glow.k += 0.22 * trumpStep01(0, 0.08, t) * Math.exp(-3.6 * t);
  scene.sheets.forEach(q => {
    if (!q.card) return;
    const from = 0.03 + 0.34 * (q.x + 0.5),
      d = (t - from) / (t < from ? 0.05 : 0.2),
      k = Math.exp(-d * d);
    q.flash += 0.3 * k;
    q.edge += 0.8 * k;
    q.hot += 0.9 * k;
  });
  return scene;
}
// A used card comes back until Sunday: every day less of it is dust. used: {side, at, col, back 0 to 1}
function trumpUsedSheet(used, i, pos, yaw, clock) {
  const rest = 0.47 - 0.34 * used.back + 0.012 * Math.sin(clock * 0.55 + i),
    gone = rest * trumpEase(0.1, 1.5, clock),
    rm = trumpTurn(yaw);
  return {
    key: "used" + i,
    i: -1,
    pos,
    rm,
    hw: 0.5,
    r: 0.11,
    scale: 1,
    seed: i * 0.31,
    a: 1,
    side: used.side,
    crop: used.at,
    flip: 1,
    ch: i,
    card: 0,
    x: 0,
    mag: 1,
    turn: 0,
    hot: 2.4,
    dim: 1.3,
    edge: 1.15,
    dark: 0.8,
    gone,
    flash: 0,
    sheen: 0.35,
    col: used.col,
    dust: { key: "used" + i, used, big: 0, ch: i, pos, rm, scale: 1, gone, a: 1.2, wind: [-0.24, 0.5, -0.26], col: used.col },
  };
}
// no card left: the two used ones stand there, in the colours of their days
function trumpUsedScene(list, view, clock) {
  const n = list.length,
    fl = 0.05 * Math.sin(clock * 0.8),
    cam = trumpEye([-0.5 + fl, 0.24 + 0.4 * fl, -4.6], [0, 0, 0], (view.cardH * 4.63) / 1.4, view.cardY, 4.6, 0.004),
    sheets = list.map((u, i) =>
      trumpUsedSheet(u, i, [n > 1 ? (i ? 0.57 : -0.57) : 0, 0, n > 1 ? 0.1 : 0], n > 1 ? (i ? 0.24 : -0.24) : 0.1, clock - 0.2 * i)
    );
  return { cam, hit: 0, page: 0, glow: { x: 0, y: 0.03, r: 0.5, k: 0.34 }, sheets, dust: sheets.map(q => q.dust), marks: [], big: null };
}
// The card as a small still picture on another page: clear glass, so the colour of that page shows through, brighter edges, and
// lines that stay fine although they stand five times closer together
function trumpSmall(scene) {
  scene.page = 1;
  scene.sheets.forEach(q => {
    q.dark = 0.36;
    q.edge *= 1.5;
    q.hot *= 1.35;
    q.dim *= 1.15;
    q.sheen += 0.5;
    q.fine = 1;
  });
  return scene;
}
