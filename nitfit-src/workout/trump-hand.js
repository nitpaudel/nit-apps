// The Trump card, the time: three cards in a hand, 30 minutes, 45 minutes and his own time. The one he picks stands in front.
// They are drawn once each, as still pictures, so nothing has to work while he only looks. The moment his finger turns the card in front
// or he holds the button, the real card (workout/trump-card.js) stands in its place and looks the same.
// A strip of glass is lit when its exercise fits in the time.

const TRUMP_HANDS = ["30", "45", "own"];
const TRUMP_OWN = { from: 10, to: 90, start: 20 };

const trumpHandMinutes = (T, k) => (k === "own" ? T.own : +k);
const trumpLitOf = cast => cast.ex.map(e => (e.n ? 1 : 0));
const trumpHandGround = () => (FINISH_GROUND[document.body.dataset.work] || FINISH_GROUND.other).map(v => v * 0.62 + 0.012);
// the part of the body on a card in the hand: his whole chest, back or legs in the middle
const trumpHandCrop = cast => (cast.base[1] > 600 ? [300, cast.base[1], 345] : [cast.side ? 300 : 293, 349, 330]);

// the real card in the light of the hand. k: how much the page is at rest, 1, or already in the story, 0
function trumpHandLight(scene, lit, k, crop) {
  const body = trumpHandGround().map(v => v * 0.55 * k);
  scene.sheets.forEach(q => {
    if (!q.card) return;
    const on = lit[q.i] == null ? 1 : lit[q.i],
      m = 1 - (1 - on) * k;
    q.hot *= (0.2 + 0.8 * m) * (1 + 0.8 * k);
    q.dim *= 0.4 + 0.6 * m;
    q.edge *= (0.45 + 0.55 * m) * (1 + 0.15 * k);
    q.lit = on * k;
    q.body = body; // a solid dark body: nothing shines through from the card behind it
    q.dark += (1 - q.dark) * k;
    if (q.flip > 0) q.crop = trumpMix(q.crop, crop, k);
  });
  scene.marks.forEach(q => {
    q.spot = k;
    q.body = body;
  });
  scene.page = Math.max(scene.page, k);
  return scene;
}

// ----- the still cards -----
// the body for all three: calm lines, and the lit muscles in the colour of the day. Made once
async function makeTrumpHandBody(T) {
  const c = T.cast,
    side = c.side,
    m = c.masks[TRUMP_ALL].m,
    ims = await Promise.all(
      [trumpPicture(TRUMP_LINES[side])].concat(m.map(([n]) => trumpPicture(bodyMaskSrc(side ? "back" : "front", n))))
    ),
    dots = Math.min(window.devicePixelRatio || 1, 3),
    H = Math.round(T.view.cardH * dots),
    W = Math.round(H / 1.4),
    [cx, cy, wide] = trumpHandCrop(c),
    k = W / wide,
    put = (x, im) => im && x.drawImage(im, W / 2 - cx * k, H / 2 - cy * k, 600 * k, 1229 * k),
    lay = () => {
      const x = Object.assign(document.createElement("canvas"), { width: W, height: H }).getContext("2d");
      x.imageSmoothingQuality = "high";
      return x;
    },
    rgb = (c, a) => "rgba(" + c.map(q => Math.round(Math.min(1, q) * 255)).join() + "," + (a == null ? 1 : a) + ")",
    tint = colour => {
      const x = lay();
      put(x, ims[0]);
      x.globalCompositeOperation = "multiply";
      x.fillStyle = colour;
      x.fillRect(0, 0, W, H);
      return x;
    },
    col = T.col,
    calm = tint(rgb(trumpMix(col.a, [0.86, 0.86, 0.92], 0.74))),
    hot = tint(rgb(trumpMix(col.a, [1, 1, 1], 0.08))),
    only = lay();
  m.forEach(([, much], i) => {
    only.globalAlpha = much;
    put(only, ims[i + 1]);
  });
  hot.globalCompositeOperation = "destination-in";
  hot.drawImage(only.canvas, 0, 0);
  T.handBody = { W, H, calm: calm.canvas, hot: hot.canvas, rgb, ground: trumpHandGround(), edge: trumpMix(col.a, [1, 1, 1], 0.72) };
}
// one card. side: which top corner its number has, -1 left, 1 right, 0 in front, with the number in both corners
function paintTrumpStill(T, key, side) {
  const { W, H, calm, hot, rgb, ground, edge } = T.handBody,
    cv = T.hand[key],
    m = trumpHandMinutes(T, key),
    lit = trumpLitOf(trumpCastOf(T.s, m).cast),
    N = lit.length,
    u = H / 330,
    x = cv.getContext("2d"),
    r = 26 * u,
    in1 = 3 * u,
    wide = (W - 2 * in1) / N,
    small = Math.min(6 * u, wide * 0.3);
  if (cv.width !== W) {
    cv.width = W;
    cv.height = H;
  }
  x.clearRect(0, 0, W, H);
  // all lines are drawn on a sheet of their own, so they can fade away where the number stands
  const ink = T.handInk || (T.handInk = document.createElement("canvas")),
    y = ink.getContext("2d");
  if (ink.width !== W) {
    ink.width = W;
    ink.height = H;
  }
  y.globalCompositeOperation = "source-over";
  y.clearRect(0, 0, W, H);
  y.globalCompositeOperation = "lighter";
  const round = (a, b, w, h, q, on) => {
    (on || x).beginPath();
    (on || x).roundRect(a, b, w, h, q);
  };
  const ends = i => [i ? small : r - in1, i < N - 1 ? small : r - in1, i < N - 1 ? small : r - in1, i ? small : r - in1];
  round(0, 0, W, H, r);
  let g = x.createLinearGradient(W, 0, 0, H);
  g.addColorStop(0, rgb(ground.map(v => v * 1.1 + 0.02)));
  g.addColorStop(0.5, rgb(ground));
  g.addColorStop(1, rgb(ground.map(v => v * 0.7)));
  x.fillStyle = g;
  x.fill();
  lit.forEach((on, i) => {
    const a = in1 + i * wide + 0.7 * u,
      w = wide - 1.4 * u;
    x.save();
    round(a, in1, w, H - 2 * in1, ends(i));
    x.clip();
    g = x.createLinearGradient(a, 0, a + w, 0);
    g.addColorStop(0, "rgba(255,255,255," + (on ? 0.11 : 0.025) + ")");
    g.addColorStop(0.4, "rgba(255,255,255," + (on ? 0.03 : 0.01) + ")");
    g.addColorStop(1, "rgba(255,255,255," + (on ? 0.06 : 0.015) + ")");
    x.fillStyle = g;
    x.fillRect(a, 0, w, H);
    if (on) {
      x.fillStyle = rgb(T.col.b, 0.075);
      x.fillRect(a, 0, w, H);
    }
    x.restore();
    y.save();
    round(a, in1, w, H - 2 * in1, ends(i), y);
    y.clip();
    y.globalAlpha = on ? 0.5 : 0.18;
    y.drawImage(calm, 0, 0);
    y.globalAlpha = on ? 1 : 0.2;
    y.drawImage(hot, 0, 0);
    if (on) y.drawImage(hot, 0, 0);
    y.globalAlpha = 0.45;
    if (on) y.drawImage(hot, 0, 0);
    y.restore();
    round(a, in1, w, H - 2 * in1, ends(i), y);
    g = y.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, rgb(edge, on ? 0.9 : 0.26));
    g.addColorStop(0.5, rgb(edge, on ? 0.42 : 0.12));
    g.addColorStop(1, rgb(edge, on ? 0.6 : 0.16));
    y.strokeStyle = g;
    y.lineWidth = u;
    y.stroke();
  });
  // the number stands on clean glass
  x.font = "600 " + 30 * u + "px -apple-system, 'SF Pro Text', Inter, system-ui, sans-serif";
  x.textBaseline = "middle";
  const long = x.measureText(m).width;
  const spots = (side ? [side] : [-1, 1]).map(at => ({
    turn: !side && at > 0,
    left: side > 0 ? W / 2 - 17 * u - long : -W / 2 + 17 * u,
    top: -H / 2 + 31.5 * u,
  }));
  y.globalCompositeOperation = "destination-out";
  spots.forEach(q => {
    y.save();
    y.translate(W / 2, H / 2);
    if (q.turn) y.rotate(Math.PI);
    y.translate(q.left + long / 2, q.top);
    y.scale(1, 0.8);
    g = y.createRadialGradient(0, 0, 0, 0, 0, 38 * u);
    g.addColorStop(0, "#000");
    g.addColorStop(0.5, "#000");
    g.addColorStop(1, "transparent");
    y.fillStyle = g;
    y.fillRect(-38 * u, -38 * u, 76 * u, 76 * u);
    y.restore();
  });
  x.globalCompositeOperation = "lighter";
  x.drawImage(ink, 0, 0);
  x.globalCompositeOperation = "source-over";
  spots.forEach(q => {
    x.save();
    x.translate(W / 2, H / 2);
    if (q.turn) x.rotate(Math.PI);
    x.fillStyle = "#fff";
    x.fillText(m, q.left, q.top);
    x.restore();
  });
  // his outer edge is never cut by the clean place
  round(in1, in1, W - 2 * in1, H - 2 * in1, r - in1);
  x.strokeStyle = rgb(edge, 0.34);
  x.lineWidth = u;
  x.stroke();
}
// which corner the number of this card has, where it stands now
const trumpHandSide = (T, k) => (k === T.pick ? 0 : T.sides.indexOf(k) * 2 - 1);
function dealTrumpHand(T) {
  const box = document.createElement("div");
  box.className = "trp-hand";
  T.el.insertBefore(box, T.el.firstChild);
  T.handBox = box;
  T.hand = {};
  const h = T.view.cardH;
  TRUMP_HANDS.forEach(k => {
    const cv = (T.hand[k] = document.createElement("canvas"));
    cv.style.cssText = "width:" + h / 1.4 + "px;height:" + h + "px;top:" + (T.view.cardY * T.view.H - h / 2) + "px";
    box.appendChild(cv);
  });
  placeTrumpHand(T, true);
  makeTrumpHandBody(T).then(() => {
    if (trumpPage !== T) return;
    paintTrumpStill(T, T.pick, 0);
    box.classList.add("on");
    // one card a picture, then the two come out from behind the one in front
    const left = T.sides.slice();
    const next = () => {
      if (trumpPage !== T) return;
      const k = left.shift();
      if (!k) return placeTrumpHand(T);
      paintTrumpStill(T, k, trumpHandSide(T, k));
      requestAnimationFrame(next);
    };
    requestAnimationFrame(next);
  });
}
// the picked one in front, the shorter one of the others on the left, the longer one on the right
function placeTrumpHand(T, closed) {
  const h = T.view.cardH,
    side = TRUMP_HANDS.filter(k => k !== T.pick).sort((a, b) => trumpHandMinutes(T, a) - trumpHandMinutes(T, b));
  T.sides = side;
  TRUMP_HANDS.forEach(k => {
    const e = T.hand[k],
      s = side.indexOf(k) * 2 - 1;
    e.classList.toggle("mid", k === T.pick);
    e.style.transform =
      "translateX(-50%)" +
      (k === T.pick || closed
        ? ""
        : " translate(" + (s * h * 0.191).toFixed(1) + "px," + (h * 0.109).toFixed(1) + "px) rotate(" + s * 9.5 + "deg) scale(.867)");
  });
}
// which card a tap at this place of the screen means: one of the two behind, or none
function trumpHandAt(T, x, y) {
  if (!T.hand || !T.sides) return null;
  const h = T.view.cardH,
    dx = x - T.view.W / 2,
    dy = y - T.view.cardY * T.view.H;
  return Math.abs(dx) > h * 0.36 && dy > -h * 0.42 && dy < h * 0.64 ? T.sides[dx < 0 ? 0 : 1] : null;
}
// he taps a card behind: it comes to the front, and the one that was there goes back into the hand
function pickTrumpHand(T, k) {
  if (T.pick === k || T.state !== "rest" || T.hold || !T.handBody) return;
  haptic();
  T.pick = k;
  T.minutes = trumpHandMinutes(T, k);
  setTrumpCast(T);
  Object.assign(T.turn, trumpNewTurn());
  showTrumpReal(T, false);
  placeTrumpHand(T);
  TRUMP_HANDS.forEach(q => paintTrumpStill(T, q, trumpHandSide(T, q)));
  if (T.ruler) T.ruler.roll(T.minutes, 120, true);
}
// the real card in place of the still one, or the other way round
function showTrumpReal(T, on) {
  if (!T.hand || T.real === on) return;
  T.real = on;
  T.el.classList.toggle("real", on);
}
// the ruler moves: the card in front becomes his own card, and its number runs with the ruler
function bindTrumpRuler() {
  const T = trumpPage;
  T.ruler = makeRuler($(".trp-rul", T.el), {
    from: TRUMP_OWN.from,
    to: TRUMP_OWN.to,
    at: T.minutes,
    gap: 11,
    every: 15,
    step: m => {
      if (T.state !== "rest" || T.hold) return;
      // on 30 and 45 the ruler picks that very card: a number is never in the hand twice
      const pick = TRUMP_HANDS.includes(String(m)) ? String(m) : "own",
        other = T.pick !== pick;
      if (pick === "own") T.own = m;
      T.minutes = m;
      if (other && T.hand) {
        // the card in front stays in front, only what is on it changes
        const front = T.hand[T.pick];
        T.hand[T.pick] = T.hand[pick];
        T.hand[pick] = front;
      }
      T.pick = pick;
      Object.assign(T.turn, trumpNewTurn());
      showTrumpReal(T, false);
      if (T.handBody) {
        if (other) {
          placeTrumpHand(T);
          T.sides.forEach(q => paintTrumpStill(T, q, trumpHandSide(T, q)));
        }
        paintTrumpStill(T, pick, 0);
      }
      sayTrumpHand(T, trumpCastOf(T.s, m));
      // what the story needs is made ready when the ruler gets slower, not for every minute it passes
      T.planned = false;
      clearTimeout(T.check);
      T.check = setTimeout(() => trumpPage === T && setTrumpCast(T), 160);
    },
    rest: m => {
      // he stops on 30 or 45: his own card is far enough from it again
      if (T.pick === "own" || Math.abs(T.own - m) > 4 || T.state !== "rest") return;
      T.own = TRUMP_OWN.start;
      if (!T.handBody) return;
      placeTrumpHand(T);
      T.sides.forEach(q => paintTrumpStill(T, q, trumpHandSide(T, q)));
    },
  });
}
// how much of today fits, and which strips are lit
function sayTrumpHand(T, q) {
  const all = q.list.length,
    n = q.list.filter(x => x.n).length,
    sets = q.list.reduce((t, x) => t + x.n, 0);
  $(".trp-fit", T.el).textContent =
    (n === all ? "All " + trumpCount(all, "exercise") : n + " of " + trumpCount(all, "exercise")) + ", " + trumpCount(sets, "set");
}
// in every picture. True: the still card stands there and nothing has to be drawn
function trumpHandRests(T) {
  if (!T.hand) return false;
  const at = Math.max(...T.turn.at.map(q => Math.hypot(Math.sin(q[0] / 2), Math.sin(q[1] / 2))));
  T.near = T.near == null ? 1 : T.near + ((T.state === "rest" ? 1 : 0) - T.near) * 0.2;
  if (Math.abs(Math.round(T.near) - T.near) < 0.01) T.near = Math.round(T.near);
  showTrumpReal(T, T.state !== "rest" || T.near < 1 || T.turn.held || at > 0.004);
  // in the story the number is the small one of the card again
  const large = T.state === "rest" || (T.state !== "done" && T.hold < 1.2);
  if (T.painter.number && large !== T.large) T.painter.number(T.minutes, (T.large = large));
  // the first pictures are drawn unseen, so the page knows how sharp this phone can draw before he holds (watchTrumpSpeed)
  return !T.real && T.drawings > 32;
}
