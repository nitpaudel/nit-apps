// Small things every file uses. $ finds one element, $$ finds all. ACT holds what a tap does: a tap on data-a="name" runs
// ACT.name(element). TAB and PAGE say what is open.

const $ = (s, el) => (el || document).querySelector(s);
const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
const ACT = {};
let TAB = "dashboard",
  PAGE = null,
  openExercise = null;
const tabScroll = {},
  warmTicks = {},
  pendingRir = {},
  typedSets = {};
let pageStack = [],
  infoTab = "Instructions",
  infoExercise = null,
  targetsDraft = null,
  entryDay = null;
const shownMonth = {};
const setOn = (k, def) => {
  const v = S.settings[k];
  return v == null ? (def == null ? true : def) : v !== false;
};
const numIn = v => {
  if (v == null) return null;
  const n = parseFloat(String(v).replace(",", "."));
  return isFinite(n) ? n : null;
};
const fmtKg = k => (Math.round(k * 100) / 100).toString();
const fmtClock = ms => {
  const t = Math.max(0, Math.floor(ms / 1000)),
    h = Math.floor(t / 3600),
    m = Math.floor(t / 60) % 60;
  return h + ":" + pad2(m) + ":" + pad2(t % 60);
};
const isStandalone = () => navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
const MONTHS_LONG = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
function fmtNumber(v) {
  if (v == null) return "";
  const p = (Math.round(v * 10) / 10).toString().split(".");
  p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return p.join(".");
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const dateOf = s => {
  const p = s.split("-").map(Number);
  return new Date(p[0], p[1] - 1, p[2]);
};
const isoOf = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const shiftDay = (s, n) => {
  const d = dateOf(s);
  d.setDate(d.getDate() + n);
  return isoOf(d);
};

// weeks start on Sunday; Settings > Week starts on can make it Monday
const weekStartDay = () => {
  try {
    return S.settings.n4 && S.settings.n4.wkStart === "mon" ? 1 : 0;
  } catch (_) {
    return 0;
  }
};
const weekLetters = () => (weekStartDay() ? "MTWTFSS" : "SMTWTFS");
const weekStartOf = s => {
  const d = dateOf(s);
  d.setDate(d.getDate() - ((d.getDay() + 7 - weekStartDay()) % 7));
  return isoOf(d);
}; // first day of that week
const dShort = d => +d.slice(8) + " " + MONTHS_LONG[+d.slice(5, 7) - 1].slice(0, 3);

// There are no pop-up messages: toast() is kept as the one place where a message would go
function toast() {}
