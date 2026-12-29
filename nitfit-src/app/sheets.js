// Sheets: the panels that slide up from the bottom. openSheet(title, sub, html, options) and closeSheet.

let openSheetName = null;
const GLASS_SHEETS = ["iwmenu", "iwlist", "iwpause", "iwdel"];

// Opens the sheet. opts: name (what openSheetName says is open), tall, ios (Apple look), titleHtml, right (buttons on the right),
// keep (keep the scroll spot), bottom (open at the end: calendars open on the month you are in)
function openSheet(title, sub, html, opts) {
  opts = opts || {};
  const sh = $("#sheet"),
    body = $(".sbody", sh),
    name = opts.name || title,
    wasOpen = sh.classList.contains("on"),
    goingBack = sheetGoingBack;
  html = colorSheet(html);
  document.body.classList.toggle("pzgray", name === "iwpause");
  sh.classList.toggle("gls", GLASS_SHEETS.includes(name)); // the small panes of a workout (styles/glass.css)
  document.body.classList.toggle("glson", GLASS_SHEETS.includes(name));
  // a sheet opened from a sheet: remember the one before, for the back arrow
  if (!goingBack && wasOpen && currentSheet && openSheetName && name !== openSheetName) sheetStack.push(currentSheet);
  if (!wasOpen) sheetStack = [];
  currentSheet = [title, sub, html, opts];
  openSheetName = name;

  sh.dataset.n = opts.name || "";
  sh.classList.toggle("tall", !!opts.tall);
  sh.classList.toggle("ios", !!opts.ios);
  if (opts.titleHtml) $(".shd h3", sh).innerHTML = opts.titleHtml;
  else $(".shd h3", sh).textContent = title;
  $(".shd p", sh).textContent = sub || "";
  $(".shd p", sh).hidden = !sub;
  $(".shd .shr", sh).innerHTML = opts.right || "";
  body.innerHTML = html;
  if (!opts.keep) body.scrollTop = 0;
  $$(".gsw", body).forEach(b => placeThumb(b, null, true));
  sh.style.transform = "";
  $("#scrim").classList.add("on");
  sh.classList.add("on");
  if (opts.bottom) body.scrollTop = body.scrollHeight;
  runRings(body);
  // the menu of a workout grows out of its button instead of sliding up
  if (name === "iwmenu" && !wasOpen && sh.animate)
    sh.animate(
      [
        { opacity: 0, transform: "scale(.5)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 260, easing: "cubic-bezier(.25,1.2,.4,1)" }
    );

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
  sh.classList.toggle("ntn", name === "note");
  sh.classList.toggle("stk", sheetStack.length > 0 && opts.name !== "sspick"); // the back arrow; Superset has none
  sh.classList.toggle("mid", HALF_SHEETS.includes(name));
}
function closeSheet() {
  $("#sheet").classList.remove("mid");
  document.body.classList.remove("pzgray", "glson");
  sheetStack = [];
  currentSheet = null;
  rulerSheet = null;
  openSheetName = null;
  if (numberPad) closeNumberPad();
  $("#sheet").classList.remove("on");
  $("#scrim").classList.remove("on");
  $("#sheet").style.transform = "";
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
}
(function sheetDrag() {
  let y0 = null,
    dy = 0,
    speed = 0,
    at = 0;
  document.addEventListener(
    "touchstart",
    e => {
      if (!e.target.closest(".grab,.shd,.pz-t") || !$("#sheet").classList.contains("on")) return;
      y0 = e.touches[0].clientY;
      dy = speed = 0;
      at = performance.now();
      $("#sheet").style.transition = "none";
    },
    { passive: true }
  );
  document.addEventListener(
    "touchmove",
    e => {
      if (y0 == null) return;
      const to = Math.max(0, e.touches[0].clientY - y0),
        now = performance.now();
      speed = speed * 0.4 + ((to - dy) / Math.max(4, now - at)) * 0.6; // points in a thousandth of a second
      dy = to;
      at = now;
      $("#sheet").style.transform = "translateY(" + dy + "px)";
    },
    { passive: true }
  );
  document.addEventListener("touchend", () => {
    if (y0 == null) return;
    y0 = null;
    const sh = $("#sheet");
    sh.style.transition = "";
    if (dy > 110 || (dy > 24 && speed > 0.5 && performance.now() - at < 80))
      closeSheet(); // far enough, or a quick flick
    else sh.style.transform = "";
  });
})();

// Sheets: a back arrow instead of X; back goes to the sheet you came from
let sheetStack = [],
  currentSheet = null,
  sheetGoingBack = false;
ACT.closeSheet = () => closeSheet();
ACT.sheetBack = () => {
  const p = sheetStack.pop();
  if (!p) return closeSheet();
  sheetGoingBack = true;
  try {
    openSheet.apply(null, p);
  } finally {
    sheetGoingBack = false;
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
