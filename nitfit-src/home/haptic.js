// =====================================================================================
// haptic.js (15.53, Nit, 24 Dec 2026): a light tap on everything he taps.
// An iPhone web app has no vibration of its own. It plays one only when a real finger taps a <label> that holds an <input switch>, a click
// from code stays silent on iOS 26.5 and later. So everything with data-a gets such a label, empty and see-through, over its whole size.
// How a tap runs: the finger hits the label; we hold that click back, the iPhone flips the switch in it (that plays the tap), and right after
// that the button gets its normal click. So the button works in any case, also where nothing can be felt.
// Off with Settings, Vibration (html.hpoff: the labels are out of the way). Only on phones that know the switch.
// =====================================================================================
const HPON = "switch" in HTMLInputElement.prototype || /[?&]hp=1/.test(location.search);
function hpAdd(root) {
  if (!root.querySelectorAll) return; const L = root.matches && root.matches("[data-a]") ? [root] : []; root.querySelectorAll("[data-a]").forEach(e => L.push(e));
  L.forEach(e => { const t = e.tagName; if (e.dataset.a === "n4wtype" || t === "INPUT" || t === "SELECT" || t === "TEXTAREA" || t === "LABEL" || t === "IMG" || e.namespaceURI !== "http://www.w3.org/1999/xhtml") return;
    const h = e.classList.contains("e6-c") ? e.firstElementChild || e : e, c = h.lastElementChild; if (c && c.className === "hp" || h.querySelector(":scope > .hp")) return; if (e.querySelector("input,textarea,select,[contenteditable]")) return;   // a row he types in stays a row he types in
    const l = document.createElement("label"); l.className = "hp"; l.setAttribute("aria-hidden", "true"); l.innerHTML = '<input type="checkbox" switch tabindex="-1">'; e.classList.add("hph"); h.insertBefore(l, h !== e && h.querySelector(":scope > .e6-x") || null); });   // in edit mode the minus stays on top of its card's label
}
if (HPON) {
  const de = document.documentElement, on = () => de.classList.toggle("hpoff", !!S && !setOn("vibe", true));
  new MutationObserver(M => { for (const m of M) if (m.target.nodeType === 1 && m.target.className !== "hp") { if (m.target.matches("[data-a]")) hpAdd(m.target); for (const n of m.addedNodes) if (n.nodeType === 1 && n.className !== "hp") hpAdd(n.parentElement && n.parentElement.matches("[data-a]") ? n.parentElement : n); } }).observe(document.body, { childList: true, subtree: true });
  hpAdd(document.body); on();
  { const _t = ACT.setTog; ACT.setTog = function () { const r = _t.apply(this, arguments); on(); return r; }; }
  { const _r = render; render = function () { const r = _r.apply(this, arguments); on(); return r; }; }
  window.addEventListener("click", e => {
    const t = e.target; if (!t || !t.closest) return;
    if (t.tagName === "INPUT" && t.parentNode && /^hp0?$/.test(t.parentNode.className)) { e.stopImmediatePropagation(); return; }   // the switch itself: nothing else may hear it
    if (t.className === "hp0") { e.stopImmediatePropagation(); return; }
    if (t.className !== "hp") return;
    let b = t.parentNode; e.stopImmediatePropagation(); if (!b) return;
    // a button that lies under the label of the card around it: the tap was meant for the button
    if (b.querySelector("[data-a]")) for (const x of document.elementsFromPoint(e.clientX, e.clientY)) { const q = x.closest("[data-a]"); if (q && q !== b && b.contains(q)) { b = q; break; } if (q === b && x.className !== "hp") break; } HAPTAP = Date.now();
    // a label can never answer for a place outside its own button
    { const r = b.getBoundingClientRect(), X = e.clientX, Y = e.clientY; if (e.detail && (X < r.left - 2 || X > r.right + 2 || Y < r.top - 2 || Y > r.bottom + 2)) { const q = document.elementsFromPoint(X, Y).filter(x => x.className !== "hp").map(x => x.closest("[data-a]")).find(Boolean); if (!q) return; b = q; } }
    setTimeout(() => { if (b.isConnected) b.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window, detail: e.detail || 1, clientX: e.clientX, clientY: e.clientY, screenX: e.screenX, screenY: e.screenY })); }, 0);
  }, true);
}
