// Small things every file uses. $ finds one element, $$ finds all. ACT holds what a tap does: a tap on data-a="name" runs
// ACT.name(element). TAB and PAGE say what is open.

// NitFit screens: Dashboard, Workout, Levels, More, plus the workout preview
// and the logging screen. Bottom sheets for everything else.
const $ = (s, el) => (el || document).querySelector(s);
const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
const ACT = {};
let TAB = "dashboard", PAGE = null, LOGI = null;
const SCROLL = {}, WARM = {}, PENDRIR = {}, DRAFT = {};
let STACK = [], INFOTAB = "Instructions", INFO_ID = null, TED = null, ENTRY_D = null;
const CALM2 = {};
const setOn = (k, def) => { const v = S.settings[k]; return v == null ? (def == null ? true : def) : v !== false; };
const numIn = v => { if (v == null) return null; const n = parseFloat(String(v).replace(",", ".")); return isFinite(n) ? n : null; };
const fmtKg = k => (Math.round(k * 100) / 100).toString();
const fmtClock = ms => { const t = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60; return h + ":" + pad2(m) + ":" + pad2(t % 60); };
const isStandalone = () => navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
function n4fmt(v) { if (v == null) return ""; const p = (Math.round(v * 10) / 10).toString().split("."); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ","); return p.join("."); }

// 14.2: the Training score page works for any day, like Apple Fitness's day page:
// week strip of rings, swipe, a month ring calendar and a Share button.
// Dummy numbers come from N4DAY (one record per day, made by build_dash4.py).
const N4MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const N4WD = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const n4dt = s => { const p = s.split("-").map(Number); return new Date(p[0], p[1] - 1, p[2]); };
const n4iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const n4add = (s, n) => { const d = n4dt(s); d.setDate(d.getDate() + n); return n4iso(d); };

// 14.9: weeks start on Sunday (Nit, 14 Dec); Settings > Week starts on can make it Monday
const n4wsd = () => { try { return S.settings.n4 && S.settings.n4.wkStart === "mon" ? 1 : 0; } catch (_) { return 0; } };
const n4wl = () => n4wsd() ? "MTWTFSS" : "SMTWTFS";
const n4mon0 = s => { const d = n4dt(s); d.setDate(d.getDate() - ((d.getDay() + 7 - n4wsd()) % 7)); return n4iso(d); };   // first day of that week
const dShort = d => +d.slice(8) + " " + MONTHS_LONG[+d.slice(5, 7) - 1].slice(0, 3);

// ===== 15.11 =====
// No pop-up messages anywhere in the app
function toast() {}
