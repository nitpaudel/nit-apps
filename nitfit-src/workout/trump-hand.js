// The Trump card, the time: three cards in a hand, 30 minutes, 45 minutes and his own time. The one he picks stands in front, and that
// is the real card (workout/trump-card.js), so his finger can turn it. The two behind it are still pictures of the same card, painted once.
// A strip of glass is lit when its exercise fits in the time.

const TRUMP_HANDS = ["30", "45", "own"];
const TRUMP_OWN = { from: 10, to: 90, start: 20 };
const TRUMP_FAN = 380; // how long a card is on its way

const trumpHandMinutes = (T, k) => (k === "own" ? T.own : +k);
// the light of every strip in the hand. k: how much the page is at rest, 1, or already in the story, 0
function trumpHandLight(scene, lit, k) {
  scene.sheets.forEach(q => {
    if (!q.card) return;
    const on = lit[q.i] == null ? 1 : lit[q.i],
      m = 1 - (1 - on) * k;
    q.hot *= 0.1 + 0.9 * m;
    q.dim *= (0.3 + 0.7 * m) * (1 - 0.3 * k);
    q.edge *= (0.3 + 0.7 * m) * (1 - 0.12 * k);
    q.sheen += 1.7 * on * k;
    q.dark += (1 - q.dark) * k; // nothing shines through from the card behind it
  });
  scene.page = Math.max(scene.page, k);
  return scene;
}
const trumpLitOf = cast => cast.ex.map(e => (e.n ? 1 : 0));

// a still picture of one card, exactly as the real one stands there
function paintTrumpStill(T, k) {
  const P = T.painter,
    v = T.view,
    cv = T.hand[k],
    res = P.canvas.width / v.W,
    w = Math.round(cv.clientWidth * res),
    h = Math.round(cv.clientHeight * res),
    m = trumpHandMinutes(T, k),
    q = trumpCastOf(T.s, m),
    view = { W: v.W * res, H: v.H * res, cardH: v.cardH * res, cardY: v.cardY, sign: { x: 0, y: 0, h: 20 } };
  P.number(m);
  P.paint(trumpHandLight(trumpScene(q.cast, q.times, view, { t: 0, back: 1, after: 0, clock: T.clock }), trumpLitOf(q.cast), 1), T.clock);
  cv.width = w;
  cv.height = h;
  cv.getContext("2d").drawImage(P.canvas, (v.W * res - w) / 2, v.cardY * v.H * res - h / 2, w, h, 0, 0, w, h);
  P.number(T.minutes);
}
function dealTrumpHand(T) {
  if (!T.play || !T.painter.number) return;
  const box = document.createElement("div");
  box.className = "trp-hand";
  T.el.insertBefore(box, T.painter.canvas);
  T.hand = {};
  TRUMP_HANDS.forEach(k => {
    const cv = (T.hand[k] = document.createElement("canvas"));
    cv.style.cssText =
      "width:" + T.view.cardH + "px;height:" + T.view.cardH * 1.16 + "px;top:" + (T.view.cardY * T.view.H - T.view.cardH * 0.58) + "px";
    box.appendChild(cv);
  });
  placeTrumpHand(T, true);
  // one card a picture, then the two come out from behind the one in front
  const left = TRUMP_HANDS.filter(k => k !== T.pick);
  const next = () => {
    if (trumpPage !== T || T.state !== "rest") return;
    if (left.length) {
      paintTrumpStill(T, left.shift());
      return requestAnimationFrame(next);
    }
    placeTrumpHand(T);
  };
  requestAnimationFrame(next);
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
        : " translate(" + (s * h * 0.2).toFixed(1) + "px," + (h * 0.095).toFixed(1) + "px) rotate(" + s * 9.5 + "deg) scale(.87)");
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
  if (T.pick === k || T.state !== "rest" || T.hold) return;
  haptic();
  paintTrumpStill(T, T.pick);
  paintTrumpStill(T, k);
  T.pick = k;
  T.minutes = trumpHandMinutes(T, k);
  setTrumpCast(T, true);
  const e = T.hand[k];
  T.painter.canvas.style.opacity = 0;
  Object.assign(T.turn, trumpNewTurn());
  TRUMP_HANDS.forEach(q => T.hand[q].classList.remove("front"));
  e.classList.add("front");
  placeTrumpHand(T);
  if (T.ruler) T.ruler.roll(T.minutes, 120, true);
  clearTimeout(T.fan);
  T.fan = setTimeout(() => endTrumpFan(T), TRUMP_FAN);
}
// the real card is back in front
function endTrumpFan(T) {
  if (!T.fan) return;
  clearTimeout(T.fan);
  T.fan = 0;
  T.painter.canvas.style.opacity = "";
  TRUMP_HANDS.forEach(q => T.hand[q].classList.remove("front"));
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
      if (T.fan) endTrumpFan(T);
      T.own = m;
      T.minutes = m;
      if (T.pick !== "own") {
        if (T.hand) paintTrumpStill(T, T.pick);
        T.pick = "own";
        if (T.hand) placeTrumpHand(T);
      }
      sayTrumpHand(T, trumpCastOf(T.s, m));
      if (T.painter && T.painter.number) T.painter.number(m);
      // what the story needs is made ready when the ruler gets slower, not for every minute it passes
      T.planned = false;
      clearTimeout(T.check);
      T.check = setTimeout(() => trumpPage === T && setTrumpCast(T), 160);
    },
    rest: () => {},
  });
}
// how much of today fits, and which strips are lit
function sayTrumpHand(T, q) {
  const all = q.list.length,
    n = q.list.filter(x => x.n).length,
    sets = q.list.reduce((t, x) => t + x.n, 0);
  T.litTo = trumpLitOf(q.cast);
  $(".trp-fit", T.el).textContent =
    (n === all ? "All " + trumpCount(all, "exercise") : n + " of " + trumpCount(all, "exercise")) + ", " + trumpCount(sets, "set");
}
// in every picture: the strips change their light softly, and when he holds the page turns into the story
function stepTrumpHand(T, scene) {
  const rest = T.state === "rest" ? 1 : 0,
    to = T.litTo || trumpLitOf(T.cast);
  T.near = T.near == null ? 1 : Math.abs(rest - T.near) < 0.01 ? rest : T.near + (rest - T.near) * 0.2;
  T.lit = to.map((v, i) => {
    const was = T.lit && T.lit[i] != null ? T.lit[i] : v;
    return Math.abs(v - was) < 0.01 ? v : was + (v - was) * 0.22;
  });
  return trumpHandLight(scene, T.lit, T.near);
}
