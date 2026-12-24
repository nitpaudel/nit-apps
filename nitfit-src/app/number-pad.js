// Our own number pad, so the iPhone keyboard never covers a workout. setPad is the pad for a set (weight, reps, how hard), numberPad the
// same pad for any other number box.

let setPad = null;
const setPadKey = () => activeSession().id + ":" + setPad.i + ":" + setPad.k;
function setPadContext() {
  const s = activeSession(),
    R = rowsFor(s, setPad.i);
  return { s, R, ex: R.ex, it: s.items[setPad.i], st: R.logged[setPad.k], r: R.rows[setPad.k] };
}
function openSetPad(i, k, f) {
  if (setPad) commitSetPad();
  const s = activeSession();
  if (!s) return;
  setPad = { i, k, f: f === "kg" && (getEx(s.items[i].ex) || {}).eq === "bw" ? "reps" : f, buf: "", typed: false };
  document.body.classList.add("kpon");
  renderPage(true);
  drawSetPad();
  scrollToSetPadRow();
}
ACT.kpOpen = el => {
  haptic();
  openSetPad(+el.dataset.i, +el.dataset.k, el.dataset.f);
};
function scrollToSetPadRow() {
  requestAnimationFrame(() =>
    setTimeout(() => {
      if (!setPad) return;
      const row = $('.tr[data-i="' + setPad.i + '"][data-k="' + setPad.k + '"]'),
        pg = $("#page"),
        kp = $("#kp");
      if (!row) return;
      const rb = row.getBoundingClientRect(),
        limit = window.innerHeight - kp.offsetHeight - 12;
      if (rb.bottom > limit) pg.scrollTo({ top: pg.scrollTop + rb.bottom - limit, behavior: "smooth" });
      else if (rb.top < 0) pg.scrollTo({ top: pg.scrollTop + rb.top, behavior: "smooth" });
    }, 60)
  );
}
function commitSetPad() {
  if (setPadOverLimit()) {
    setPad.typed = false;
    setPad.buf = "";
    return;
  } // more than a set can have: not kept
  if (!setPad || !setPad.typed || setPad.f === "rir") return;
  const c = setPadContext(),
    v = setPad.buf;
  if (c.st) {
    const n = numIn(v);
    if (n == null) return;
    addEvent(
      "set.edited",
      setPad.f === "kg"
        ? { ref: c.st.id, kg: n }
        : setPad.f === "reps"
          ? { ref: c.st.id, reps: Math.round(n) }
          : { ref: c.st.id, p: Math.round(n) }
    );
    return;
  }
  const D = (typedSets[setPadKey()] = typedSets[setPadKey()] || {});
  D[setPad.f] = v;
  if (setPad.f === "kg") D.prop = false;
  if (setPad.f === "kg" && setOn("propagate") && v !== "")
    for (let k2 = setPad.k + 1; k2 < c.it.n; k2++) {
      if (c.R.logged[k2]) continue;
      const D2 = (typedSets[activeSession().id + ":" + setPad.i + ":" + k2] =
        typedSets[activeSession().id + ":" + setPad.i + ":" + k2] || {});
      if (!D2.kg || D2.prop) {
        D2.kg = v;
        D2.prop = true;
      }
    }
}
function closeSetPad(silent) {
  if (!setPad) return;
  if (!silent) commitSetPad();
  setPad = null;
  document.body.classList.remove("kpon");
  $("#kp").classList.remove("on");
  if (!silent) renderPage(true);
}
function setPadValue() {
  const c = setPadContext(),
    D = typedSets[setPadKey()] || {};
  if (setPad.typed) return setPad.buf;
  if (setPad.f === "kg") return c.st ? fmtKg(c.st.kg) : D.kg != null && D.kg !== "" ? D.kg : c.r.kg != null ? fmtKg(c.r.kg) : "";
  if (setPad.f === "p") return c.st ? String(c.st.p || 0) : String(D.p || 0);
  return c.st ? String(c.st.reps) : D.reps != null && D.reps !== "" ? D.reps : String(c.r.reps != null ? c.r.reps : c.r.lo);
}
let noteKey = null;
ACT.kpKey = el => {
  if (setPad) return withSetLimit(() => typeOnSetPad(el.dataset.v));
};
function typeOnSetPad(v) {
  haptic();
  if (setPad.f === "rir") {
    if (v === "del" || v === ".") return;
    return ACT.kpRir({ dataset: { v: String(Math.min(6, +v)) } });
  }
  // a digit replaces the planned number; delete takes off only the last digit of what is shown
  if (!setPad.typed) {
    setPad.buf = v === "del" ? String(setPadValue() || "") : "";
    setPad.typed = true;
  }
  if (v === "del") setPad.buf = setPad.buf.slice(0, -1);
  else if (v === ".") {
    if (setPad.f === "kg" && !setPad.buf.includes(".")) setPad.buf = (setPad.buf || "0") + ".";
  } else if (setPad.buf.replace(".", "").length < 5) setPad.buf = setPad.buf === "0" ? v : setPad.buf + v;
  showSetPadValue();
  if (setPad.f === "kg") drawSetPad();
}
ACT.kpMode = el => {
  commitSetPad();
  const v = el.dataset.v;
  setPad = { i: setPad.i, k: setPad.k, f: setPad.f === v && v === "rir" ? "reps" : v, buf: "", typed: false };
  if (setPad.f === "p") toast("Now typing partial reps");
  else if (setPad.f === "rir") toast("Type reps in reserve, 0 to 6");
  haptic();
  drawSetPad();
};
ACT.kpRir = el => {
  const c = setPadContext(),
    cur = c.st ? c.st.rir : pendingRir[setPadKey()] !== undefined ? pendingRir[setPadKey()] : c.r.rir;
  let v = +el.dataset.v;
  if (v === cur) v = null;
  if (c.st) addEvent("set.rir", { ref: c.st.id, rir: v });
  else pendingRir[setPadKey()] = v;
  haptic();
  const keep = { i: setPad.i, k: setPad.k, f: setPad.f === "rir" ? "reps" : setPad.f };
  commitSetPad();
  setPad = Object.assign(keep, { typed: false, buf: "" });
  renderPage(true);
  drawSetPad();
};

// ---------- numberPad: the same pad for any other number box ----------
const padValues = {};
let numberPad = null;
function numberField(k, val, unit, label, step, ph) {
  return (
    '<button class="gfield fin" data-a="gpOpen" data-k="' +
    k +
    '" data-unit="' +
    (unit || "") +
    '" data-label="' +
    esc(label || "") +
    '" data-step="' +
    (step || "1") +
    '"' +
    (ph ? ' data-ph="' + esc(ph) + '"' : "") +
    '><span class="gv' +
    (val ? "" : " ph") +
    '">' +
    esc(val || ph || "") +
    '</span><span class="gu">' +
    (unit || "") +
    "</span></button>"
  );
}
function numberFieldEl() {
  return $('[data-a="gpOpen"][data-k="' + numberPad.k + '"]');
}
function showNumberPadValue() {
  const el = numberFieldEl();
  if (!el) return;
  const v = numberPad.typed ? numberPad.buf : padValues[numberPad.k] != null ? padValues[numberPad.k] : "";
  const t = $(".gv", el) || el;
  t.textContent = v || (numberPad.typed ? "" : el.dataset.ph || (el.classList.contains("wbox") ? "kg" : ""));
  t.classList.toggle("ph", !v);
  $$(".gfield.act").forEach(x => x.classList.remove("act"));
  el.classList.add("act");
}
ACT.gpOpen = el => {
  if (setPad) closeSetPad();
  if (numberPad) commitNumberPad();
  const k = el.dataset.k;
  if (k.startsWith("t:")) {
    const [, rk, f] = k.split(":");
    padValues[k] = String(targetsDraft.rows[+rk][f]);
  }
  numberPad = {
    k,
    int: el.dataset.int === "1",
    step: +(el.dataset.step || 1),
    label: el.dataset.label || "",
    unit: el.dataset.unit || "",
    buf: "",
    typed: false,
  };
  document.body.classList.add("gpon");
  haptic();
  drawNumberPad();
  el.scrollIntoView({ block: "center", behavior: "smooth" });
};
function commitNumberPad() {
  if (!numberPad || !numberPad.typed) return;
  padValues[numberPad.k] = numberPad.buf;
  if (numberPad.k.startsWith("t:") && targetsDraft) {
    const [, rk, f] = numberPad.k.split(":");
    targetsDraft.rows[+rk][f] = Math.max(0, Math.round(numIn(numberPad.buf) || 0));
  }
}
function closeNumberPad() {
  if (!numberPad) return;
  commitNumberPad();
  const k = numberPad.k;
  numberPad = null;
  document.body.classList.remove("gpon");
  const kp = $("#kp");
  kp.classList.remove("on", "gp");
  $$(".gfield.act").forEach(x => x.classList.remove("act"));
  if (k.startsWith("t:") && targetsDraft && openSheetName === "targets") drawTargets();
}
function drawNumberPad() {
  const el = $("#kp"),
    L = { 2: "ABC", 3: "DEF", 4: "GHI", 5: "JKL", 6: "MNO", 7: "PQRS", 8: "TUV", 9: "WXYZ" };
  const k = v =>
    '<button class="ik" data-a="gpKey" data-v="' + v + '"><b>' + v + "</b>" + (L[v] ? "<i>" + L[v] + "</i>" : "") + "</button>";
  el.innerHTML =
    '<div class="ipad">' +
    [1, 2, 3, 4, 5, 6, 7, 8, 9].map(k).join("") +
    (numberPad.int ? '<span class="ik blank"></span>' : '<button class="ik blank" data-a="gpKey" data-v=".">.</button>') +
    k(0) +
    '<button class="ik blank" data-a="gpKey" data-v="del" aria-label="Delete"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20.4 4.6h-9.1c-.56 0-1.09.23-1.46.64L4.2 11.03a1.42 1.42 0 0 0 0 1.94l5.64 5.79c.37.41.9.64 1.46.64h9.1c1.05 0 1.9-.85 1.9-1.9V6.5c0-1.05-.85-1.9-1.9-1.9z"/><path d="M12.7 9.7l5.1 4.6M17.8 9.7l-5.1 4.6"/></svg></button></div>';
  el.classList.add("on", "gp");
  showNumberPadValue();
  requestAnimationFrame(() => document.body.style.setProperty("--kph", el.offsetHeight + "px"));
}
ACT.gpKey = el => {
  if (numberPad) withNumberLimit(() => typeOnNumberPad(el.dataset.v));
};
function typeOnNumberPad(v) {
  haptic();
  if (!numberPad.typed) {
    numberPad.buf = v === "del" ? String(padValues[numberPad.k] || "") : "";
    numberPad.typed = true;
  }
  if (v === "del") numberPad.buf = numberPad.buf.slice(0, -1);
  else if (v === ".") {
    if (!numberPad.int && !numberPad.buf.includes(".")) numberPad.buf = (numberPad.buf || "0") + ".";
  } else if (numberPad.buf.replace(".", "").length < 5) numberPad.buf = numberPad.buf === "0" ? v : numberPad.buf + v;
  showNumberPadValue();
}

document.addEventListener(
  "pointerdown",
  e => {
    if (
      numberPad &&
      !e.target.closest("#kp") &&
      !e.target.closest(".gfield") &&
      !e.target.closest('[data-a="entrySave"],[data-a="tSave"],[data-a="saveMeas"]')
    )
      closeNumberPad();
  },
  true
);

// keypad typing shows in the number only, so "kg" and the reps-in-reserve badge stay put
function showSetPadValue() {
  const cell = $('.tr[data-i="' + setPad.i + '"][data-k="' + setPad.k + '"] .cellb[data-f="' + (setPad.f === "kg" ? "kg" : "reps") + '"]');
  if (!cell) return;
  const t = $(".nv", cell) || cell,
    c = setPadContext(),
    D = typedSets[setPadKey()] || {};
  $$(".cellb.act").forEach(x => x.classList.remove("act"));
  if (!setPad.typed && setPad.f !== "p") {
    t.textContent = setPadValue();
    cell.classList.add("ph", "act");
    return;
  }
  if (setPad.f === "kg") {
    t.textContent = setPad.buf;
    cell.classList.remove("ph");
  } else {
    const full =
        setPad.f === "reps" ? (setPad.typed ? setPad.buf : "") : c.st ? c.st.reps : D.reps || (c.r.reps != null ? c.r.reps : c.r.lo),
      pp = setPad.f === "p" ? (setPad.typed ? setPad.buf : "") : c.st ? c.st.p : D.p;
    t.innerHTML = esc(String(full)) + (setPad.f === "p" || +pp ? '<em class="pp">+' + esc(String(pp || "")) + "</em>" : "");
    cell.classList.remove("ph");
  }
  cell.classList.add("act");
}

// The number pad: F to 6+ in one even row, F/P under the 7, Notes above, closes when you tap away
function padKeysHtml(act, corner) {
  const L = { 2: "ABC", 3: "DEF", 4: "GHI", 5: "JKL", 6: "MNO", 7: "PQRS", 8: "TUV", 9: "WXYZ" };
  const k = v =>
    '<button class="kk" data-a="' +
    act +
    '" data-v="' +
    v +
    '"><b>' +
    v +
    "</b>" +
    (L[v] ? "<small>" + L[v] + "</small>" : "") +
    "</button>";
  const del =
    '<button class="kk fn del" data-a="' +
    act +
    '" data-v="del" aria-label="Delete"><svg viewBox="0 0 28 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 1.5h15a2.5 2.5 0 0 1 2.5 2.5v12a2.5 2.5 0 0 1-2.5 2.5H9L1.5 10z"/><path d="M13 6.5l7 7M20 6.5l-7 7"/></svg></button>';
  const cn = /data-v="\."/.test(corner || "")
    ? '<button class="kk fn" data-a="' + act + '" data-v="."><b>.</b></button>'
    : /kpFP/.test(corner || "")
      ? corner
      : '<span class="kk fn nil"></span>';
  return '<div class="kp-grid ap">' + k(1) + k(2) + k(3) + k(4) + k(5) + k(6) + k(7) + k(8) + k(9) + cn + k(0) + del + "</div>";
}
function drawSetPad() {
  const el = $("#kp");
  if (!setPad) {
    el.classList.remove("on");
    return;
  }
  const c = setPadContext(),
    rirOn = setOn("rirTrack"),
    pk = setPadKey(),
    rirCur = c.st ? c.st.rir : pendingRir[pk] !== undefined ? pendingRir[pk] : c.r.rir,
    isKg = setPad.f === "kg";
  let top = "";
  if (isKg) {
    const v = numIn(setPadValue());
    top =
      '<div class="kp-info">' +
      (c.ex.eq === "bb" && v
        ? v >= 20
          ? fmtKg((v - 20) / 2) + " kg each side + 20 kg bar"
          : "Lighter than the 20 kg bar"
        : c.ex.eq === "db" && v
          ? fmtKg(v) + " kg in each hand"
          : "Weights move in 2.5 kg steps") +
      "</div>";
  } else if (rirOn)
    top =
      '<div class="kp-rir r15">' +
      [0, 1, 2, 3, 4, 5, 6]
        .map(
          v =>
            '<button class="rir r' +
            v +
            (rirCur === v || (v === 6 && rirCur > 6) ? " sel" : "") +
            '" data-a="kpRir" data-v="' +
            v +
            '">' +
            (v === 0 ? "F" : v === 6 ? "6+" : v) +
            "</button>"
        )
        .join("") +
      "</div>";
  const p = setPad.f === "p",
    corner = isKg
      ? '<button class="kk" data-a="kpKey" data-v=".">.</button>'
      : '<button class="kk fn fp15" data-a="kpFP" aria-label="Full or partial reps"><b><em class="' +
        (p ? "" : "on") +
        '">F</em>/<em class="' +
        (p ? "on" : "") +
        '">P</em></b></button>';
  el.innerHTML = '<div class="kp-top">' + top + "</div>" + padKeysHtml("kpKey", corner);
  el.classList.add("on");
  showSetPadValue();
}
ACT.kpFP = () => {
  if (!setPad) return;
  ACT.kpMode({ dataset: { v: setPad.f === "p" ? "reps" : "p" } });
};

// tap anywhere outside the pad and the cell you were typing in, and the pad slides away
let renderCount = 0;
document.addEventListener(
  "pointerdown",
  e => {
    if (!setPad || e.target.closest("#kp") || e.target.closest('[data-a="kpOpen"]') || e.target.closest("#sheet")) return;
    commitSetPad();
    setPad = null;
    document.body.classList.remove("kpon");
    $("#kp").classList.remove("on");
    const n = renderCount;
    setTimeout(() => {
      if (!setPad && renderCount === n && PAGE) renderPage(true);
    }, 360);
  },
  true
);

// ---------- Impossible numbers: the box keeps its last good number and a calm note stands by it ----------
const SET_LIMITS = { kg: [500, "Weights go up to 500 kg"], reps: [100, "Reps go up to 100"], p: [50, "Partial reps go up to 50"] };
let limitNoteTimer = 0;
function showLimitNote(anchor, msg) {
  let e = document.getElementById("iwerr");
  if (!e) {
    e = document.createElement("div");
    e.id = "iwerr";
    e.setAttribute("role", "alert");
    document.body.appendChild(e);
  }
  e.innerHTML =
    '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10"/><path d="M12 6.8v6.2" stroke="#1c1c1e" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="16.6" r="1.3" fill="#1c1c1e"/></svg><span>' +
    esc(msg) +
    "</span>";
  const r =
    anchor && anchor.getBoundingClientRect
      ? anchor.getBoundingClientRect()
      : { top: innerHeight / 2, left: innerWidth / 2, width: 0, bottom: innerHeight / 2 };
  e.style.visibility = "hidden";
  e.classList.add("on");
  const w = e.offsetWidth,
    h = e.offsetHeight;
  let top = r.top - h - 8;
  if (top < 50) top = r.bottom + 8;
  e.style.top = top + "px";
  e.style.left = Math.max(10, Math.min(innerWidth - w - 10, r.left + r.width / 2 - w / 2)) + "px";
  e.style.visibility = "";
  e.classList.remove("pop");
  void e.offsetWidth;
  e.classList.add("pop");
  if (navigator.vibrate) navigator.vibrate([8, 40, 8]);
  clearTimeout(limitNoteTimer);
  limitNoteTimer = setTimeout(() => {
    e.classList.remove("on", "pop");
    limitNoteTimer = setTimeout(() => {
      e.style.visibility = "hidden";
    }, 320);
  }, 2400);
}
const setPadOverLimit = () => {
  if (!setPad || !SET_LIMITS[setPad.f]) return false;
  const n = numIn(setPad.buf);
  return n != null && n > SET_LIMITS[setPad.f][0];
};
const setPadCell = () =>
  setPad &&
  ($('[data-a="kpOpen"][data-i="' + setPad.i + '"][data-k="' + setPad.k + '"][data-f="' + setPad.f + '"]') ||
    $('.tr[data-i="' + setPad.i + '"][data-k="' + setPad.k + '"]'));

// a key on the number pad: a number over the limit is taken back, with the note
function withSetLimit(change) {
  const b = setPad.buf,
    t = setPad.typed,
    f = setPad.f,
    r = change();
  if (setPad && setPad.f === f && setPadOverLimit()) {
    setPad.buf = b;
    setPad.typed = t;
    showSetPadValue();
    if (setPad.f === "kg") drawSetPad();
    showLimitNote(setPadCell(), SET_LIMITS[setPad.f][1]);
  }
  return r;
}

// the other number boxes (body weight, measurements, plan editor)
const numberPadLimit = () => {
  if (!numberPad) return null;
  if (numberPad.k === "wIn") return [300, "Body weight goes up to 300 kg"];
  if (/:reps$|:r$/.test(numberPad.k) || numberPad.unit === "reps") return [100, "Reps go up to 100"];
  if (numberPad.unit === "kg") return [500, "Weights go up to 500 kg"];
  if (numberPad.unit === "cm") return [300, "That is more than 300 cm"];
  if (numberPad.unit === "%") return [75, "Body fat goes up to 75%"];
  return null;
};
function withNumberLimit(change) {
  const b = numberPad.buf,
    t = numberPad.typed;
  change();
  const L = numberPadLimit(),
    v = numberPad && numIn(numberPad.buf);
  if (numberPad && L && v != null && v > L[0]) {
    numberPad.buf = b;
    numberPad.typed = t;
    showNumberPadValue();
    showLimitNote(numberFieldEl(), L[1]);
  }
}
