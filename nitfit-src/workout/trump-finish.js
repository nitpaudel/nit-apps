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
    '<div class="tfc" data-work="' +
    esc(exerciseKind(s, 0) || "") +
    '"><span class="tfc-t">' +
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
    '<canvas aria-hidden="true"></canvas></div>'
  );
}
// draws the card into its place, once. It is a still picture, so the page costs nothing while he scrolls
function drawTrumpFinish(id) {
  const box = $("#page .tfc"),
    s = S.sessions[id];
  if (!box || !s || !trumpOn(s)) return;
  const cv = $("canvas", box),
    q = trumpCastOf(s, 0);
  makeTrumpPainter(q.cast, trumpMinutes(s)).then(
    P => {
      if (!cv.isConnected || trumpPage) return;
      // painted twice as large and then made smaller, so the thin edges of the glass are smooth
      const dots = Math.min(window.devicePixelRatio || 1, 3),
        w = Math.round(cv.clientWidth * dots),
        h = Math.round(cv.clientHeight * dots);
      P.colours(trumpColours(box));
      P.size(w * 2, h * 2);
      const W = P.canvas.width,
        H = P.canvas.height,
        view = { W, H, cardY: 0.5, cardH: H * 0.86, sign: { x: 0, y: 0, h: 20 } },
        // a little more from the side than on its own page
        turn = { at: Array.from({ length: 12 }, () => [0.12, 0]) };
      P.paint(trumpSmall(trumpScene(q.cast, q.times, view, { t: 0, after: 0, clock: 0, turn })), 0);
      cv.width = w;
      cv.height = h;
      const x = cv.getContext("2d");
      x.imageSmoothingQuality = "high";
      x.drawImage(P.canvas, 0, 0, w, h);
      cv.classList.add("on");
    },
    () => 0
  );
}
