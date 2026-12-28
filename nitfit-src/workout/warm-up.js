// The warm-up and cool-down pages.

// Warm-up page before the first exercise, Cool-down page after the last
const PHASES = {
  w: {
    title: "Warm-up",
    eyebrow: "Before you lift",
    sub: "4 moves, about 5 min",
    pre: "w",
    list: {
      chest: [
        ["Arm circles", "30 sec each way"],
        ["Band pull-aparts", "15 reps"],
        ["Scap push-ups", "10 reps"],
        ["Push-ups", "10 easy reps"],
      ],
      back: [
        ["Arm circles", "30 sec each way"],
        ["Cat-cow", "8 slow reps"],
        ["Band pull-aparts", "15 reps"],
        ["Dead hang", "20 sec"],
      ],
      legs: [
        ["Bodyweight squats", "15 reps"],
        ["Leg swings", "10 each side"],
        ["Hip circles", "10 each way"],
        ["Walking lunges", "8 each side"],
      ],
      // B days get their own moves, so all six days look different
      chestB: [
        ["Wrist circles", "20 sec each way"],
        ["Band dislocates", "10 slow reps"],
        ["Shoulder external rotation", "12 each side"],
        ["Incline push-ups", "10 easy reps"],
      ],
      backB: [
        ["Torso twists", "10 each side"],
        ["Scap pull-ups", "8 reps"],
        ["Light face pulls", "15 reps"],
        ["Light lat pulldown", "12 reps"],
      ],
      legsB: [
        ["Ankle rocks", "10 each side"],
        ["Glute bridges", "12 reps"],
        ["Cossack squats", "6 each side"],
        ["World's greatest stretch", "5 each side"],
      ],
    },
  },
  c: {
    title: "Cool-down",
    eyebrow: "After you lift",
    sub: "4 moves, about 5 min",
    pre: "c",
    list: {
      chest: [
        ["Doorway chest stretch", "45 sec each side"],
        ["Overhead triceps stretch", "30 sec each side"],
        ["Cross-body shoulder stretch", "30 sec each side"],
        ["Child's pose", "45 sec"],
      ],
      back: [
        ["Lat stretch", "45 sec each side"],
        ["Cross-body shoulder stretch", "30 sec each side"],
        ["Biceps wall stretch", "30 sec each side"],
        ["Child's pose", "45 sec"],
      ],
      legs: [
        ["Hip flexor stretch", "45 sec each side"],
        ["Hamstring stretch", "45 sec each side"],
        ["Quad stretch", "30 sec each side"],
        ["Child's pose", "45 sec"],
      ],
      chestB: [
        ["Wall pec stretch", "45 sec each side"],
        ["Biceps wall stretch", "30 sec each side"],
        ["Wrist flexor stretch", "30 sec each side"],
        ["Overhead triceps stretch", "30 sec each side"],
      ],
      backB: [
        ["Puppy pose", "45 sec"],
        ["Upper back hug", "30 sec"],
        ["Overhead side bend", "30 sec each side"],
        ["Neck side stretch", "30 sec each side"],
      ],
      legsB: [
        ["Pigeon stretch", "45 sec each side"],
        ["Adductor side lunge", "30 sec each side"],
        ["Calf wall stretch", "30 sec each side"],
        ["Seated glute stretch", "45 sec each side"],
      ],
    },
  },
};
const phaseMoves = (s, w) => {
  const k = exerciseKind(s, w === "w" ? 0 : s.items.length - 1);
  return (/B$/.test(s.dayKey || "") && PHASES[w].list[k + "B"]) || PHASES[w].list[k] || PHASES[w].list.legs;
};
const phaseIsDone = (s, w) => {
  const L = phaseMoves(s, w);
  return fixDone(s, w, L.length).every(Boolean);
};

// Apple Workout style figures: a solid round head, a thick torso and rounded limbs. Where a limb passes over
// another part there is a thin gap, like Apple's pictograms; where it joins the body it flows in with no gap.
let gradientCount = 0;
const moveFigure = n => figureSvg(FIGURE_OF_MOVE[n]);

// each day shows its own header figure, taken from that day's own moves (never the runner)
const HEAD_MOVES = {
  w: {
    chest: "Push-ups",
    chestB: "Band dislocates",
    back: "Dead hang",
    backB: "Light lat pulldown",
    legs: "Walking lunges",
    legsB: "World's greatest stretch",
  },
  c: {
    chest: "Doorway chest stretch",
    chestB: "Wall pec stretch",
    back: "Lat stretch",
    backB: "Puppy pose",
    legs: "Hamstring stretch",
    legsB: "Pigeon stretch",
  },
};
const phaseHeadKey = (s, w) => {
  const k = exerciseKind(s, w === "w" ? 0 : s.items.length - 1);
  return k + (/B$/.test(s.dayKey || "") ? "B" : "");
};
const headFigure = (w, s) => {
  s = s || activeSession();
  const k = s ? phaseHeadKey(s, w) : "chest";
  return figureSvg(FIGURE_OF_MOVE[HEAD_MOVES[w][k] || HEAD_MOVES[w][k.replace(/B$/, "")]]);
};
const coolDownFigure = s => headFigure("c", s);
const warmUpFigure = s => headFigure("w", s);

// warm-up and cool-down pages: every move has its own figure
function phaseHtml(s, w) {
  const P = PHASES[w],
    L = phaseMoves(s, w),
    done = fixDone(s, w, L.length),
    n = done.filter(Boolean).length,
    cool = w === "c";
  let h =
    '<div class="iw-mc iw-ph' +
    (cool ? " cool" : "") +
    '"><div class="phic">' +
    (cool ? coolDownFigure(s) : warmUpFigure(s)) +
    '</div><div class="tx">' +
    '<button class="no" data-a="iwList">' +
    P.eyebrow +
    "</button><h2>" +
    P.title +
    '</h2><span class="ps">' +
    (n ? n + " of " + L.length + " done" : P.sub) +
    "</span></div></div>";
  h += '<section class="iw-page"><div class="iw-list">';
  L.forEach((m, k) => {
    const f = moveFigure(m[0]);
    h +=
      '<div class="iw-row ph' +
      (f ? " fig" : "") +
      (done[k] ? " iwd done" : "") +
      (k ? " sep" : "") +
      '">' +
      (f ? '<span class="pf">' + f + "</span>" : '<span class="no">' + (k + 1) + "</span>") +
      '<span class="m"><b>' +
      esc(m[0]) +
      "</b><span>" +
      esc(m[1]) +
      '</span></span><button class="ck" data-a="fix" data-k="' +
      w +
      k +
      '" aria-label="' +
      (done[k] ? "Done" : "Mark done") +
      '"><span>' +
      ICON.tick +
      "</span></button></div>";
  });
  h += "</div></section>";
  return h;
}

// a move of the warm-up (key w...) or the cool-down (c...) is ticked
ACT.fix = el => {
  const s = activeSession();
  if (!s) return;
  const done = (S.fixDone[s.id] || []).slice(),
    k = el.dataset.k,
    i = done.indexOf(k);
  if (i >= 0) done.splice(i, 1);
  else done.push(k);
  addEvent("fix.done", { sessionId: s.id, done });
  haptic();
  renderPage(true);
  const b = document.querySelector('.iw-row.ph .ck[data-k="' + k + '"]');
  if (b && b.closest(".iw-row").classList.contains("done")) popTick(b);
  if (k[0] === "w" && openExercise === -1 && phaseIsDone(s, "w"))
    setTimeout(() => {
      if (openExercise === -1 && PAGE && PAGE.kind === "log") flipExercise(1);
    }, 650);
  // the last move of the cool-down: the workout finishes by itself a few seconds later
  if (k[0] === "c" && openExercise === s.items.length && phaseIsDone(s, "c"))
    setTimeout(() => {
      const t = activeSession();
      if (!t || t.id !== s.id || openExercise !== t.items.length || !phaseIsDone(t, "c") || openSheetName || !PAGE || PAGE.kind !== "log")
        return;
      toast("Cool-down done. Workout finished.");
      ACT.finish();
    }, 2600);
};
ACT.warm = el => {
  const s = activeSession(),
    k = s.id + ":" + el.dataset.i;
  warmTicks[k] = !warmTicks[k];
  haptic();
  // only the fold moves, nothing is drawn again: that is what made it jump
  el.classList.toggle("on", warmTicks[k]);
  el.setAttribute("aria-pressed", warmTicks[k]);
  const z = document.querySelector(".iw-wz");
  if (z) z.classList.toggle("on", warmTicks[k]);
};
ACT.warmTick = el => {
  const s = activeSession(),
    i = +el.dataset.i,
    k = +el.dataset.k,
    it = s.items[i],
    st = warmLogged(s, it.ex)[k];
  if (st) addEvent("entity.deleted", { ref: st.id });
  else addEvent("set.logged", { sessionId: s.id, exId: it.ex, idx: k, kg: +el.dataset.kg, reps: +el.dataset.r, w: true });
  rebuild();
  haptic();
  renderPage(true);
};
