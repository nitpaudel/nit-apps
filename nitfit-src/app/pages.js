// Drawing. render() draws the open tab, renderPage() the page on top of it, openPage({ kind }) slides a page in and ACT.pageBack
// goes back. Every page is drawn as one string of HTML.

// pages that register themselves: PAGE_VIEWS[kind] gives the HTML (Settings, one week, one month and more)
const PAGE_VIEWS = {};

function blurAll() {
  const a = document.activeElement;
  if (a && a !== document.body && a.blur && !(a.closest && a.closest("#sheet"))) a.blur();
}

// every tab used to be built again, with all its pictures, on every tap.
// Now each tab keeps its own screen ("pane"). The one you see is #main, the others wait, already built. A tap only swaps them.
// drawGeneration goes up when something may have changed; a pane of an older drawGeneration is built again, quietly, once the finger has been off for a moment.
const tabPanes = {};
let drawGeneration = 1,
  tabSwitching = false,
  paneWarmTimer = 0,
  lastTouch = 0;
["touchstart", "touchmove", "touchend"].forEach(k =>
  document.addEventListener(
    k,
    () => {
      lastTouch = Date.now();
    },
    { passive: true }
  )
);
const paneIsFresh = p => !!p && p.__gen === drawGeneration && p.__ev === EV.length && p.__day === today();
function paneFor(t) {
  let p = tabPanes[t];
  if (!p) {
    p = document.createElement("div");
    p.className = "scr tpane tpark";
    p.__tab = t;
    tabPanes[t] = p;
    $("#main").after(p);
    foldOnScroll(p);
  }
  return p;
}
function paneShow(t) {
  const cur = $("#main"),
    old = cur.__tab;
  if (old === t) return cur;
  if (!old) {
    cur.__tab = t;
    tabPanes[t] = cur;
    cur.classList.add("tpane");
    return cur;
  }
  const p = paneFor(t);
  cur.__y = cur.scrollTop;
  cur.id = "";
  cur.classList.add("tpark");
  p.id = "main";
  p.classList.remove("tpark");
  if (p.__y != null) p.scrollTop = p.__y;
  return p;
}
const paneHTML = t => (t === "dashboard" ? dashboardHtml() : t === "workout" ? workoutTabHtml() : healthTabHtml());
function paneFill(p, t) {
  p.innerHTML = paneHTML(t);
  p.dataset.tab = t;
  p.__gen = drawGeneration;
  p.__ev = EV.length;
  p.__day = today();
}
function paneWarm() {
  // build the tabs he is not looking at, one at a time, only when nothing is going on
  clearTimeout(paneWarmTimer);
  paneWarmTimer = setTimeout(function go() {
    if (document.hidden || Date.now() - lastTouch < 700 || openSheetName || tabGlass.run || document.body.classList.contains("ringing")) {
      paneWarmTimer = setTimeout(go, 500);
      return;
    }
    const t = ["workout", "levels", "dashboard"].find(x => x !== TAB && !paneIsFresh(tabPanes[x]) && !(tabPanes[x] || {}).__bad);
    if (!t) return;
    if (t === "levels" && readyHealth()) return void (paneWarmTimer = setTimeout(go, 120));
    const now = TAB,
      cur = $("#main"),
      p = paneFor(t);
    try {
      cur.id = "";
      p.id = "main";
      TAB = t;
      paneFill(p, t);
    } catch (e) {
      console.error(e);
      p.__gen = drawGeneration;
      p.__ev = -1;
      p.__bad = 1;
    } finally {
      TAB = now;
      p.id = "";
      cur.id = "main";
    }
    paneWarmTimer = setTimeout(go, 350);
  }, 900);
}

// Draws the tab that is open, then the page over it
function render() {
  if (!tabSwitching) drawGeneration++;
  homeStillSame = !PAGE || LOOK_ONLY_PAGES.test(PAGE.kind);
  blurAll();
  if (numberPad && !openSheetName) closeNumberPad();
  if (!isStandalone() && !/dev/.test(location.search)) {
    $("#main").innerHTML = installPageHtml();
    $("#tabs").hidden = true;
    return;
  }
  const m = paneShow(TAB),
    keep = m.dataset.tab === TAB ? m.scrollTop : tabScroll[TAB] || 0,
    ok = tabSwitching && paneIsFresh(m);
  if (ok) moveAgain(m);
  else {
    paneFill(m, TAB);
    m.scrollTop = keep;
    startMoving(m);
  }
  colorTheDay();
  m.__sc = null;
  watchScrollEdge(m);
  paneWarm();
  lastScrollY = m.scrollTop;
  scrollTravel = 0;
  foldLockedUntil = Date.now() + 400;
  if (keep < 40) document.body.classList.remove("tsmall");
  $$("#tabs [data-tab]").forEach(b => b.classList.toggle("on", b.dataset.tab === TAB));
  placeTabPill();
  renderPage();
  syncFoldedTab();
  if (TAB === "dashboard") warmCardPictures();
}

// Draws the page over the tabs (PAGE), or takes it away when PAGE is null
function renderPage(keepScroll) {
  if (PAGE && PAGE.kind === "log" && !activeSession()) {
    PAGE = null;
    pageStack = [];
  } // the workout is over
  renderCount++;
  drawStill = !!keepScroll; // a page that opens grows its graph, one that is only drawn again where it stands does not
  if (pageOnSheet && pageOnSheet !== (pageStack[0] || PAGE)) closeProfile(); // the page over the profile sheet is gone without a Back: a workout started
  if (!PAGE && keepScroll && profileViews && profileViews[profileViews.length - 1] === "menu") afterSwitch(() => drawProfile(0)); // his settings stand on it
  const pg = $("#page"),
    y = pg.scrollTop,
    K = PAGE && PAGE.kind;
  blurAll();
  colorTheDay();
  if (setPad && K !== "log") {
    setPad = null;
    document.body.classList.remove("kpon");
    $("#kp").classList.remove("on");
  }
  document.body.classList.toggle("pageon", !!PAGE);
  pg.classList.toggle("on", !!PAGE);
  $("#tabs").hidden = !!PAGE;
  if (PAGE) {
    pg.innerHTML = K.startsWith("n4")
      ? homePageHtml(K)
      : K === "preview"
        ? dayPreviewHtml(PAGE.dayKey)
        : K === "log"
          ? workoutHtml()
          : K === "muscle"
            ? musclePageHtml(PAGE.m)
            : K === "wsum"
              ? workoutPageHtml(PAGE.id, true)
              : K === "wlog"
                ? workoutPageHtml(PAGE.id)
                : "";
    pg.dataset.c = K === "muscle" ? "bd" : "";
  }
  drawStill = false;
  drawMiniPlayer();
  if (PAGE) {
    bindPlainSwitch(pg);
    $$(".gsw", pg).forEach(b => placeThumb(b, null, true));
    if (!keepScroll) startMoving(pg);
    watchScrollEdge(pg);
    if (keepScroll) pg.scrollTop = y;
    if (K === "log" && setOn("keepAlive")) wakeOn();
    if (K === "log") {
      warmTabUnderWorkout();
      warmFinishBody(activeSession());
    }
    if (K === "n4weighin") {
      PAGE.wv = null;
      updateWeighInTop();
      mountWeighIn();
    }
    if (K === "wsum") pg.scrollTop = 0;
    if (K === "wlog" || K === "wsum") {
      updateWorkoutNav();
      if (K === "wsum") drawFinishBody(PAGE.id, 0);
      drawTrumpFinish(PAGE.id);
    }
  } else {
    if (!workoutFalling) pg.classList.remove("vup");
    uncoverTab();
  }
  moveBarOutside();
  requestAnimationFrame(layStacks);
  runBarClock();
  pauseHiddenSky();
}

// going back to a tab nothing has changed on shows it as it stood, not a new drawing of it (that was the heavy "back": every ring and
// bar rose again, and all the other tabs were built again too). Only after pages that just show things; settings, plans and the like draw it new.
const LOOK_ONLY_PAGES = /^n4(score|sets|ex|workouts|mon|scale|wgrp|m_\w+|b_\w+|h_.+)$|^w(log|sum)$/;
let homeStillSame = true;
const homeUnchanged = () => {
  const ok = homeStillSame && paneIsFresh($("#main")) && $("#main").dataset.tab === TAB;
  homeStillSame = true;
  return ok;
};

// Opens a page over the one that is open. p: { kind, ...what it shows }
function openPage(p) {
  const from = PAGE,
    pg = $("#page");
  if (!from && profileViews) sheetUnderPage(p);
  if (from && KEPT_PAGES.test(from.kind)) {
    from._dom = putPageAside(pg);
    from._y = from._dom.y;
  } // keep the page as it stands, so back is instant
  else if (from) from.__snap = { h: pg.innerHTML, y: pg.scrollTop, c: pg.dataset.c || "" }; // a picture of it for the swipe back
  toneWhenOpening(p);
  if (/^n4h_/.test(p.kind || "") && graphStates[p.kind]) graphStates[p.kind].avg = false;
  if (!LOOK_ONLY_PAGES.test(p.kind)) homeStillSame = false;
  if (from) pageStack.push(from);
  else {
    tabScroll[TAB] = $("#main").scrollTop;
    pg.__slideAt = Date.now();
    setTimeout(coverTab, 450); // once the page covers it
  }
  PAGE = p;
  closeSheet();
  pg.scrollTop = 0;
  renderPage();
}
ACT.pageBack = () => {
  const pg = $("#page");
  hidePageUnderneath();
  if (PAGE && PAGE._r0 && graphStates[PAGE.kind]) graphStates[PAGE.kind].r = PAGE._r0; // a page that was opened for one day goes back to its own range
  const usable = isKeptPage(pageStack[pageStack.length - 1]);
  PAGE = pageStack.pop() || null;
  const toSheet = !PAGE && pageOnSheet;
  if (toSheet) backToSheet();
  pg.scrollTop = 0;
  const kept = PAGE && PAGE._dom;
  if (kept) PAGE._dom = null;
  if (usable) putPageBack(kept);
  else {
    if (kept) kept.h.remove();
    renderPage();
  }
  if (!PAGE && !homeUnchanged()) {
    const draw = () => {
      if (PAGE) return void (homeStillSame = false); // already on the next page, so later
      const y = $("#main").scrollTop;
      render();
      $("#main").scrollTop = y;
    };
    toSheet ? setTimeout(draw, 440) : draw(); // under the sheet it can wait until the page has slid away
  }
  if (PAGE && PAGE._y && /^n4(sets|ex|workouts|mon|scale|wgrp|m_\w+)$/.test(PAGE.kind)) {
    pg.querySelectorAll(".n4-list").forEach(l => {
      l.style.contentVisibility = "visible";
    });
    pg.scrollTop = PAGE._y;
  }
  if (usable) {
    pg.scrollTop = kept.y;
    if (/^n4h_/.test(PAGE.kind)) requestAnimationFrame(layStacks);
  }
};
function installPageHtml() {
  return (
    '<div class="head"><div class="title">NitFit</div></div><div class="body-pad"><div class="card" style="padding:18px;margin-top:16px"><b>Open NitFit from its own icon.</b>' +
    '<ol class="ol" style="margin-top:10px"><li>Tap <b>Share</b> at the bottom of Safari.</li><li>Tap <b>Add to Home Screen</b>, then <b>Add</b>.</li><li>Open <b>NitFit</b> from the new icon.</li></ol></div></div>'
  );
}

// The rings of Training score and Health, the bars and the lines of a graph are CSS animations. A tab or a page comes in with all of them at
// zero (the class "waits", in styles/score-page.css, health.css, dashboard.css and graphs.css) and they start as soon as the pictures
// follow each other evenly, mostly after three of them
// (0.05 s): the heavy first one is behind us then, and not one step of the move is lost. While they run, body.ringing keeps heavy work away
let ringTimer = 0;
function startMoving(el) {
  el.classList.add("waits");
  el.classList.remove("zero");
  if (el.querySelector("svg.dsv[data-f], .h-ring, .n4-bars, .n4-wkw")) {
    document.body.classList.add("ringing");
    clearTimeout(ringTimer);
    ringTimer = setTimeout(() => document.body.classList.remove("ringing"), 1100);
  }
  let first = 0,
    last = 0,
    even = 0;
  const look = now => {
    first = first || now;
    even = last && now - last < 40 ? even + 1 : 0;
    last = now;
    if (even < 2 && now - first < 500) return requestAnimationFrame(look);
    if (el.id === "main" && tabIsCovered) return; // a page lies over it by now
    el.classList.remove("waits");
  };
  requestAnimationFrame(look);
}
// They move again each time he comes to a tab, from another tab or from a page
function moveAgain(tab) {
  tab.querySelectorAll(".n4-wkw.n4-still").forEach(e => e.classList.remove("n4-still"));
  tab.querySelectorAll("[data-hp].still").forEach(e => e.classList.remove("still"));
  tab.classList.add("zero");
  void tab.offsetWidth; // the browser has to see them without a move first, or it goes on with the old one
  startMoving(tab);
}
// under a page that lies over it, the tab waits with everything at zero, so it can grow as he comes back
let tabIsCovered = false;
const coverTab = () => {
  if (!PAGE || PAGE.kind === "log" || pageOnSheet) return;
  tabIsCovered = true;
  $("#main").classList.add("zero");
};
const uncoverTab = () => {
  if (!tabIsCovered) return;
  tabIsCovered = false;
  moveAgain($("#main"));
};

// the soft fade at the top belongs to scrolling, not to sitting still
function watchScrollEdge(el) {
  if (el.__edge) return updateScrollEdge(el);
  el.__edge = 1;
  el.addEventListener("scroll", () => updateScrollEdge(el), { passive: true });
  updateScrollEdge(el);
}
function updateScrollEdge(el) {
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
const KEPT_PAGES = /^n4(score|sets|ex|workouts|mon|scale|wgrp|steps|sleep|m_\w+|b_\w+|h_.+)$|^w(log|sum)$/;
const isKeptPage = p => !!(p && p._dom && p._dom.ev === EV.length && p._dom.gen === drawGeneration && p._dom.day === today());
function putPageAside(pg) {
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
  pg.querySelectorAll(".n4-ch, .n4-wkw, .n4-eb, svg.dsv").forEach(e => e.classList.add("n4-still")); // moving a node would start its animation again
  while (pg.firstChild) h.appendChild(pg.firstChild);
  return { h, y, ev: EV.length, gen: drawGeneration, day: today() };
}
function putPageBack(D) {
  // and the way back
  const pg = $("#page");
  pg.textContent = "";
  while (D.h.firstChild) pg.appendChild(D.h.firstChild);
  D.h.remove();
  pg.dataset.c = D.h.dataset.c;
  watchScrollEdge(pg);
  pauseHiddenSky();
}

// ---------- Swipe back from the left edge: the page underneath shows while the finger moves ----------
// Back swipe: the page you came from shows behind the one you drag away
let pageUnderneath = null; // the page behind the one that is being dragged away
function hidePageUnderneath() {
  if (pageUnderneath) {
    pageUnderneath.remove();
    pageUnderneath = null;
  }
}
if (window.MutationObserver)
  new MutationObserver(() => {
    const pg = $("#page"),
      m = /translateX\(([\d.]+)px\)/.exec(pg.style.transform || ""),
      prev = pageStack[pageStack.length - 1],
      kept = isKeptPage(prev) && prev._dom;
    if (pageOnSheet && !prev) return sheetFollows(m ? Math.max(0, 1 - +m[1] / (pg.clientWidth || innerWidth)) : 1, pg.style.transition);
    if (!m || !PAGE || !prev || !(kept || prev.__snap)) return hidePageUnderneath();
    if (!pageUnderneath && kept) {
      pageUnderneath = kept.h;
      pg.after(pageUnderneath);
      pageUnderneath.scrollTop = kept.y;
    } // the kept page itself where there is one
    if (!pageUnderneath) {
      pageUnderneath = document.createElement("div");
      pageUnderneath.className = "scr pg-under";
      pageUnderneath.setAttribute("aria-hidden", "true");
      pageUnderneath.dataset.c = prev.__snap.c;
      pageUnderneath.innerHTML = prev.__snap.h.replace(/\sid="[^"]*"/g, "");
      pg.parentNode.insertBefore(pageUnderneath, pg);
      pageUnderneath.scrollTop = prev.__snap.y;
    }
    const x = Math.min(1, +m[1] / (pg.clientWidth || innerWidth));
    pageUnderneath.style.transform = "translateX(" + -28 * (1 - x) + "%)";
    pageUnderneath.style.setProperty("--dim", String(0.38 * (1 - x)));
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
  if (editing) {
    if (t === TAB) return editing.s.scrollTo({ top: 0, behavior: "smooth" });
    if (t !== "workout") return carryEditMode(t, then => changeTab(el, then)); // from Home to Summary and back it stays on
    ACT.e6done();
  } // edit mode is open
  tabScroll[TAB] = $("#main").scrollTop;
  if (t === TAB) {
    $("#main").scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  changeTab(el);
};
// then: what comes right after the new page is drawn
function changeTab(el, then) {
  const t = el.dataset.tab,
    bs = tabButtons(),
    from = bs.findIndex(b => b.classList.contains("on")),
    to = bs.indexOf(el),
    cen = b => b.offsetLeft + b.offsetWidth / 2;
  TAB = t;
  if (!el._glass) haptic();
  $$("#tabs [data-tab]").forEach(b => b.classList.toggle("on", b.dataset.tab === TAB));
  const fade = () => {
    tabSwitching = true;
    try {
      render();
    } finally {
      tabSwitching = false;
    }
    if (then) then();
  };
  if (el._glass) {
    fade();
    return;
  }
  if (to >= 0 && tabGlassInPlace()) {
    tabGlass.run = true;
    tabGlass.rid = (tabGlass.rid || 0) + 1;
    tellTabGlass({ t: "fly", from: from >= 0 ? from : to, to, id: tabGlass.rid });
    landTabGlass();
    fade();
    return;
  }
  placeTabPill();
  requestAnimationFrame(() => setTimeout(fade, 0));
}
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
