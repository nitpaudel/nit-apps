// Picking an exercise: add, swap, copy, remove, superset, and making a new one.

const NEW_EXERCISE_BUTTON =
  '<button class="ib xp-new" data-a="newExForm" aria-label="New exercise"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M12 5.5v13M5.5 12h13"/></svg></button>';

// make your own exercise (the + at the top of Add Exercise)
// Name it, pick the body part, its main muscle and anything else it works. It is saved in your log
// like everything else, shows in the list from then on, and is added straight to where you were adding.
const MUSCLES_OF_PART = {
  "Upper body": [
    "Chest",
    "Upper Back",
    "Lats",
    "Traps",
    "Front Delts",
    "Side Delts",
    "Rear Delts",
    "Biceps",
    "Triceps",
    "Forearms",
    "Neck",
  ],
  "Lower body": ["Quads", "Hamstrings", "Glutes", "Adductors", "Calves", "Lower Back"],
  Core: ["Abs", "Obliques", "Lower Back"],
};
const EQUIPMENT = [
  ["machine", "Machine"],
  ["cable", "Cable"],
  ["db", "Dumbbell"],
  ["bb", "Barbell"],
  ["smith", "Smith"],
  ["bw", "Body"],
];
let newExercise = null;
function newExerciseChips(list, on, act) {
  return list
    .map(m => '<button class="xf-c' + (on(m) ? " on" : "") + '" data-a="' + act + '" data-v="' + esc(m) + '">' + esc(m) + "</button>")
    .join("");
}
function newExerciseForm() {
  const parts = Object.keys(MUSCLES_OF_PART),
    others = ALL_MUSCLES.filter(m => m !== newExercise.main);
  return (
    '<div class="xf">' +
    '<div class="xf-g"><input id="xfName" class="xf-in" placeholder="Exercise name" autocomplete="off" autocorrect="off" maxlength="48" value="' +
    esc(newExercise.n) +
    '"></div>' +
    '<div class="xf-l">Body part</div>' +
    glideSwitchHtml(
      "xf-seg",
      parts
        .map(p => '<button class="' + (newExercise.part === p ? "on" : "") + '" data-a="xfPart" data-v="' + p + '">' + p + "</button>")
        .join("")
    ) +
    '<div class="xf-l">Main muscle</div><div class="xf-cs">' +
    newExerciseChips(MUSCLES_OF_PART[newExercise.part], m => m === newExercise.main, "xfMain") +
    "</div>" +
    '<div class="xf-l">Also works <span>optional</span></div><div class="xf-cs">' +
    newExerciseChips(others, m => newExercise.also.includes(m), "xfAlso") +
    "</div>" +
    '<div class="xf-l">Equipment</div><div class="xf-cs">' +
    EQUIPMENT.map(
      q => '<button class="xf-c' + (newExercise.eq === q[0] ? " on" : "") + '" data-a="xfEq" data-v="' + q[0] + '">' + q[1] + "</button>"
    ).join("") +
    "</div>" +
    '<button class="xf-save press" data-a="xfSave"' +
    (newExercise.n.trim() && newExercise.main ? "" : " disabled") +
    ">Save and add</button></div>"
  );
}
function drawNewExercise(keep) {
  const t = $("#sheet .sbody"),
    y = t ? t.scrollTop : 0;
  openSheet("New Exercise", "", newExerciseForm(), { tall: true, ios: true, keep: true });
  if (keep) $("#sheet .sbody").scrollTop = y;
}
ACT.newExForm = () => {
  const q = ($("#exSearch") || {}).value || "";
  newExercise = {
    n: q.trim() ? q.trim().charAt(0).toUpperCase() + q.trim().slice(1) : "",
    part: "Upper body",
    main: null,
    also: [],
    eq: "machine",
    back: pendingPick,
  };
  drawNewExercise();
  setTimeout(() => {
    const i = $("#xfName");
    if (i && !newExercise.n) i.focus();
  }, 380);
};
document.addEventListener("input", e => {
  if (e.target.id === "xfName" && newExercise) {
    newExercise.n = e.target.value;
    const b = $("#sheet .xf-save");
    if (b) b.disabled = !(newExercise.n.trim() && newExercise.main);
  }
});
const redrawNewExercise = () => {
  const i = $("#xfName");
  if (i) newExercise.n = i.value;
  drawNewExercise(true);
};
ACT.xfPart = el => {
  const from = Object.keys(MUSCLES_OF_PART).indexOf(newExercise.part);
  newExercise.part = el.dataset.v;
  if (!MUSCLES_OF_PART[newExercise.part].includes(newExercise.main)) newExercise.main = null;
  haptic();
  redrawNewExercise();
  // the sheet was drawn again, so the thumb slides over from where it stood
  const box = $("#sheet .xf-seg"),
    to = box && $("button.on", box);
  if (!to) return;
  placeThumb(box, glideButtons(box)[from], true);
  placeThumb(box, to);
};
ACT.xfMain = el => {
  newExercise.main = el.dataset.v;
  newExercise.also = newExercise.also.filter(m => m !== newExercise.main);
  haptic();
  redrawNewExercise();
};
ACT.xfAlso = el => {
  const v = el.dataset.v;
  newExercise.also = newExercise.also.includes(v) ? newExercise.also.filter(m => m !== v) : newExercise.also.concat(v);
  haptic();
  redrawNewExercise();
};
ACT.xfEq = el => {
  newExercise.eq = el.dataset.v;
  haptic();
  redrawNewExercise();
};
ACT.xfSave = () => {
  const i = $("#xfName");
  if (i) newExercise.n = i.value;
  const n = newExercise.n.trim().replace(/\s+/g, " ");
  if (!n || !newExercise.main) return;
  const same = allExercises().find(e => e.n.toLowerCase() === n.toLowerCase());
  if (same) {
    toast("You already have " + same.n);
    return;
  }
  const id =
    "my_" +
    n
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_|_$/g, "")
      .slice(0, 24) +
    "_" +
    Date.now().toString(36);
  const big = newExercise.also.length > 0;
  addEvent("exercise.upserted", {
    exId: id,
    custom: true,
    n,
    m: newExercise.main,
    tags: [newExercise.main].concat(newExercise.also),
    eq: newExercise.eq,
    kind: big ? "c" : "i",
    r: big ? [8, 12] : [10, 15],
    rest: big ? 120 : 75,
    cue: "",
  });
  haptic();
  pendingPick = newExercise.back;
  newExercise = null;
  if (pendingPick) {
    pendingPick.ex = id;
    applyEditOrAsk();
  } else {
    closeSheet();
    toast(n + " saved");
  }
};

// exercise options (preview: changes the plan, in a workout: asks)
ACT.exOpts = el => {
  const i = +el.dataset.i,
    inLog = !el.dataset.day,
    dk = el.dataset.day || (activeSession() || {}).dayKey;
  const items = inLog ? activeSession().items : planFor(dk),
    it = items[i],
    ex = getEx(it.ex),
    p = partnerIndex(items, i);
  const ctx = ' data-i="' + i + '"' + (inLog ? "" : ' data-day="' + dk + '"'),
    n = inLog ? it.n : setsFor(it, today());
  openSheet(
    "Exercise Options",
    ex.n,
    '<button class="opt" data-a="infoSheet" data-ex="' +
      it.ex +
      '"><span class="oi">' +
      ICON.bars +
      '</span><div class="m"><b>Info</b><span>Learn about the exercise</span></div>' +
      ICON.chevRow +
      "</button>" +
      '<div class="opt"><span class="oi">' +
      ICON.targetFilled +
      '</span><div class="m"><b>Targets</b><span>' +
      n +
      " set" +
      (n === 1 ? "" : "s") +
      '</span></div><button class="pill-btn" data-a="targetsSheet"' +
      ctx +
      ">Edit</button></div>" +
      '<button class="opt" data-a="ssPick"' +
      ctx +
      '><span class="oi">' +
      ICON.superset +
      '</span><div class="m"><b>Superset</b><span>' +
      (p >= 0 ? "With " + esc((getEx(items[p].ex) || {}).n) : "Manage superset settings") +
      "</span></div>" +
      ICON.chevRow +
      "</button>" +
      '<button class="opt" data-a="swapEx"' +
      ctx +
      '><span class="oi">' +
      ICON.swap +
      '</span><div class="m"><b>Swap</b><span>Replace with an alternate</span></div>' +
      ICON.chevRow +
      "</button>" +
      '<button class="opt" data-a="dupEx"' +
      ctx +
      '><span class="oi">' +
      ICON.duplicate +
      '</span><div class="m"><b>Duplicate Exercise</b></div></button>' +
      '<button class="opt red" data-a="removeEx"' +
      ctx +
      '><span class="oi">' +
      ICON.removeRed +
      '</span><div class="m"><b>Remove from workout</b></div></button>'
  );
};
let pendingPick = null;
function pickerHtml(act, prefer) {
  // Apple look, every exercise (yours too), a plain iOS search field
  const by = {};
  allExercises().forEach(e => {
    const m = tagsOf(e.id)[0];
    (by[m] = by[m] || []).push(e);
  });
  const order = ALL_MUSCLES.filter(m => by[m]).concat(Object.keys(by).filter(m => !ALL_MUSCLES.includes(m)));
  if (prefer) order.sort((a, b) => (b === prefer) - (a === prefer));
  const glass =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.2"/><path d="M15.2 15.2L19.5 19.5"/></svg>';
  return (
    '<div class="xp"><label class="xp-f">' +
    glass +
    '<input id="exSearch" type="search" placeholder="Search" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Search exercises"></label>' +
    order
      .map(
        m =>
          '<div class="xp-h" data-m>' +
          esc(m) +
          '</div><div class="xp-g" data-g>' +
          by[m]
            .map(
              e =>
                '<button class="opt xp-r" data-a="' +
                act +
                '" data-ex="' +
                e.id +
                '" data-name="' +
                esc((e.n + " " + tagsOf(e.id).join(" ")).toLowerCase()) +
                '"><span class="xp-t">' +
                thumbFor(e.id) +
                '</span><span class="xp-m"><b>' +
                esc(e.n) +
                "</b><span>" +
                esc(tagsOf(e.id).join(", ")) +
                "</span></span></button>"
            )
            .join("") +
          "</div>"
      )
      .join("") +
    '<p class="xp-none" hidden>No exercise with that name yet. Tap + at the top to make it.</p></div>'
  );
}
document.addEventListener("input", e => {
  const tr = e.target.closest && e.target.closest(".tr:not(.done)");
  if (tr && e.target.dataset.f && activeSession()) {
    const sid = activeSession().id,
      f = e.target.dataset.f,
      k = sid + ":" + tr.dataset.i + ":" + tr.dataset.k,
      D = (typedSets[k] = typedSets[k] || {});
    D[f] = e.target.value;
    if (f === "kg") D.prop = false;
    if (f === "kg" && setOn("propagate")) {
      let nx = tr.nextElementSibling;
      while (nx) {
        if (nx.classList.contains("tr") && !nx.classList.contains("done") && !nx.classList.contains("warm")) {
          const inp = $('input[data-f="kg"]', nx),
            k2 = sid + ":" + nx.dataset.i + ":" + nx.dataset.k;
          if (inp) {
            inp.value = e.target.value;
            const D2 = (typedSets[k2] = typedSets[k2] || {});
            D2.kg = e.target.value;
            D2.prop = true;
          }
        }
        nx = nx.nextElementSibling;
      }
    }
    return;
  }
  if (e.target.dataset.tk != null && targetsDraft) {
    const r = targetsDraft.rows[+e.target.dataset.tk];
    if (r) r[e.target.dataset.tf] = Math.max(0, Math.round(numIn(e.target.value) || 0));
    return;
  }
  if (e.target.id !== "exSearch") return;
  const q = e.target.value.trim().toLowerCase();
  let all = false;
  $$("#sheet [data-g]").forEach(g => {
    let any = false;
    $$(".opt", g).forEach(r => {
      const on = !q || r.dataset.name.includes(q);
      r.hidden = !on;
      any = any || on;
    });
    g.hidden = !any;
    all = all || any;
    const l = g.previousElementSibling;
    if (l) l.hidden = !any;
  });
  const nn = $("#sheet .xp-none");
  if (nn) nn.hidden = all;
});
const pickContext = el => ({ i: el.dataset.i != null ? +el.dataset.i : null, day: el.dataset.day || null });
ACT.swapEx = el => {
  const c = pickContext(el),
    items = c.day ? planFor(c.day) : activeSession().items;
  pendingPick = Object.assign({ kind: "swap" }, c);
  openSheet("Swap", "Replace " + (getEx(items[c.i].ex) || {}).n, pickerHtml("picked", tagsOf(items[c.i].ex)[0]), {
    tall: true,
    ios: true,
    right: NEW_EXERCISE_BUTTON,
  });
};
ACT.addEx = () => {
  pendingPick = { kind: "add", i: null, day: null };
  openSheet("Add Exercise", "", pickerHtml("picked"), { tall: true, ios: true, right: NEW_EXERCISE_BUTTON });
};
ACT.dupEx = el => {
  pendingPick = Object.assign({ kind: "dup" }, pickContext(el));
  applyEditOrAsk();
};
ACT.removeEx = el => {
  pendingPick = Object.assign({ kind: "remove" }, pickContext(el));
  applyEditOrAsk();
};
ACT.picked = el => {
  pendingPick.ex = el.dataset.ex;
  applyEditOrAsk();
};
ACT.ssWith = el => {
  pendingPick.j = +el.dataset.j;
  applyEditOrAsk();
};

ACT.ssAddEx = () => {
  if (!pendingPick) return;
  haptic();
  openSheet("Add to Superset", "", pickerHtml("ssPicked"), { tall: true, ios: true, name: "ssadd" });
};
ACT.ssPicked = el => {
  if (!pendingPick) return;
  pendingPick.kind = "ssadd";
  pendingPick.ex = el.dataset.ex;
  applyEditOrAsk();
};

// Superset: a plain list to pick from, then one quiet row to add any other exercise
ACT.ssPick = el => {
  const c = pickContext(el),
    items = c.day ? planFor(c.day) : activeSession().items;
  pendingPick = Object.assign({ kind: "ss" }, c);
  const row = (it, j) =>
    '<button class="opt ss19" data-a="ssWith" data-j="' +
    j +
    '"><div class="thumb" style="width:40px;height:40px">' +
    thumbFor(it.ex) +
    '</div><div class="m"><b>' +
    esc(shortName((getEx(it.ex) || {}).n || "", 30)) +
    "</b></div></button>";
  openSheet(
    "Superset",
    shortName((getEx(items[c.i].ex) || {}).n || "", 30),
    '<div class="ss19-l">' +
      items.map((it, j) => (j === c.i ? "" : row(it, j))).join("") +
      '<button class="opt ss19 add" data-a="ssAddEx"><span class="ss19-p">' +
      ICON.plus +
      '</span><div class="m"><b>Another exercise</b></div></button>' +
      (items[c.i].ss
        ? '<button class="opt ss19 red" data-a="ssWith" data-j="-1"><span class="ss19-p">' +
          ICON.removeRed +
          '</span><div class="m"><b>Remove from superset</b></div></button>'
        : "") +
      "</div>",
    { name: "sspick" }
  );
};
