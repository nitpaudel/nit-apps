// Our own number pad, so the iPhone keyboard never covers a workout. KP is the pad for a set (weight, reps, how hard), GP the
// same pad for any other number box.

let KP = null;
const kpKey = () => activeSession().id + ":" + KP.i + ":" + KP.k;
function kpCtx() {
  const s = activeSession(),
    R = rowsFor(s, KP.i);
  return { s, R, ex: R.ex, it: s.items[KP.i], st: R.logged[KP.k], r: R.rows[KP.k] };
}
function kpOpen(i, k, f) {
  if (KP) kpCommit();
  const s = activeSession();
  if (!s) return;
  KP = { i, k, f: f === "kg" && (getEx(s.items[i].ex) || {}).eq === "bw" ? "reps" : f, buf: "", typed: false };
  document.body.classList.add("kpon");
  renderPage(true);
  paintKp();
  kpReveal();
}
ACT.kpOpen = el => {
  haptic();
  kpOpen(+el.dataset.i, +el.dataset.k, el.dataset.f);
};
function kpReveal() {
  requestAnimationFrame(() =>
    setTimeout(() => {
      if (!KP) return;
      const row = $('.tr[data-i="' + KP.i + '"][data-k="' + KP.k + '"]'),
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
function kpCommit() {
  if (iwKpOver()) {
    KP.typed = false;
    KP.buf = "";
    return;
  } // more than a set can have: not kept
  if (!KP || !KP.typed || KP.f === "rir") return;
  const c = kpCtx(),
    v = KP.buf;
  if (c.st) {
    const n = numIn(v);
    if (n == null) return;
    addEvent(
      "set.edited",
      KP.f === "kg" ? { ref: c.st.id, kg: n } : KP.f === "reps" ? { ref: c.st.id, reps: Math.round(n) } : { ref: c.st.id, p: Math.round(n) }
    );
    return;
  }
  const D = (DRAFT[kpKey()] = DRAFT[kpKey()] || {});
  D[KP.f] = v;
  if (KP.f === "kg") D.prop = false;
  if (KP.f === "kg" && setOn("propagate") && v !== "")
    for (let k2 = KP.k + 1; k2 < c.it.n; k2++) {
      if (c.R.logged[k2]) continue;
      const D2 = (DRAFT[activeSession().id + ":" + KP.i + ":" + k2] = DRAFT[activeSession().id + ":" + KP.i + ":" + k2] || {});
      if (!D2.kg || D2.prop) {
        D2.kg = v;
        D2.prop = true;
      }
    }
}
function kpClose(silent) {
  if (!KP) return;
  if (!silent) kpCommit();
  KP = null;
  document.body.classList.remove("kpon");
  $("#kp").classList.remove("on");
  if (!silent) renderPage(true);
}
function kpCur() {
  const c = kpCtx(),
    D = DRAFT[kpKey()] || {};
  if (KP.typed) return KP.buf;
  if (KP.f === "kg") return c.st ? fmtKg(c.st.kg) : D.kg != null && D.kg !== "" ? D.kg : c.r.kg != null ? fmtKg(c.r.kg) : "";
  if (KP.f === "p") return c.st ? String(c.st.p || 0) : String(D.p || 0);
  return c.st ? String(c.st.reps) : D.reps != null && D.reps !== "" ? D.reps : String(c.r.reps != null ? c.r.reps : c.r.lo);
}
let NOTEK = null;
ACT.kpKey = el => {
  if (KP) return kpLimited(() => kpType(el.dataset.v));
};
function kpType(v) {
  haptic();
  if (KP.f === "rir") {
    if (v === "del" || v === ".") return;
    return ACT.kpRir({ dataset: { v: String(Math.min(6, +v)) } });
  }
  // a digit replaces the planned number; delete takes off only the last digit of what is shown
  if (!KP.typed) {
    KP.buf = v === "del" ? String(kpCur() || "") : "";
    KP.typed = true;
  }
  if (v === "del") KP.buf = KP.buf.slice(0, -1);
  else if (v === ".") {
    if (KP.f === "kg" && !KP.buf.includes(".")) KP.buf = (KP.buf || "0") + ".";
  } else if (KP.buf.replace(".", "").length < 5) KP.buf = KP.buf === "0" ? v : KP.buf + v;
  kpShow();
  if (KP.f === "kg") paintKp();
}
ACT.kpMode = el => {
  kpCommit();
  const v = el.dataset.v;
  KP = { i: KP.i, k: KP.k, f: KP.f === v && v === "rir" ? "reps" : v, buf: "", typed: false };
  if (KP.f === "p") toast("Now typing partial reps");
  else if (KP.f === "rir") toast("Type reps in reserve, 0 to 6");
  haptic();
  paintKp();
};
ACT.kpRir = el => {
  const c = kpCtx(),
    cur = c.st ? c.st.rir : PENDRIR[kpKey()] !== undefined ? PENDRIR[kpKey()] : c.r.rir;
  let v = +el.dataset.v;
  if (v === cur) v = null;
  if (c.st) addEvent("set.rir", { ref: c.st.id, rir: v });
  else PENDRIR[kpKey()] = v;
  haptic();
  const keep = { i: KP.i, k: KP.k, f: KP.f === "rir" ? "reps" : KP.f };
  kpCommit();
  KP = Object.assign(keep, { typed: false, buf: "" });
  renderPage(true);
  paintKp();
};

// ---------- GP: the same pad for any other number box ----------
const GV = {};
let GP = null;
function gField(k, val, unit, label, step, ph) {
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
function gpEl() {
  return $('[data-a="gpOpen"][data-k="' + GP.k + '"]');
}
function gpShow() {
  const el = gpEl();
  if (!el) return;
  const v = GP.typed ? GP.buf : GV[GP.k] != null ? GV[GP.k] : "";
  const t = $(".gv", el) || el;
  t.textContent = v || (GP.typed ? "" : el.dataset.ph || (el.classList.contains("wbox") ? "kg" : ""));
  t.classList.toggle("ph", !v);
  $$(".gfield.act").forEach(x => x.classList.remove("act"));
  el.classList.add("act");
}
ACT.gpOpen = el => {
  if (KP) kpClose();
  if (GP) gpCommit();
  const k = el.dataset.k;
  if (k.startsWith("t:")) {
    const [, rk, f] = k.split(":");
    GV[k] = String(TED.rows[+rk][f]);
  }
  GP = {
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
  paintGp();
  el.scrollIntoView({ block: "center", behavior: "smooth" });
};
function gpCommit() {
  if (!GP || !GP.typed) return;
  GV[GP.k] = GP.buf;
  if (GP.k.startsWith("t:") && TED) {
    const [, rk, f] = GP.k.split(":");
    TED.rows[+rk][f] = Math.max(0, Math.round(numIn(GP.buf) || 0));
  }
}
function gpClose() {
  if (!GP) return;
  gpCommit();
  const k = GP.k;
  GP = null;
  document.body.classList.remove("gpon");
  const kp = $("#kp");
  kp.classList.remove("on", "gp");
  $$(".gfield.act").forEach(x => x.classList.remove("act"));
  if (k.startsWith("t:") && TED && SHEET === "targets") paintTargets();
}
function paintGp() {
  const el = $("#kp"),
    L = { 2: "ABC", 3: "DEF", 4: "GHI", 5: "JKL", 6: "MNO", 7: "PQRS", 8: "TUV", 9: "WXYZ" };
  const k = v =>
    '<button class="ik" data-a="gpKey" data-v="' + v + '"><b>' + v + "</b>" + (L[v] ? "<i>" + L[v] + "</i>" : "") + "</button>";
  el.innerHTML =
    '<div class="ipad">' +
    [1, 2, 3, 4, 5, 6, 7, 8, 9].map(k).join("") +
    (GP.int ? '<span class="ik blank"></span>' : '<button class="ik blank" data-a="gpKey" data-v=".">.</button>') +
    k(0) +
    '<button class="ik blank" data-a="gpKey" data-v="del" aria-label="Delete"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20.4 4.6h-9.1c-.56 0-1.09.23-1.46.64L4.2 11.03a1.42 1.42 0 0 0 0 1.94l5.64 5.79c.37.41.9.64 1.46.64h9.1c1.05 0 1.9-.85 1.9-1.9V6.5c0-1.05-.85-1.9-1.9-1.9z"/><path d="M12.7 9.7l5.1 4.6M17.8 9.7l-5.1 4.6"/></svg></button></div>';
  el.classList.add("on", "gp");
  gpShow();
  requestAnimationFrame(() => document.body.style.setProperty("--kph", el.offsetHeight + "px"));
}
ACT.gpKey = el => {
  if (GP) gpLimited(() => gpType(el.dataset.v));
};
function gpType(v) {
  haptic();
  if (!GP.typed) {
    GP.buf = v === "del" ? String(GV[GP.k] || "") : "";
    GP.typed = true;
  }
  if (v === "del") GP.buf = GP.buf.slice(0, -1);
  else if (v === ".") {
    if (!GP.int && !GP.buf.includes(".")) GP.buf = (GP.buf || "0") + ".";
  } else if (GP.buf.replace(".", "").length < 5) GP.buf = GP.buf === "0" ? v : GP.buf + v;
  gpShow();
}

document.addEventListener(
  "pointerdown",
  e => {
    if (
      GP &&
      !e.target.closest("#kp") &&
      !e.target.closest(".gfield") &&
      !e.target.closest('[data-a="entrySave"],[data-a="tSave"],[data-a="saveMeas"]')
    )
      gpClose();
  },
  true
);

// keypad typing shows in the number only, so "kg" and the reps-in-reserve badge stay put
function kpShow() {
  const cell = $('.tr[data-i="' + KP.i + '"][data-k="' + KP.k + '"] .cellb[data-f="' + (KP.f === "kg" ? "kg" : "reps") + '"]');
  if (!cell) return;
  const t = $(".nv", cell) || cell,
    c = kpCtx(),
    D = DRAFT[kpKey()] || {};
  $$(".cellb.act").forEach(x => x.classList.remove("act"));
  if (!KP.typed && KP.f !== "p") {
    t.textContent = kpCur();
    cell.classList.add("ph", "act");
    return;
  }
  if (KP.f === "kg") {
    t.textContent = KP.buf;
    cell.classList.remove("ph");
  } else {
    const full = KP.f === "reps" ? (KP.typed ? KP.buf : "") : c.st ? c.st.reps : D.reps || (c.r.reps != null ? c.r.reps : c.r.lo),
      pp = KP.f === "p" ? (KP.typed ? KP.buf : "") : c.st ? c.st.p : D.p;
    t.innerHTML = esc(String(full)) + (KP.f === "p" || +pp ? '<em class="pp">+' + esc(String(pp || "")) + "</em>" : "");
    cell.classList.remove("ph");
  }
  cell.classList.add("act");
}

// The number pad: F to 6+ in one even row, F/P under the 7, Notes above, closes when you tap away
function padGrid(act, corner) {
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
function paintKp() {
  const el = $("#kp");
  if (!KP) {
    el.classList.remove("on");
    return;
  }
  const c = kpCtx(),
    rirOn = setOn("rirTrack"),
    pk = kpKey(),
    rirCur = c.st ? c.st.rir : PENDRIR[pk] !== undefined ? PENDRIR[pk] : c.r.rir,
    isKg = KP.f === "kg";
  let top = "";
  if (isKg) {
    const v = numIn(kpCur());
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
  const p = KP.f === "p",
    corner = isKg
      ? '<button class="kk" data-a="kpKey" data-v=".">.</button>'
      : '<button class="kk fn fp15" data-a="kpFP" aria-label="Full or partial reps"><b><em class="' +
        (p ? "" : "on") +
        '">F</em>/<em class="' +
        (p ? "on" : "") +
        '">P</em></b></button>';
  el.innerHTML = '<div class="kp-top">' + top + "</div>" + padGrid("kpKey", corner);
  el.classList.add("on");
  kpShow();
}
ACT.kpFP = () => {
  if (!KP) return;
  ACT.kpMode({ dataset: { v: KP.f === "p" ? "reps" : "p" } });
};

// tap anywhere outside the pad and the cell you were typing in, and the pad slides away
let IWRC = 0;
document.addEventListener(
  "pointerdown",
  e => {
    if (!KP || e.target.closest("#kp") || e.target.closest('[data-a="kpOpen"]') || e.target.closest("#sheet")) return;
    kpCommit();
    KP = null;
    document.body.classList.remove("kpon");
    $("#kp").classList.remove("on");
    const n = IWRC;
    setTimeout(() => {
      if (!KP && IWRC === n && PAGE) renderPage(true);
    }, 360);
  },
  true
);

// ---------- Impossible numbers: the box keeps its last good number and a calm note stands by it ----------
const IWLIM = { kg: [500, "Weights go up to 500 kg"], reps: [100, "Reps go up to 100"], p: [50, "Partial reps go up to 50"] };
let IWERRT = 0;
function iwErr(anchor, msg) {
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
  clearTimeout(IWERRT);
  IWERRT = setTimeout(() => {
    e.classList.remove("on", "pop");
    IWERRT = setTimeout(() => {
      e.style.visibility = "hidden";
    }, 320);
  }, 2400);
}
const iwKpOver = () => {
  if (!KP || !IWLIM[KP.f]) return false;
  const n = numIn(KP.buf);
  return n != null && n > IWLIM[KP.f][0];
};
const iwKpCell = () =>
  KP &&
  ($('[data-a="kpOpen"][data-i="' + KP.i + '"][data-k="' + KP.k + '"][data-f="' + KP.f + '"]') ||
    $('.tr[data-i="' + KP.i + '"][data-k="' + KP.k + '"]'));

// a key on the number pad: a number over the limit is taken back, with the note
function kpLimited(change) {
  const b = KP.buf,
    t = KP.typed,
    f = KP.f,
    r = change();
  if (KP && KP.f === f && iwKpOver()) {
    KP.buf = b;
    KP.typed = t;
    kpShow();
    if (KP.f === "kg") paintKp();
    iwErr(iwKpCell(), IWLIM[KP.f][1]);
  }
  return r;
}

// the other number boxes (body weight, measurements, plan editor)
const iwGpLim = () => {
  if (!GP) return null;
  if (GP.k === "wIn") return [300, "Body weight goes up to 300 kg"];
  if (/:reps$|:r$/.test(GP.k) || GP.unit === "reps") return [100, "Reps go up to 100"];
  if (GP.unit === "kg") return [500, "Weights go up to 500 kg"];
  if (GP.unit === "cm") return [300, "That is more than 300 cm"];
  if (GP.unit === "%") return [75, "Body fat goes up to 75%"];
  return null;
};
function gpLimited(change) {
  const b = GP.buf,
    t = GP.typed;
  change();
  const L = iwGpLim(),
    v = GP && numIn(GP.buf);
  if (GP && L && v != null && v > L[0]) {
    GP.buf = b;
    GP.typed = t;
    gpShow();
    iwErr(gpEl(), L[1]);
  }
}
