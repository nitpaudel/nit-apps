// The first screen when a workout ends: his body in fine lines, front or back, the trained muscles lit, and a line from each of them
// to its name and its sets. Muscles that this side can't show stand on a small button, a tap turns the body around.
// SPEED: everything is drawn once on one canvas, so the page costs nothing while he scrolls.

// Where the line of a muscle ends, on the left half of the picture (600 x 1229), and how well this side shows it (0 to 1)
const FINISH_AT = {
  front: {
    Neck: [276, 178, 0.9],
    Traps: [214, 188, 0.4],
    "Front Delts": [182, 232, 1],
    "Side Delts": [143, 254, 1],
    Chest: [246, 262, 1],
    Biceps: [160, 344, 1],
    Forearms: [122, 468, 1],
    Abs: [272, 404, 1],
    Obliques: [214, 436, 1],
    Quads: [214, 640, 1],
    Adductors: [270, 612, 1],
    Calves: [207, 930, 0.7],
  },
  back: {
    Neck: [280, 122, 0.9],
    Traps: [262, 204, 1],
    "Rear Delts": [172, 232, 1],
    "Side Delts": [137, 256, 0.7],
    "Upper Back": [234, 272, 1],
    Lats: [220, 392, 1],
    "Lower Back": [286, 446, 1],
    Triceps: [148, 344, 1],
    Forearms: [110, 468, 0.9],
    Glutes: [246, 556, 1],
    Hamstrings: [218, 700, 1],
    Adductors: [282, 664, 0.4],
    Calves: [202, 930, 1],
  },
};
// The left edge of the body for every 20 dots from the top: with the arm, and without it
const FINISH_EDGE = {
  front: [
    263, 250, 247, 237, 237, 244, 256, 253, 222, 187, 149, 138, 133, 132, 132, 131, 126, 126, 123, 113, 102, 95, 92, 91, 90, 85, 78, 57, 37,
    20, 20, 39, 38, 53, 174, 176, 180, 186, 193, 195, 193, 191, 183, 176, 171, 170, 170, 172, 178, 181, 184, 188, 193, 196, 193, 192, 186,
    174, 156, 152, 167, 300,
  ],
  back: [
    263, 252, 251, 240, 240, 249, 258, 248, 215, 174, 142, 132, 127, 127, 127, 127, 121, 121, 116, 104, 92, 86, 82, 81, 77, 71, 64, 40, 17,
    6, 30, 22, 19, 35, 175, 176, 178, 181, 186, 190, 195, 196, 195, 194, 185, 178, 174, 173, 173, 177, 182, 185, 189, 192, 195, 197, 194,
    193, 173, 164, 183, 300,
  ],
  body: [196, 206, 212, 209, 207, 205, 200, 196, 194, 190, 184, 180, 178, 175, 174, 173], // from 360 to 680, where the arms hang beside it
};
// How the body stands: from and to are the part he sees (dots of the picture), k the size of a dot at 390 points width, arms: with the lower arms
const FINISH_FRAMES = {
  up: { from: 0, to: 505, k: 0.96, low: false, look: 1 },
  reach: { from: 0, to: 570, k: 0.79, low: false, arms: true, look: 0.8 },
  thigh: { from: 455, to: 860, k: 1.08, low: true, look: 1 },
  low: { from: 445, to: 1075, k: 0.84, low: true, look: 0.92 },
  all: { from: 0, to: 1215, k: 0.5, low: null, arms: true, look: 0.6 },
};
const finishFrameShows = (f, m) => {
  const legs = LOWER_BODY.includes(m);
  if (f === "all") return true;
  if (FINISH_FRAMES[f].low !== legs) return false;
  return f === "up" ? m !== "Forearms" : f === "thigh" ? m !== "Calves" : true;
};

// how many sets every muscle did, by the main muscle of each exercise: the same count as "sets" above it, so it always adds up
function finishMuscles(sets) {
  const by = {};
  sets.forEach(x => {
    const t = tagsOf(x.exId)[0],
      m = BODY_MASK_OF[t] || t;
    by[m] = (by[m] || 0) + 1;
  });
  return by;
}

// Which side of the body and which part of it he sees first, and after the turn. As few looks as possible, as large as possible
function finishViews(by) {
  const names = Object.keys(by),
    looks = [];
  ["front", "back"].forEach(side =>
    Object.keys(FINISH_FRAMES).forEach(frame =>
      looks.push({ side, frame, on: names.filter(m => FINISH_AT[side][m] && finishFrameShows(frame, m)) })
    )
  );
  const worth = (v, on) => on.reduce((n, m) => n + by[m] * FINISH_AT[v.side][m][2], 0) * FINISH_FRAMES[v.frame].look,
    count = on => on.reduce((n, m) => n + by[m], 0);
  let best = null;
  looks.forEach(a =>
    [null].concat(looks).forEach(b => {
      const rest = b ? b.on.filter(m => !a.on.includes(m)) : [],
        left = count(names) - count(a.on) - count(rest);
      if (b && !rest.length) return;
      // the first look is the one he sees without a tap, so it counts more than twice as much
      const v = worth(a, a.on) * 2.4 + (b ? worth(b, rest) : 0) - left * 3 - (b ? 0.2 : 0);
      if (!best || v > best.v + 1e-6) best = { v, a, b, rest };
    })
  );
  const A = Object.assign({}, best.a),
    B = best.b && Object.assign({}, best.b, { on: best.rest });
  // more names than have room: the ones with the fewest sets go to the button
  const room = A.frame === "all" ? 8 : 6,
    many = A.on.slice().sort((x, y) => by[y] - by[x]);
  A.on = many.slice(0, room);
  return { a: A, b: B, off: names.filter(m => !A.on.includes(m)) };
}

// Where the names stand: beside the body, never on it, never on each other, and no two lines cross
function finishPlaces(view, by, box) {
  const F = box.frame,
    edge = FINISH_EDGE[view.side],
    dotY = y => (y - box.y) / box.k + F.from,
    free = (y0, y1) => {
      // the room between the edge of the screen and the body, from y0 to y1
      let r = box.w / 2 - 6;
      for (let y = y0; y <= y1; y += 6) {
        const u = dotY(y),
          i = Math.floor(u / 20);
        if (u < 0 || !edge[i]) continue;
        let e = edge[i];
        if (!F.arms && i >= 21 && i < 34) e = FINISH_EDGE.body[i - 18];
        r = Math.min(r, box.x + e * box.k);
      }
      return r;
    };
  const H = 42,
    top = box.top,
    end = box.bottom - H,
    n = view.on.length,
    step = n > 6 ? 18 : 12,
    ys = [];
  for (let y = top; y <= end; y += step) ys.push(y);
  const pen = document.createElement("canvas").getContext("2d");
  const L = view.on
    .map(m => {
      const [ax, ay] = FINISH_AT[view.side][m];
      pen.font = "400 14px -apple-system, 'SF Pro Text', Inter, system-ui, sans-serif";
      const a = pen.measureText(m).width;
      pen.font = "600 18px -apple-system, 'SF Pro Text', Inter, system-ui, sans-serif";
      const w = Math.ceil(Math.max(a, pen.measureText(by[m] + (by[m] === 1 ? " set" : " sets")).width));
      // the left half; on the right everything is the same, mirrored
      return {
        m,
        w,
        x: box.x + ax * box.k,
        y: box.y + (ay - F.from) * box.k,
        cost: ys.map(y => Math.max(0, 16 + w + 10 - free(y - 2, y + H)) * 30),
      };
    })
    .sort((a, b) => a.y - b.y);
  const cross = (a, b) => {
    const s = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
    return s(a[0], a[1], b[0]) !== s(a[0], a[1], b[1]) && s(b[0], b[1], a[0]) !== s(b[0], b[1], a[1]);
  };
  // the best places for these names on one side. The line starts at the inner end of the name, under it
  const known = {},
    line = (l, y) => [
      [16 + l.w + 6, y + H],
      [l.x, l.y],
    ],
    cuts = (l, o, y) => {
      // does the line of l run through the name o that stands at y?
      const x1 = 16 + o.w + 4;
      return (
        cross(l, [
          [12, y],
          [x1, y + H],
        ]) ||
        cross(l, [
          [12, y + H],
          [x1, y],
        ])
      );
    };
  const side = ids => {
    const key = ids.join();
    if (known[key]) return known[key];
    let best = { v: Infinity, at: [] };
    const go = (i, at, v) => {
      if (v >= best.v) return;
      if (i === ids.length) {
        best = { v, at: at.slice() };
        return;
      }
      const l = L[ids[i]];
      for (let q = 0; q < ys.length; q++) {
        if (at.some(p => Math.abs(ys[p] - ys[q]) < H + 14)) continue;
        const mine = line(l, ys[q]);
        let c = l.cost[q] + Math.hypot(mine[0][0] - l.x, mine[0][1] - l.y) * 0.5 + (mine[0][0] > l.x ? 60 : 0);
        at.forEach((p, j) => {
          const o = L[ids[j]],
            his = line(o, ys[p]);
          if (cross(mine, his)) c += 900;
          if (cuts(mine, o, ys[p]) || cuts(his, l, ys[q])) c += 900;
        });
        at.push(q);
        go(i + 1, at, v + c);
        at.pop();
      }
    };
    go(0, [], 0);
    return (known[key] = best);
  };
  let best = null;
  for (let bits = 0; bits < 1 << n; bits++) {
    const l = [],
      r = [];
    for (let i = 0; i < n; i++) (bits & (1 << i) ? r : l).push(i);
    if (Math.abs(l.length - r.length) > 1 || r.length > l.length) continue;
    const a = side(l),
      b = side(r),
      v = a.v + b.v;
    if (!best || v < best.v) best = { v, l, r, a, b };
  }
  const out = [];
  [
    [best.l, best.a, 0],
    [best.r, best.b, 1],
  ].forEach(([ids, S, right]) => ids.forEach((id, i) => out.push(Object.assign({ right, top: ys[S.at[i]], h: H }, L[id]))));
  return out;
}

const FINISH_GROUND = { chest: [0.165, 0.036, 0.07], back: [0.082, 0.062, 0.2], legs: [0.165, 0.092, 0.016], other: [0.165, 0.062, 0.02] };
const finishSetsText = n => n + (n === 1 ? " set" : " sets");
// what the small button says: the muscles he can't see now. One or two by name, more as a number
function finishTurnText(names, by) {
  const all = names.map(m => m + " " + by[m]).join(", ");
  return names.length < 3 && all.length < 24 ? all : names.length + " muscles, " + finishSetsText(names.reduce((n, m) => n + by[m], 0));
}
const FINISH_TURN =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12c0 2.2-3.6 4-8 4s-8-1.8-8-4 3.6-4 8-4c2.4 0 4.6.5 6 1.4"/><path d="M18.6 5.2v4.2h-4.2"/></svg>';

function finishStageHtml(s) {
  const by = finishMuscles(sessionSets(s.id)),
    V = finishViews(by);
  return { by, V, h: '<div class="fb-st" data-a="fbTurn"><canvas aria-hidden="true"></canvas><div class="fb-l"></div></div>' };
}
const finishTurnButton = (V, by) =>
  !V.off.length
    ? ""
    : V.b
      ? '<button class="fb-t" data-a="fbTurn" aria-label="Turn the body around">' +
        FINISH_TURN +
        "<span>" +
        esc(finishTurnText(V.off, by)) +
        "</span></button>"
      : '<span class="fb-t">' + esc(finishTurnText(V.off, by)) + "</span>";

// Draws one side of the body and its names into the stage
let finishSide = 0; // 0 what he sees first, 1 after the turn
async function drawFinishBody(id, side) {
  const st = $("#page .fb-st"),
    s = S.sessions[id];
  if (!st || !s) return;
  const by = finishMuscles(sessionSets(id)),
    V = finishViews(by),
    v = side ? V.b : V.a,
    masks = v.on.map(m => bodyMaskSrc(v.side, m)),
    ims = await Promise.all([trumpPicture("pictures/body/lines-" + v.side + ".webp")].concat(masks.map(trumpPicture)));
  if (!st.isConnected || !ims[0]) return;
  const cv = $("canvas", st),
    F = FINISH_FRAMES[v.frame],
    w = st.clientWidth,
    h = st.clientHeight,
    name = $("#page .fb-hd").offsetTop,
    top = $("#page .wl-nav .gl8").getBoundingClientRect().bottom - $("#page").getBoundingClientRect().top + $("#page").scrollTop,
    // the head begins a little under the top edge, legs begin at the top. The end melts into the dark behind the name of the workout
    y = F.low ? top - 26 : top - 28,
    k = Math.min((F.k * w) / 390, (name + (F.low === false ? 40 : 24) - y) / (F.to - F.from)),
    box = { w, frame: F, k, x: w / 2 - 300 * k, y, top: top + 14, bottom: name - 12 };
  paintFinishBody(cv, ims[0], ims.slice(1).filter(Boolean), v, box, h);
  $(".fb-l", st).innerHTML = finishNamesHtml(finishPlaces(v, by, box), by, w, h);
  st.classList.add("on");
}
function paintFinishBody(cv, lines, masks, v, box, h) {
  const dots = Math.min(window.devicePixelRatio || 1, 3),
    W = Math.round(box.w * dots),
    H = Math.round(h * dots),
    col = trumpColours(cv),
    rgb = (c, a) => "rgba(" + c.map(q => Math.round(Math.min(1, q) * 255)).join() + "," + a + ")",
    mix = (a, b, t) => a.map((q, i) => q * (1 - t) + b[i] * t),
    F = box.frame,
    kx = lines.width / 600,
    ky = lines.height / 1229,
    x0 = box.x * dots,
    y0 = (box.y - F.from * box.k) * dots,
    fw = 600 * box.k * dots,
    fh = 1229 * box.k * dots,
    layer = () => {
      const c = document.createElement("canvas");
      c.width = W;
      c.height = H;
      const x = c.getContext("2d");
      x.imageSmoothingQuality = "high";
      return x;
    },
    // on black: where there is no picture, a colour that multiplies would stay as it is
    body = x => {
      x.fillStyle = "#000";
      x.fillRect(0, 0, W, H);
      x.drawImage(lines, 0, 0, 600 * kx, 1229 * ky, x0, y0, fw, fh);
    };
  // the whole body, calm
  const A = layer();
  body(A);
  A.globalCompositeOperation = "multiply";
  A.fillStyle = rgb(mix(col.a, [0.86, 0.86, 0.92], 0.74), 1);
  A.fillRect(0, 0, W, H);
  // where it ends: the arms beside the hips, the hands beside the legs, and the melting into the dark
  A.globalCompositeOperation = "destination-in";
  const fade = (x, y1, x1, y2, stops) => {
    const g = A.createLinearGradient(x, y1, x1, y2);
    stops.forEach(([p, a]) => g.addColorStop(p, "rgba(0,0,0," + a + ")"));
    A.fillStyle = g;
    A.fillRect(0, 0, W, H);
  };
  const px = u => (x0 + (u / 600) * fw) / W,
    py = u => (y0 + (u / 1229) * fh) / H;
  if (F.low)
    fade(0, 0, W, 0, [
      [px(138), 0],
      [px(168), 1],
      [px(432), 1],
      [px(462), 0],
    ]);
  const soft = F.low
    ? [
        [Math.max(0, py(F.from)), 0],
        [py(F.from + 90), 1],
        [py(F.to - 190), 1],
        [Math.min(1, py(F.to)), 0],
      ]
    : F.low === null
      ? [
          [0, 1],
          [1, 1],
        ]
      : [
          [0, 1],
          [py(F.to - 170), 1],
          [py(F.to - 60), 0.4],
          [Math.min(1, py(F.to)), 0],
        ];
  fade(0, 0, 0, H, soft);
  if (F.low === false && !F.arms) {
    // the lower arms go, so the names have their place beside the waist
    A.globalCompositeOperation = "destination-out";
    [
      [px(60), px(192)],
      [1 - px(60), 1 - px(192)],
    ].forEach(([out, inn]) => {
      const g = A.createLinearGradient(0, y0 + (384 / 1229) * fh, 0, y0 + (436 / 1229) * fh);
      g.addColorStop(0, "rgba(0,0,0,0)");
      g.addColorStop(1, "rgba(0,0,0,1)");
      A.fillStyle = g;
      const l = Math.min(out, inn) * W,
        r = Math.max(out, inn) * W;
      A.fillRect(out < inn ? 0 : l, 0, out < inn ? r : W - l, H);
    });
  }
  // the trained muscles, in the light of the day
  const M = layer();
  masks.forEach(im => M.drawImage(im, 0, 0, im.width, im.height, x0, y0, fw, fh));
  const B = layer();
  body(B);
  B.globalCompositeOperation = "multiply";
  B.fillStyle = rgb(mix(col.a, [1, 1, 1], 0.08), 1);
  B.fillRect(0, 0, W, H);
  B.globalCompositeOperation = "destination-in";
  B.drawImage(M.canvas, 0, 0);
  M.globalCompositeOperation = "source-in";
  M.fillStyle = rgb(mix(col.b, col.c, 0.4), 0.1);
  M.fillRect(0, 0, W, H);
  cv.width = W;
  cv.height = H;
  const x = cv.getContext("2d");
  // almost black behind him, with only a breath of the day's colour: the trained muscles carry the colour, nothing else does
  const deep = FINISH_GROUND[document.body.dataset.work] || FINISH_GROUND.other;
  x.setTransform(W * 1.04, 0, 0, H * 0.62, W / 2, H * 0.36);
  const sky = x.createRadialGradient(0, 0, 0, 0, 0, 1);
  [
    [0, 1],
    [0.3, 0.76],
    [0.56, 0.42],
    [0.88, 0.08],
    [1, 0],
  ].forEach(([p, k]) =>
    sky.addColorStop(
      p,
      rgb(
        deep.map(q => q * k),
        1
      )
    )
  );
  x.fillStyle = sky;
  x.fillRect(-1, -1, 3, 3);
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalCompositeOperation = "lighter";
  x.globalAlpha = 0.62;
  x.drawImage(A.canvas, 0, 0);
  x.globalAlpha = 1;
  x.globalCompositeOperation = "source-over";
  x.drawImage(M.canvas, 0, 0);
  x.globalCompositeOperation = "lighter";
  x.drawImage(B.canvas, 0, 0);
  x.drawImage(B.canvas, 0, 0);
  [A, B, M].forEach(q => (q.canvas.width = q.canvas.height = 0)); // gives the memory back at once
}
function finishNamesHtml(places, by, w, h) {
  let lines = "",
    names = "";
  places.forEach(l => {
    const m = x => (l.right ? w - x : x).toFixed(1),
      y = l.top + l.h;
    lines += '<path d="M' + m(16) + " " + y + "H" + m(16 + l.w + 6) + "L" + m(l.x) + " " + l.y.toFixed(1) + '"/>';
    names +=
      '<p style="top:' +
      l.top +
      "px;" +
      (l.right ? "right" : "left") +
      ':16px"' +
      (l.right ? ' class="r"' : "") +
      ">" +
      esc(l.m) +
      "<b>" +
      finishSetsText(by[l.m]) +
      "</b></p>";
  });
  return '<svg width="' + w + '" height="' + h + '" aria-hidden="true">' + lines + "</svg>" + names;
}

// a tap turns the body around: it gets thin, the other side is drawn, it gets wide again
ACT.fbTurn = async () => {
  const st = $("#page .fb-st"),
    id = PAGE && PAGE.id,
    s = S.sessions[id];
  if (!st || !s || st.dataset.busy) return;
  const by = finishMuscles(sessionSets(id)),
    V = finishViews(by);
  if (!V.b) return;
  st.dataset.busy = 1;
  haptic();
  finishSide = 1 - finishSide;
  st.classList.add("turn");
  await new Promise(r => setTimeout(r, 170));
  await drawFinishBody(id, finishSide);
  const t = $("#page .fb-t span"),
    now = finishSide ? V.b : V.a;
  if (t)
    t.textContent = finishTurnText(
      Object.keys(by).filter(m => !now.on.includes(m)),
      by
    );
  st.classList.remove("turn");
  delete st.dataset.busy;
};

// D: summaryData(s), dt: the day, list: the exercises he did
function finishTopHtml(s, D, dt, list) {
  finishSide = 0;
  const { by, V, h } = finishStageHtml(s),
    name = s.name || "Workout";
  return (
    '<div class="fb-1">' +
    h +
    '<div class="wl-hd fb-hd"><h1' +
    (name.length > 17 ? ' class="lg"' : "") +
    ">" +
    esc(name) +
    '</h1><div class="fb-d"><span>' +
    WEEKDAY_NAMES[dt.getDay()] +
    " " +
    dt.getDate() +
    " " +
    MONTHS[dt.getMonth()] +
    "</span>" +
    finishTurnButton(V, by) +
    '</div></div><div class="fb-bt">' +
    (trumpOn(s) ? trumpFinishHtml(s, D.sets, list.length) : finishNumbersHtml(s, D, list)) +
    "</div></div>"
  );
}
// Time, weight and sets on three layers of glass, each with a small drawing of its own: every minute a stroke of the watch, every
// exercise a hill as high as the weight he moved in it, every set a stroke, the first one of an exercise white
function finishNumbersHtml(s, D, list) {
  if (!D.sets) return "";
  const mins = sesMins(s),
    by = {},
    draw = (w, h) => '<svg width="' + w + '" height="44" viewBox="0 0 ' + w + ' 44" aria-hidden="true">' + h + "</svg>",
    pane = (h, v, u) => "<div>" + h + "<b>" + v + "<small>" + u + "</small></b></div>",
    path = (d, more) => '<path d="' + d + '"' + (more || "") + "/>";
  sessionSets(s.id).forEach(x => (by[x.exId] = (by[x.exId] || 0) + (D.vol ? (x.kg || 0) * (x.reps || 0) : x.reps || 0)));
  let watch = "",
    rest = "";
  for (let i = 0; i < 60; i++) {
    const a = (i * Math.PI) / 30,
      on = i < mins,
      at = r => (22 + r * Math.sin(a)).toFixed(1) + " " + (22 - r * Math.cos(a)).toFixed(1),
      d = "M" + at(on ? 15 : 17) + "L" + at(21);
    if (on) watch += d;
    else rest += d;
  }
  const W = 96,
    n = list.length,
    most = Math.max(1, ...list.map(x => by[x.id] || 0)),
    wide = Math.min(13, 40 / n + 2.2);
  let hills = "";
  for (let j = 0; j < 6; j++) {
    let d = "";
    for (let x = 0; x <= W; x += 2) {
      let y = 0;
      list.forEach((e, i) => {
        const t = (x - (n > 1 ? 8 + (80 * i) / (n - 1) : W / 2)) / wide;
        y = Math.max(y, (7 + 31 * ((by[e.id] || 0) / most)) * Math.exp(-t * t));
      });
      d += (x ? "L" : "M") + x + " " + (43 - y * (1 - j * 0.16)).toFixed(1);
    }
    hills += path(d, ' stroke-opacity="' + (1 - j * 0.16).toFixed(2) + '"');
  }
  const step = Math.min(6, (100 - n * 1.8) / D.sets);
  let first = "",
    more = "",
    x = 1.5;
  list.forEach(e => {
    for (let i = 0; i < e.sets; i++) {
      if (i) more += "M" + x.toFixed(1) + " 43V12";
      else first += "M" + x.toFixed(1) + " 43V7";
      x += step;
    }
    x += 1.8;
  });
  return (
    '<div class="fb-g">' +
    pane(draw(44, path(rest, ' class="q"') + path(watch)), mins, "min") +
    pane(draw(98, hills), niceNumber(D.vol || D.reps), D.vol ? "kg" : "reps") +
    pane(draw(104, path(more) + path(first, ' class="w"')), D.sets, D.sets === 1 ? "set" : "sets") +
    "</div>"
  );
}

// The pictures of the body come while he trains, so the last page is there at once and also without internet
let finishWarm = "";
function warmFinishBody(s) {
  if (!s || finishWarm === s.id) return;
  finishWarm = s.id;
  setTimeout(() => {
    const names = [...new Set(s.items.map(it => tagsOf(it.ex)[0]).map(m => BODY_MASK_OF[m] || m))];
    ["front", "back"].forEach(side =>
      ["pictures/body/lines-" + side + ".webp"]
        .concat(names.filter(m => FINISH_AT[side][m]).map(m => bodyMaskSrc(side, m)))
        .forEach(u => fetch(u).catch(() => 0))
    );
  }, 9000);
}
