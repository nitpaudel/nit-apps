// Sheets: the panels that slide up from the bottom. openSheet(title, sub, html, options) and closeSheet.

let SHEET = null;

// Opens the sheet. opts: name (what SHEET says is open), tall, ios (Apple look), titleHtml, right (buttons on the right),
// keep (keep the scroll spot), bottom (open at the end: calendars open on the month you are in)
function openSheet(title, sub, html, opts) {
  opts = opts || {};
  const sh = $("#sheet"),
    body = $(".sbody", sh),
    name = opts.name || title,
    wasOpen = sh.classList.contains("on"),
    goingBack = SHBACK;
  html = n6sheetTone(html);
  document.body.classList.toggle("pzgray", name === "iwpause");
  sh.classList.toggle("pz", name === "iwpause");
  // a sheet opened from a sheet: remember the one before, for the back arrow
  if (!goingBack && wasOpen && SHCUR && SHEET && name !== SHEET) SHSTK.push(SHCUR);
  if (!wasOpen) SHSTK = [];
  SHCUR = [title, sub, html, opts];
  SHEET = name;

  sh.classList.toggle("tall", !!opts.tall);
  sh.classList.toggle("ios", !!opts.ios);
  if (opts.titleHtml) $(".shd h3", sh).innerHTML = opts.titleHtml;
  else $(".shd h3", sh).textContent = title;
  $(".shd p", sh).textContent = sub || "";
  $(".shd p", sh).hidden = !sub;
  $(".shd .shr", sh).innerHTML = opts.right || "";
  body.innerHTML = html;
  if (!opts.keep) body.scrollTop = 0;
  sh.style.transform = "";
  $("#scrim").classList.add("on");
  sh.classList.add("on");
  if (opts.bottom) body.scrollTop = body.scrollHeight;
  ringAnim(body);

  sh.classList.toggle("lst", name === "iwlist" && !goingBack && !wasOpen);
  if (name === "iwlist") $$("#sheet .iw-lr").forEach((b, k) => b.style.setProperty("--k", k));
  // big lists: let the sheet slide up first, then the rows ease in
  if (!wasOpen && !goingBack && opts.tall) {
    sh.classList.remove("rise");
    void sh.offsetWidth;
    sh.classList.add("rise");
    $$(".sbody .iw-lr, .sbody .xp-r", sh)
      .slice(0, 14)
      .forEach((b, k) => b.style.setProperty("--k", k));
  }
  if (name === "iwdel") sh.classList.add("pz", "pzd");
  else sh.classList.remove("pzd");
  sh.classList.toggle("ntn", name === "note");
  sh.dataset.n = opts.name || "";
  sh.classList.toggle("stk", SHSTK.length > 0 && opts.name !== "sspick"); // the back arrow; Superset has none
  sh.classList.toggle("mid", IWMID.includes(name));
}
function closeSheet() {
  $("#sheet").classList.remove("mid");
  document.body.classList.remove("pzgray");
  SHSTK = [];
  SHCUR = null;
  N4WQ = null;
  SHEET = null;
  if (GP) gpClose();
  $("#sheet").classList.remove("on");
  $("#scrim").classList.remove("on");
  $("#sheet").style.transform = "";
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
}
(function sheetDrag() {
  let y0 = null,
    dy = 0;
  document.addEventListener(
    "touchstart",
    e => {
      if (!e.target.closest(".grab,.shd") || !$("#sheet").classList.contains("on")) return;
      y0 = e.touches[0].clientY;
      dy = 0;
      $("#sheet").style.transition = "none";
    },
    { passive: true }
  );
  document.addEventListener(
    "touchmove",
    e => {
      if (y0 == null) return;
      dy = Math.max(0, e.touches[0].clientY - y0);
      $("#sheet").style.transform = "translateY(" + dy + "px)";
    },
    { passive: true }
  );
  document.addEventListener("touchend", () => {
    if (y0 == null) return;
    y0 = null;
    const sh = $("#sheet");
    sh.style.transition = "";
    if (dy > 110) closeSheet();
    else sh.style.transform = "";
  });
})();

// Sheets: a back arrow instead of X; back goes to the sheet you came from
let SHSTK = [],
  SHCUR = null,
  SHBACK = false;
ACT.closeSheet = () => closeSheet();
ACT.sheetBack = () => {
  const p = SHSTK.pop();
  if (!p) return closeSheet();
  SHBACK = true;
  try {
    openSheet.apply(null, p);
  } finally {
    SHBACK = false;
  }
  haptic();
};
(() => {
  const b = document.querySelector("#sheet .shd .ib");
  if (b) {
    b.dataset.a = "sheetBack";
    b.setAttribute("aria-label", "Back");
    b.innerHTML = ICON.back;
  }
})(); // the arrow in the sheet header
function closeDialog() {
  $("#dlg").classList.remove("on");
}
ACT.closeDialog = closeDialog;
