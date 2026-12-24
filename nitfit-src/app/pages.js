// Drawing. render() draws the open tab, renderPage() the page on top of it, openPage({ kind }) slides a page in and ACT.pageBack
// goes back. Every page is drawn as one string of HTML.

// pages that register themselves: N4V[kind] gives the HTML (Settings, one week, one month and more)
const N4V = {};

function blurAll() {
  const a = document.activeElement;
  if (a && a !== document.body && a.blur && !(a.closest && a.closest("#sheet"))) a.blur();
}

// (Nit: "even the navigation bar is lagging too much") every tab used to be built again, with all its pictures, on every tap.
// Now each tab keeps its own screen ("pane"). The one you see is #main, the others wait, already built. A tap only swaps them.
// PGEN goes up when something may have changed; a pane of an older PGEN is built again, quietly, once the finger has been off for a moment.
const PANE = {};
let PGEN = 1,
  TABSW = false,
  PWT = 0,
  PTOUCH = 0;
["touchstart", "touchmove", "touchend"].forEach(k =>
  document.addEventListener(
    k,
    () => {
      PTOUCH = Date.now();
    },
    { passive: true }
  )
);
const paneOk = p => !!p && p.__gen === PGEN && p.__ev === EV.length && p.__day === today();
function paneOf(t) {
  let p = PANE[t];
  if (!p) {
    p = document.createElement("div");
    p.className = "scr tpane tpark";
    p.__tab = t;
    PANE[t] = p;
    $("#main").after(p);
    bindCompact(p);
  }
  return p;
}
function paneShow(t) {
  const cur = $("#main"),
    old = cur.__tab;
  if (old === t) return cur;
  if (!old) {
    cur.__tab = t;
    PANE[t] = cur;
    cur.classList.add("tpane");
    return cur;
  }
  const p = paneOf(t);
  cur.__y = cur.scrollTop;
  cur.id = "";
  cur.classList.add("tpark");
  p.id = "main";
  p.classList.remove("tpark");
  if (p.__y != null) p.scrollTop = p.__y;
  return p;
}
const paneHTML = t => (t === "dashboard" ? vDash4() : t === "workout" ? vWorkout5() : vProgress());
const vProgress = () => '<div class="n4"></div>'; // the Progress tab stays in the bar, its page is empty until the new design is picked
function paneFill(p, t) {
  p.innerHTML = paneHTML(t);
  p.dataset.tab = t;
  p.__gen = PGEN;
  p.__ev = EV.length;
  p.__day = today();
}
function paneWarm() {
  // build the tabs he is not looking at, one at a time, only when nothing is going on
  clearTimeout(PWT);
  PWT = setTimeout(function go() {
    if (document.hidden || Date.now() - PTOUCH < 700 || SHEET || LG.run || document.body.classList.contains("ringing")) {
      PWT = setTimeout(go, 500);
      return;
    }
    const t = ["workout", "levels", "dashboard"].find(x => x !== TAB && !paneOk(PANE[x]) && !(PANE[x] || {}).__bad);
    if (!t) return;
    const now = TAB,
      cur = $("#main"),
      p = paneOf(t);
    try {
      cur.id = "";
      p.id = "main";
      TAB = t;
      paneFill(p, t);
    } catch (e) {
      console.error(e);
      p.__gen = PGEN;
      p.__ev = -1;
      p.__bad = 1;
    } finally {
      TAB = now;
      p.id = "";
      cur.id = "main";
    }
    PWT = setTimeout(go, 350);
  }, 900);
}

// Draws the tab that is open, then the page over it
function render() {
  if (!TABSW) PGEN++;
  PGLOOK = !PAGE || LOOKPG.test(PAGE.kind);
  blurAll();
  if (GP && !SHEET) gpClose();
  if (!isStandalone() && !/dev/.test(location.search)) {
    $("#main").innerHTML = vInstall();
    $("#tabs").hidden = true;
    return;
  }
  const m = paneShow(TAB),
    keep = m.dataset.tab === TAB ? m.scrollTop : SCROLL[TAB] || 0,
    ok = TABSW && paneOk(m);
  m.classList.toggle("tseen", ok);
  if (!ok) {
    paneFill(m, TAB);
    m.scrollTop = keep;
  }
  ringAnim(m); // a tab that was already there doesn't raise its bars again, like Apple's
  m.__sc = null;
  edgeBind(m);
  paneWarm();
  LASTY = m.scrollTop;
  ACC = 0;
  FOLDLOCK = Date.now() + 400;
  if (keep < 40) document.body.classList.remove("tsmall");
  $$("#tabs [data-tab]").forEach(b => b.classList.toggle("on", b.dataset.tab === TAB));
  tabsPill();
  renderPage();
  iwFold();
  if (TAB === "dashboard") n7warm();
}

// Draws the page over the tabs (PAGE), or takes it away when PAGE is null
function renderPage(keepScroll) {
  if (PAGE && PAGE.kind === "log" && !activeSession()) {
    PAGE = null;
    STACK = [];
  } // the workout is over
  IWRC++;
  if (!PAGE && N4PSRET) {
    const v = N4PSRET;
    setTimeout(() => {
      if (N4PSRET === v && !PAGE) N4PSRET = null;
    }, 0);
  }
  const pg = $("#page"),
    y = pg.scrollTop,
    K = PAGE && PAGE.kind;
  blurAll();
  if (KP && K !== "log") {
    KP = null;
    document.body.classList.remove("kpon");
    $("#kp").classList.remove("on");
  }
  document.body.classList.toggle("pageon", !!PAGE);
  pg.classList.toggle("on", !!PAGE);
  $("#tabs").hidden = !!PAGE;
  if (PAGE) {
    pg.innerHTML = K.startsWith("n4")
      ? vPage4(K)
      : K === "preview"
        ? vPreview(PAGE.dayKey)
        : K === "log"
          ? vLog()
          : K === "muscle"
            ? vMuscle(PAGE.m)
            : K === "wsum"
              ? vWSum(PAGE.id)
              : K === "wlog"
                ? vWLog(PAGE.id)
                : "";
    pg.dataset.c = K === "muscle" ? "bd" : "";
  }
  paintMini();
  if (PAGE) {
    rsgBind(pg);
    ringAnim(pg);
    edgeBind(pg);
    if (keepScroll) pg.scrollTop = y;
    if (K === "log" && setOn("keepAlive")) wakeOn();
    if (K === "n4weighin") {
      PAGE.wv = null;
      n4wtop();
      n4wiMount();
    }
    if (K === "wsum") pg.scrollTop = 0;
    if (K === "wlog") wlNav();
  } else if (!IWFALL) pg.classList.remove("vup");
  iwPortal();
  requestAnimationFrame(iwStack);
  iwClkGo();
  n6wpause();
}

// going back to a tab nothing has changed on shows it as it stood, not a new drawing of it (that was the heavy "back": every ring and
// bar rose again, and all the other tabs were built again too). Only after pages that just show things; settings, plans and the like draw it new.
const LOOKPG = /^n4(score|sets|ex|workouts|mon|scale|wgrp|m_\w+|h_.+)$|^wlog$/;
let PGLOOK = true;
const homeSame = () => {
  const ok = PGLOOK && paneOk($("#main")) && $("#main").dataset.tab === TAB;
  PGLOOK = true;
  return ok;
};

// Opens a page over the one that is open. p: { kind, ...what it shows }
function openPage(p) {
  const from = PAGE,
    pg = $("#page");
  if (from && N7KEEP.test(from.kind)) {
    from._dom = n7away(pg);
    from._y = from._dom.y;
  } // keep the page as it stands, so back is instant
  else if (from) from.__snap = { h: pg.innerHTML, y: pg.scrollTop, c: pg.dataset.c || "" }; // a picture of it for the swipe back
  n6openTone(p);
  if (/^n4h_/.test(p.kind || "") && N4ST[p.kind]) N4ST[p.kind].avg = false;
  if (!LOOKPG.test(p.kind)) PGLOOK = false;
  if (from) STACK.push(from);
  else {
    SCROLL[TAB] = $("#main").scrollTop;
    pg.__slideAt = Date.now();
  }
  PAGE = p;
  closeSheet();
  pg.scrollTop = 0;
  renderPage();
}
ACT.pageBack = () => {
  const pg = $("#page");
  underHide();
  if (PAGE && PAGE._r0 && N4ST[PAGE.kind]) N4ST[PAGE.kind].r = PAGE._r0; // a page that was opened for one day goes back to its own range
  const usable = n7ok(STACK[STACK.length - 1]);
  PAGE = STACK.pop() || null;
  pg.scrollTop = 0;
  const kept = PAGE && PAGE._dom;
  if (kept) PAGE._dom = null;
  if (usable) n7putBack(kept);
  else {
    if (kept) kept.h.remove();
    renderPage();
  }
  if (!PAGE && !homeSame()) {
    const y = $("#main").scrollTop;
    render();
    $("#main").scrollTop = y;
  }
  if (!PAGE && N4PSRET) n4psOpen(N4PSRET); // back to the Profile sheet it was opened from
  if (PAGE && PAGE._y && /^n4(sets|ex|workouts|mon|scale|wgrp|m_\w+)$/.test(PAGE.kind)) {
    pg.querySelectorAll(".n4-list").forEach(l => {
      l.style.contentVisibility = "visible";
    });
    pg.scrollTop = PAGE._y;
  }
  if (usable) {
    pg.scrollTop = kept.y;
    if (/^n4h_/.test(PAGE.kind)) requestAnimationFrame(iwStack);
  }
};
const nav = (title, right) =>
  '<div class="nav"><button class="back" data-a="pageBack">' +
  ICON.back +
  "</button><h3>" +
  esc(title) +
  "</h3>" +
  (right || '<span style="width:44px"></span>') +
  "</div>";
function vInstall() {
  return (
    '<div class="head"><div class="title">NitFit</div></div><div class="body-pad"><div class="card" style="padding:18px;margin-top:16px"><b>Open NitFit from its own icon.</b>' +
    '<ol class="ol" style="margin-top:10px"><li>Tap <b>Share</b> at the bottom of Safari.</li><li>Tap <b>Add to Home Screen</b>, then <b>Add</b>.</li><li>Open <b>NitFit</b> from the new icon.</li></ol></div></div>'
  );
}
function head(title, eyebrow, icons) {
  return (
    '<div class="head">' +
    (eyebrow ? '<div class="eyebrow">' + esc(eyebrow) + "</div>" : "") +
    '<div class="trow"><div class="title">' +
    esc(title) +
    '</div><div class="icons">' +
    (icons || "") +
    "</div></div>"
  );
}

// Paint the empty ring first, then hand both the arc and the arrow their final value.
// The two rAFs guarantee the browser has drawn frame zero, so the transition always
// runs instead of snapping straight to the end.
let RINGT = 0;
function ringAnim(root) {
  const list = (root || document).querySelectorAll("svg.dsv[data-f]");
  if (!list.length) return;
  let any = false;
  list.forEach(sv => {
    if (sv.__ran) return;
    sv.__ran = 1;
    any = true;
    const arc = sv.querySelector(".arc"),
      bg = sv.querySelector(".dbg"),
      c = arc && parseFloat(arc.getAttribute("stroke-dasharray"));
    if (c) arc.style.strokeDashoffset = "calc(" + c + "px - " + (c - sv.dataset.off).toFixed(3) + "px * var(--rg))";
    if (bg) bg.style.transform = "rotate(calc(" + sv.dataset.rot + "deg * var(--rg)))";
  });
  if (!any) return;
  document.body.classList.add("ringing");
  clearTimeout(RINGT);
  RINGT = setTimeout(() => document.body.classList.remove("ringing"), 1050);
  // a page that is still sliding in starts its rings once it has settled, so the ring and the slide
  // never fight for the same frames (that was a stutter)
  const wait = root && root.__slideAt ? Math.max(0, 380 - (Date.now() - root.__slideAt)) : 0;
  if (wait) {
    clearTimeout(RINGT);
    RINGT = setTimeout(() => document.body.classList.remove("ringing"), 1050 + wait);
  }
  setTimeout(
    () =>
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          list.forEach(sv => {
            if (sv.__set) return;
            sv.__set = 1;
            const arc = sv.querySelector(".arc"),
              bg = sv.querySelector(".dbg");
            if (arc || bg) sv.style.setProperty("--rg", 1);
          });
        })
      ),
    wait
  );
}

// the soft fade at the top belongs to scrolling, not to sitting still
function edgeBind(el) {
  if (el.__edge) return edgeTick(el);
  el.__edge = 1;
  el.addEventListener("scroll", () => edgeTick(el), { passive: true });
  edgeTick(el);
}
function edgeTick(el) {
  const on = el.scrollTop > 6;
  if (el.__sc === on) return; // nothing changed, so touch nothing
  el.__sc = on;
  el.classList.toggle("scrolled", on);
  document.body.classList.toggle("anyscroll", on);
}

// ---------- Going back shows the page that was already there, as he left it ----------
// Why it works this way: a list that is thrown away and built again blinks. New <img> tags stay empty until their picture is unpacked again, so for a moment all of them were black at once. Now the list is only put aside when you
// open something from it and put back as it was, at the same spot, with its pictures. While your finger pulls a page away, that same
// list stands under it. If something was logged in between, the page is drawn new, as before.
const N7KEEP = /^n4(score|sets|ex|workouts|mon|scale|wgrp|steps|sleep|m_\w+|h_.+)$|^wlog$/;
const n7ok = p => !!(p && p._dom && p._dom.ev === EV.length && p._dom.gen === PGEN && p._dom.day === today());
function n7away(pg) {
  // the page's own nodes, moved into a layer that looks just like #page
  const h = document.createElement("div");
  h.id = "page";
  h.className = "scr on pg-under";
  h.dataset.c = pg.dataset.c || "";
  h.setAttribute("aria-hidden", "true");
  h.style.cssText = "z-index:29;box-shadow:none;transition:none";
  const y = pg.scrollTop;
  pg.querySelectorAll(".n4-list").forEach(l => {
    l.style.contentVisibility = "visible";
  }); // real heights, so it stands at the same spot
  while (pg.firstChild) h.appendChild(pg.firstChild);
  return { h, y, ev: EV.length, gen: PGEN, day: today() };
}
function n7putBack(D) {
  // and the way back
  const pg = $("#page");
  pg.textContent = "";
  while (D.h.firstChild) pg.appendChild(D.h.firstChild);
  D.h.remove();
  pg.dataset.c = D.h.dataset.c;
  edgeBind(pg);
  n6wpause();
}

// ---------- Swipe back from the left edge: the page underneath shows while the finger moves ----------
// Back swipe: the page you came from shows behind the one you drag away
let UNDER = null; // the page behind the one that is being dragged away
function underHide() {
  if (UNDER) {
    UNDER.remove();
    UNDER = null;
  }
}
if (window.MutationObserver)
  new MutationObserver(() => {
    const pg = $("#page"),
      m = /translateX\(([\d.]+)px\)/.exec(pg.style.transform || ""),
      prev = STACK[STACK.length - 1],
      kept = n7ok(prev) && prev._dom;
    if (!m || !PAGE || !prev || !(kept || prev.__snap)) return underHide();
    if (!UNDER && kept) {
      UNDER = kept.h;
      pg.after(UNDER);
      UNDER.scrollTop = kept.y;
    } // the kept page itself where there is one
    if (!UNDER) {
      UNDER = document.createElement("div");
      UNDER.className = "scr pg-under";
      UNDER.setAttribute("aria-hidden", "true");
      UNDER.dataset.c = prev.__snap.c;
      UNDER.innerHTML = prev.__snap.h.replace(/\sid="[^"]*"/g, "");
      pg.parentNode.insertBefore(UNDER, pg);
      UNDER.scrollTop = prev.__snap.y;
    }
    const x = Math.min(1, +m[1] / (pg.clientWidth || innerWidth));
    UNDER.style.transform = "translateX(" + -28 * (1 - x) + "%)";
    UNDER.style.setProperty("--dim", String(0.38 * (1 - x)));
  }).observe($("#page"), { attributes: true, attributeFilter: ["style"] });

// test aid: ?slowmo plays the open and close moves slowly, to check them frame by frame
if (/slowmo/.test(location.search)) {
  const _an = Element.prototype.animate;
  Element.prototype.animate = function () {
    const a = _an.apply(this, arguments);
    try {
      a.playbackRate = 0.12;
    } catch (_) {}
    return a;
  };
}

// ---------- What a tap does ----------
ACT.tab = el => {
  const t = el.dataset.tab;
  if (E6) {
    if (t === TAB) return E6.s.scrollTo({ top: 0, behavior: n6still() ? "auto" : "smooth" });
    ACT.e6done();
  } // edit mode is open SCROLL[TAB] = $("#main").scrollTop; if (t === TAB) { $("#main").scrollTo({ top: 0, behavior: "smooth" }); return; }
  const bs = tabBtns(),
    from = bs.findIndex(b => b.classList.contains("on")),
    to = bs.indexOf(el),
    cen = b => b.offsetLeft + b.offsetWidth / 2;
  TAB = t;
  if (!el._glass) haptic();
  $$("#tabs [data-tab]").forEach(b => b.classList.toggle("on", b.dataset.tab === TAB));
  const fade = () => {
    TABSW = true;
    try {
      render();
    } finally {
      TABSW = false;
    }
  };
  if (el._glass) {
    fade();
    return;
  }
  if (to >= 0 && lgOk()) {
    LG.run = true;
    LG.rid = (LG.rid || 0) + 1;
    lgMsg({ t: "fly", from: from >= 0 ? from : to, to, id: LG.rid });
    fade();
    return;
  }
  tabsPill();
  requestAnimationFrame(() => setTimeout(fade, 0));
};
document.addEventListener("click", e => {
  const el = e.target.closest("[data-a]");
  if (!el) return;
  const f = ACT[el.dataset.a];
  if (f) {
    e.preventDefault();
    f(el, e);
  }
});

// the app code now loads after the page itself, so this may run after DOMContentLoaded
(fn => (document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", fn) : fn()))(() => {
  $("#importIn").addEventListener("change", async e => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      const n = await importExport(JSON.parse(await f.text()));
      toast(n + " entries loaded");
      render();
    } catch (er) {
      toast(er.message || "Could not read that file");
    }
    e.target.value = "";
  });
});
