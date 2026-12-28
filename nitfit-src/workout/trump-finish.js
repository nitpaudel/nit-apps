// The Trump card on the page of a finished workout (workout/workout-page.js): his card, and what it did for him that day.

// how long this workout usually takes him: the middle of his last six without a card. 0 when there are too few
function trumpUsualMinutes(s) {
  const t = Object.values(S.sessions)
    .filter(o => o.id !== s.id && o.dayKey && o.dayKey === s.dayKey && o.d <= s.d && !trumpOn(o) && sessionSets(o.id).length > 5)
    .sort((a, b) => (a.d < b.d ? 1 : -1))
    .slice(0, 6)
    .map(sesMins)
    .sort((a, b) => a - b);
  return t.length > 1 ? t[t.length >> 1] : 0;
}
function trumpFinishHtml(s, sets, exercises) {
  if (!trumpOn(s)) return "";
  const now = sesMins(s),
    usual = trumpUsualMinutes(s),
    // minutes only count as saved when he did the plan of the card, not when he left early
    less = usual > now + 7 && exercises >= s.items.length,
    muscles = [...new Set(s.items.map(it => tagsOf(it.ex)[0]))].filter(m => TRUMP_LOOK[m]),
    line = (cls, part, name, min) =>
      '<div class="tfc-l ' +
      cls +
      '"><i style="width:' +
      Math.max(6, part * 100).toFixed(1) +
      '%"></i><span>' +
      name +
      " " +
      min +
      "<small>min</small></span></div>";
  return (
    '<button class="tfc" data-a="trumpAgain" data-id="' +
    esc(s.id) +
    '" data-work="' +
    esc(exerciseKind(s, 0) || "") +
    '" aria-label="Turn the card"><span class="tfc-t">' +
    trumpIcon(1) +
    "Trump card played</span><b>" +
    (less ? usual - now + "<small>min</small> saved" : "Done in " + now + "<small>min</small>") +
    "</b><em>" +
    trumpCount(sets, "set") +
    ", " +
    trumpCount(exercises, "exercise") +
    "</em>" +
    (less
      ? '<div class="tfc-g">' + line("now", now / usual, "Today", now) + line("", 1, "Usually", usual) + "</div>"
      : '<div class="tfc-g"><p>' + muscles.slice(0, 4).join(", ") + "</p></div>") +
    '<canvas aria-hidden="true"></canvas></button>'
  );
}
// draws the card into its place. When the workout has only just ended it comes in with one turn
function drawTrumpFinish(id, just) {
  const box = $("#page .tfc"),
    s = S.sessions[id];
  if (!box || !s || !trumpOn(s)) return;
  const cv = $("canvas", box),
    dots = Math.min(window.devicePixelRatio || 1, 2),
    q = trumpCastOf(s, 0);
  makeTrumpPainter(q.cast, trumpMinutes(s)).then(
    P => {
      const col = trumpColours(box),
        // the painter also belongs to the page of the card, so it is asked for again each time
        frame = (turn, clock) => {
          if (!cv.isConnected || trumpPage) return false;
          const w = cv.clientWidth,
            h = cv.clientHeight;
          P.colours(col);
          P.size(Math.round(w * dots), Math.round(h * dots));
          const W = P.canvas.width,
            H = P.canvas.height,
            view = { W, H, cardY: 0.5, cardH: H * 0.86, sign: { x: 0, y: 0, h: 20 } },
            scene = trumpScene(q.cast, q.times, view, {
              t: 0,
              after: 0,
              clock: 0,
              turn: { at: Array.from({ length: 12 }, () => [turn, 0]) },
            });
          // only the card, the room around it is the page
          scene.page = 1;
          if (clock > 0.9) trumpWhole(scene, clock - 0.9);
          P.paint(scene, 0);
          cv.width = W;
          cv.height = H;
          cv.getContext("2d").drawImage(P.canvas, 0, 0);
          return true;
        };
      if (!frame(TRUMP_FINISH_TURN, 0)) return;
      cv.classList.add("on");
      cv.play = () => {
        const from = performance.now(),
          step = () => {
            const t = (performance.now() - from) / 1000;
            if (frame(TRUMP_FINISH_TURN - 2 * Math.PI * (1 - trumpQuick(0, 1.25, t)), t) && t < 2.1) cv.raf = requestAnimationFrame(step);
          };
        cancelAnimationFrame(cv.raf);
        step();
      };
      if (just) cv.play();
    },
    () => 0
  );
}
const TRUMP_FINISH_TURN = 0.12; // a little more from the side than on its own page
// a tap turns it once more
ACT.trumpAgain = el => {
  const cv = $("canvas", el);
  if (!cv || !cv.play) return;
  haptic();
  cv.play();
};
