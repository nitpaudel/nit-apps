// Everything about a set: tick it, add one, drop sets, slide it away to delete, and what comes next.

function fixDone(s, pre, n) {
  const done = S.fixDone[s.id] || [];
  return Array.from({ length: n }, (_, i) => done.includes(pre + i));
}

// every set of exercise i is ticked, planned drop sets too
function exDone(s, i) {
  const it = s.items[i];
  if (Object.keys(loggedByIdx(s, it.ex)).length < it.n) return false;
  for (let k = 0; k < (it.n || 0); k++) {
    const pl = plannedDrops[s.id + ":" + i + ":" + k];
    if (pl && pl.length) return false;
  }
  return true;
}
ACT.tick = el => {
  tickSet(el);
  unlockAudio();
  const b = document.querySelector('.iw-row.tr[data-i="' + el.dataset.i + '"][data-k="' + el.dataset.k + '"] .ck');
  if (b && b.closest(".iw-row").classList.contains("done")) popTick(b);
};

// every set of exercise i (and of its superset partner p) is done: go to the next one that is not
function goNext(s, i, p) {
  if (!setOn("autoNext") || !exDone(s, i) || (p >= 0 && !exDone(s, p))) return false;
  const n = s.items.findIndex((_, j) => !exDone(s, j));
  openExercise = n < 0 ? s.items.length : n;
  toast(n < 0 ? "All exercises done. Cool down next." : "Next: " + (getEx(s.items[n].ex) || {}).n);
  $("#page").scrollTop = 0;
  renderPage();
  return true;
}
function tickSet(el) {
  const s = activeSession();
  if (!s) return;
  if (setPad) commitSetPad();
  const i = +el.dataset.i,
    k = +el.dataset.k,
    it = s.items[i],
    R = rowsFor(s, i),
    ex = R.ex;
  if (R.logged[k]) {
    addEvent("entity.deleted", { ref: R.logged[k].id });
    rebuild();
    haptic();
    renderPage(true);
    return;
  }
  const r = R.rows[k],
    D = typedSets[s.id + ":" + i + ":" + k] || {};
  let kg = ex.eq === "bw" ? 0 : numIn(D.kg);
  if (kg == null) kg = r.kg;
  let reps = numIn(D.reps);
  if (reps == null) reps = r.reps != null ? r.reps : r.lo;
  const part = Math.max(0, Math.round(numIn(D.p) || 0));
  if (ex.eq !== "bw" && kg == null) {
    openSetPad(i, k, "kg");
    return toast("Type the weight first");
  }
  if (reps == null || reps <= 0) {
    openSetPad(i, k, "reps");
    return toast("Type your reps");
  }
  const pk = s.id + ":" + i + ":" + k,
    rir = !setOn("rirTrack") ? null : pendingRir[pk] !== undefined ? pendingRir[pk] : r.rir;
  delete pendingRir[pk];
  delete typedSets[pk];
  addEvent("set.logged", {
    sessionId: s.id,
    exId: it.ex,
    item: i,
    idx: k,
    kg,
    reps: Math.round(reps),
    p: part,
    note: D.note || "",
    rir,
    tKg: r.kg,
    tReps: r.reps,
    tRir: r.rir,
    q: "clean",
  });
  closeSetPad(true);
  haptic();
  // copied weights below this set give way to whatever Smart Progression picks next
  for (let k2 = k + 1; k2 < it.n; k2++) {
    const D2 = typedSets[s.id + ":" + i + ":" + k2];
    if (D2 && D2.prop) {
      delete D2.kg;
      D2.prop = false;
    }
  }
  const lab = ssLabels(s.items)[i],
    p = partnerIndex(s.items, i);
  if (setOn("ssScroll") && p >= 0 && lab.endsWith("1") && !exDone(s, p)) {
    openExercise = p;
    toast("Superset: now " + (getEx(s.items[p].ex) || {}).n);
    renderPage();
    return;
  }
  if (setOn("ssScroll") && p >= 0 && lab.endsWith("2") && !exDone(s, p)) {
    openExercise = p;
    renderPage();
    return;
  }
  if (goNext(s, i, p)) return;
  renderPage(true);
  nextToast(s, i, k);
}
function nextToast(s, i, k) {
  const R2 = rowsFor(s, i),
    nx = R2.rows.find(r => !r.done),
    ev = R2.events[R2.events.length - 1];
  if (!nx) return;
  const what = (nx.kg ? fmtKg(nx.kg) + " kg × " : "") + nx.reps + (nx.kg ? "" : " reps") + ", " + nx.rir + " left in the tank";
  toast(ev && ev.k === k ? (ev.to > ev.from ? "Too easy. Next set: " : "Too hard. Next set: ") + what : "Next set: " + what);
}
document.addEventListener("change", e => {
  const inp = e.target;
  if (inp.id === "wIn") return saveWeight(inp.value);
  if (inp.id === "entryDate") {
    if (inp.value) entrySheet(inp.value, entryKind);
    return;
  }
  if (inp.dataset && inp.dataset.hsel) {
    const k = inp.dataset.hsel,
      cur = (shownMonth[k] || today().slice(0, 7)).split("-");
    if (inp.dataset.part === "m") cur[1] = pad2(+inp.value);
    else cur[0] = inp.value;
    shownMonth[k] = cur.join("-");
    renderPage(true);
    return;
  }
});
document.addEventListener("keydown", e => {
  if (e.key === "Enter" && e.target.tagName === "INPUT") e.target.blur();
});
ACT.q = el => {
  addEvent("set.q", { ref: el.dataset.id, q: el.dataset.v });
  haptic();
  renderPage(true);
};
function editItems(fn) {
  const s = activeSession(),
    items = clone(s.items);
  fn(items);
  addEvent("session.edited", { sessionId: s.id, items });
}
ACT.addSet = el => {
  const s = activeSession(),
    i = +el.dataset.i;
  if (s) {
    // a new set starts empty, whatever was typed for a set that was here before
    const key = s.id + ":" + i + ":" + s.items[i].n;
    delete plannedDrops[key];
    delete pendingRir[key];
    delete typedSets[key];
    Object.keys(padValues).forEach(g => {
      if (g.startsWith("dr:" + key + ":")) delete padValues[g];
    });
  }
  editItems(items => {
    items[i].n += 1;
  });
  renderPage(true);
};
const plannedDrops = {}; // planned drop sets not logged yet, by session:item:set

// the brain picks up to 3 exercises a workout that get a drop set on their last set (rulebook T39, T44). You can still delete it or add more.
const dropsPlannedFor = {};
function planDropsFromBrain(s, i, R) {
  const k = R.rows.length - 1,
    key = s.id + ":" + i + ":" + k;
  if (k < 0 || dropsPlannedFor[key]) return;
  dropsPlannedFor[key] = 1;
  if (!brainDropPlan(s).includes(i) || plannedDrops[key] || loggedDrops(s, i, k).length) return;
  const r = R.rows[k],
    st = ex => ex.step || 2.5,
    kg = R.logged[k] ? R.logged[k].kg : r.kg;
  if (!kg) return;
  plannedDrops[key] = [{ kg: Math.max(st(R.ex), Math.round((kg * 0.8) / st(R.ex)) * st(R.ex)), reps: r.lo, auto: 1 }];
}

function resumeIfPaused(s) {
  const P = pauseOf(s);
  if (!P.at) return;
  P.total = (P.total || 0) + Date.now() - P.at;
  P.at = null;
  try {
    localStorage.setItem(pauseKey(s), JSON.stringify(P));
  } catch (_) {}
}
function addDropSet(s, i, k) {
  const it = s.items[i],
    R = rowsFor(s, i),
    ex = R.ex,
    key = s.id + ":" + i + ":" + k,
    pl = (plannedDrops[key] = plannedDrops[key] || []),
    dl = loggedDrops(s, i, k);
  const st = R.logged[k],
    D = typedSets[key] || {},
    prev = pl.length
      ? pl[pl.length - 1]
      : dl.length
        ? dl[dl.length - 1]
        : { kg: st ? st.kg : numIn(D.kg) != null ? numIn(D.kg) : R.rows[k].kg, reps: st ? st.reps : R.rows[k].reps };
  if (!prev.kg) return toast("Type the weight first");
  if (pl.length + dl.length >= BRAIN_DROPS_MAX) return; // up to 3 drops after a set
  const step = ex.step || 2.5;
  pl.push({ kg: Math.max(step, Math.round((prev.kg * 0.8) / step) * step), reps: prev.reps || R.rows[k].lo });
  haptic();
  renderPage(true);
  toast("Drop set added. Go straight away.");
}
ACT.iwDropTick = el => {
  const s = activeSession();
  if (!s) return;
  if (numberPad) closeNumberPad();
  const i = +el.dataset.i,
    k = +el.dataset.k,
    d = +el.dataset.d,
    it = s.items[i],
    dk = s.id + ":" + i + ":" + k,
    dl = loggedDrops(s, i, k);
  if (d < dl.length) {
    addEvent("entity.deleted", { ref: dl[d].id });
    rebuild();
    haptic();
    renderPage(true);
    return;
  }
  const R = rowsFor(s, i);
  if (!R.logged[k]) return toast("Log set " + (k + 1) + " first, then the drop");
  const pl = plannedDrops[dk] || [],
    j = d - dl.length,
    x = pl[j];
  if (!x) return;
  const key = "dr:" + dk + ":" + j,
    kg = numIn(padValues[key + ":kg"]) != null ? numIn(padValues[key + ":kg"]) : x.kg,
    reps = numIn(padValues[key + ":r"]) != null ? Math.round(numIn(padValues[key + ":r"])) : x.reps;
  if (!reps) return toast("Type your reps");
  // drop sets are saved like warm-up sets (their own numbers, kept out of scores and history for now)
  addEvent("set.logged", { sessionId: s.id, exId: it.ex, idx: 100 + k * 10 + dl.length, kg, reps, rir: 0, w: true, note: "drop" });
  pl.splice(j, 1);
  delete padValues[key + ":kg"];
  delete padValues[key + ":r"];
  // the planned drops after this one shift up a slot
  pl.forEach((p, q) => {
    const a = "dr:" + dk + ":" + (q + j + 1),
      b = "dr:" + dk + ":" + (q + j);
    ["kg", "r"].forEach(f => {
      if (padValues[a + ":" + f] != null) {
        padValues[b + ":" + f] = padValues[a + ":" + f];
        delete padValues[a + ":" + f];
      }
    });
  });
  rebuild();
  haptic();
  renderPage(true);
  goNext(s, i, partnerIndex(s.items, i));
};

// double tap a set (not its tick) = a drop set after it
document.addEventListener(
  "click",
  e => {
    if (!PAGE || PAGE.kind !== "log") return;
    const row = e.target.closest(".iw-row.tr, .iw-row.drop");
    if (!row || e.target.closest(".ck,.ast")) {
      lastSetTap = { k: null, t: 0 };
      return;
    } // double tap a drop set too = one more drop
    const key = row.dataset.i + ":" + row.dataset.k,
      now = Date.now();
    if (lastSetTap.k === key && now - lastSetTap.t < 330) {
      e.stopPropagation();
      e.preventDefault();
      lastSetTap = { k: null, t: 0 };
      if (setPad) closeSetPad(true);
      if (numberPad) closeNumberPad();
      addDropSet(activeSession(), +row.dataset.i, +row.dataset.k);
      return;
    }
    lastSetTap = { k: key, t: now };
  },
  true
);
function askDeleteSet(i, k) {
  const s = activeSession();
  if (!s) return;
  openSheet(
    "",
    "",
    '<div class="iw-sheet iw8"><button class="iw-sb red" data-a="iwDelSet" data-i="' +
      i +
      '" data-k="' +
      k +
      '">' +
      ICON.trash +
      "Delete Set " +
      (k + 1) +
      '</button><button class="iw-sb" data-a="closeSheet" style="margin-top:10px">Cancel</button></div>',
    { ios: true, name: "iwdel" }
  );
}

// Deleting a set also takes its drop sets with it, and the sets after it carry their drops up one place.
// Before, a planned drop stayed parked on the old set number, so Add Set brought the deleted set back.
function shiftDropsUp(s, i, k) {
  const it = s.items[i],
    pre = s.id + ":" + i + ":";
  for (let q = k; q < it.n + 1; q++) {
    const a = pre + q,
      b = pre + (q + 1);
    if (plannedDrops[b]) plannedDrops[a] = plannedDrops[b];
    else delete plannedDrops[a];
    if (pendingRir[b] !== undefined) pendingRir[a] = pendingRir[b];
    else delete pendingRir[a];
    Object.keys(padValues).forEach(g => {
      if (g.indexOf("dr:" + a + ":") === 0) delete padValues[g];
    });
    Object.keys(padValues).forEach(g => {
      if (g.indexOf("dr:" + b + ":") === 0) {
        padValues["dr:" + a + ":" + g.slice(("dr:" + b + ":").length)] = padValues[g];
        delete padValues[g];
      }
    });
  }
  // logged drop sets: the deleted set's go, later ones move up
  const w = warmLogged(s, it.ex);
  Object.keys(w)
    .map(Number)
    .filter(n => n >= 100)
    .sort((x, y) => x - y)
    .forEach(n => {
      const sk = Math.floor((n - 100) / 10),
        x = w[n];
      if (sk < k) return;
      addEvent("entity.deleted", { ref: x.id });
      if (sk === k) return;
      const e = {
        sessionId: s.id,
        exId: it.ex,
        idx: n - 10,
        kg: x.kg,
        reps: x.reps,
        rir: x.rir != null ? x.rir : 0,
        w: true,
        note: x.note || "drop",
      };
      addEvent("set.logged", e);
    });
}

// press and hold a set to delete it
(() => {
  let t = null,
    x0 = 0,
    y0 = 0,
    eat = false;
  const stop = () => {
    if (t) {
      clearTimeout(t);
      t = null;
    }
  };
  document.addEventListener(
    "pointerdown",
    e => {
      eat = false; // a new finger: the hold before it is over, this tap counts
      if (!PAGE || PAGE.kind !== "log") return;
      const row = e.target.closest(".iw-row.tr");
      if (!row || e.target.closest(".ck")) return;
      x0 = e.clientX;
      y0 = e.clientY;
      stop();
      t = setTimeout(() => {
        t = null;
        eat = true;
        haptic();
        row.classList.add("held");
        if (setPad) closeSetPad(true);
        askDeleteSet(+row.dataset.i, +row.dataset.k);
        setTimeout(() => row.classList.remove("held"), 400);
      }, 480);
    },
    true
  );
  document.addEventListener(
    "pointermove",
    e => {
      if (t && (Math.abs(e.clientX - x0) > 10 || Math.abs(e.clientY - y0) > 10)) stop();
    },
    true
  );
  ["pointerup", "pointercancel", "scroll"].forEach(ev => document.addEventListener(ev, stop, true));
  document.addEventListener(
    "click",
    e => {
      if (eat) {
        eat = false;
        e.stopPropagation();
        e.preventDefault();
      }
    },
    true
  );
  document.addEventListener(
    "contextmenu",
    e => {
      if (PAGE && PAGE.kind === "log" && e.target.closest(".iw-row")) e.preventDefault();
    },
    true
  );
})();
const setsCardHeight = () => ($("#page .iw-list") || {}).offsetHeight || 0;
// a set less: the card closes up softly around the ones that are left
function shrinkSetsCard(from) {
  const l = $("#page .iw-list"),
    to = l ? l.offsetHeight : 0;
  if (!to || !from || from <= to || reducedMotion()) return;
  l.style.overflow = "hidden";
  l.animate([{ height: from + "px" }, { height: to + "px" }], { duration: 300, easing: APPLE_EASE }).onfinish = () =>
    (l.style.overflow = "");
}
ACT.iwDelSet = el => {
  const s = activeSession();
  if (!s) return;
  closeSheet();
  const i = +el.dataset.i,
    k = +el.dataset.k,
    it = s.items[i],
    L = loggedByIdx(s, it.ex);
  if (L[k]) addEvent("entity.deleted", { ref: L[k].id });
  shiftDropsUp(s, i, k);
  // the sets after it move up one place
  Object.keys(L)
    .map(Number)
    .filter(n => n > k && n < 100)
    .sort((a, b) => a - b)
    .forEach(n => {
      const x = L[n];
      addEvent("entity.deleted", { ref: x.id });
      const e = { sessionId: s.id, exId: it.ex, idx: n - 1, kg: x.kg, reps: x.reps };
      ["rir", "p", "note", "q"].forEach(f => {
        if (x[f] != null) e[f] = x[f];
      });
      addEvent("set.logged", e);
    });
  for (let q = k; q < it.n; q++) {
    const a = s.id + ":" + i + ":" + q,
      b = s.id + ":" + i + ":" + (q + 1);
    if (typedSets[b]) typedSets[a] = typedSets[b];
    else delete typedSets[a];
  }
  rebuild();
  if (it.n > 1)
    editItems(items => {
      items[i].n -= 1;
    });
  haptic();
  const tall = setsCardHeight();
  renderPage(true);
  shrinkSetsCard(tall);
  toast("Set deleted");
};

// Add Set always adds a fresh set: nothing left over from a set that was deleted
// press and hold a drop set to delete it
(() => {
  let t = null,
    x0 = 0,
    y0 = 0,
    eat = false;
  const stop = () => {
    if (t) {
      clearTimeout(t);
      t = null;
    }
  };
  document.addEventListener(
    "pointerdown",
    e => {
      eat = false; // a new finger: the hold before it is over, this tap counts
      if (!PAGE || PAGE.kind !== "log") return;
      const row = e.target.closest(".iw-row.drop");
      if (!row || e.target.closest(".ck")) return;
      const ck = row.querySelector(".ck");
      if (!ck) return;
      x0 = e.clientX;
      y0 = e.clientY;
      stop();
      t = setTimeout(() => {
        t = null;
        eat = true;
        haptic();
        row.classList.add("held");
        if (numberPad) closeNumberPad();
        if (setPad) closeSetPad(true);
        const s = activeSession();
        if (s)
          openSheet(
            "",
            "",
            '<div class="iw-sheet iw8"><button class="iw-sb red" data-a="iwDelDrop" data-i="' +
              ck.dataset.i +
              '" data-k="' +
              ck.dataset.k +
              '" data-d="' +
              ck.dataset.d +
              '">' +
              ICON.trash +
              'Delete Drop Set</button><button class="iw-sb" data-a="closeSheet" style="margin-top:10px">Cancel</button></div>',
            { ios: true, name: "iwdel" }
          );
        setTimeout(() => row.classList.remove("held"), 400);
      }, 480);
    },
    true
  );
  document.addEventListener(
    "pointermove",
    e => {
      if (t && (Math.abs(e.clientX - x0) > 10 || Math.abs(e.clientY - y0) > 10)) stop();
    },
    true
  );
  ["pointerup", "pointercancel", "scroll"].forEach(ev => document.addEventListener(ev, stop, true));
  document.addEventListener(
    "click",
    e => {
      if (eat) {
        eat = false;
        e.stopPropagation();
        e.preventDefault();
      }
    },
    true
  );
})();
ACT.iwDelDrop = el => {
  const s = activeSession();
  if (!s) return;
  closeSheet();
  const i = +el.dataset.i,
    k = +el.dataset.k,
    d = +el.dataset.d,
    it = s.items[i],
    dk = s.id + ":" + i + ":" + k,
    dl = loggedDrops(s, i, k),
    pl = plannedDrops[dk] || [];
  if (d < dl.length) {
    // logged drops after it move up so the numbers stay in a row
    dl.forEach((x, q) => {
      if (q < d) return;
      addEvent("entity.deleted", { ref: x.id });
      if (q > d)
        addEvent("set.logged", {
          sessionId: s.id,
          exId: it.ex,
          idx: 100 + k * 10 + q - 1,
          kg: x.kg,
          reps: x.reps,
          rir: x.rir != null ? x.rir : 0,
          w: true,
          note: x.note || "drop",
        });
    });
  } else {
    const j = d - dl.length;
    if (j < pl.length) pl.splice(j, 1);
    for (let q = j; q <= pl.length; q++) {
      const a = "dr:" + dk + ":" + q,
        b = "dr:" + dk + ":" + (q + 1);
      ["kg", "r"].forEach(f => {
        if (padValues[b + ":" + f] != null) padValues[a + ":" + f] = padValues[b + ":" + f];
        else delete padValues[a + ":" + f];
      });
    }
  }
  rebuild();
  haptic();
  renderPage(true);
  toast("Drop set deleted");
};
