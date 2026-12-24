// =====================================================================================
// stack.js (15.52, Nit, 24 Dec 2026): going back shows the page you left, itself, not a new drawing of it.
// Why the muscle pictures blinked: every "back" threw the list away and built it again. New <img> tags with decoding="async" stay
// empty until their picture is unpacked again, so for a moment all of them were black at once. Now the list is only put aside when you
// open something from it and put back as it was, at the same spot, with its pictures. While your finger pulls a page away, that same
// list stands under it (iw.js, "back swipe"; before, that was a third drawing). If something was logged in between, the page is drawn new, as before.
// =====================================================================================
const N7KEEP = /^n4(score|sets|ex|workouts|mon|scale|wgrp|lats|sdelts|steps|sleep|m_\w+|h_.+)$|^wlog$/;
const n7ok = p => !!(p && p._dom && p._dom.ev === EV.length && p._dom.gen === PGEN && p._dom.day === today());
function n7away(pg) {   // the page's own nodes, moved into a layer that looks just like #page
  const h = document.createElement("div"); h.id = "page"; h.className = "scr on pg-under"; h.dataset.c = pg.dataset.c || ""; h.setAttribute("aria-hidden", "true"); h.style.cssText = "z-index:29;box-shadow:none;transition:none";
  const y = pg.scrollTop; pg.querySelectorAll(".n4-list").forEach(l => { l.style.contentVisibility = "visible"; });   // real heights, so it stands at the same spot
  while (pg.firstChild) h.appendChild(pg.firstChild); return { h, y, ev: EV.length, gen: PGEN, day: today() };
}
function n7putBack(D) {   // and the way back
  const pg = $("#page"); pg.textContent = ""; while (D.h.firstChild) pg.appendChild(D.h.firstChild);
  D.h.remove(); pg.dataset.c = D.h.dataset.c; edgeBind(pg); n6wpause();
}
// the pictures of the pages you may open next are unpacked while nothing is going on, and kept
const N7PICS = {}; function n7pic(u) { if (N7PICS[u]) return; const im = N7PICS[u] = new Image(); im.src = u; if (im.decode) im.decode().catch(() => {}); }
setTimeout(() => { try { ["pictures/cards/lats-large.webp", "pictures/cards/sidedelts-large.webp"].forEach(n7pic); [...new Set(Object.values(S.sets).slice(-1200).map(x => x.exId))].slice(0, 90).forEach(id => n7pic(exThumbSrc(id))); } catch (e) { console.error(e); } }, 1800);
