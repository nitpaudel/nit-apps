// The plan of an exercise: how many sets, how hard, changing it for today or for good.

ACT.targetsSheet = el => {
  const c = pickContext(el),
    items = c.day ? planFor(c.day) : activeSession().items,
    it = items[c.i],
    ex = exFor(it);
  const n = c.day ? setsFor(it, today()) : it.n,
    rt = rirFor(ex, it, programWeek(today()), n);
  targetsDraft = {
    c,
    ex,
    rows: Array.from({ length: n }, (_, k) => ({
      lo: it.rr && it.rr[k] ? it.rr[k][0] : ex.r[0],
      hi: it.rr && it.rr[k] ? it.rr[k][1] : ex.r[1],
      rir: rt[k],
    })),
    rest: it.rest || ex.rest,
    restOn: !!it.rest,
    def: rt,
  };
  drawTargets();
};
function drawTargets(err) {
  const T = targetsDraft;
  let h =
    '<div class="tgh"><span>Set</span><span>Rep Range</span><span>RIR</span></div>' +
    T.rows
      .map(
        (r, k) =>
          '<div class="tgr"><button class="sb" data-a="tDel" data-k="' +
          k +
          '" aria-label="Remove set">' +
          (k + 1) +
          '</button><button class="tin gfield' +
          (r.hi < r.lo ? " bad" : "") +
          '" data-a="gpOpen" data-k="t:' +
          k +
          ':lo" data-int="1" data-label="Set ' +
          (k + 1) +
          ' reps min">' +
          r.lo +
          '</button><button class="tin gfield' +
          (r.hi < r.lo ? " bad" : "") +
          '" data-a="gpOpen" data-k="t:' +
          k +
          ':hi" data-int="1" data-label="Set ' +
          (k + 1) +
          ' reps max">' +
          r.hi +
          '</button><button class="rir r' +
          Math.min(6, r.rir) +
          '" data-a="tRir" data-k="' +
          k +
          '">' +
          r.rir +
          "</button></div>"
      )
      .join("");
  if (err) h += '<p class="err">' + err + "</p>";
  h +=
    '<button class="addset" data-a="tAdd">' +
    ICON.plus +
    '</button><p class="hint">Tap a set number to remove that set. Tap a RIR badge to change it.</p>';
  h +=
    '<div class="trest"><div class="m"><b>Set Rest Timers</b><span>Use your own rest for this exercise</span></div><button class="sw' +
    (T.restOn ? " on" : "") +
    '" data-a="tRestOn"><i></i></button></div>';
  if (T.restOn)
    h +=
      '<div class="tg"><button data-a="tRest" data-v="-15">− 15 s</button><button class="on" style="pointer-events:none">' +
      Math.floor(T.rest / 60) +
      ":" +
      pad2(T.rest % 60) +
      '</button><button data-a="tRest" data-v="15">+ 15 s</button></div>';
  h += '<button class="xf-save" data-a="tSave">Save</button>';
  openSheet("Targets", T.ex.n, h, { name: "targets", keep: true });
}
ACT.tRir = el => {
  const r = targetsDraft.rows[+el.dataset.k];
  r.rir = (r.rir + 1) % 5;
  haptic();
  drawTargets();
};
ACT.tAdd = () => {
  const l = targetsDraft.rows[targetsDraft.rows.length - 1] || { lo: targetsDraft.ex.r[0], hi: targetsDraft.ex.r[1], rir: 2 };
  targetsDraft.rows.push(Object.assign({}, l));
  drawTargets();
};
ACT.tDel = el => {
  if (targetsDraft.rows.length < 2) return toast("Keep at least one set");
  targetsDraft.rows.splice(+el.dataset.k, 1);
  drawTargets();
};
ACT.tRestOn = () => {
  targetsDraft.restOn = !targetsDraft.restOn;
  drawTargets();
};
ACT.tRest = el => {
  targetsDraft.rest = Math.max(15, targetsDraft.rest + +el.dataset.v);
  drawTargets();
};
ACT.tSave = () => {
  closeNumberPad();
  const T = targetsDraft,
    c = T.c;
  if (T.rows.some(r => r.hi < r.lo || r.lo < 1)) return drawTargets("Reps max must be the same as or higher than reps min.");
  const n = T.rows.length,
    same = T.rows.every(r => r.lo === T.rows[0].lo && r.hi === T.rows[0].hi);
  const upd = {
    r: [T.rows[0].lo, T.rows[0].hi],
    rr: same ? null : T.rows.map(r => [r.lo, r.hi]),
    rirs: T.rows.map((r, k) => (r.rir === T.def[k] ? null : r.rir)),
    rest: T.restOn ? T.rest : null,
  };
  if (!upd.rirs.some(x => x != null)) upd.rirs = null;
  if (c.day) {
    const items = clone(planFor(c.day));
    Object.assign(items[c.i], upd, { sets: n, fixed: true });
    addEvent("program.upserted", { dayKey: c.day, items });
    toast("Plan updated");
  } else {
    editItems(items => {
      Object.assign(items[c.i], upd, { n });
    });
    toast("Targets saved");
  }
  closeSheet();
  haptic();
  renderPage(true);
};
function applyEditTo(items, P) {
  if (P.kind === "swap") items[P.i] = Object.assign({}, items[P.i], { ex: P.ex, r: null });
  if (P.kind === "add") items.push({ ex: P.ex, sets: 3, n: 3 });
  if (P.kind === "dup") items.splice(P.i + 1, 0, Object.assign({}, items[P.i], { ss: null }));
  if (P.kind === "remove") items.splice(P.i, 1);
  if (P.kind === "ss") {
    const old = items[P.i].ss;
    if (old)
      items.forEach(x => {
        if (x.ss === old) x.ss = null;
      });
    if (P.j >= 0) {
      const used = new Set(items.map(x => x.ss).filter(Boolean));
      const L = "ABCDEFGH".split("").find(c => !used.has(c));
      if (items[P.j].ss) {
        const o2 = items[P.j].ss;
        items.forEach(x => {
          if (x.ss === o2) x.ss = null;
        });
      }
      items[P.i].ss = L;
      items[P.j].ss = L;
    }
  }
  if (P.kind === "ssadd" && items[P.i] && P.ex) {
    // a new exercise, as a superset with exercise i
    const a = items[P.i],
      old = a.ss;
    if (old)
      items.forEach(x => {
        if (x.ss === old) x.ss = null;
      });
    const used = new Set(items.map(x => x.ss).filter(Boolean)),
      L = "ABCDEFGH".split("").find(c => !used.has(c)) || "A";
    const nw = { ex: P.ex, sets: a.sets || a.n || 3, ss: L };
    if (a.n != null) nw.n = a.n;
    a.ss = L;
    items.splice(P.i + 1, 0, nw);
  }
  return items;
}
function applyEditOrAsk() {
  const P = pendingPick;
  if (P.day) {
    const items = applyEditTo(clone(planFor(P.day)), P).map(x => {
      const o = Object.assign({}, x);
      delete o.n;
      return o;
    });
    addEvent("program.upserted", { dayKey: P.day, items });
    closeSheet();
    toast("Plan updated");
    renderPage(true);
    return;
  }
  const s = activeSession();
  // a workout made short by a Trump card never becomes the plan of every week
  if (P.kind === "add" || !s.dayKey || trumpOn(s)) return ACT.applyEdit({ dataset: { scope: "today" } });
  openSheet(
    P.kind === "swap" ? "Swap" : P.kind === "remove" ? "Remove" : P.kind === "dup" ? "Duplicate" : "Superset",
    "Where should this change go?",
    '<button class="opt" data-a="applyEdit" data-scope="today"><div class="m"><b>Just this workout</b><span>Next ' +
      esc(s.name) +
      " goes back to the plan</span></div></button>" +
      '<button class="opt" data-a="applyEdit" data-scope="always"><div class="m"><b>Every ' +
      esc(s.name) +
      "</b><span>Changes your plan from now</span></div></button>"
  );
}
ACT.applyEdit = el => {
  const s = activeSession(),
    P = pendingPick;
  if (!s || !P) return;
  editItems(items => applyEditTo(items, P));
  if (el.dataset.scope === "always" && s.dayKey)
    addEvent("program.upserted", {
      dayKey: s.dayKey,
      items: activeSession().items.map(x => {
        const o = Object.assign({}, x);
        o.sets = o.sets || o.n;
        delete o.n;
        return o;
      }),
    });
  if (P.kind === "add") openExercise = activeSession().items.length - 1;
  if (P.kind === "remove" && openExercise >= activeSession().items.length) openExercise = activeSession().items.length;
  pendingPick = null;
  closeSheet();
  haptic();
  renderPage();
  toast(el.dataset.scope === "always" ? "Plan updated" : "Changed for this workout");
};

const optRow = (icon, title, sub, act, extra, cls) =>
  '<button class="opt' +
  (cls ? " o-" + cls : "") +
  '" data-a="' +
  act +
  '"' +
  (extra || "") +
  '><span class="oi">' +
  icon +
  '</span><div class="m"><b>' +
  title +
  "</b>" +
  (sub ? "<span>" + sub + "</span>" : "") +
  "</div>" +
  (cls === "chev" ? ICON.chevRow : "") +
  "</button>";
const fmtRest = sec => (sec >= 60 ? Math.floor(sec / 60) + " min" + (sec % 60 ? " " + (sec % 60) + " s" : "") : sec + " s");
