// Pause Score (days off don't pull his score down) and Change Goal.

// Hold Training score = Pause Score and Change Goal, step by step like Apple's Activity Ring
// (his recording of 24 Dec, 20:32). A pause is only a setting, n4.pause = [{ a: first day, b: last day }]: the workout log is never touched.
// A paused day without a workout counts for nothing: not in the week's score, and a week with paused days never breaks the streak.
const pauses = () => {
  const p = (S.settings.n4 || {}).pause;
  return Array.isArray(p) ? p.filter(x => x && typeof x.a === "string" && typeof x.b === "string" && x.a <= x.b) : [];
};
const currentPause = () => pauses().find(x => x.a <= TODAY && x.b >= TODAY) || null; // the pause that runs today
const isPausedDay = d => pauses().some(x => x.a <= d && x.b >= d) && !((dayRecords[d] || {}).s > 0); // a day that counts for nothing
const weekHasPause = s => pauses().some(x => x.a <= shiftDay(s, 6) && x.b >= s); // a week with a paused day in it
const dayAfterPause = p => shiftDay(p.b, 1); // the day it goes on again
const dayMonthText = d => {
  const x = dateOf(d);
  return x.getDate() + " " + MONTHS[x.getMonth()];
};
const grayRing = (size, w) =>
  '<svg class="dsv n4-k-score n7-gr" width="' +
  size +
  '" height="' +
  size +
  '" viewBox="0 0 ' +
  size +
  " " +
  size +
  '"><circle cx="' +
  size / 2 +
  '" cy="' +
  size / 2 +
  '" r="' +
  (size - w) / 2 +
  '" fill="none" stroke="var(--c)" stroke-width="' +
  w +
  '"/></svg>';
// the gray that runs round over a coloured ring
const grayArc = (size, w) =>
  '<circle class="n7-ga" pathLength="1" cx="' +
  size / 2 +
  '" cy="' +
  size / 2 +
  '" r="' +
  (size - w) / 2 +
  '" fill="none" stroke="#3a3a3d" stroke-width="' +
  (w + 0.6) +
  '" transform="rotate(-90 ' +
  size / 2 +
  " " +
  size / 2 +
  ')"/>';
function savePauses(list) {
  saveHomeSettings({ pause: list.slice(-24) });
  weekStatsCache = null;
}

// The sheet
const PAUSE_ICONS = {
  pause:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="12" cy="12" r="8.2"/><path d="M10 8.9v6.2M14 8.9v6.2" stroke-width="1.7"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><circle cx="12" cy="12" r="8.2"/><path d="M10.4 8.9l4.8 3.1-4.8 3.1z" fill="currentColor" stroke-width="1"/></svg>',
  goal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="8" stroke-width="2.2" stroke-dasharray="9.2 3.37" transform="rotate(-68 12 12)"/><path d="M8.3 12h2.6M13.2 12h2.6M14.5 10.7v2.6" stroke-width="1.3"/></svg>',
};
function smallSheet(html, cls) {
  if (cardSheet) return null;
  const root = document.createElement("div");
  root.id = "e6a";
  root.className = "e7-ps";
  cardSheet = { root, rep: "score", ps: 1 };
  root.innerHTML =
    '<div class="e6-dm" data-a="e6ax"></div><div class="n4 e6-p ' +
    (cls || "") +
    '"><div class="e6-d">' +
    html +
    '</div><button class="e6-gl e6-cl" data-a="e6ax" aria-label="Close">' +
    EDIT_ICONS.x +
    "</button></div>";
  document.body.appendChild(root);
  cardSheet.d = $(".e6-d", root);
  bindCardSheetTouch($(".e6-p", root));
  void root.offsetHeight;
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      if (cardSheet && cardSheet.root === root) {
        root.classList.add("on");
        document.body.classList.add("e6dim");
      }
    })
  );
  return root;
}
const pauseDateText = (t, p) => '<div class="e6-dt"><b>' + t + "</b><p>" + p + "</p></div>";
function openPauseSheet() {
  const T = TODAY;
  let wk = shiftDay(weekStartOf(T), 7);
  if (wk === shiftDay(T, 1)) wk = shiftDay(wk, 7);
  let mo = dateOf(T);
  mo = isoOf(new Date(mo.getFullYear(), mo.getMonth() + 1, 1));
  if (mo === shiftDay(T, 1)) {
    const x = dateOf(mo);
    mo = isoOf(new Date(x.getFullYear(), x.getMonth() + 1, 1));
  }
  const b = (t, d) => '<button class="n7-b" data-a="n7pz" data-d="' + d + '">' + t + "</button>",
    next = dateOf(wk) - dateOf(T) > 7.5 * 864e5 ? "next " : "";
  smallSheet(
    pauseDateText("Pause Training Score", "Rest without losing anything. Your streak stays, and paused days don't count.") +
      '<div class="n7-big">' +
      ringDial(209, 42, 1, "n4-k-score", true, true).replace(
        "</svg>",
        grayArc(209, 42) + grayArc(209, 42).replace("n7-ga", "n7-gf") + "</svg>"
      ) +
      '</div><div class="n7-bs">' +
      b("For Today", T) +
      b("Until " + next + WEEKDAY_NAMES[dateOf(wk).getDay()], shiftDay(wk, -1)) +
      b("Until " + MONTHS[dateOf(mo).getMonth()], shiftDay(mo, -1)) +
      '<button class="n7-b" data-a="n7cust">Custom</button></div>'
  );
  setTimeout(() => {
    const g = cardSheet && cardSheet.ps && $(".n7-big", cardSheet.root);
    if (g) g.classList.add("off");
  }, 420); // the sheet stands, and the gray runs round the ring
}
function pauseUntil(last) {
  const L = pauses().filter(x => x.b < TODAY || x.a > TODAY);
  closeCardSheet(() => {
    savePauses(L.concat({ a: TODAY, b: last }));
    redrawScoreCard();
  });
}

// Home drawn again without a jump: only the score card changes. The gray runs round the ring when he pauses, and runs off it when he goes on
function redrawScoreCard() {
  const card = '#main .n4-dg > [data-cid="score"] ',
    was = $(card + ".n4-rw svg");
  redrawHomeStill(render);
  const now = $(card + ".n4-rw svg"),
    words = $(card + ".n4-rm");
  if (!was || !now || !now.animate || wantsNoMotion()) return;
  const off = !!currentPause(),
    ring = off ? was : now; // the coloured one
  if (off) {
    now.style.visibility = "hidden";
    was.style.cssText = "position:absolute;left:" + now.offsetLeft + "px;top:0";
    if (!now.offsetLeft) was.style.left = now.getBoundingClientRect().left - now.parentNode.getBoundingClientRect().left + "px";
    was.style.top = now.getBoundingClientRect().top - now.parentNode.getBoundingClientRect().top + "px";
    now.parentNode.style.position = "relative";
    now.parentNode.appendChild(was);
  }
  ring.insertAdjacentHTML("beforeend", grayArc(108, 21));
  const arc = ring.lastElementChild;
  arc.animate(off ? [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }] : [{ strokeDashoffset: 0 }, { strokeDashoffset: -1 }], {
    duration: 900,
    easing: "cubic-bezier(.4,0,.2,1)",
    fill: "both",
  }).onfinish = () => {
    arc.remove();
    if (off) {
      was.remove();
      now.style.visibility = "";
    }
  };
  if (words) words.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 250, fill: "backwards", easing: "ease-out" });
}
ACT.n7pz = el => {
  haptic();
  pauseUntil(el.dataset.d);
};
ACT.n7resume = () => {
  const y = shiftDay(TODAY, -1);
  haptic();
  closeHoldMenu(() => {
    savePauses(
      pauses()
        .map(x => (x.a <= TODAY && x.b >= TODAY ? { a: x.a, b: y } : x))
        .filter(x => x.a <= x.b)
    );
    redrawScoreCard();
  });
};

// Custom Duration: a wheel from 1 to 90 days
let pauseWheel = 1;
ACT.n7cust = () => {
  if (!cardSheet || cardSheet.cu) return;
  haptic();
  const p = $(".e6-p", cardSheet.root),
    v = document.createElement("div");
  v.className = "e7-cu";
  pauseWheel = 1;
  v.innerHTML =
    '<b class="n7-ct">Custom Duration</b><button class="e6-gl n7-bk" data-a="n7cb" aria-label="Back">' +
    EDIT_ICONS.back +
    '</button><button class="e6-gl n7-ok" data-a="n7cok" aria-label="Done">' +
    EDIT_ICONS.tick +
    '</button><div class="n7-wl"><i></i><div class="n7-ws"><u></u>' +
    [...Array(90)].map((_, i) => "<span>" + plural(i + 1, "day") + "</span>").join("") +
    '<u></u></div></div><p class="n7-w1"></p><p class="n7-w2">You can pause for up to 90 days and resume at any time.</p>';
  p.appendChild(v);
  cardSheet.cu = v;
  const s = $(".n7-ws", v),
    sp = $$("span", s);
  const draw = () => {
    const y = s.scrollTop,
      m = Math.round(y / 30);
    for (let i = Math.max(0, m - 7); i <= Math.min(89, m + 7); i++) {
      const o = i * 30 - y,
        f = Math.max(-1.55, Math.min(1.55, o / 92)),
        e = sp[i];
      e.style.transform = "translateY(" + (92 * Math.sin(f) - o).toFixed(1) + "px) rotateX(" + (-f * 57.3).toFixed(1) + "deg)";
      e.style.opacity = Math.max(0, Math.abs(o) < 15 ? 1 : 0.62 * Math.cos(f) + 0.02).toFixed(2);
    }
    const n = Math.max(1, Math.min(90, m + 1));
    if (n !== pauseWheel || !$(".n7-w1", v).textContent) {
      pauseWheel = n;
      $(".n7-w1", v).textContent = "Your score will be paused starting today and will resume on " + dayMonthText(shiftDay(TODAY, n)) + ".";
      if (navigator.vibrate) navigator.vibrate(3);
    }
  };
  // when it stands, it stands in the row: never between two days
  let rest = 0;
  const settle = () => {
    const to = (pauseWheel - 1) * 30;
    if (!down && Math.abs(s.scrollTop - to) > 0.6) s.scrollTo({ top: to, behavior: "smooth" });
  };
  let down = false;
  s.addEventListener("touchstart", () => (down = true), { passive: true });
  ["touchend", "touchcancel"].forEach(k =>
    s.addEventListener(k, () => {
      down = false;
      clearTimeout(rest);
      rest = setTimeout(settle, 140);
    })
  );
  s.addEventListener(
    "scroll",
    () => {
      draw();
      clearTimeout(rest);
      rest = setTimeout(settle, 140);
    },
    { passive: true }
  );
  s.addEventListener("click", e => {
    const i = sp.indexOf(e.target);
    if (i >= 0) s.scrollTo({ top: i * 30, behavior: wantsNoMotion() ? "auto" : "smooth" });
  });
  draw();
  void v.offsetHeight;
  cardSheet.root.classList.add("cu");
};
ACT.n7cb = () => {
  if (!cardSheet || !cardSheet.cu) return;
  haptic();
  const v = cardSheet.cu;
  cardSheet.cu = null;
  cardSheet.root.classList.remove("cu");
  setTimeout(() => v.remove(), 520);
};
ACT.n7cok = () => {
  if (!cardSheet || !cardSheet.cu) return;
  haptic();
  pauseUntil(shiftDay(TODAY, pauseWheel - 1));
};

// Change Goal: the Weekly goal in days, the same one as in Settings
let goalDraft = 6;
function openGoalSheet() {
  goalDraft = homeSettings().goal;
  smallSheet(
    pauseDateText("Weekly Goal", "How many days you want to train each week.") +
      '<div class="n7-go"><button class="n7-pm" data-a="n7gs" data-v="-1" aria-label="Less"><svg viewBox="0 0 44 44"><path d="M13.5 22h17"/></svg></button><p><b></b><span>days a week</span></p><button class="n7-pm" data-a="n7gs" data-v="1" aria-label="More"><svg viewBox="0 0 44 44"><path d="M13.5 22h17M22 13.5v17"/></svg></button></div><button class="e6-go" data-a="n7gok">Change Goal</button>',
    "e7-gl"
  );
  drawGoal();
}
function drawGoal() {
  if (!cardSheet) return;
  const r = cardSheet.root;
  $(".n7-go b", r).textContent = goalDraft;
  $$(".n7-pm", r).forEach(b => {
    b.disabled = b.dataset.v < 0 ? goalDraft <= 3 : goalDraft >= 7;
  });
  $(".e6-go", r).disabled = goalDraft === homeSettings().goal;
}
ACT.n7gs = el => {
  const v = Math.max(3, Math.min(7, goalDraft + +el.dataset.v));
  if (v === goalDraft) return;
  goalDraft = v;
  haptic();
  drawGoal();
};
ACT.n7gok = () => {
  haptic();
  const g = goalDraft;
  closeCardSheet(() => {
    saveHomeSettings({ goal: g });
  });
};

// the two rows of the menu
ACT.e6hp = () => {
  haptic();
  closeHoldMenu(openPauseSheet);
};
ACT.e6hg = () => {
  haptic();
  closeHoldMenu(openGoalSheet);
};
