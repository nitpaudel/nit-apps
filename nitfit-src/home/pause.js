// =====================================================================================
// pause.js (15.53, Nit, 24 Dec 2026): hold Training score = Pause Score and Change Goal, step by step like Apple's Activity Ring
// (his recording of 24 Dec, 20:32). A pause is only a setting, n4.pause = [{ a: first day, b: last day }]: the workout log is never touched.
// A paused day without a workout counts for nothing: not in the week's score, and a week with paused days never breaks the streak.
// =====================================================================================
const n7ps = () => { const p = (S.settings.n4 || {}).pause; return Array.isArray(p) ? p.filter(x => x && typeof x.a === "string" && typeof x.b === "string" && x.a <= x.b) : []; };
const n7now = () => n7ps().find(x => x.a <= N4REAL && x.b >= N4REAL) || null;                       // the pause that runs today
const n7off = d => n7ps().some(x => x.a <= d && x.b >= d) && !((N4DAY[d] || {}).s > 0);              // a day that counts for nothing
const n7wkoff = s => n7ps().some(x => x.a <= n4add(s, 6) && x.b >= s);                              // a week with a paused day in it
const n7back = p => n4add(p.b, 1);                                                                  // the day it goes on again
const n7day = d => { const x = n4dt(d); return x.getDate() + " " + N4MON[x.getMonth()]; };
const n7gray = (size, w) => '<svg class="dsv n4-k-score n7-gr" width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + " " + size + '"><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + (size - w) / 2 + '" fill="none" stroke="var(--c)" stroke-width="' + w + '"/></svg>';
function n7set(list) { n4save({ pause: list.slice(-24) }); W5D = null; }
{ const _sc = n4scoreCard; n4scoreCard = function (h) { const p = n7now(); if (!p) return _sc.apply(this, arguments); const one = p.b === N4REAL;
  return h.replace(/<svg class="dsv[\s\S]*?<\/svg>/, n7gray(108, 21)).replace(/<div class="n4-rm">[\s\S]*?<\/div>/, '<div class="n4-rm n7-pz"><span>' + (one ? "Paused" : "Paused until") + "</span><b>" + (one ? "Today" : n4dtxt(n7back(p))) + "</b></div>"); }; }

// ---------- the sheet ----------
const N7I = {
  pause: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="12" cy="12" r="8.2"/><path d="M10 8.9v6.2M14 8.9v6.2" stroke-width="1.7"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><circle cx="12" cy="12" r="8.2"/><path d="M10.4 8.9l4.8 3.1-4.8 3.1z" fill="currentColor" stroke-width="1"/></svg>',
  goal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="8" stroke-width="2.2" stroke-dasharray="9.2 3.37" transform="rotate(-68 12 12)"/><path d="M8.3 12h2.6M13.2 12h2.6M14.5 10.7v2.6" stroke-width="1.3"/></svg>',
};
function n7sheet(html, cls) {
  if (A6) return null; const root = document.createElement("div"); root.id = "e6a"; root.className = "e7-ps"; A6 = { root, rep: "score", ps: 1 };
  root.innerHTML = '<div class="e6-dm" data-a="e6ax"></div><div class="n4 e6-p ' + (cls || "") + '"><div class="e6-d">' + html + '</div><button class="e6-gl e6-cl" data-a="e6ax" aria-label="Close">' + N6I.x + "</button></div>";
  document.body.appendChild(root); A6.d = $(".e6-d", root); a6touch($(".e6-p", root)); void root.offsetHeight;
  requestAnimationFrame(() => requestAnimationFrame(() => { if (A6 && A6.root === root) { root.classList.add("on"); document.body.classList.add("e6dim"); } })); return root;
}
const n7dt = (t, p) => '<div class="e6-dt"><b>' + t + "</b><p>" + p + "</p></div>";
function n7pauseSheet() {
  const T = N4REAL; let wk = n4add(n4mon0(T), 7); if (wk === n4add(T, 1)) wk = n4add(wk, 7);
  let mo = n4dt(T); mo = n4iso(new Date(mo.getFullYear(), mo.getMonth() + 1, 1)); if (mo === n4add(T, 1)) { const x = n4dt(mo); mo = n4iso(new Date(x.getFullYear(), x.getMonth() + 1, 1)); }
  const b = (t, d) => '<button class="n7-b" data-a="n7pz" data-d="' + d + '">' + t + "</button>", next = n4dt(wk) - n4dt(T) > 7.5 * 864e5 ? "next " : "";
  n7sheet(n7dt("Pause Training Score", "Rest without losing anything. Your streak stays, and paused days don't count.") + '<div class="n7-big">' + n4dial(209, 42, 1, "n4-k-score", true, true) + '</div><div class="n7-bs">'
    + b("For Today", T) + b("Until " + next + N4WD[n4dt(wk).getDay()], n4add(wk, -1)) + b("Until " + N4MON[n4dt(mo).getMonth()], n4add(mo, -1)) + '<button class="n7-b" data-a="n7cust">Custom</button></div>');
  setTimeout(() => { const g = A6 && A6.ps && $(".n7-big", A6.root); if (g) g.classList.add("off"); }, 260);   // the ring goes gray while the sheet comes up
}
function n7pauseTo(last) {
  const L = n7ps().filter(x => x.b < N4REAL || x.a > N4REAL); a6close(() => { n7set(L.concat({ a: N4REAL, b: last })); n7draw(); });
}
// Home drawn again without a jump: only the score card changes, softly
function n7draw() { n6quiet(render); const e = $('#main .n4-dg > [data-cid="score"] .n4-rw'); if (e && e.animate && !n6still()) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, easing: "ease-out" }); }
ACT.n7pz = el => { haptic(); n7pauseTo(el.dataset.d); };
ACT.n7resume = () => { const y = n4add(N4REAL, -1); haptic(); e6hEnd(() => { n7set(n7ps().map(x => x.a <= N4REAL && x.b >= N4REAL ? { a: x.a, b: y } : x).filter(x => x.a <= x.b)); n7draw(); }); };
// Custom Duration: a wheel from 1 to 90 days
let N7W = 1;
ACT.n7cust = () => {
  if (!A6 || A6.cu) return; haptic(); const p = $(".e6-p", A6.root), v = document.createElement("div"); v.className = "e7-cu"; N7W = 1;
  v.innerHTML = '<b class="n7-ct">Custom Duration</b><button class="e6-gl n7-bk" data-a="n7cb" aria-label="Back">' + N6I.back + '</button><button class="e6-gl n7-ok" data-a="n7cok" aria-label="Done">' + N6I.tick + '</button><div class="n7-wl"><i></i><div class="n7-ws"><u></u>' + [...Array(90)].map((_, i) => "<span>" + lvPl(i + 1, "day") + "</span>").join("") + '<u></u></div></div><p class="n7-w1"></p><p class="n7-w2">You can pause for up to 90 days and resume at any time.</p>';
  p.appendChild(v); A6.cu = v; const s = $(".n7-ws", v), sp = $$("span", s);
  const draw = () => { const y = s.scrollTop, m = Math.round(y / 30); for (let i = Math.max(0, m - 7); i <= Math.min(89, m + 7); i++) { const o = i * 30 - y, f = Math.max(-1.55, Math.min(1.55, o / 92)), e = sp[i]; e.style.transform = "translateY(" + (92 * Math.sin(f) - o).toFixed(1) + "px) rotateX(" + (-f * 57.3).toFixed(1) + "deg)"; e.style.opacity = Math.max(0, Math.abs(o) < 15 ? 1 : .62 * Math.cos(f) + .02).toFixed(2); }
    const n = Math.max(1, Math.min(90, m + 1)); if (n !== N7W || !$(".n7-w1", v).textContent) { N7W = n; $(".n7-w1", v).textContent = "Your score will be paused starting today and will resume on " + n7day(n4add(N4REAL, n)) + "."; if (navigator.vibrate) navigator.vibrate(3); } };
  s.addEventListener("scroll", draw, { passive: true }); s.addEventListener("click", e => { const i = sp.indexOf(e.target); if (i >= 0) s.scrollTo({ top: i * 30, behavior: n6still() ? "auto" : "smooth" }); }); draw(); void v.offsetHeight; A6.root.classList.add("cu");
};
ACT.n7cb = () => { if (!A6 || !A6.cu) return; haptic(); const v = A6.cu; A6.cu = null; A6.root.classList.remove("cu"); setTimeout(() => v.remove(), 520); };
ACT.n7cok = () => { if (!A6 || !A6.cu) return; haptic(); n7pauseTo(n4add(N4REAL, N7W - 1)); };
// Change Goal: the Weekly goal in days, the same one as in Settings
let N7G = 6;
function n7goalSheet() {
  N7G = n4c().goal; n7sheet(n7dt("Weekly Goal", "How many days you want to train each week.") + '<div class="n7-go"><button class="n7-pm" data-a="n7gs" data-v="-1" aria-label="Less"><svg viewBox="0 0 44 44"><path d="M13.5 22h17"/></svg></button><p><b></b><span>days a week</span></p><button class="n7-pm" data-a="n7gs" data-v="1" aria-label="More"><svg viewBox="0 0 44 44"><path d="M13.5 22h17M22 13.5v17"/></svg></button></div><button class="e6-go" data-a="n7gok">Change Goal</button>', "e7-gl"); n7gdraw();
}
function n7gdraw() { if (!A6) return; const r = A6.root; $(".n7-go b", r).textContent = N7G; $$(".n7-pm", r).forEach(b => { b.disabled = b.dataset.v < 0 ? N7G <= 3 : N7G >= 7; }); $(".e6-go", r).disabled = N7G === n4c().goal; }
ACT.n7gs = el => { const v = Math.max(3, Math.min(7, N7G + +el.dataset.v)); if (v === N7G) return; N7G = v; haptic(); n7gdraw(); };
ACT.n7gok = () => { haptic(); const g = N7G; a6close(() => { n4save({ goal: g }); }); };
// the two rows of the menu
ACT.e6hp = () => { haptic(); e6hEnd(n7pauseSheet); };
ACT.e6hg = () => { haptic(); e6hEnd(n7goalSheet); };
