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
infoTab = "How to",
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
function toast() {}
const iconLine = (d, w) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (w || 1.9) + '" stroke-linecap="round" stroke-linejoin="round">' + d + "</svg>";
const iconFilled = d => '<svg viewBox="0 0 24 24" fill="currentColor">' + d + "</svg>";
const ICON = {
pause: iconFilled('<rect x="6.2" y="4.6" width="4.1" height="14.8" rx="1.3"/><rect x="13.7" y="4.6" width="4.1" height="14.8" rx="1.3"/>'),
play: iconFilled('<path d="M7.6 5.4v13.2c0 1 1.1 1.6 1.9 1.1l10.1-6.6c.8-.5.8-1.7 0-2.2L9.5 4.3c-.8-.5-1.9.1-1.9 1.1z"/>'),
skip: iconFilled('<path d="M4.6 6.3v11.4c0 .9 1 1.4 1.7.9l8.2-5.7c.6-.4.6-1.4 0-1.8L6.3 5.4c-.7-.5-1.7 0-1.7.9z"/><rect x="16.4" y="5.3" width="3" height="13.4" rx="1.2"/>'),
close: iconLine('<path d="M6.3 6.3l11.4 11.4M17.7 6.3L6.3 17.7"/>', 2),
plus: iconLine('<path d="M12 4.8v14.4M4.8 12h14.4"/>', 2),
info: iconLine('<circle cx="12" cy="12" r="9"/><path d="M10.4 10.8H12v5.6M10.2 16.4h3.6"/>', 1.8).replace("</svg>", '<circle cx="11.9" cy="7.7" r="1.2" fill="currentColor" stroke="none"/></svg>'),
history: iconLine('<path d="M4.1 12a7.9 7.9 0 1 0 2.3-5.6"/><path d="M6.5 3.4v3.2h3.2"/><path d="M12 7.9v4.4l3 1.9"/>', 1.85),
note: iconLine('<path d="M11.2 4.6H7.1a2.6 2.6 0 0 0-2.6 2.6v9.7a2.6 2.6 0 0 0 2.6 2.6h9.7a2.6 2.6 0 0 0 2.6-2.6v-4.1"/><path d="M17.3 4.1a1.7 1.7 0 0 1 2.5 2.5l-7.7 7.7-3.3.8.8-3.3z"/>', 1.8),
calendar: iconLine('<rect x="3.7" y="4.9" width="16.6" height="15.2" rx="3"/><path d="M3.7 9.6h16.6M8 3.2v3.2M16 3.2v3.2"/>', 1.8).replace("</svg>", '<g fill="currentColor" stroke="none"><circle cx="8.2" cy="13.2" r="1"/><circle cx="12" cy="13.2" r="1"/><circle cx="15.8" cy="13.2" r="1"/><circle cx="8.2" cy="16.6" r="1"/><circle cx="12" cy="16.6" r="1"/></g></svg>'),
swap: iconLine('<path d="M4.9 11.2a7.2 7.2 0 0 1 12.5-4.4"/><path d="M19.1 12.8a7.2 7.2 0 0 1-12.5 4.4"/>', 1.85).replace("</svg>", '<g fill="currentColor"><path d="M19.4 4.4v4.6h-4.6z"/><path d="M4.6 19.6V15h4.6z"/></g></svg>'),
flame: iconLine('<path d="M12 20.8c-3.6 0-6.3-2.5-6.3-6 0-2.9 1.9-4.9 3.4-6.6.3 1.5 1.2 2.6 2.4 3-.4-3.1 1.1-5.8 3.3-7.6.3 2.5 1.6 4.2 2.9 5.8 1 1.2 1.5 2.5 1.5 4.3 0 4.1-3 7.1-7.2 7.1z"/>', 1.8),
dots: iconFilled('<circle cx="5.4" cy="12" r="1.75"/><circle cx="12" cy="12" r="1.75"/><circle cx="18.6" cy="12" r="1.75"/>'),
menu: iconLine('<path d="M4.4 7h15.2M4.4 12h15.2M4.4 17h15.2"/>', 1.9),
trash: iconLine('<path d="M4.4 6.6h15.2M9.4 6.6V5.1c0-.9.7-1.6 1.6-1.6h2c.9 0 1.6.7 1.6 1.6v1.5"/><path d="M6.4 6.6l.8 12.1c.1 1.1 1 1.9 2 1.9h5.6c1 0 1.9-.8 2-1.9l.8-12.1M10.1 10.4v6.4M13.9 10.4v6.4"/>', 1.8),
gear: iconLine('<path d="M18.94 10.10 L21.26 10.38 L21.26 13.62 L18.94 13.90 L18.25 15.57 L19.69 17.41 L17.41 19.69 L15.57 18.25 L13.90 18.94 L13.62 21.26 L10.38 21.26 L10.10 18.94 L8.43 18.25 L6.59 19.69 L4.31 17.41 L5.75 15.57 L5.06 13.90 L2.74 13.62 L2.74 10.38 L5.06 10.10 L5.75 8.43 L4.31 6.59 L6.59 4.31 L8.43 5.75 L10.10 5.06 L10.38 2.74 L13.62 2.74 L13.90 5.06 L15.57 5.75 L17.41 4.31 L19.69 6.59 L18.25 8.43Z"/><circle cx="12" cy="12" r="3.1"/>', 1.6),
superset: iconLine('<path d="M10.4 13.6a3.7 3.7 0 0 0 5.2 0l3-3a3.7 3.7 0 0 0-5.2-5.2l-1.3 1.3"/><path d="M13.6 10.4a3.7 3.7 0 0 0-5.2 0l-3 3a3.7 3.7 0 0 0 5.2 5.2l1.3-1.3"/>', 1.9),
arrowDown: iconLine('<path d="M12 4.4v15M6.3 13.7l5.7 5.7 5.7-5.7"/>', 1.9),
dumbbell: iconFilled('<rect x="1.8" y="9.1" width="2.7" height="5.8" rx="1.2"/><rect x="4.9" y="6.6" width="3.3" height="10.8" rx="1.5"/><rect x="8" y="10.9" width="8" height="2.2" rx=".6"/><rect x="15.8" y="6.6" width="3.3" height="10.8" rx="1.5"/><rect x="19.5" y="9.1" width="2.7" height="5.8" rx="1.2"/>'),
list: iconLine('<path d="M9.2 6.6h10.6M9.2 12h10.6M9.2 17.4h10.6"/>', 1.9).replace("</svg>", '<g fill="currentColor"><circle cx="4.9" cy="6.6" r="1.4"/><circle cx="4.9" cy="12" r="1.4"/><circle cx="4.9" cy="17.4" r="1.4"/></g></svg>'),
addExercise: iconLine('<path d="M4.2 6.4h12.6M4.2 11.6h9M4.2 16.8h6M17.6 13.6v7.2M14 17.2h7.2"/>', 1.9),
restart: iconLine('<path d="M19.1 12A7.1 7.1 0 1 1 12 4.9"/>', 2.1).replace("</svg>", '<path fill="currentColor" d="M15.3 4.9l-4.1-2.9v5.8z"/></svg>'),
back: iconLine('<path d="M14.8 5.4L8.2 12l6.6 6.6"/>', 2.3),
share: iconLine('<path d="M12 14.6V3.6M8.2 7.2L12 3.4l3.8 3.8"/><path d="M8.6 10H7.2c-1.2 0-2.2 1-2.2 2.2v6.6c0 1.2 1 2.2 2.2 2.2h9.6c1.2 0 2.2-1 2.2-2.2v-6.6c0-1.2-1-2.2-2.2-2.2h-1.4"/>', 1.8),
undo: iconLine('<path d="M8.8 14.6L4.4 10.2l4.4-4.4"/><path d="M4.6 10.2h9.6a5.6 5.6 0 0 1 0 11.2h-3.4"/>', 1.9),
duplicate: iconLine('<rect x="8.4" y="8.4" width="11.6" height="11.6" rx="2.4"/><path d="M15.6 8.4V6.4c0-1.3-1.1-2.4-2.4-2.4H6.4C5.1 4 4 5.1 4 6.4v6.8c0 1.3 1.1 2.4 2.4 2.4h2"/>', 1.8),
flag: iconLine('<path d="M5.6 21V4.4"/><path d="M5.6 4.6c4.2-1.8 6.6 1.8 12.6 0v9.6c-6 1.8-8.4-1.8-12.6 0"/>', 1.8),
bars: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 20v-6M12 20V6M18 20v-9"/></svg>',
chevRow: '<svg class="chev" viewBox="0 0 9 15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 1.5l6 6-6 6"/></svg>',
chevSmallDown: '<svg class="dn" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4.5l3 3 3-3"/></svg>',
dumbbellLine: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6.3 14.6l3.1 3.1M14.6 6.3l3.1 3.1M9.4 14.6l5.2-5.2M4.1 16.8l3.1 3.1M16.8 4.1l3.1 3.1M5.2 12.5l6.3 6.3M12.5 5.2l6.3 6.3"/></svg>',
removeRed: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#e8453c"/><path d="M7 12h10" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>',
rotate: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 00-14.6-4.5M4 4v3.5h3.5M4 13a8 8 0 0014.6 4.5M20 20v-3.5h-3.5"/></svg>',
targetFilled: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>',
tick: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" d="M6.2 12.7l3.9 3.8 7.7-8.4"/></svg>',
chevCard: '<svg class="w7s-ch" viewBox="0 0 8 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 1.5L6.5 7l-5 5.5"/></svg>',
};
const EXERCISES = [
{ id: "squat", n: "Back squat", m: "Quads", eq: "bb", kind: "c", r: [6, 8], rest: 180, cue: "Brace hard before you go down. Knees follow the toes, chest up. Start light." },
{ id: "smith_squat", n: "Smith squat", m: "Quads", eq: "smith", kind: "c", r: [8, 12], rest: 150, cue: "Feet a step in front of the bar. Easier on the lower back than a free squat." },
{ id: "leg_press", n: "Leg press", m: "Quads", eq: "machine", kind: "c", r: [10, 12], rest: 150, cue: "Feet in the middle. Never let your lower back peel off the pad at the bottom." },
{ id: "leg_press_high", n: "Leg press, feet high and wide", m: "Glutes", eq: "machine", kind: "c", r: [10, 12], rest: 150, cue: "Feet high and wide on the plate. Push through the heels. Hits glutes and hamstrings." },
{ id: "bulgarian", n: "Dumbbell Bulgarian split squat", m: "Quads", eq: "db", kind: "c", r: [8, 10], rest: 120, each: 1, cue: "Back foot on the bench. Go straight down. Weight is per dumbbell, reps per leg." },
{ id: "leg_ext", n: "Leg extension", m: "Quads", eq: "machine", kind: "i", r: [12, 15], rest: 75, cue: "Pause and squeeze at the top for a second. Lower slowly." },
{ id: "leg_curl", n: "Leg curl", m: "Hamstrings", eq: "machine", kind: "i", r: [10, 12], rest: 75, cue: "Hips stay down on the pad. Slow on the way back." },
{ id: "rdl", n: "Romanian deadlift", m: "Hamstrings", eq: "bb", kind: "c", r: [8, 10], rest: 150, cue: "Push your hips back, bar close to your legs. Stop when your back wants to round." },
{ id: "good_morning", n: "Seated good morning", m: "Lower back", eq: "bb", kind: "i", r: [12, 12], rest: 75, cue: "Sit on the bench end, light bar on your back. Lean forward with a flat back, then sit tall. Keep it light." },
{ id: "hip_thrust", n: "Hip thrust (machine)", m: "Glutes", eq: "machine", kind: "c", r: [8, 12], rest: 120, cue: "Chin tucked, ribs down. Squeeze hard at the top for a second." },
{ id: "abductor", n: "Hip abductor", m: "Glutes", eq: "machine", kind: "i", r: [15, 20], rest: 60, cue: "Lean forward a little. Slow on the way back in." },
{ id: "calf_standing", n: "Standing calf raise", m: "Calves", eq: "machine", kind: "i", r: [10, 15], rest: 75, cue: "Full stretch at the bottom, 2 second hold at the top. No bouncing." },
{ id: "calf_seated", n: "Seated calf raise", m: "Calves", eq: "machine", kind: "i", r: [12, 20], rest: 60, cue: "Hits the lower calf. Slow, and all the way down on every rep." },
{ id: "back_ext", n: "Hyperextension", m: "Lower back", eq: "bw", kind: "i", r: [12, 15], rest: 75, cue: "Rise until your body is straight, not past it. Slow and controlled." },
{ id: "lunge", n: "Dumbbell walking lunge", m: "Quads", eq: "db", kind: "c", r: [10, 12], rest: 120, each: 1, cue: "Long steps, upright chest. Reps per leg." },
{ id: "neck_flex", n: "Neck flexion", m: "Neck", eq: "plate", kind: "i", r: [15, 15], rest: 60, cue: "Face up on a bench, head off the end, light plate on your forehead over a towel. Slow, small range." },
{ id: "neck_side", n: "Side neck raise", m: "Neck", eq: "plate", kind: "i", r: [15, 15], rest: 60, each: 1, cue: "Lie on your side, head off the bench, light plate on the side of your head. Each side." },
{ id: "inc_smith_press", n: "Incline Smith press", m: "Chest", eq: "smith", kind: "c", r: [6, 10], rest: 150, cue: "Bench at 30 degrees. Touch just below the collarbone. No bouncing." },
{ id: "inc_db_press", n: "Incline dumbbell press", m: "Chest", eq: "db", kind: "c", r: [6, 10], rest: 150, cue: "Bench at 30 degrees. Elbows about 45 degrees from your body. Weight is per dumbbell." },
{ id: "flat_db_press", n: "Flat dumbbell press", m: "Chest", eq: "db", kind: "c", r: [8, 12], rest: 150, cue: "Shoulder blades pulled back and down into the bench the whole set." },
{ id: "mach_inc_press", n: "Machine incline press", m: "Chest", eq: "machine", kind: "c", r: [8, 12], rest: 120, cue: "Seat so the handles start at upper chest height. Control the way back." },
{ id: "mach_inc_fly", n: "Machine incline fly", m: "Chest", eq: "machine", kind: "i", r: [12, 15], rest: 75, cue: "Soft elbows. Squeeze for a second where the hands meet." },
{ id: "cable_fly_low", n: "Low-to-high cable fly", m: "Chest", eq: "cable", kind: "i", r: [12, 15], rest: 75, cue: "Pulleys at the bottom, hands finish at chin height. This is the upper chest." },
{ id: "pec_deck", n: "Pec deck", m: "Chest", eq: "machine", kind: "i", r: [12, 15], rest: 75, cue: "Squeeze for a full second in the middle. Do not slam the pads." },
{ id: "flat_smith", n: "Flat Smith press", m: "Chest", eq: "smith", kind: "c", r: [6, 10], rest: 150, cue: "Bar to the nipple line. Shoulder blades squeezed back." },
{ id: "dip", n: "Dips", m: "Chest", eq: "bw", kind: "c", r: [6, 12], rest: 150, cue: "Lean forward for chest. Stop when the upper arm is level." },
{ id: "pushup", n: "Push-ups", m: "Chest", eq: "bw", kind: "c", r: [12, 30], rest: 90, cue: "Body in one straight line. Hips do not sag." },
{ id: "preacher_curl", n: "Preacher curl", m: "Biceps", eq: "db", kind: "i", r: [10, 14], rest: 75, cue: "Armpits on the top of the pad. Don't fully lock out at the bottom." },
{ id: "incline_curl", n: "Incline dumbbell curl", m: "Biceps", eq: "db", kind: "i", r: [10, 15], rest: 75, cue: "Bench at 45, arms hanging behind you. The biggest stretch of any curl." },
{ id: "db_curl", n: "Dumbbell curl", m: "Biceps", eq: "db", kind: "i", r: [10, 14], rest: 75, cue: "Elbows still at your sides. Lower slowly, that half builds the arm." },
{ id: "rope_hammer", n: "Rope hammer curl", m: "Biceps", eq: "cable", kind: "i", r: [12, 15], rest: 75, cue: "Rope on the low pulley, thumbs up the whole way. Builds arm thickness." },
{ id: "cable_curl", n: "Cable curl", m: "Biceps", eq: "cable", kind: "i", r: [12, 15], rest: 75, cue: "Tension never drops. Stop just short of the top." },
{ id: "hammer_curl", n: "Hammer curl", m: "Biceps", eq: "db", kind: "i", r: [10, 14], rest: 75, cue: "Thumbs up the whole way." },
{ id: "tri_overhead", n: "Overhead cable triceps extension", m: "Triceps", eq: "cable", kind: "i", r: [10, 14], rest: 75, cue: "Face away from the cable. Get a full stretch behind your head." },
{ id: "tri_pushdown", n: "Cable pushdown", m: "Triceps", eq: "cable", kind: "i", r: [10, 15], rest: 75, cue: "Elbows pinned to your sides. Only the forearm moves." },
{ id: "rope_pushdown", n: "Rope pushdown", m: "Triceps", eq: "cable", kind: "i", r: [12, 15], rest: 75, cue: "Spread the rope apart at the bottom. Elbows stay pinned." },
{ id: "skullcrusher", n: "Dumbbell skullcrusher", m: "Triceps", eq: "db", kind: "i", r: [10, 14], rest: 75, cue: "Lower behind your head, not to your face. Elbows point up." },
{ id: "reverse_curl", n: "Reverse curl", m: "Forearms", eq: "db", kind: "i", r: [12, 15], rest: 60, cue: "Palms down. Go lighter than you think." },
{ id: "wrist_curl", n: "Wrist curl", m: "Forearms", eq: "db", kind: "i", r: [15, 20], rest: 60, cue: "Forearms on your thighs. Small movement." },
{ id: "pullup", n: "Pull-ups", m: "Lats", eq: "bw", kind: "c", r: [6, 12], rest: 180, cue: "Dead hang at the bottom, chin clearly over the bar. Tag a set Cheated if you kipped." },
{ id: "chinup", n: "Chin-ups", m: "Lats", eq: "bw", kind: "c", r: [6, 12], rest: 180, cue: "Palms facing you. Dead hang at the bottom." },
{ id: "pulldown", n: "Lat pulldown", m: "Lats", eq: "cable", kind: "c", r: [6, 10], rest: 120, cue: "Bar to the top of your chest. Drive the elbows down, not back." },
{ id: "pulldown_close", n: "Close grip pulldown", m: "Lats", eq: "cable", kind: "c", r: [8, 12], rest: 120, cue: "Neutral grip. Lean back a touch, pull to the bottom of your chest." },
{ id: "rope_pullover", n: "Rope pullover", m: "Lats", eq: "cable", kind: "i", r: [10, 15], rest: 75, cue: "High pulley, arms almost straight. Sweep the rope to your thighs with control. Not heavy." },
{ id: "chest_sup_row", n: "Chest-supported row", m: "Upper back", eq: "db", kind: "c", r: [8, 12], rest: 120, cue: "Face down on the incline bench. Zero strain on your lower back." },
{ id: "cable_row", n: "Seated cable row, neutral grip", m: "Upper back", eq: "cable", kind: "c", r: [8, 12], rest: 120, cue: "Chest up, pull to your belly button. No rocking." },
{ id: "db_row", n: "One-arm dumbbell row", m: "Upper back", eq: "db", kind: "c", r: [8, 12], rest: 120, cue: "Knee and hand on the bench, flat back, pull to your hip." },
{ id: "straight_arm", n: "Straight-arm pulldown", m: "Lats", eq: "cable", kind: "i", r: [12, 15], rest: 75, cue: "Arms almost locked. Sweep the bar to your thighs." },
{ id: "y_raise", n: "Y-raise", m: "Upper back", eq: "db", kind: "i", r: [12, 15], rest: 60, cue: "Face down on the incline bench, light dumbbells, raise in a Y shape. Feel the middle back." },
{ id: "shrug", n: "Dumbbell shrug", m: "Traps", eq: "db", kind: "i", r: [10, 15], rest: 75, cue: "Straight up and down. No rolling." },
{ id: "cable_ohp_1arm", n: "One-arm cable shoulder press", m: "Shoulders", eq: "cable", kind: "c", r: [8, 12], rest: 90, each: 1, cue: "Low pulley, handle at your shoulder, press straight up. Each arm." },
{ id: "bb_ohp", n: "Barbell overhead press", m: "Shoulders", eq: "bb", kind: "c", r: [6, 10], rest: 150, cue: "Squeeze your bum and keep your ribs down so your lower back doesn't arch." },
{ id: "db_ohp", n: "Seated dumbbell shoulder press", m: "Shoulders", eq: "db", kind: "c", r: [8, 10], rest: 120, cue: "Back flat on the bench. Weight is per dumbbell." },
{ id: "cable_lat_raise", n: "Cable lateral raise (cuff)", m: "Side delts", eq: "cable", kind: "i", r: [12, 15], rest: 60, each: 1, cue: "Cuff on the wrist, cable behind you. Lead with the elbow. Each arm." },
{ id: "db_lat_raise", n: "Dumbbell lateral raise", m: "Side delts", eq: "db", kind: "i", r: [12, 20], rest: 60, cue: "Lead with the elbow, stop at shoulder height. No swinging." },
{ id: "rev_pec_deck", n: "Reverse pec deck", m: "Rear delts", eq: "machine", kind: "i", r: [12, 20], rest: 60, cue: "Face the pad. Push out with the back of the shoulder, not by squeezing the shoulder blades." },
{ id: "face_pull", n: "Face pull", m: "Rear delts", eq: "cable", kind: "i", r: [15, 20], rest: 60, cue: "Rope to your forehead, knuckles to the ceiling. This keeps your shoulders back." },
{ id: "plank", n: "Plank", m: "Core", eq: "bw", kind: "core", t: 1, r: [30, 60], rest: 60, cue: "Squeeze the glutes, ribs tucked." },
{ id: "hang_leg_raise", n: "Hanging leg raise", m: "Core", eq: "bw", kind: "core", r: [8, 15], rest: 75, cue: "Curl the hips up, don't just swing the legs." },
{ id: "cable_crunch", n: "Cable crunch", m: "Core", eq: "cable", kind: "core", r: [12, 18], rest: 75, cue: "Round your spine down. Hips don't move." },
{ id: "bb_bench", n: "Barbell bench press", m: "Chest", eq: "bb", kind: "c", r: [5, 8], rest: 180, cue: "Feet planted, shoulder blades pinched. Bar touches mid chest. Use a spotter or safety bars." },
{ id: "inc_bb_bench", n: "Incline barbell bench press", m: "Chest", eq: "bb", kind: "c", r: [6, 10], rest: 150, cue: "Bench at 30 degrees. Bar touches just under the collarbone." },
{ id: "mach_chest_press", n: "Machine chest press", m: "Chest", eq: "machine", kind: "c", r: [8, 12], rest: 120, cue: "Handles at mid chest. Push, then let them come all the way back for a full stretch." },
{ id: "cable_fly_mid", n: "Cable fly", m: "Chest", eq: "cable", kind: "i", r: [12, 15], rest: 75, cue: "Pulleys at shoulder height. Hug a big tree, squeeze where the hands meet." },
{ id: "cable_fly_high", n: "High-to-low cable fly", m: "Chest", eq: "cable", kind: "i", r: [12, 15], rest: 75, cue: "Pulleys up high, hands finish at your belly button. This is the lower chest." },
{ id: "landmine_press", n: "Landmine press", m: "Chest", eq: "bb", kind: "c", r: [8, 12], rest: 120, each: 1, cue: "Bar end in one hand at your chest. Press up and across. Each arm." },
{ id: "tbar_row", n: "T-bar row", m: "Upper back", eq: "bb", kind: "c", r: [8, 12], rest: 150, cue: "Chest up, flat back. Pull the handle to your stomach, squeeze the shoulder blades." },
{ id: "bb_row", n: "Barbell row", m: "Upper back", eq: "bb", kind: "c", r: [6, 10], rest: 150, cue: "Hinge to about 45 degrees. Pull the bar to your belly button. No jerking." },
{ id: "seal_row", n: "Seal row", m: "Upper back", eq: "bb", kind: "c", r: [8, 12], rest: 120, cue: "Lie face down on a high bench. Pull the bar up to the bench. Zero cheating possible." },
{ id: "meadows_row", n: "Meadows row", m: "Lats", eq: "bb", kind: "c", r: [8, 12], rest: 120, each: 1, cue: "Landmine bar, overhand grip on the fat end. Pull your elbow high and back. Each arm." },
{ id: "mach_row", n: "Machine row", m: "Upper back", eq: "machine", kind: "c", r: [8, 12], rest: 120, cue: "Chest on the pad. Pull the elbows back, hold a second, slow on the way out." },
{ id: "wide_cable_row", n: "Wide-grip cable row", m: "Upper back", eq: "cable", kind: "c", r: [10, 12], rest: 120, cue: "Wide bar, elbows out. Pull to the bottom of your chest. Hits the upper back and rear delts." },
{ id: "sa_pulldown", n: "Single-arm lat pulldown", m: "Lats", eq: "cable", kind: "c", r: [10, 12], rest: 90, each: 1, cue: "Pull the elbow down to your hip. Big stretch at the top. Each arm." },
{ id: "deadlift", n: "Deadlift", m: "Lower back", eq: "bb", kind: "c", r: [3, 6], rest: 210, cue: "Bar over mid foot, flat back, push the floor away. Start light and build up." },
{ id: "bb_shrug", n: "Barbell shrug", m: "Traps", eq: "bb", kind: "i", r: [10, 15], rest: 75, cue: "Shrug straight up to your ears, hold a second. No rolling." },
{ id: "mach_shoulder_press", n: "Machine shoulder press", m: "Shoulders", eq: "machine", kind: "c", r: [8, 12], rest: 120, cue: "Handles just under shoulder height. Press up, slow down." },
{ id: "arnold_press", n: "Arnold press", m: "Shoulders", eq: "db", kind: "c", r: [8, 12], rest: 120, cue: "Start palms facing you, turn them out as you press up." },
{ id: "landmine_ohp", n: "Landmine shoulder press", m: "Shoulders", eq: "bb", kind: "c", r: [8, 12], rest: 90, each: 1, cue: "Half kneeling, press the bar end up and forward. Easy on the shoulders. Each arm." },
{ id: "mach_lat_raise", n: "Machine lateral raise", m: "Side delts", eq: "machine", kind: "i", r: [12, 20], rest: 60, cue: "Pads on the outside of your arms. Lift with the elbows, slow on the way down." },
{ id: "db_rear_fly", n: "Rear delt dumbbell fly", m: "Rear delts", eq: "db", kind: "i", r: [12, 20], rest: 60, cue: "Chest on an incline bench, light dumbbells. Sweep the arms out wide." },
{ id: "upright_row", n: "Cable upright row", m: "Side delts", eq: "cable", kind: "i", r: [12, 15], rest: 75, cue: "Wide grip. Pull the elbows up to shoulder height, not higher." },
{ id: "ez_curl", n: "EZ-bar curl", m: "Biceps", eq: "bb", kind: "i", r: [8, 12], rest: 90, cue: "Elbows still at your sides. Easier on the wrists than a straight bar." },
{ id: "bayesian_curl", n: "Bayesian cable curl", m: "Biceps", eq: "cable", kind: "i", r: [10, 15], rest: 75, each: 1, cue: "Face away from a low pulley, arm behind you. Big stretch at the bottom. Each arm." },
{ id: "spider_curl", n: "Spider curl", m: "Biceps", eq: "db", kind: "i", r: [10, 15], rest: 75, cue: "Chest on an incline bench, arms hanging straight down. Squeeze hard at the top." },
{ id: "conc_curl", n: "Concentration curl", m: "Biceps", eq: "db", kind: "i", r: [10, 15], rest: 60, each: 1, cue: "Elbow on your inner thigh. Slow and strict. Each arm." },
{ id: "ez_skull", n: "EZ-bar skullcrusher", m: "Triceps", eq: "bb", kind: "i", r: [8, 12], rest: 90, cue: "Lower the bar behind your head. Elbows point up and stay in." },
{ id: "jm_press", n: "JM press", m: "Triceps", eq: "smith", kind: "c", r: [8, 12], rest: 120, cue: "Close grip. Lower the bar toward your chin with elbows forward, then press. Start light." },
{ id: "cg_bench", n: "Close-grip bench press", m: "Triceps", eq: "bb", kind: "c", r: [6, 10], rest: 150, cue: "Hands shoulder width. Elbows tucked close to your body." },
{ id: "db_oh_ext", n: "Overhead dumbbell extension", m: "Triceps", eq: "db", kind: "i", r: [10, 15], rest: 75, cue: "One dumbbell in both hands behind your head. Full stretch, elbows point up." },
{ id: "cable_kickback", n: "Cable triceps kickback", m: "Triceps", eq: "cable", kind: "i", r: [12, 15], rest: 60, each: 1, cue: "Lean forward, upper arm still by your side. Straighten the arm fully. Each arm." },
{ id: "rev_wrist_curl", n: "Reverse wrist curl", m: "Forearms", eq: "db", kind: "i", r: [15, 20], rest: 60, cue: "Palms down, forearms on your thighs. Lift the back of the hand. Small and slow." },
{ id: "hack_squat", n: "Hack squat", m: "Quads", eq: "machine", kind: "c", r: [8, 12], rest: 150, cue: "Feet low and shoulder width. Go deep, knees travel forward. Back stays on the pad." },
{ id: "pendulum_squat", n: "Pendulum squat", m: "Quads", eq: "machine", kind: "c", r: [8, 12], rest: 150, cue: "Deep, slow on the way down. Push through the whole foot." },
{ id: "front_squat", n: "Front squat", m: "Quads", eq: "bb", kind: "c", r: [6, 8], rest: 180, cue: "Bar on the front of your shoulders, elbows high. Stay upright." },
{ id: "goblet_squat", n: "Goblet squat", m: "Quads", eq: "db", kind: "c", r: [10, 15], rest: 90, cue: "Hold one dumbbell at your chest. Sit down between your knees." },
{ id: "seated_leg_curl", n: "Seated leg curl", m: "Hamstrings", eq: "machine", kind: "i", r: [10, 12], rest: 75, cue: "Lean forward a little for a bigger stretch. Slow on the way back." },
{ id: "lying_leg_curl", n: "Lying leg curl", m: "Hamstrings", eq: "machine", kind: "i", r: [10, 12], rest: 75, cue: "Hips pressed into the pad. Squeeze at the top." },
{ id: "nordic_curl", n: "Nordic curl", m: "Hamstrings", eq: "bw", kind: "i", r: [4, 8], rest: 120, cue: "Ankles held down, lower your body as slowly as you can. Catch yourself with your hands." },
{ id: "db_rdl", n: "Dumbbell Romanian deadlift", m: "Hamstrings", eq: "db", kind: "c", r: [8, 12], rest: 120, cue: "Push the hips back, dumbbells close to your legs. Feel the stretch, flat back." },
{ id: "bb_hip_thrust", n: "Barbell hip thrust", m: "Glutes", eq: "bb", kind: "c", r: [8, 12], rest: 120, cue: "Upper back on the bench, pad on the bar. Chin tucked, squeeze at the top." },
{ id: "glute_kickback", n: "Cable glute kickback", m: "Glutes", eq: "cable", kind: "i", r: [12, 15], rest: 60, each: 1, cue: "Cuff on the ankle. Kick back and up, squeeze the glute. Each leg." },
{ id: "cable_abduction", n: "Cable hip abduction", m: "Glutes", eq: "cable", kind: "i", r: [12, 20], rest: 60, each: 1, cue: "Cuff on the outside ankle. Lift the leg out to the side, slow back. Each leg." },
{ id: "adductor", n: "Hip adductor", m: "Quads", eq: "machine", kind: "i", r: [12, 20], rest: 60, cue: "Squeeze the pads together, slow on the way out. Inner thighs." },
{ id: "copenhagen", n: "Copenhagen plank", m: "Core", eq: "bw", kind: "core", t: 1, r: [15, 30], rest: 60, each: 1, cue: "Side plank with the top leg on a bench. Hips up. Inner thighs. Each side." },
{ id: "calf_leg_press", n: "Leg press calf raise", m: "Calves", eq: "machine", kind: "i", r: [12, 20], rest: 60, cue: "Balls of the feet on the plate edge. Full stretch, pause at the top." },
{ id: "smith_calf", n: "Smith calf raise", m: "Calves", eq: "smith", kind: "i", r: [10, 15], rest: 60, cue: "Toes on a plate. Deep stretch at the bottom, 1 second hold at the top." },
{ id: "ab_wheel", n: "Ab wheel rollout", m: "Core", eq: "bw", kind: "core", r: [8, 15], rest: 75, cue: "Ribs tucked, roll out only as far as you can keep your back flat." },
{ id: "pallof", n: "Pallof press", m: "Core", eq: "cable", kind: "core", r: [10, 12], rest: 60, each: 1, cue: "Stand side on to the cable. Press the handle straight out and don't let it turn you. Each side." },
{ id: "woodchop", n: "Cable woodchop", m: "Core", eq: "cable", kind: "core", r: [10, 15], rest: 60, each: 1, cue: "Pull from high to low across your body. Turn from the hips. Each side." },
{ id: "neck_ext", n: "Neck extension", m: "Neck", eq: "plate", kind: "i", r: [15, 20], rest: 60, cue: "Face down on a bench, light plate on the back of your head over a towel. Slow, small range." },
];
const EXMAP = {};
EXERCISES.forEach(e => { e.step = e.eq === "bw" ? 0 : 2.5; EXMAP[e.id] = e; });
const DAYS = {
legsA: { name: "Legs A", sub: "Quads, glutes, calves, abs", cool: "legs", items: [
{ ex: "squat", sets: 3, r: [6, 10], tip: "Stop 1 to 2 reps before failure. No grinding." },
{ ex: "hack_squat", sets: 2, r: [8, 12], tip: "No hack squat free? Use the leg press, feet low." },
{ ex: "leg_ext", sets: 3, r: [12, 20], ss: "A", tip: "Last set to failure, then a drop set. 1 sec squeeze at the top." },
{ ex: "calf_standing", sets: 4, r: [10, 15], ss: "A", tip: "2 sec pause in the stretch at the bottom. No bouncing." },
{ ex: "hip_thrust", sets: 3, r: [8, 12], tip: "1 sec squeeze at the top. Chin tucked." },
{ ex: "lying_leg_curl", sets: 2, r: [10, 15], ss: "B" },
{ ex: "cable_crunch", sets: 4, r: [10, 15], ss: "B" },
{ ex: "neck_flex", sets: 2, r: [15, 25], tip: "Light and slow." },
] },
chestA: { name: "Push A", full: "Chest A + Shoulders + Triceps", sub: "Upper chest, side delts", cool: "chest", items: [
{ ex: "inc_db_press", sets: 3, r: [6, 10], tip: "Main lift. Deep stretch at the bottom, control the way down." },
{ ex: "mach_inc_press", sets: 3, r: [8, 12] },
{ ex: "pec_deck", sets: 2, r: [12, 15], tip: "Last set to failure. Add lengthened partials at the end." },
{ ex: "cable_lat_raise", sets: 3, r: [12, 20], ss: "A", tip: "Last set to failure, then a drop set." },
{ ex: "calf_seated", sets: 3, r: [12, 20], ss: "A", tip: "Full stretch at the bottom." },
{ ex: "bb_ohp", sets: 2, r: [6, 10], tip: "Only 2 sets. Front delts get the rest from pressing." },
{ ex: "db_lat_raise", sets: 3, r: [12, 20], ss: "B" },
{ ex: "tri_overhead", sets: 2, r: [10, 15], ss: "B", tip: "Long head stretch. Elbows up." },
{ ex: "tri_pushdown", sets: 2, r: [12, 15], tip: "Multi bar works fine." },
] },
backA: { name: "Pull A", full: "Back A + Biceps + Traps", sub: "Your lat block, upper back", cool: "back", items: [
{ ex: "pulldown", sets: 3, r: [8, 12], ss: "A", tip: "Narrow neutral handle. Last set to failure, then partials with straps." },
{ ex: "straight_arm", sets: 3, r: [10, 15], ss: "A", tip: "Straight bar. Arms long, feel the lats stretch at the top." },
{ ex: "pullup", sets: 2, r: [6, 12], tip: "To failure. Full hang at the bottom." },
{ ex: "chest_sup_row", sets: 3, r: [8, 12], tip: "Elbows out wide = upper back. Squeeze 1 sec at the top." },
{ ex: "wide_cable_row", sets: 3, r: [10, 12], tip: "Wide handle, pull to your chest, elbows out." },
{ ex: "rev_pec_deck", sets: 3, r: [15, 20], ss: "B" },
{ ex: "face_pull", sets: 2, r: [15, 15], ss: "B", tip: "For posture. Pull to your forehead, thumbs back." },
{ ex: "incline_curl", sets: 3, r: [8, 12], tip: "Let the arm hang back for the long head stretch." },
{ ex: "shrug", sets: 2, r: [10, 15], ss: "C", tip: "1 sec hold at the top. No rolling." },
{ ex: "wrist_curl", sets: 2, r: [15, 20], ss: "C" },
] },
legsB: { name: "Legs B", sub: "Hamstrings, quads, glutes, calves, abs", cool: "legs", items: [
{ ex: "rdl", sets: 3, r: [6, 10], tip: "Stop 1 to 2 reps before failure." },
{ ex: "bulgarian", sets: 3, r: [8, 12], tip: "Hate it too much? Swap to single leg leg press, same sets." },
{ ex: "leg_press", sets: 2, r: [10, 15], tip: "Feet low for quads." },
{ ex: "leg_ext", sets: 2, r: [15, 20], ss: "A", tip: "Last set to failure." },
{ ex: "calf_standing", sets: 4, r: [10, 15], ss: "A" },
{ ex: "abductor", sets: 3, r: [15, 20], tip: "Lean forward a little." },
{ ex: "seated_leg_curl", sets: 2, r: [10, 15], ss: "B" },
{ ex: "hang_leg_raise", sets: 4, r: [10, 15], ss: "B" },
{ ex: "neck_side", sets: 2, r: [15, 20], tip: "Light and slow." },
] },
chestB: { name: "Push B", full: "Chest B + Shoulders + Arms", sub: "Chest, side delts, arms", cool: "chest", items: [
{ ex: "inc_smith_press", sets: 3, r: [6, 10] },
{ ex: "flat_db_press", sets: 3, r: [8, 12], tip: "Middle and lower chest." },
{ ex: "cable_fly_low", sets: 2, r: [12, 15], tip: "Upper chest. Last set to failure." },
{ ex: "cable_lat_raise", sets: 3, r: [12, 20], ss: "A", tip: "Last set to failure, then a drop set." },
{ ex: "calf_standing", sets: 3, r: [10, 15], ss: "A" },
{ ex: "db_lat_raise", sets: 3, r: [12, 20] },
{ ex: "preacher_curl", sets: 3, r: [8, 12], ss: "B" },
{ ex: "skullcrusher", sets: 3, r: [8, 12], ss: "B" },
{ ex: "hammer_curl", sets: 2, r: [10, 15], ss: "C" },
{ ex: "tri_pushdown", sets: 2, r: [12, 15], ss: "C" },
] },
backB: { name: "Upper", full: "Back B + Chest C + Shoulders", sub: "Upper back, chest pump", cool: "back", items: [
{ ex: "wide_cable_row", sets: 3, r: [8, 12], ss: "A", tip: "Wide handle, to the chest, elbows out." },
{ ex: "mach_chest_press", sets: 3, r: [12, 20], ss: "A", tip: "Pump work, close to failure. Its own lift so it does not mess with your Monday incline numbers." },
{ ex: "pulldown_close", sets: 2, r: [10, 12], ss: "B", tip: "Smallest close neutral handle." },
{ ex: "cable_fly_mid", sets: 2, r: [12, 15], ss: "B", tip: "Same cable station." },
{ ex: "sa_pulldown", sets: 2, r: [10, 12] },
{ ex: "y_raise", sets: 2, r: [12, 15], tip: "2.5 kg. Mid and lower traps, posture." },
{ ex: "cable_lat_raise", sets: 3, r: [12, 20], ss: "C" },
{ ex: "rev_pec_deck", sets: 3, r: [15, 20], ss: "C" },
{ ex: "face_pull", sets: 2, r: [15, 15] },
{ ex: "cable_curl", sets: 2, r: [10, 15] },
{ ex: "shrug", sets: 2, r: [10, 15], ss: "D" },
{ ex: "reverse_curl", sets: 2, r: [15, 20], ss: "D" },
] },
};
function dayShort(n) {
n = String(n || ""); if (/^Back B \+ Chest/.test(n)) return "Upper";
const m = /^(Chest|Back)\b[A-Za-z +]*? ([ABC])\b/.exec(n); return m ? (m[1] === "Chest" ? "Push " : "Pull ") + m[2] : n;
}
const dayFull = dk => DAYS[dk].full || DAYS[dk].name;
const DAYMAP = ["legsA", "chestA", "backA", "legsB", "chestB", "backB", null];
const DAY_KEYS = ["legsA", "chestA", "backA", "legsB", "chestB", "backB"];
const TAGS = {
squat: ["Quads", "Glutes", "Adductors", "Lower Back"], smith_squat: ["Quads", "Glutes", "Adductors"], leg_press: ["Quads", "Glutes", "Adductors"],
leg_press_high: ["Glutes", "Hamstrings", "Quads"], bulgarian: ["Quads", "Glutes", "Adductors"], leg_ext: ["Quads"], leg_curl: ["Hamstrings"],
rdl: ["Hamstrings", "Glutes", "Lower Back"], good_morning: ["Lower Back", "Hamstrings", "Glutes"], hip_thrust: ["Glutes", "Hamstrings"], abductor: ["Glutes"],
calf_standing: ["Calves"], calf_seated: ["Calves"], back_ext: ["Lower Back", "Glutes", "Hamstrings"], lunge: ["Quads", "Glutes"],
neck_flex: ["Neck"], neck_side: ["Neck"],
inc_smith_press: ["Chest", "Front Delts", "Triceps"], inc_db_press: ["Chest", "Front Delts", "Triceps"], flat_db_press: ["Chest", "Front Delts", "Triceps"],
mach_inc_press: ["Chest", "Front Delts", "Triceps"], mach_inc_fly: ["Chest", "Front Delts"], cable_fly_low: ["Chest", "Front Delts"], pec_deck: ["Chest"],
flat_smith: ["Chest", "Front Delts", "Triceps"], dip: ["Chest", "Triceps", "Front Delts"], pushup: ["Chest", "Triceps", "Front Delts"],
preacher_curl: ["Biceps"], incline_curl: ["Biceps"], db_curl: ["Biceps", "Forearms"], rope_hammer: ["Biceps", "Forearms"], cable_curl: ["Biceps"], hammer_curl: ["Biceps", "Forearms"],
tri_overhead: ["Triceps"], tri_pushdown: ["Triceps"], rope_pushdown: ["Triceps"], skullcrusher: ["Triceps"], reverse_curl: ["Forearms", "Biceps"], wrist_curl: ["Forearms"],
pullup: ["Lats", "Upper Back", "Biceps"], chinup: ["Lats", "Biceps", "Upper Back"], pulldown: ["Lats", "Upper Back", "Biceps"], pulldown_close: ["Lats", "Biceps"],
rope_pullover: ["Lats"], chest_sup_row: ["Upper Back", "Lats", "Rear Delts", "Biceps"], cable_row: ["Upper Back", "Lats", "Biceps"], db_row: ["Lats", "Upper Back", "Biceps"],
straight_arm: ["Lats"], y_raise: ["Upper Back", "Traps", "Rear Delts"], shrug: ["Traps"],
cable_ohp_1arm: ["Front Delts", "Side Delts", "Triceps"], bb_ohp: ["Front Delts", "Side Delts", "Triceps"], db_ohp: ["Front Delts", "Side Delts", "Triceps"],
cable_lat_raise: ["Side Delts"], db_lat_raise: ["Side Delts"], rev_pec_deck: ["Rear Delts", "Upper Back"], face_pull: ["Rear Delts", "Upper Back", "Traps"],
plank: ["Abs", "Obliques"], hang_leg_raise: ["Abs", "Obliques"], cable_crunch: ["Abs"],
bb_bench: ["Chest", "Front Delts", "Triceps"], inc_bb_bench: ["Chest", "Front Delts", "Triceps"], mach_chest_press: ["Chest", "Front Delts", "Triceps"],
cable_fly_mid: ["Chest"], cable_fly_high: ["Chest"], landmine_press: ["Chest", "Front Delts", "Triceps"],
tbar_row: ["Upper Back", "Lats", "Rear Delts", "Biceps"], bb_row: ["Upper Back", "Lats", "Rear Delts", "Biceps"], seal_row: ["Upper Back", "Lats", "Rear Delts"],
meadows_row: ["Lats", "Upper Back", "Rear Delts"], mach_row: ["Upper Back", "Lats", "Biceps"], wide_cable_row: ["Upper Back", "Rear Delts", "Lats"],
sa_pulldown: ["Lats", "Biceps"], deadlift: ["Lower Back", "Glutes", "Hamstrings", "Traps"], bb_shrug: ["Traps"],
mach_shoulder_press: ["Front Delts", "Side Delts", "Triceps"], arnold_press: ["Front Delts", "Side Delts", "Triceps"], landmine_ohp: ["Front Delts", "Side Delts", "Triceps"],
mach_lat_raise: ["Side Delts"], db_rear_fly: ["Rear Delts", "Upper Back"], upright_row: ["Side Delts", "Traps"],
ez_curl: ["Biceps", "Forearms"], bayesian_curl: ["Biceps"], spider_curl: ["Biceps"], conc_curl: ["Biceps"],
ez_skull: ["Triceps"], jm_press: ["Triceps", "Chest"], cg_bench: ["Triceps", "Chest", "Front Delts"], db_oh_ext: ["Triceps"], cable_kickback: ["Triceps"],
rev_wrist_curl: ["Forearms"],
hack_squat: ["Quads", "Glutes", "Adductors"], pendulum_squat: ["Quads", "Glutes", "Adductors"], front_squat: ["Quads", "Glutes", "Adductors"], goblet_squat: ["Quads", "Glutes", "Adductors"],
seated_leg_curl: ["Hamstrings"], lying_leg_curl: ["Hamstrings"], nordic_curl: ["Hamstrings"], db_rdl: ["Hamstrings", "Glutes", "Lower Back"],
bb_hip_thrust: ["Glutes", "Hamstrings"], glute_kickback: ["Glutes", "Hamstrings"], cable_abduction: ["Glutes"],
adductor: ["Adductors"], copenhagen: ["Adductors", "Obliques"], calf_leg_press: ["Calves"], smith_calf: ["Calves"],
ab_wheel: ["Abs", "Obliques"], pallof: ["Obliques", "Abs"], woodchop: ["Obliques", "Abs"], neck_ext: ["Neck"],
};
const BACK_FIX = [
{ n: "Dead bug", dose: "2 × 8 each side", how: "On your back, arms up, knees bent in the air. Lower the opposite arm and leg slowly. Lower back stays pressed into the floor." },
{ n: "Bird dog", dose: "2 × 8 each side", how: "On hands and knees. Stretch the opposite arm and leg into a straight line, hold 2 seconds. Hips stay level." },
{ n: "Side plank", dose: "2 × 20 to 30 sec each side", how: "On your elbow, hips up, body straight from head to feet." },
{ n: "Glute bridge", dose: "2 × 12", how: "On your back, feet flat. Squeeze your bum and push your hips up. Hold 1 second." },
{ n: "Chin tuck", dose: "2 × 10", how: "Sit tall. Pull your chin straight back like a double chin. Hold 3 seconds." },
];
const ALL_MUSCLES = ["Chest", "Upper Back", "Lats", "Traps", "Front Delts", "Side Delts", "Rear Delts", "Biceps", "Triceps", "Forearms", "Neck",
"Abs", "Obliques", "Lower Back", "Glutes", "Quads", "Hamstrings", "Adductors", "Calves"];
const HOWTO = {"squat":{"how":"Set the bar in the rack at about chest height. Step under it and rest it on the meaty part of your upper back, not on your neck. Grip the bar a bit wider than your shoulders. Stand up, take two steps back, and set your feet about shoulder width apart with your toes turned out a little. Take a big breath into your belly and brace. Sit down and back, knees moving out over your toes, until your thighs are at least level with your knees. Drive up through your whole foot and breathe out near the top.","tips":"You should feel this mostly in the front of your thighs, with your glutes working hard out of the bottom. Think chest up, knees out, and push the floor away. A common mistake is letting your knees cave in, so push them out in line with your toes. Another is your heels lifting, so keep your weight in the middle of your foot. Do not let your lower back round at the bottom. Start light, and always squat inside a rack with the safety bars set just below your lowest point."},"smith_squat":{"how":"Set the bar at shoulder height and step under it so it rests on your upper back. Place your feet about shoulder width apart and a small step in front of the bar. Grip the bar just wider than your shoulders. Stand up and twist the bar to unhook it. Breathe in and brace your stomach. Bend your knees and sit down until your thighs are level with the floor or a little lower. Push up through your whole foot and breathe out as you stand. Twist the bar back onto the hooks when you finish.","tips":"You should feel this in the front of your thighs, with less work for your lower back than a free squat. Keep your chest up and push your knees out over your toes. If your heels lift, your feet are too close to the bar, so move them a little forward. If your lower back hurts, you may be going too deep or leaning too far back. Do not lock your knees hard at the top. Before you start, set the safety stops just below your lowest point so the bar cannot trap you."},"leg_press":{"how":"Sit in the machine with your back and hips flat against the pad. Place your feet in the middle of the plate, about shoulder width apart, toes pointing slightly out. Hold the side handles. Push the plate up and unlock the safety handles. Breathe in and slowly lower the plate by bending your knees toward your chest. Go down until your knees are at about a right angle or a bit deeper, as long as your lower back stays on the pad. Push the plate back up through your whole foot and breathe out.","tips":"You should feel this in the front of your thighs, with some glute work at the bottom. Think slow on the way down and strong on the way up. The most common mistake is going so deep that your hips curl up and your lower back peels off the pad, so stop just before that happens. Another mistake is letting your knees fall inward, so keep them in line with your toes. Never lock your knees straight at the top. Always lock the safety handles back in place before you get out."},"leg_press_high":{"how":"Sit in the machine with your back and hips flat against the pad. Place your feet high on the plate, wider than your shoulders, with your toes turned out a little. Hold the side handles, push the plate up and unlock the safety handles. Breathe in and lower the plate slowly, letting your knees move out and toward your chest. Go as deep as you can while your lower back stays on the pad. Drive the plate back up through your heels and breathe out as you push.","tips":"You should feel this in your glutes and the back of your thighs much more than in the front. Think push through the heels and squeeze your glutes as you press. If you feel it mostly in your quads, move your feet a little higher. If your toes lift or your heels come off, slow down and press through the heels. Do not let your lower back round off the pad at the bottom. Never lock your knees at the top, and always lock the safety handles before you get out."},"bulgarian":{"how":"Stand about two steps in front of a flat bench, facing away from it. Hold a dumbbell in each hand at your sides. Reach one foot back and rest the top of it on the bench. Your front foot should be far enough forward that your knee stays roughly over your foot at the bottom. Breathe in and lower straight down until your back knee is just above the floor. Push up through your front heel and breathe out. Do all your reps on one leg, then switch.","tips":"You should feel this mostly in the front thigh and glute of your front leg. Think straight down and straight up, like an elevator. If you wobble, start with lighter dumbbells and fix your eyes on one spot ahead. If your front heel lifts, step your front foot further out. If the back leg does the work, keep most of your weight on the front foot. Remember the weight logged is per dumbbell and the reps are per leg. Use a weight you can control, because falling sideways is the main risk."},"leg_ext":{"how":"Sit in the machine and adjust the back pad so your knees line up with the machine's pivot point. Set the lower pad so it rests on the front of your ankles, just above your feet. Hold the side handles and sit tall with your back against the pad. Breathe out and straighten your legs by lifting the pad up until your knees are almost fully straight. Pause and squeeze at the top for one second. Breathe in and lower the pad slowly back down until your knees are bent at about a right angle.","tips":"You should feel this only in the front of your thighs, with a strong squeeze at the top. Think lift with your thighs, not your hips. A common mistake is swinging the weight up fast, so use a weight you can pause with at the top. Another is your hips lifting off the seat, so hold the handles and stay seated. Lower slowly, taking about two to three seconds. Do not let the weight stack slam between reps. If your knees ache, check that they line up with the pivot point."},"leg_curl":{"how":"Lie face down on the machine, or sit in it if it is a seated version. Line your knees up with the machine's pivot point. Set the pad so it sits on the back of your lower legs, just above your heels. Hold the handles and press your hips into the pad. Breathe out and curl your heels toward your glutes as far as you can. Squeeze for a moment at the top. Breathe in and slowly lower the pad until your legs are almost straight.","tips":"You should feel this in the back of your thighs, with a strong squeeze near the top. Think heels to glutes and hips glued down. The most common mistake is your hips lifting off the pad to help the weight up, so lower the weight and press your hips down. Another is dropping the weight fast, so take about three seconds on the way back. Point your toes up toward your shins to get a stronger curl. Do not let your legs lock out hard at the bottom, keep a tiny bend."},"rdl":{"how":"Hold the bar with both hands just outside your thighs, palms facing you. Stand tall with your feet about hip width apart and a soft bend in your knees. Pull your shoulders back and brace your stomach. Breathe in and push your hips straight back, letting the bar slide down close to your thighs and shins. Keep your back flat. Go down until you feel a strong stretch in the back of your thighs, usually around knee height or a little lower. Drive your hips forward to stand tall and breathe out.","tips":"You should feel a deep stretch and pull in the back of your thighs, and your glutes squeezing as you stand. Think hips back, bar close, and keep your back flat. The biggest mistake is rounding your back to reach lower, so stop as soon as your back wants to round. Another is bending your knees too much, which turns it into a squat. Do not let the bar drift away from your legs. Keep your neck in line with your back by looking at the floor a little ahead of you."},"good_morning":{"how":"Sit on the end of a flat bench with your feet flat on the floor, a little wider than your hips. Rest a light bar on your upper back, the same spot as a squat, and hold it with both hands. Sit tall and brace your stomach. Breathe in and lean your upper body forward from your hips, keeping your back flat. Go down as far as you can without your back rounding, often until your chest is close to your thighs. Breathe out and sit back up tall.","tips":"You should feel this in your lower back muscles, with a light stretch through the glutes. Think long, flat back and hinge from your hips. The biggest mistake is rounding your back as you lean, so only go as low as you can stay flat. Another is using too much weight, so start with an empty bar or even a broomstick. Keep your chest proud and your eyes looking a little ahead. Move slowly both ways, no bouncing at the bottom. This is a light exercise, never chase heavy weight here."},"hip_thrust":{"how":"Sit on the machine with your upper back against the pad, just below your shoulder blades. Place your feet flat on the platform, about hip width apart. At the top, your shins should be close to straight up and down. Set the hip pad or belt across the crease of your hips. Tuck your chin and keep your ribs down. Breathe out and drive your hips up through your heels until your body is flat from knees to shoulders. Squeeze hard at the top for one second. Breathe in and lower slowly.","tips":"You should feel this mainly in your glutes, with the hardest squeeze at the top. Think push through your heels and squeeze your glutes together. A common mistake is arching your lower back at the top, so keep your chin tucked and ribs down. If you feel it in the front of your thighs, move your feet a little further out. If you feel it in your hamstrings, move them a little closer. Do not bounce off the bottom. Keep the movement smooth so your lower back stays safe."},"abductor":{"how":"Sit in the machine with your back against the pad. Place the outside of your knees against the pads and your feet on the foot rests. Set the start width so your legs begin close together. Hold the side handles and lean your upper body forward a little. Breathe out and push your knees out to the sides as far as you can. Pause for a moment at the widest point. Breathe in and let your legs come back in slowly until the weights almost touch.","tips":"You should feel this on the side and top of your hips, in the upper glute area. Think knees out and squeeze the side of your hips. Leaning forward a little helps the glutes do more of the work. A common mistake is letting the legs snap back in fast, so take two or three seconds on the way in. Another is using so much weight that you only move a few centimetres, so pick a weight you can push wide. Do not let the stack slam between reps."},"calf_standing":{"how":"Step onto the machine with the balls of your feet on the edge of the platform and your heels hanging off. Place your shoulders under the pads and stand tall with your knees straight but not locked. Feet should be about hip width apart, toes pointing forward. Breathe in and lower your heels slowly as far down as you can for a full stretch. Breathe out and push up onto your toes as high as you can. Hold at the top for two seconds, then lower slowly.","tips":"You should feel this in the back of your lower legs, burning near the top of each rep. Think full stretch at the bottom and a tall, hard squeeze at the top. The most common mistake is bouncing quickly through short reps, so slow down and pause at both ends. Another is bending your knees to help push, so keep your legs straight. Push through your big toe, not the outside of your foot. Keep a firm grip on the handles so you do not slip off the platform."},"calf_seated":{"how":"Sit on the machine with the balls of your feet on the foot plate and your heels hanging off. Set the knee pad so it rests firmly on top of your thighs, just above your knees. Release the safety lever. Breathe in and lower your heels slowly as far as they will go. Breathe out and push up onto your toes as high as you can. Pause at the top for a second. Lower back down slowly all the way on every rep.","tips":"You should feel this low in your calves, closer to your ankles than standing raises. Because your knees are bent, this works the lower calf muscle more. Think all the way down, all the way up. A common mistake is doing fast, short bounces, so slow down and use the full range. Another is lifting your heels only halfway, so push until you are high on your toes. Keep your feet pointing straight ahead. Always put the safety lever back on before you take your feet off the plate."},"back_ext":{"how":"Set the hip pad so the top of it sits just below your hip bones, letting you bend freely at the hips. Hook your heels under the foot pads. Cross your arms over your chest or lightly behind your head. Start with your body in a straight line. Breathe in and lower your upper body forward slowly by bending at the hips. Go down until you feel a stretch in your lower back and hamstrings. Breathe out and rise back up until your body is straight again.","tips":"You should feel this in your lower back, glutes and the back of your thighs. Think rise up until straight, then stop. The most common mistake is swinging up past straight and arching your back, which squeezes your spine, so stop when your body forms a line. Another is moving fast with momentum, so go slow both ways. Keep your chin tucked and your neck in line with your back. When body weight gets easy, hold a light plate against your chest instead of going faster."},"lunge":{"how":"Stand tall with a dumbbell in each hand at your sides and your feet about hip width apart. Take a long step forward with one leg. Breathe in and lower your body until both knees are bent at about a right angle and your back knee is just above the floor. Keep your chest up. Breathe out and push through your front heel to stand, bringing your back foot forward into the next step. Keep walking, switching legs each step, until you finish the reps for each leg.","tips":"You should feel this in the front of your thighs and your glutes, on the front leg. Think long step, chest up, drop straight down. If you lean forward a lot or your front heel lifts, take a longer step. If you feel wobbly, slow down and keep your feet a little wider apart, like walking on train tracks, not a tightrope. Do not let your front knee cave inward. Reps are per leg. Make sure you have a clear path with nothing to trip over."},"neck_flex":{"how":"Lie face up on a flat bench with your head and neck just off the end. Fold a towel and place it on your forehead, then rest a light plate on the towel. Hold the plate gently with both hands to keep it in place. Let your head lower back slowly a short way, only as far as feels comfortable. Breathe out and bring your chin up toward your chest by curling your neck forward. Breathe in and lower back slowly. Keep the movement small and smooth.","tips":"You should feel this in the front of your neck. Think slow, small nods, chin toward chest. The biggest mistake is using a heavy plate or jerking your head, so start very light, even just a towel or no weight at all. Another is dropping your head back too far, so only go a short way past level. Keep your shoulders flat on the bench so your neck does the work. Your neck is delicate, so stop right away if you feel sharp pain or dizziness."},"neck_side":{"how":"Lie on your side on a flat bench with your head and neck just off the end. Fold a towel and place it on the side of your head, then rest a light plate on the towel. Hold the plate gently with your top hand. Let your head lower slowly toward the floor a short way. Breathe out and lift your ear up toward your top shoulder. Breathe in and lower back slowly. Finish your reps, then turn over and do the other side.","tips":"You should feel this along the side of your neck. Think slow, small lifts, ear toward shoulder. The most common mistake is using too much weight or moving fast, so start with a very light plate or just a towel. Another is rolling your body to help, so keep your shoulders still and stacked. Do the same reps on each side. Your neck is delicate, so move gently and stop right away if you feel sharp pain, tingling or dizziness."},"inc_smith_press":{"how":"Set an adjustable bench to about 30 degrees and place it under the Smith bar. Lie back so the bar is above your upper chest, just below your collarbone. Plant your feet flat on the floor. Grip the bar a little wider than your shoulders and pull your shoulder blades back and down. Twist the bar to unhook it. Breathe in and lower the bar slowly until it lightly touches just below your collarbone. Breathe out and press the bar back up until your arms are almost straight.","tips":"You should feel this in the upper part of your chest, with some front shoulder and triceps help. Think shoulder blades pinned back, chest up, and press up. A common mistake is bouncing the bar off your chest, so touch lightly and pause. Another is letting your elbows flare straight out to the sides, so keep them about 45 degrees from your body. If you feel it mostly in your shoulders, lower the bench angle a little. Set the safety stops just above your chest before you start."},"inc_db_press":{"how":"Set an adjustable bench to about 30 degrees. Sit down with a dumbbell resting on each thigh. Lie back and use your knees to help lift the dumbbells up beside your chest. Plant your feet flat on the floor and pull your shoulder blades back and down. Start with your arms pressed up above your upper chest. Breathe in and lower the dumbbells slowly, elbows about 45 degrees from your body, until they are level with your chest. Breathe out and press them back up.","tips":"You should feel this in your upper chest, with some help from your front shoulders and triceps. Think lower slowly, deep stretch, then press up and slightly in. A common mistake is flaring your elbows straight out, which strains the shoulders, so keep them tucked at about 45 degrees. Another is cutting the range short, so lower until you feel a good stretch. Do not clank the dumbbells together at the top. The weight logged is per dumbbell. When done, bring them to your chest and sit up with them on your thighs."},"flat_db_press":{"how":"Sit on a flat bench with a dumbbell resting on each thigh. Lie back and use your knees to help lift the dumbbells beside your chest. Plant your feet flat on the floor. Pull your shoulder blades back and down into the bench, and keep them there the whole set. Press the dumbbells up above your chest. Breathe in and lower them slowly, elbows about 45 degrees from your body, until they are level with your chest. Breathe out and press them back up.","tips":"You should feel this across the middle of your chest, with your triceps helping. Think shoulder blades squeezed down into the bench, then push the dumbbells up and slightly together. A common mistake is letting your shoulders roll forward at the top, so keep your shoulder blades pinned. Another is flaring your elbows wide, so keep them at about 45 degrees. Lower slowly, taking about two seconds. Do not drop the dumbbells to the sides at the end. Bring them to your chest and sit up with them."},"mach_inc_press":{"how":"Adjust the seat so the handles start level with your upper chest. Sit with your back flat against the pad and your feet flat on the floor. Grip the handles with your palms facing down or in, depending on the machine. Pull your shoulder blades back and down. Breathe out and press the handles forward until your arms are almost straight. Breathe in and let the handles come back slowly until you feel a stretch across your chest.","tips":"You should feel this in your upper chest, with your front shoulders and triceps helping. Think chest up, shoulders down, and push through your palms. If you feel it mostly in your shoulders, the seat is likely too low, so raise it so the handles start at upper chest height. A common mistake is letting your shoulders lift off the pad, so keep your back flat. Another is letting the weight snap back, so control the return for about two seconds. Do not lock your elbows hard at the end."},"mach_inc_fly":{"how":"Adjust the seat so the handles line up with your upper chest. Sit with your back flat against the pad and your feet on the floor. Grab the handles with a slight bend in your elbows, and keep that same bend the whole time. Pull your shoulder blades back. Breathe out and bring your hands together in a wide hugging motion, moving them up and in. Squeeze for one second where your hands meet. Breathe in and let your arms open back out slowly until you feel a stretch.","tips":"You should feel this in your upper chest, with a strong squeeze when your hands come together. Think hug a big tree and squeeze your chest. Keep soft elbows, but do not let them bend more and more, or it turns into a press. A common mistake is opening too far back at the stretch, which strains the front of the shoulder, so stop when your hands are level with your body. Another is rushing, so take two seconds on the way back. Keep your back on the pad."},"cable_fly_low":{"how":"Set both cable pulleys to the lowest position and attach a handle to each. Grab one handle in each hand and step forward into the middle so there is tension on the cables. Stand with one foot slightly in front of the other and lean forward just a little. Start with your arms down and out to the sides, palms facing forward, elbows slightly bent. Breathe out and sweep your hands up and in until they meet in front of you at about chin height. Breathe in and lower slowly.","tips":"You should feel this in the upper part of your chest, near your collarbones. Think scoop up and in, hands finishing at chin height. Keep a slight bend in your elbows the whole time. A common mistake is pulling with your arms and turning it into a curl, so keep the elbow angle fixed. Another is shrugging your shoulders up as your hands rise, so keep your shoulders down and back. Lower slowly and feel the stretch. Stand steady with a split stance so the cables do not pull you off balance."},"pec_deck":{"how":"Adjust the seat so the handles are level with the middle of your chest. Sit with your back flat against the pad and feet on the floor. Grab the handles, or place your forearms on the pads, with a slight bend in your elbows. Pull your shoulder blades back. Breathe out and bring the handles together in front of your chest in a hugging motion. Squeeze for a full second in the middle. Breathe in and let your arms open back out slowly until you feel a stretch.","tips":"You should feel this across your chest, strongest when your hands meet. Think squeeze your chest together, not push with your arms. A common mistake is slamming the pads together, so bring them in under control and pause. Another is letting your shoulders roll forward, so keep your back on the pad and chest up. Do not let your arms swing too far back at the stretch, stop when your hands are level with your body. Control the return for about two seconds so the weight stack does not crash."},"flat_smith":{"how":"Place a flat bench under the Smith bar. Lie back so the bar is right above the nipple line of your chest. Plant your feet flat on the floor. Grip the bar a little wider than your shoulders. Squeeze your shoulder blades back and down into the bench. Twist the bar to unhook it. Breathe in and lower the bar slowly until it lightly touches your chest at the nipple line. Breathe out and press it back up until your arms are almost straight.","tips":"You should feel this across the middle of your chest, with your triceps and front shoulders helping. Think shoulder blades squeezed back, chest up, and press the bar away. A common mistake is letting the bar touch too high near your neck, so check the bench position before you start. Another is flaring your elbows straight out, so keep them about 45 degrees from your body. Do not bounce the bar off your chest. Always set the safety stops just above your chest so the bar cannot pin you."},"dip":{"how":"Grab the parallel bars and jump or step up so your arms are straight and holding your body up. Bend your knees and cross your ankles behind you. Lean your upper body forward a little to put the work on your chest. Breathe in and lower yourself slowly by bending your elbows, letting them go back and slightly out. Stop when your upper arms are level with the floor. Breathe out and push yourself back up until your arms are straight again.","tips":"You should feel this in your lower chest, with your triceps and front shoulders helping. Think lean forward, lower slowly, then push the bars down and away. The most common mistake is going too deep, which can strain the front of your shoulders, so stop when your upper arms are level. Another is swinging or kicking, so keep your body still. If you cannot do clean reps yet, use an assisted dip machine. Keep your shoulders down away from your ears, not shrugged up."},"pushup":{"how":"Place your hands on the floor a little wider than your shoulders, fingers pointing forward. Step your feet back so your body forms one straight line from your head to your heels. Squeeze your glutes and brace your stomach. Breathe in and lower your chest toward the floor, elbows going back at about 45 degrees from your body. Go down until your chest is just above the floor. Breathe out and push the floor away until your arms are straight again.","tips":"You should feel this in your chest, with your triceps and front shoulders helping. Think one straight plank, chest to the floor, then push the floor away. The most common mistake is letting your hips sag, so squeeze your glutes and stomach the whole time. Another is sticking your hips up high, so keep a straight line. Do not flare your elbows straight out to the sides. If full reps are too hard, put your hands on a bench. Keep your neck in line, looking at the floor."},"preacher_curl":{"how":"Adjust the seat so your armpits rest on the top of the angled pad. Sit down and lay the back of your upper arm flat on the pad. Hold a dumbbell with your palm facing up. Start with your arm almost straight but not fully locked. Breathe out and curl the dumbbell up toward your shoulder, keeping your upper arm flat on the pad. Squeeze at the top. Breathe in and lower the dumbbell slowly until your arm is almost straight again.","tips":"You should feel this in the front of your upper arm, especially near the bottom of each rep. Think upper arm glued to the pad, only the forearm moves. The most common mistake is lifting your elbow or shoulders off the pad to swing the weight, so pick a lighter dumbbell. Another is dropping fast at the bottom, so lower slowly for about three seconds. Do not fully lock out at the bottom, because the stretched position puts strain on the elbow. Stop just before your arm goes straight."},"incline_curl":{"how":"Set an incline bench to about 45 degrees. Sit back with your head and upper back on the pad and a dumbbell in each hand. Let your arms hang straight down behind your body, palms facing forward. Keep your upper arms still. Breathe out and curl both weights up by bending only at the elbows. Stop when your forearms are close to straight up and down. Breathe in and lower slowly until your arms are fully straight again, with a deep stretch at the bottom.","tips":"You should feel a big stretch in the front of your upper arm at the bottom and a hard squeeze in your biceps at the top. Think elbows stay behind you, curl with your pinkies slightly higher, and take three seconds on the way down. A common mistake is letting your elbows swing forward to finish the rep. Fix it by going lighter. Another mistake is lifting your head and shoulders off the pad. Start light, because the stretch puts a lot of load on the elbow and shoulder."},"db_curl":{"how":"Stand tall with your feet about hip-width apart and a dumbbell in each hand. Let your arms hang by your sides with your palms facing forward. Pin your elbows to your sides and brace your stomach. Breathe out and curl the weights up toward your shoulders, bending only at the elbows. Squeeze at the top for a moment. Breathe in and lower the weights slowly until your arms are fully straight. You can curl both arms together or one at a time.","tips":"You should feel your biceps working hard, not your shoulders or lower back. Keep your elbows still at your sides, turn your little finger up a little at the top, and lower slowly, because the lowering half builds the arm. The most common mistake is swinging your body to get the weight up. Fix it by standing against a wall or using lighter dumbbells. Another mistake is cutting the bottom short, so straighten your arms fully. Keep your wrists straight to protect them."},"rope_hammer":{"how":"Attach a rope to the low pulley of a cable machine. Stand facing the machine, about half a step back, feet hip-width apart. Hold one end of the rope in each hand with your thumbs pointing up and your palms facing each other. Pin your elbows to your sides. Breathe out and curl the rope up toward your shoulders, keeping your thumbs up the whole way. Squeeze at the top. Breathe in and lower slowly until your arms are straight.","tips":"You should feel the outer side of your upper arm and the top of your forearm working, which builds arm thickness. Keep your thumbs pointing up, elbows glued to your sides, and pull the rope ends apart slightly at the top. A common mistake is leaning back to lift more weight. Fix it by standing tall and choosing a lighter weight. Another mistake is letting the weight stack slam at the bottom, so control the lowering. Keep your wrists straight so they do not bend back."},"cable_curl":{"how":"Attach a straight or EZ bar to the low pulley of a cable machine. Stand facing the machine, feet hip-width apart, and hold the bar with your palms facing up, hands about shoulder-width apart. Step back slightly so the cable is tight. Pin your elbows to your sides. Breathe out and curl the bar up toward your chest. Stop just short of the top, where the pull is still on. Breathe in and lower slowly until your arms are straight.","tips":"You should feel steady pull on your biceps the whole set, because the cable never lets the tension drop. Keep your elbows still, stop just before the top so the muscle keeps working, and lower slowly for two to three seconds. A common mistake is letting your elbows drift forward at the top, which takes work off the biceps. Fix it by keeping your upper arms by your sides. Another mistake is rocking your hips. Brace your stomach and keep your wrists straight to protect them."},"hammer_curl":{"how":"Stand tall with your feet hip-width apart and a dumbbell in each hand. Let your arms hang by your sides with your palms facing your legs and your thumbs pointing forward. Pin your elbows to your sides and brace your stomach. Breathe out and curl the weights up toward your shoulders, keeping your thumbs up the whole way. Squeeze at the top. Breathe in and lower slowly until your arms are fully straight. You can lift both arms together or one at a time.","tips":"You should feel the outer part of your upper arm and the top of your forearm working. Keep your thumbs pointing up the whole time, elbows still, and lower slowly. A common mistake is swinging the weights up with your body. Fix it by standing tall and going a little lighter. Another mistake is letting the dumbbells cross over your body, so curl them straight up beside you. Keep your wrists in line with your forearms so they do not bend."},"tri_overhead":{"how":"Attach a rope to a cable set at about head height or lower. Hold the rope ends, turn around so you face away from the machine, and step forward into a split stance. Lean forward slightly. Bring your hands behind your head with your elbows bent and pointing forward. Breathe out and straighten your arms forward and up until they are almost locked. Breathe in and bend your elbows slowly, letting your hands go back behind your head for a full stretch.","tips":"You should feel a deep stretch along the back of your upper arm at the bottom, which is what makes this move so good. Keep your elbows pointing forward and close to your head, move only at the elbow, and pause in the stretch. A common mistake is letting your elbows flare out wide. Fix it by using a lighter weight. Another mistake is arching your lower back, so brace your stomach and keep your ribs down. Ease into the stretch to protect your elbows."},"tri_pushdown":{"how":"Attach a straight or V-shaped bar to the high pulley of a cable machine. Stand facing the machine, feet hip-width apart, and hold the bar with your palms facing down. Lean forward just a little. Pin your elbows to your sides with your forearms about level with the floor. Breathe out and push the bar down until your arms are fully straight. Squeeze for a moment. Breathe in and let the bar come back up slowly until your forearms are level again.","tips":"You should feel the back of your upper arms doing all the work. Keep your elbows pinned to your sides, move only your forearms, and lock your arms out fully at the bottom. The most common mistake is letting your elbows move forward and back, which turns it into a shoulder move. Fix it by using less weight. Another mistake is leaning over the bar and pushing with your body. Stand tall with your stomach braced. Keep your wrists straight so they stay safe."},"rope_pushdown":{"how":"Attach a rope to the high pulley of a cable machine. Stand facing the machine, feet hip-width apart, and hold the rope ends with your thumbs on top. Lean forward slightly. Pin your elbows to your sides with your forearms about level with the floor. Breathe out and push the rope down, spreading the two ends apart at the bottom as your arms straighten fully. Squeeze hard. Breathe in and let the rope rise slowly until your forearms are level again.","tips":"You should feel a strong squeeze on the outer back of your upper arms at the bottom. Keep your elbows pinned, push down then out, and hold the squeeze for a second. A common mistake is letting your elbows drift forward or flare as you push. Fix it by going lighter and keeping your upper arms still. Another mistake is cutting the bottom short, so straighten your arms fully every rep. Control the way up so the stack does not yank your arms."},"skullcrusher":{"how":"Lie on a flat bench with your feet flat on the floor and a dumbbell in each hand. Press the weights straight up over your chest with your palms facing each other. Now tilt your upper arms back a little so your elbows point up and slightly back. Breathe in and bend your elbows slowly, lowering the dumbbells down beside and behind your head. Stop when you feel a good stretch. Breathe out and straighten your arms back to the start.","tips":"You should feel the back of your upper arms stretching at the bottom and working hard on the way up. Lower behind your head, not to your face, keep your elbows pointing up, and move only at the elbow. A common mistake is letting your elbows flare out to the sides. Fix it by keeping them shoulder-width apart and using lighter weights. Another mistake is moving your upper arms back and forth. Lower slowly and stay in control so the weights stay well away from your face."},"reverse_curl":{"how":"Stand tall with your feet hip-width apart and a dumbbell in each hand. Let your arms hang by your sides with your palms facing behind you, so your grip is palms down. Pin your elbows to your sides. Breathe out and curl the weights up toward your shoulders, keeping your palms facing down and your wrists straight. Squeeze at the top. Breathe in and lower slowly until your arms are fully straight.","tips":"You should feel the top of your forearms and the outer part of your upper arm working. Go lighter than you think, keep your wrists flat and in line with your forearms, and keep your elbows still. A common mistake is letting your wrists bend down as you lift. Fix it by using less weight and squeezing the handle firmly. Another mistake is swinging your body. Stand tall and move slowly. Stop if you feel sharp pain in your wrist or elbow."},"wrist_curl":{"how":"Sit on the end of a bench with your feet flat. Hold a dumbbell in each hand with your palms facing up. Rest your forearms on your thighs so your wrists hang just past your knees. Breathe in and let the weights roll down slowly as your wrists bend toward the floor. Breathe out and curl your wrists up as high as you can, keeping your forearms flat on your legs. Squeeze at the top, then lower again. This is a small movement.","tips":"You should feel a burn in the inside of your forearms. Keep your forearms glued to your thighs, move only at the wrist, and use the full small range from fully down to fully up. A common mistake is lifting your forearms off your legs to help the weight up. Fix it by going lighter. Another mistake is moving too fast. Use slow, smooth reps. Start light, because wrists are small joints and do not like heavy jerks."},"pullup":{"how":"Grab the bar with your palms facing away from you, hands a bit wider than your shoulders. Hang with your arms fully straight in a dead hang. Squeeze your stomach and keep your legs still, crossed or straight. Breathe out and pull yourself up by driving your elbows down toward your ribs. Keep going until your chin is clearly over the bar. Breathe in and lower yourself slowly all the way back to a full dead hang before the next rep.","tips":"You should feel your lats, the big muscles down the sides of your back, doing most of the work. Start each rep by pulling your shoulders down, think elbows to your back pockets, and lower slowly. A common mistake is half reps that stop short of the bar or the bottom. Fix it by doing fewer full reps. Another mistake is kicking or swinging. If you swung to get up, count that set as a cheat set. Never drop fast into the bottom, so your shoulders stay safe."},"chinup":{"how":"Grab the bar with your palms facing you, hands about shoulder-width apart. Hang with your arms fully straight in a dead hang. Squeeze your stomach and keep your legs still. Breathe out and pull yourself up by driving your elbows down toward your sides. Keep going until your chin is clearly over the bar. Breathe in and lower yourself slowly back down to a full dead hang before the next rep.","tips":"You should feel your lats along the sides of your back and your biceps working together. Pull your shoulders down before you bend your arms, keep your chest up toward the bar, and lower slowly for two to three seconds. A common mistake is stopping halfway down. Fix it by returning to a full dead hang each rep. Another mistake is swinging your legs to get up. Keep your body still and do fewer clean reps. Avoid dropping fast at the bottom to protect your elbows and shoulders."},"pulldown":{"how":"Sit at the lat pulldown machine and set the thigh pad so your legs are locked in snugly. Grab the bar with your palms facing away, hands a bit wider than your shoulders. Sit tall with your chest up and lean back just slightly. Breathe out and pull the bar down to the top of your chest by driving your elbows down toward your sides. Squeeze for a moment. Breathe in and let the bar rise slowly until your arms are fully straight.","tips":"You should feel your lats, along the sides of your back, pulling the weight. Think about driving your elbows down, not back, keep your chest up, and let your arms stretch fully at the top. A common mistake is leaning way back and turning it into a row. Fix it by staying almost upright. Another mistake is pulling the bar behind your neck, so always pull to the front. Do not let the weight yank you up, so control every rep on the way up."},"pulldown_close":{"how":"Attach a close neutral-grip handle, where your palms face each other, to the lat pulldown. Sit down and set the thigh pad so your legs are held snugly. Grab the handle and sit tall with your chest up. Lean back just a touch. Breathe out and pull the handle down to the bottom of your chest, driving your elbows down and close to your sides. Squeeze. Breathe in and let it rise slowly until your arms are fully straight and you feel a stretch.","tips":"You should feel your lats working low down near your waist and a stretch under your armpits at the top. Lead with your elbows, keep your chest up to meet the handle, and pause for a second at the bottom. A common mistake is rocking your body back and forth to move the weight. Fix it by using less weight and staying still. Another mistake is shrugging your shoulders up at the top. Keep them down and away from your ears to protect your shoulders."},"rope_pullover":{"how":"Attach a rope to the high pulley of a cable machine. Hold the rope ends, step back a couple of steps and hinge forward at your hips with a flat back. Start with your arms out in front of you at about head height, almost straight with a soft bend in your elbows. Breathe out and sweep the rope down in an arc until your hands reach your thighs. Squeeze. Breathe in and let your arms rise back up slowly until you feel a stretch.","tips":"You should feel your lats doing the work, not your triceps or chest. Keep your elbows soft but fixed, sweep in a big arc, and control the way up. This is not a heavy move, so pick a weight you can move smoothly. A common mistake is bending your elbows and turning it into a pushdown. Fix it by using less weight. Another mistake is rounding your back. Keep your back flat and your stomach braced so your lower back stays safe."},"chest_sup_row":{"how":"Set an incline bench to about 30 to 45 degrees. Lie face down with your chest on the pad and your feet on the floor. Hold a dumbbell in each hand with your arms hanging straight down. Breathe out and row the weights up by pulling your elbows back past your body. Squeeze your shoulder blades together at the top. Breathe in and lower slowly until your arms are straight and your shoulders stretch forward.","tips":"You should feel your upper and middle back working, between and around your shoulder blades. Keep your chest on the pad, pull with your elbows, and pause for a second at the top. Because the bench holds you, there is zero strain on your lower back. A common mistake is lifting your chest off the pad to jerk the weight up. Fix it by going lighter. Another mistake is shrugging your shoulders up. Keep your neck relaxed and your shoulders down."},"cable_row":{"how":"Sit at the seated cable row machine with your feet on the footplate and your knees slightly bent. Hold the neutral-grip handle, palms facing each other. Sit tall with your chest up and your arms straight in front of you. Breathe out and pull the handle to your belly button, driving your elbows back close to your body. Squeeze your shoulder blades together. Breathe in and let your arms straighten slowly, letting your shoulders reach forward a little for a stretch.","tips":"You should feel your middle and upper back squeezing at the end of each pull. Keep your chest up, pull with your elbows, and pause for a second when the handle touches your stomach. A common mistake is rocking your whole body back and forth. Fix it by using less weight and keeping your body still. Another mistake is rounding your lower back at the front. Stay tall from your hips. Keep your stomach braced so your lower back stays safe."},"db_row":{"how":"Put your left knee and left hand on a flat bench. Plant your right foot on the floor beside the bench. Keep your back flat, about level with the floor. Hold a dumbbell in your right hand with your arm hanging straight down. Breathe out and pull the dumbbell up toward your hip, keeping your elbow close to your body. Squeeze at the top. Breathe in and lower it slowly until your arm is straight. Finish all reps, then switch sides.","tips":"You should feel your upper back and the side of your back working. Pull toward your hip, not your chest, think elbow to back pocket, and keep your shoulders level. A common mistake is twisting your body open to heave the weight up. Fix it by going lighter and keeping your hips and shoulders square to the floor. Another mistake is rounding your back. Keep it flat with your stomach braced. Let the bench take your weight so your lower back stays safe."},"straight_arm":{"how":"Attach a straight bar or rope to the high pulley of a cable machine. Stand facing it, step back, and hinge forward a little at your hips. Hold the bar with your palms facing down and your arms almost locked out in front of you at head height. Breathe out and sweep the bar down in an arc until it touches your thighs. Squeeze. Breathe in and let the bar rise slowly back up until you feel a stretch under your arms.","tips":"You should feel your lats, along the sides of your back, doing all the work. Keep your arms almost locked, push down with your palms, and squeeze hard when the bar reaches your thighs. A common mistake is bending your elbows, which turns it into a triceps pushdown. Fix it by going lighter. Another mistake is bending far forward and using your body weight. Keep your torso still and your stomach braced. Control the way up so your shoulders stay safe."},"y_raise":{"how":"Set an incline bench to about 30 to 45 degrees. Lie face down with your chest on the pad. Hold a light dumbbell in each hand with your arms hanging straight down and your thumbs pointing up. Breathe out and raise your arms up and out in front of you in a Y shape, until they are in line with your body. Hold for a moment. Breathe in and lower them slowly back down.","tips":"You should feel the middle of your back and the lower part of your traps working, not the top of your shoulders. Keep your thumbs up, pull your shoulder blades down and back, and pause at the top. Use light dumbbells, even 2 to 5 kg is plenty. A common mistake is shrugging your shoulders up to your ears. Fix it by going lighter and thinking shoulders down. Another mistake is swinging. Move slowly so your shoulders stay healthy."},"shrug":{"how":"Stand tall with your feet hip-width apart and a heavy dumbbell in each hand. Let your arms hang straight by your sides with your palms facing your legs. Keep your chest up and your arms straight. Breathe out and lift your shoulders straight up toward your ears as high as you can. Hold the squeeze for a second. Breathe in and lower your shoulders slowly all the way down for a full stretch.","tips":"You should feel the traps, the muscles between your neck and shoulders, squeezing hard at the top. Go straight up and down, hold each rep at the top, and let your shoulders drop fully at the bottom. A common mistake is rolling your shoulders in circles. Fix it by moving only up and down. Another mistake is bending your elbows to pull the weight. Keep your arms straight like hooks. Keep your head still and looking forward to protect your neck."},"cable_ohp_1arm":{"how":"Set a cable to the low pulley and attach a single handle. Stand side-on or facing away, feet about shoulder-width apart, and bring the handle up to your shoulder with your palm facing forward or in. Brace your stomach and squeeze your bum. Breathe out and press the handle straight up until your arm is straight above you. Breathe in and lower it slowly back to your shoulder. Finish all reps, then switch arms.","tips":"You should feel the front and side of your shoulder working, with your stomach working to keep you steady. Press straight up, keep your wrist stacked over your elbow, and stand tall without leaning. A common mistake is leaning your body away from the working arm. Fix it by using less weight and bracing harder. Another mistake is arching your lower back. Keep your ribs down and your bum squeezed. Do the same reps on both arms so they stay even."},"bb_ohp":{"how":"Set the bar in a rack at about shoulder height. Grab it with your hands just outside your shoulders, palms facing forward. Unrack it so it rests on the front of your shoulders, elbows slightly in front of the bar. Stand with your feet hip-width apart. Squeeze your bum, brace your stomach, and keep your ribs down. Take a big breath, then press the bar straight up, moving your head back slightly so the bar passes your face. Lock out overhead and breathe out. Lower it slowly back to your shoulders.","tips":"You should feel your shoulders and triceps pushing, with your whole body tight. Squeeze your bum and keep your ribs down so your lower back does not arch, push your head through once the bar passes your face, and keep the bar path straight. A common mistake is leaning back to push. Fix it by using less weight. Another mistake is pressing the bar out in front of you. Keep it over your middle foot. Always use a rack so you never have to lift the bar from the floor."},"db_ohp":{"how":"Set a bench upright, at or just below straight up. Sit with your back flat against the pad and your feet flat on the floor. Hold a dumbbell in each hand at shoulder height, palms facing forward, elbows slightly in front of your body. Breathe out and press the weights straight up until your arms are almost locked above your head. Breathe in and lower them slowly back down to shoulder height. The weight you log is per dumbbell.","tips":"You should feel your shoulders working, mostly the front and sides, with your triceps helping. Keep your back flat on the bench, press up and slightly in, and lower to about chin height for a full range. A common mistake is arching your back off the pad to push more weight. Fix it by going lighter. Another mistake is flaring your elbows straight out to the sides. Keep them a little forward. Get the weights to your shoulders carefully before you start."},"cable_lat_raise":{"how":"Attach an ankle cuff to the low pulley and wrap it around your wrist. Stand side-on to the machine with the cable running behind your body. Step away so the cable is tight. Hold the machine with your free hand for balance. With a slight bend in your elbow, breathe out and raise your arm out to the side, leading with your elbow, until it reaches shoulder height. Breathe in and lower it slowly. Finish all reps, then switch arms.","tips":"You should feel the side of your shoulder burning, not your traps or neck. Lead with your elbow, think about reaching out wide, not up, and stop at shoulder height. The cuff takes your grip out of it so your shoulder does all the work. A common mistake is shrugging as you lift. Fix it by keeping your shoulder down and using less weight. Another mistake is leaning away to swing it up. Stay still and move slowly to keep your shoulder joint safe."},"db_lat_raise":{"how":"Stand tall with your feet hip-width apart and a light dumbbell in each hand. Let your arms hang by your sides with a slight bend in your elbows. Lean forward just a little. Breathe out and raise your arms out to the sides, leading with your elbows, until they reach shoulder height. Pause for a moment. Breathe in and lower the weights slowly back down to your sides.","tips":"You should feel the side of your shoulders burning. Lead with your elbows, keep your little finger level with your thumb or a touch higher, and stop at shoulder height. The most common mistake is swinging the weights up with your body. Fix it by picking lighter dumbbells and moving slowly. Another mistake is shrugging your shoulders up to your ears. Keep them down. Lifting much higher than shoulder height or swinging hard can strain your shoulder, so stay controlled."},"rev_pec_deck":{"how":"Sit facing the pec deck machine with your chest against the pad. Set the seat so the handles are at shoulder height. Set the arms to the reverse position. Grab the handles with your palms facing in or down and your arms almost straight in front of you. Breathe out and push your arms out and back in a wide arc until they are in line with your body. Pause. Breathe in and let your arms return slowly to the front.","tips":"You should feel the back of your shoulders working, not the middle of your back. Push out with the back of your shoulder, not by squeezing your shoulder blades together, keep your arms almost straight, and pause at the end. A common mistake is pinching your shoulder blades, which moves the work to your upper back. Fix it by using less weight and thinking about reaching wide. Another mistake is jerking the handles. Keep your chest on the pad and move slowly to protect your shoulders."},"face_pull":{"how":"Set a cable pulley at about head height and clip on a rope. Grab the rope ends with your palms facing down. Step back until your arms are straight and the weight lifts off the stack. Stand tall with a soft bend in your knees. Breathe out as you pull the rope toward your forehead, splitting the ends apart and driving your elbows high and wide. Finish with your knuckles pointing up at the ceiling. Hold for one second, then breathe in as you let your arms go straight again.","tips":"You should feel this in the back of your shoulders and between your shoulder blades. Think about pulling the rope apart, not just back. Keep your elbows at least as high as your hands. Turn your knuckles to the ceiling at the end, which keeps your shoulders back. A common mistake is leaning back and using your body to yank the weight. Fix it by going lighter and standing still. Another mistake is shrugging up to your ears, so keep your neck long. Use a light weight and smooth reps to protect your shoulders."},"plank":{"how":"Lie face down on the floor. Put your forearms on the ground with your elbows right under your shoulders. Stretch your legs back and rest on your toes, feet about hip width apart. Lift your body off the floor so you make one straight line from your head to your heels. Squeeze your glutes and pull your ribs down toward your hips. Look at the floor just in front of your hands. Breathe slowly and steadily the whole time. Hold for the full time, then lower your knees to rest.","tips":"You should feel your stomach working hard, with some work in your glutes and shoulders too. Squeeze your glutes like you are holding a coin. Tuck your ribs down so your lower back stays flat. Push the floor away with your forearms. The most common mistake is letting your hips sag, which puts stress on your lower back. Another is pushing your hips up high, which makes it too easy. Use a mirror or a video to check your line. Stop the set if your lower back starts to ache."},"hang_leg_raise":{"how":"Grab a pull-up bar with an overhand grip, hands about shoulder width apart. Hang with your arms straight and your feet off the floor. Pull your shoulders down a little so you are not hanging loose. Breathe out and curl your hips up as you lift your legs. Bend your knees if straight legs are too hard. Bring your knees or feet up until your hips roll forward and your lower back rounds. Pause for a second. Breathe in as you lower your legs slowly until they hang straight again, without swinging.","tips":"You should feel this deep in your lower stomach, not mostly in the front of your hips. Think about curling your hips up toward your chest, not just lifting your legs. Lower your legs slowly, taking two to three seconds. The most common mistake is swinging. Fix it by pausing at the bottom of each rep until your body is still. Another mistake is only lifting your legs to hip height, which works the hip muscles more than the abs. Use straps if your grip gives out first. Get down from the bar carefully."},"cable_crunch":{"how":"Set a cable pulley up high and clip on a rope. Kneel facing the machine, about a step away. Hold the rope ends beside your head. Sit your hips back a little so they stay above your knees. Breathe out hard as you round your spine and bring your elbows down toward your knees. Keep your hips still the whole time. Squeeze your stomach at the bottom for one second. Breathe in as you slowly uncurl and let the cable pull you back up to the start.","tips":"You should feel a strong squeeze in your stomach, from just under your chest down to your belly button. Think about bringing your ribs toward your hips. Keep your hands locked by your head so your arms do not pull the weight. The most common mistake is rocking your hips back and forth, which turns it into a hip move. Fix it by keeping your hips frozen in place. Another mistake is going too heavy and pulling with your arms. Pick a weight you can control. Put a mat under your knees for comfort."},"bb_bench":{"how":"Lie on a flat bench with your eyes under the bar. Plant your feet flat on the floor. Grab the bar a bit wider than shoulder width. Pinch your shoulder blades together and down, and keep a small arch in your upper back. Lift the bar off the rack and hold it over your shoulders with straight arms. Breathe in and lower the bar slowly until it touches your mid chest. Keep your elbows angled slightly in toward your body. Breathe out as you press the bar back up to straight arms.","tips":"You should feel this in your chest, with help from the front of your shoulders and your triceps. Push your feet into the floor to stay tight. Keep your shoulder blades pinched the whole set. Press the bar up and slightly back over your shoulders. A common mistake is flaring your elbows straight out to the sides, which can hurt your shoulders. Tuck them in a little. Another is bouncing the bar off your chest, so touch softly. Always use a spotter or set the safety bars just under chest height."},"inc_bb_bench":{"how":"Set the bench at about 30 degrees. Lie back with your eyes under the bar and plant your feet flat on the floor. Grab the bar a bit wider than shoulder width. Pinch your shoulder blades back and down. Lift the bar off the rack and hold it over your upper chest with straight arms. Breathe in and lower the bar slowly until it touches just under your collarbone. Keep your forearms straight up and down. Breathe out as you press the bar back up to straight arms.","tips":"You should feel this in your upper chest, near your collarbone, with some front shoulder and triceps. Keep the bench low, about 30 degrees, since a steeper bench turns it into a shoulder press. Keep your shoulder blades pinched and your chest up. The most common mistake is lowering the bar too low on your chest. Fix it by aiming just under the collarbone. Another mistake is lifting your hips off the bench to push more weight. Keep your glutes down. Use a spotter or safety bars on every heavy set."},"mach_chest_press":{"how":"Set the seat so the handles line up with your mid chest. Sit with your back flat on the pad and your feet flat on the floor. Grab the handles with the grip the machine gives you. Pinch your shoulder blades back. Breathe out as you push the handles forward until your arms are almost straight. Do not lock your elbows hard. Breathe in as you let the handles come all the way back slowly, until you feel a full stretch across your chest. Then press again.","tips":"You should feel your chest working, especially the stretch at the back of each rep. Keep your back and head on the pad the whole time. Think about squeezing your arms together as you push. Let the handles come all the way back for a full stretch, but stay in control. A common mistake is cutting the reps short. Another is letting your shoulders roll forward at the front. Keep them pinned back. Set the seat height right before your first set, since a bad height can strain your shoulders."},"cable_fly_mid":{"how":"Set both cable pulleys at shoulder height and attach single handles. Grab one handle in each hand and take a step forward so the cables pull your arms back. Stand with one foot in front of the other for balance. Keep a soft bend in your elbows. Breathe out as you bring your hands together in front of your chest in a wide hugging arc. Squeeze where your hands meet for one second. Breathe in as you open your arms slowly until you feel a stretch across your chest.","tips":"You should feel your chest squeezing as your hands come together and stretching as they open. Picture hugging a big tree. Keep the bend in your elbows the same the whole rep, so your arms move like one piece. Squeeze hard where your hands meet. A common mistake is bending and straightening your elbows, which turns it into a press. Another is going so heavy that your shoulders roll forward. Use a weight you can hold for a pause. Do not let the cables yank your arms back too far."},"cable_fly_high":{"how":"Set both cable pulleys up high and attach single handles. Grab one in each hand and step forward so your arms are pulled up and back. Stand with one foot in front of the other and lean forward a little. Keep a soft bend in your elbows. Breathe out as you sweep your hands down and together in a wide arc. Finish with your hands in front of your belly button. Squeeze for one second. Breathe in as you let your arms rise back up slowly until you feel a stretch.","tips":"You should feel this in the lower part of your chest. Think about pulling your hands down and in, toward your belly button. Keep the bend in your elbows the same from start to finish. Keep your chest up and proud. A common mistake is letting your shoulders round forward, which takes the work off your chest. Another is using your body weight to pull the cables down. Stand steady and use a weight you can control. Do not let the cables pull your arms too far back at the top."},"landmine_press":{"how":"Put one end of a barbell in a landmine holder or a corner. Stand facing the other end in a split stance, feet about hip width apart. Hold the bar end in one hand at the front of your chest, with your elbow tucked in. Brace your stomach. Breathe out as you press the bar up and across toward the middle of your body, until your arm is almost straight. Breathe in as you lower it back to your chest slowly. Do all your reps on one arm, then switch.","tips":"You should feel this in your upper chest and the front of your shoulder. Press up and across, so your hand ends near the middle of your body. Reach a little at the top to squeeze your chest. Keep your body still and your stomach braced. A common mistake is twisting your hips to move the bar. Fix it by squeezing your glutes and staying square. Another is pressing straight up instead of across, which works your shoulder more. Make sure the bar end is locked in place so it cannot slide."},"tbar_row":{"how":"Load the T-bar or a landmine bar and stand over it with your feet about shoulder width apart. Hinge at your hips with a slight bend in your knees until your chest leans forward. Grab the handle with both hands. Keep your chest up and your back flat. Let your arms hang straight. Breathe out as you pull the handle up to your stomach, squeezing your shoulder blades together. Pause for a second. Breathe in as you lower the weight slowly until your arms are straight again.","tips":"You should feel this in the middle of your back, between your shoulder blades, and in your lats. Think about pulling with your elbows, not your hands. Squeeze your shoulder blades together at the top. Keep your chest up so your back stays flat. A common mistake is standing up more and more as you pull, which turns it into a shrug. Stay in the same hinge. Another is rounding your lower back. Use less weight and keep a flat back. Stop if you feel any pain in your lower back."},"bb_row":{"how":"Stand with your feet about hip width apart and the bar over your mid foot. Grab it with an overhand grip, a bit wider than shoulder width. Hinge at your hips with soft knees until your body leans forward to about 45 degrees. Keep your back flat and let the bar hang at arm's length. Brace your stomach. Breathe out as you pull the bar to your belly button, driving your elbows back. Pause for a second. Breathe in as you lower the bar slowly until your arms are straight.","tips":"You should feel this across your upper back and lats, with some work in your biceps. Lead with your elbows and squeeze your shoulder blades at the top. Keep your body angle the same on every rep. The most common mistake is jerking the bar up with your hips and back. Fix it by lowering the weight and using a smooth pull. Another is rounding your back. Keep your chest up and your stomach tight. If your lower back gets tired before your upper back, rest or switch to a supported row."},"seal_row":{"how":"Set a flat bench up high on blocks, or use a seal row bench. Put a barbell under it. Lie face down on the bench with your chin just past the end. Reach down and grab the bar with an overhand grip, a bit wider than shoulder width. Let your arms hang straight. Breathe out as you pull the bar up toward the bench, driving your elbows back. Squeeze your shoulder blades together at the top. Breathe in as you lower the bar slowly until your arms are straight again.","tips":"You should feel this in your upper back, between your shoulder blades, and in your rear shoulders. Since your chest is on the bench, all the work goes into your back. Keep your chest pressed into the pad the whole time. Think about pulling your elbows up to the ceiling. A common mistake is lifting your chest off the bench to get the bar higher. Fix it by using less weight. Another is cutting the reps short at the bottom. Let your arms go fully straight. Get on and off the high bench carefully."},"meadows_row":{"how":"Put one end of a barbell in a landmine holder or a corner and load the other end. Stand side on to the bar in a split stance, with your front foot near the plates. Hinge forward and rest your free forearm on your front knee. Grab the fat end of the bar with an overhand grip. Keep your back flat. Breathe out as you pull your elbow high and back, past your body. Breathe in as you lower the bar slowly until your arm is straight. Finish one arm, then switch.","tips":"You should feel this in your lats and upper back on the side that is pulling. Let the weight stretch your back at the bottom of each rep. Drive your elbow up and back, toward the ceiling. Keep your hips and shoulders square to the floor. A common mistake is twisting your body to swing the bar up. Fix it by bracing on your knee and using less weight. Another is gripping hard with a bent wrist. Use straps if your grip fails. Keep your back flat to protect it."},"mach_row":{"how":"Set the seat so the handles are at about chest height when your arms are straight. Sit down and press your chest firmly against the pad. Plant your feet. Grab the handles and let your arms reach out fully. Breathe out as you pull your elbows back, squeezing your shoulder blades together. Hold the squeeze for one second. Breathe in as you let the handles go forward slowly, until your arms are straight and you feel a stretch across your back.","tips":"You should feel this in the middle of your back and your lats. Keep your chest on the pad the whole time. Think about pulling with your elbows and squeezing your shoulder blades. Go slow on the way out, about two to three seconds. A common mistake is leaning back off the pad to move more weight. Fix it by lowering the weight. Another is shrugging your shoulders up to your ears. Keep your neck long and your shoulders down. Adjust the seat and chest pad before your first set so you fit the machine."},"wide_cable_row":{"how":"Clip a wide straight bar to a seated cable row. Sit down and put your feet on the footplate with your knees slightly bent. Grab the bar with an overhand grip, hands wider than your shoulders. Sit tall with your chest up and your arms straight. Breathe out as you pull the bar to the bottom of your chest, keeping your elbows out wide. Squeeze your shoulder blades together for one second. Breathe in as you let the bar go forward slowly until your arms are straight again.","tips":"You should feel this across your upper back and in the back of your shoulders. Keep your elbows out to the sides, about level with your chest. Think about pulling your elbows back and apart. Sit tall and keep your body still. A common mistake is rocking your body back and forth to move the weight. Fix it by locking your upper body in place. Another is pulling the bar to your belly, which works your lats more. Aim for the bottom of your chest. Keep your lower back flat, not rounded."},"sa_pulldown":{"how":"Clip a single handle to a high cable. Sit at the pulldown seat with the knee pad snug on your legs, or kneel facing the cable. Grab the handle with one hand and let your arm reach up fully, so you feel a big stretch along your side. Breathe out as you pull your elbow down toward your hip. Keep your chest up. Squeeze for one second at the bottom. Breathe in as you let the handle rise slowly until your arm is straight. Finish one side, then switch.","tips":"You should feel this along the side of your back, from your armpit down toward your waist. Think about pulling your elbow down to your back pocket. Let your shoulder rise at the top to get a big stretch. Keep your chest up and your body still. A common mistake is leaning to the side to pull the weight. Fix it by sitting tall and using less weight. Another is pulling with your biceps. Hold the handle loosely, like a hook. Control the weight on the way up."},"deadlift":{"how":"Stand with your feet about hip width apart and the bar over your mid foot. Hinge at your hips and bend your knees to grab the bar just outside your legs. Drop your hips until your shins touch the bar. Flatten your back and lift your chest. Take a big breath into your stomach and brace hard. Push the floor away with your legs and stand up tall, keeping the bar close. Breathe out at the top. Then push your hips back and lower the bar along your legs to the floor.","tips":"You should feel this in your glutes, hamstrings and the muscles along your spine. Keep the bar touching or close to your legs the whole way. Think about pushing the floor away, not pulling with your back. Squeeze your glutes at the top. The biggest mistake is rounding your lower back. Fix it by bracing harder and lowering the weight. Another is leaning back at the top, so just stand up straight. Start light and build up over many weeks. Stop if you feel sharp pain."},"bb_shrug":{"how":"Set a barbell in a rack at about thigh height. Stand close and grab it with an overhand grip, just outside your thighs. Lift it out and stand tall with your arms straight and your feet about hip width apart. Breathe out as you shrug your shoulders straight up toward your ears. Hold at the top for one second. Breathe in as you lower your shoulders slowly until you feel a stretch in your neck and upper back. Keep your arms straight the whole time.","tips":"You should feel this in your traps, the muscles between your neck and shoulders. Think about lifting your shoulders straight up to your ears. Hold the squeeze for a full second at the top. Keep your arms long, like ropes. A common mistake is rolling your shoulders in a circle, which adds risk and no benefit. Just go up and down. Another is bending your elbows to help lift. Keep them straight. Use straps if your grip fails first. Keep your chin level, not pushed forward."},"mach_shoulder_press":{"how":"Set the seat so the handles sit just under your shoulder height. Sit with your back flat on the pad and your feet flat on the floor. Grab the handles with your palms facing forward or facing in. Brace your stomach. Breathe out as you press the handles up until your arms are almost straight. Do not lock your elbows hard. Breathe in as you lower the handles slowly back to just under shoulder height. Keep your back on the pad the whole time.","tips":"You should feel this mainly in the front and sides of your shoulders, with some triceps. Press straight up and keep your wrists over your elbows. Lower slowly, taking about two to three seconds. Keep your head and back against the pad. A common mistake is arching your lower back off the pad to push more weight. Fix it by bracing your stomach and lowering the weight. Another is cutting the reps short. Bring the handles all the way down to shoulder height. Set the seat height right to protect your shoulders."},"arnold_press":{"how":"Sit on a bench with the back set upright. Hold a dumbbell in each hand at shoulder height, with your palms facing you and your elbows in front. Plant your feet flat on the floor. Brace your stomach. Breathe out as you press the dumbbells up, turning your palms out to face forward as you go. Finish with your arms almost straight over your head. Breathe in as you lower the dumbbells slowly, turning your palms back to face you at the bottom.","tips":"You should feel this all around your shoulders, front and sides, with some triceps. Make the turn smooth and do it during the press, not before or after. Press up in a straight line over your shoulders. Keep your back against the bench. A common mistake is turning your palms first and then pressing, which turns it into a normal press. Another is arching your lower back. Brace your stomach and use lighter dumbbells. Lower the dumbbells under control, and do not drop them at the end of the set."},"landmine_ohp":{"how":"Put one end of a barbell in a landmine holder or a corner. Kneel on one knee facing the bar. If you press with your right arm, put your right knee down. Hold the bar end in one hand at your shoulder. Squeeze your glutes and brace your stomach. Breathe out as you press the bar up and forward until your arm is straight. Breathe in as you lower it back to your shoulder slowly. Do all your reps on one arm, then switch sides and knees.","tips":"You should feel this in the front of your shoulder and your upper chest, with your core keeping you steady. The angled path is easy on your shoulders. Press up and forward, reaching at the top. Keep your body tall and still. A common mistake is leaning back to push the bar. Fix it by squeezing the glute on your down knee. Another is letting your elbow flare out wide. Keep it a little in front of your body. Put a pad under your knee and make sure the bar end cannot slide."},"mach_lat_raise":{"how":"Set the seat so your shoulders line up with the machine's pivot point. Sit down with your chest against the pad if it has one. Put the pads on the outside of your upper arms, just above your elbows. Grab the handles lightly. Breathe out as you lift your elbows out to the sides until your arms are level with your shoulders. Pause for a second. Breathe in as you lower your arms slowly, taking two to three seconds, until the weight almost touches the stack.","tips":"You should feel this in the side of your shoulders. Think about pushing your elbows out to the walls, not lifting with your hands. Lower the weight slowly, since that is where a lot of the work happens. Keep your shoulders down, away from your ears. A common mistake is shrugging up to move the weight, which works your traps. Fix it by using less weight. Another is lifting too high above your shoulders. Stop at shoulder level. Line the seat up with the pivot so your shoulders move freely."},"db_rear_fly":{"how":"Set a bench to a low incline. Lie face down with your chest on the pad and your feet on the floor. Hold a light dumbbell in each hand with your arms hanging straight down and your palms facing each other. Keep a soft bend in your elbows. Breathe out as you sweep your arms out wide to the sides, until they are about level with your body. Pause for a second. Breathe in as you lower the dumbbells slowly back down until your arms hang straight again.","tips":"You should feel this in the back of your shoulders. Think about pushing the dumbbells out to the walls, not up to the ceiling. Keep the same small bend in your elbows the whole time. Use light weights, since this is a small muscle. A common mistake is squeezing your shoulder blades hard together, which turns it into an upper back move. Keep them still. Another is going too heavy and swinging. Keep your chest on the pad. Lower slowly and do not let the dumbbells crash together."},"upright_row":{"how":"Clip a straight bar to a low cable. Stand facing the machine with your feet about hip width apart. Grab the bar with an overhand grip, hands wider than your shoulders. Stand tall with your arms hanging straight. Breathe out as you pull your elbows up and out to the sides, leading with your elbows. Stop when your elbows reach shoulder height. Pause for a second. Breathe in as you lower the bar slowly until your arms are straight again.","tips":"You should feel this in the side of your shoulders, with some work in your traps. Lead with your elbows and keep them higher than your hands. Use a wide grip, which is kinder on your shoulders. Stand tall and keep your body still. A common mistake is pulling your elbows higher than your shoulders, which can pinch your shoulder joint. Stop at shoulder height. Another is using a narrow grip. Keep your hands wide. If you feel pinching in your shoulder, pull lower or skip it that day."},"ez_curl":{"how":"Grab an EZ bar on the angled parts of the handle, about shoulder width apart, with your palms facing up. Stand tall with your feet about hip width apart and your arms straight. Keep your elbows at your sides. Breathe out as you curl the bar up toward your shoulders, bending only at your elbows. Squeeze your biceps at the top. Breathe in as you lower the bar slowly until your arms are fully straight again. Keep your upper body still on every rep.","tips":"You should feel this in the front of your upper arms. Keep your elbows still at your sides, like they are pinned there. Lower the bar slowly, taking about two to three seconds. Squeeze hard at the top. The bent bar is easier on your wrists than a straight bar. A common mistake is swinging your body to lift the weight. Fix it by standing tall and using less weight. Another is not straightening your arms at the bottom. Go all the way down. Keep your wrists straight, not bent back."},"bayesian_curl":{"how":"Set a cable pulley at the lowest point and clip on a single handle. Grab it with one hand, palm facing forward. Turn away from the machine and step forward until your arm is pulled behind your body. Stand in a split stance. Keep your elbow pointing down and a little behind you. Breathe out as you curl the handle up toward your shoulder, keeping your elbow still. Squeeze at the top. Breathe in as you lower it slowly until your arm is straight and stretched behind you. Finish one arm, then switch.","tips":"You should feel this in the front of your upper arm, with a big stretch at the bottom. Let your arm go fully straight behind you on every rep. Keep your elbow pinned in place, a little behind your body. Squeeze hard at the top. A common mistake is letting your elbow swing forward as you curl, which takes away the stretch. Fix it by using less weight. Another is leaning forward to help. Stand tall and steady. Control the weight on the way down so it does not yank your arm."},"spider_curl":{"how":"Set a bench to about 45 degrees. Lie face down with your chest on the top of the pad and your feet on the floor. Hold a dumbbell in each hand with your arms hanging straight down and your palms facing forward. Breathe out as you curl the dumbbells up toward your shoulders, keeping your upper arms still and pointing at the floor. Squeeze hard at the top. Breathe in as you lower the dumbbells slowly until your arms are fully straight again.","tips":"You should feel a strong squeeze in your biceps, mostly at the top. Your arms hang in front of your body, so you cannot swing. Keep your upper arms still and pointing straight down. Squeeze hard at the top for one second. A common mistake is moving your elbows forward or back to help lift. Fix it by using lighter dumbbells. Another is cutting the reps short at the bottom. Let your arms go fully straight. Keep your chest on the pad and your wrists straight."},"conc_curl":{"how":"Sit on the end of a bench with your feet wide and flat on the floor. Hold one dumbbell with your palm facing up. Rest the back of your upper arm on your inner thigh, just above the knee. Let the arm hang almost straight. Breathe out as you curl the dumbbell up toward your shoulder. Squeeze at the top for a second. Breathe in as you lower it slowly until your arm is nearly straight again. Do all your reps, then switch arms.","tips":"You should feel a strong squeeze in the front of your upper arm, and nothing in your back. Keep your elbow pinned to your thigh the whole time. Turn your little finger up a bit at the top for a harder squeeze. A common mistake is swinging your body or lifting the elbow off the leg. Pick a lighter dumbbell and slow down. Another mistake is cutting the bottom short, so let the arm open up fully. Do not let the weight drop fast and jerk your elbow straight."},"ez_skull":{"how":"Lie flat on a bench with your feet on the floor. Hold the EZ bar on the angled parts with a close grip, palms facing away. Press the bar straight up over your chest. Tip your arms back a little so they point toward your head. Breathe in as you bend only your elbows and lower the bar slowly behind your head. Stop when you feel a deep stretch in the back of your arms. Breathe out and straighten your arms to bring the bar back up.","tips":"You should feel this in the back of your upper arms. Keep your elbows pointing up and close together. Think of moving only at the elbow, like a hinge. A common mistake is letting the elbows flare out wide. Fix it by using a lighter weight and squeezing them in. Another mistake is moving the upper arms forward and back, which turns it into a press. Keep them still. Lower the bar with control every rep, and ask for a spotter or use light weight if you are new to it."},"jm_press":{"how":"Set a flat bench under the Smith machine so the bar lines up over your lower chest. Lie down with your feet flat. Grip the bar with your hands a bit closer than shoulder width. Unrack it and hold it with straight arms. Breathe in as you lower the bar toward your chin, letting your elbows bend and travel forward toward your feet. Stop a few centimetres above your chin and throat. Breathe out and press the bar back up to straight arms.","tips":"You should feel this mostly in the back of your arms, with a little chest. Keep your elbows pointing toward your feet, not out to the sides. Let the bar come down in a slight curve, half press and half skullcrusher. A common mistake is going too heavy too soon, which hurts the elbows. Start light and add weight slowly. Another mistake is letting the elbows flare, so keep them tucked. Always set the Smith safety stops just above your face height before you start."},"cg_bench":{"how":"Lie on a flat bench with your eyes under the bar and your feet flat on the floor. Grip the bar with your hands about shoulder width apart. Pull your shoulder blades back and down. Unrack the bar and hold it over your chest with straight arms. Breathe in as you lower the bar slowly to your lower chest, keeping your elbows close to your sides. Touch lightly, then breathe out and press the bar straight back up until your arms are locked.","tips":"You should feel the back of your arms working hard, plus some chest and front shoulder. Keep your elbows tucked in at about 30 to 45 degrees from your body. Push your feet into the floor and keep your upper back tight. A common mistake is gripping too narrow, which hurts the wrists. Shoulder width is enough. Another mistake is bouncing the bar off your chest, so pause lightly instead. Use a spotter or safety pins when you lift heavy, because this lift can pin you."},"db_oh_ext":{"how":"Sit on a bench with back support, or stand tall. Hold one dumbbell with both hands under the top plate, palms facing up. Press it straight up over your head. Keep your upper arms close to your ears. Breathe in as you bend your elbows and lower the dumbbell slowly behind your head. Go as low as you can for a full stretch. Breathe out and straighten your arms to push the dumbbell back up, stopping just before your elbows lock hard.","tips":"You should feel a big stretch and then a squeeze in the back of your upper arms. Keep your elbows pointing up at the ceiling and close together. Keep your ribs down so your lower back does not arch. A common mistake is letting the elbows drift out wide, so think of squeezing them in. Another mistake is only going half way down. The deep stretch is the best part, so use a weight you can control there. Hold the dumbbell firmly so it can never slip near your head."},"cable_kickback":{"how":"Set a single pulley at about knee height or lower. Hold the cable end or handle in one hand. Step back and lean forward from your hips, with a flat back and soft knees. Lift your upper arm until it is in line with your body, close to your side. Start with your elbow bent. Breathe out as you straighten your arm fully behind you. Squeeze for a second. Breathe in as you bend the elbow slowly back. Finish your reps, then switch arms.","tips":"You should feel this in the back of your upper arm, mostly at the top of each rep. Keep your upper arm totally still, only your forearm moves. Lock the arm all the way straight and squeeze hard. A common mistake is swinging the whole arm to move the weight. Lower the weight until only the elbow moves. Another mistake is rounding your back, so keep your chest proud and use your free hand for support. Stand steady so the cable cannot pull you off balance."},"rev_wrist_curl":{"how":"Sit on a bench and hold a light dumbbell in each hand with your palms facing down. Rest your forearms on your thighs so your wrists hang just past your knees. Let the backs of your hands drop down toward the floor. Breathe out as you lift the backs of your hands up as high as you can, moving only at the wrist. Hold for a second at the top. Breathe in and lower them slowly back down.","tips":"You should feel a burn on the top of your forearms. Keep your forearms flat and still on your thighs. Move slowly, the range is small. A common mistake is using too much weight and lifting with the elbows or shoulders. Go light, this muscle is small. Another mistake is rushing, so count two seconds down every rep. Grip the dumbbell firmly but do not squeeze so hard your fingers ache. Stop if you feel sharp pain in the wrist, not just a burn."},"hack_squat":{"how":"Step into the hack squat machine with your back and shoulders flat against the pads. Place your feet low on the platform, about shoulder width apart, toes turned out a little. Stand up and release the safety handles. Breathe in and bend your knees, sitting down slowly. Let your knees travel forward over your toes. Go as deep as you can while your back stays on the pad. Breathe out and push through your whole foot to stand back up, without locking your knees hard.","tips":"You should feel this mostly in the front of your thighs. Keep your back and hips pressed into the pad the whole time. Push the floor away through your whole foot, not just your toes. A common mistake is cutting the depth short, so lower the weight and go deeper. Another mistake is letting your knees cave in, so push them out in line with your toes. Do not bounce at the bottom. Always lock the safety handles back in place when you finish your set."},"pendulum_squat":{"how":"Step into the pendulum squat machine and place your shoulders under the pads with your back against the back pad. Put your feet in the middle of the platform, about hip width apart. Stand up and release the safety. Breathe in and lower yourself slowly by bending your knees. Take about two or three seconds to go down. Go as deep as you can with your heels still flat. Breathe out and push through your whole foot to stand back up.","tips":"You should feel a deep stretch and a hard push in the front of your thighs. Go down slow and in control, then drive up strong. Keep your heels flat and push through the middle of your foot. A common mistake is going too heavy and only doing half reps. Lower the weight so you can hit full depth. Another mistake is letting your hips lift off the pad, so keep them pressed back. Do not lock your knees hard at the top, and put the safety back on after your set."},"front_squat":{"how":"Set the bar in a rack at about chest height. Step under it and rest it on the front of your shoulders, close to your neck. Hold it with your fingertips just outside your shoulders and lift your elbows high. Unrack it and step back. Stand with feet about shoulder width apart. Breathe in and brace your stomach. Sit down between your knees, keeping your chest up. Go as deep as you can while staying upright. Breathe out and stand back up.","tips":"You should feel this in the front of your thighs and in your upper back and core. Keep your elbows high the whole time, this stops the bar rolling forward. Stay tall, like your back is against a wall. A common mistake is the elbows dropping, which tips you forward. Push them up as you stand. Another mistake is the knees caving in, so push them out over your toes. Squat inside a rack with safety bars set just below your lowest point, so you can drop the bar safely."},"goblet_squat":{"how":"Hold one dumbbell upright at your chest, with both hands cupping the top end. Keep your elbows pointing down. Stand with your feet a bit wider than shoulder width, toes turned out a little. Breathe in and brace your stomach. Sit down slowly between your knees, keeping your chest up. Go as deep as you can with your heels flat, until your elbows come near your knees. Breathe out and push through your whole foot to stand back up.","tips":"You should feel this in your front thighs and glutes. Keep the dumbbell close to your chest so you stay upright. Push your knees out so they follow your toes. A common mistake is leaning forward and letting the dumbbell drift away from the body. Hug it in tighter. Another mistake is lifting your heels, so keep them flat and do not go deeper than your ankles allow. Move slowly at the bottom. Do not round your lower back at the deepest point."},"seated_leg_curl":{"how":"Sit in the seated leg curl machine. Line up your knees with the machine's pivot point. Put the lower pad on the back of your legs just above your heels. Lower the thigh pad so it holds your legs down firmly. Hold the handles. Lean your chest forward a little. Breathe out as you curl your heels down and back under the seat as far as you can. Squeeze for a second. Breathe in as you let your legs come back up slowly to almost straight.","tips":"You should feel this in the back of your thighs. Leaning forward a little stretches the hamstrings more and makes them work harder. Squeeze hard when your heels are tucked under you. A common mistake is letting the weight snap back up fast. Take two to three seconds on the way back. Another mistake is lifting your hips off the seat, so keep the thigh pad tight. Set the pads right before your first rep, so your knees line up with the pivot and do not get strained."},"lying_leg_curl":{"how":"Lie face down on the lying leg curl machine. Line up your knees just past the edge of the bench. Put the pad on the back of your legs just above your heels. Hold the handles. Press your hips flat into the pad. Breathe out as you curl your heels up toward your bottom as far as you can. Squeeze at the top for a second. Breathe in as you lower your legs slowly until they are almost straight.","tips":"You should feel the back of your thighs working, with a hard squeeze at the top. Keep your hips pressed into the pad the whole time. Point your toes up toward your shins to help the hamstrings work. A common mistake is lifting your hips to swing the weight up. Lower the weight so your hips stay down. Another mistake is dropping the weight fast, so control it on the way down. Line your knees up with the pivot so the movement feels smooth and safe."},"nordic_curl":{"how":"Kneel on a soft mat or pad. Have a partner hold your ankles down, or hook them under a fixed bar or bench. Keep your body straight from your knees to your head, with your hips pushed forward. Cross your arms or hold your hands up in front of your chest. Breathe in and slowly lean forward, lowering your body toward the floor as slowly as you can. When you cannot hold it, catch yourself with your hands. Push off lightly and pull yourself back up.","tips":"You should feel a very strong pull in the back of your thighs. This is hard, so few reps are normal. Keep your hips straight, do not bend at the waist. Fight the fall for as long as you can. A common mistake is bending at the hips to make it easier. Squeeze your glutes to stay straight. Another mistake is dropping fast at the end, so keep your hands ready. Start with only a few reps, this exercise can leave you very sore for days."},"db_rdl":{"how":"Stand with your feet about hip width apart and a dumbbell in each hand in front of your thighs. Bend your knees a little and keep them that way. Breathe in and push your hips back. Let the dumbbells slide down close to your legs. Keep your back flat and your chest proud. Lower until you feel a big stretch in the back of your legs, usually around mid-shin. Breathe out and push your hips forward to stand back up tall.","tips":"You should feel a deep stretch in the back of your thighs and then your glutes working as you stand. Think of pushing your hips back to touch a wall behind you. Keep the dumbbells touching or close to your legs. A common mistake is rounding your back to reach lower. Only go as low as your back stays flat. Another mistake is bending the knees too much and turning it into a squat. Keep a slight bend only. Keep your neck in line with your back."},"bb_hip_thrust":{"how":"Sit on the floor with your upper back against the side of a bench. Roll a padded barbell over your legs until it sits on your hips. Plant your feet flat, about shoulder width apart. Hold the bar with both hands. Breathe in, then breathe out as you drive through your heels and lift your hips up. Stop when your body is flat like a table from knees to shoulders. Squeeze your glutes hard for a second. Lower your hips slowly back down.","tips":"You should feel this mostly in your glutes. Tuck your chin and look forward, not up at the ceiling. Push through your heels and squeeze hard at the top. A common mistake is arching the lower back at the top. Tuck your ribs down and stop when your hips are level. Another mistake is feet too close or too far. At the top, your shins should be straight up and down. Always use a thick pad on the bar so it does not dig into your hip bones."},"glute_kickback":{"how":"Put an ankle cuff on one ankle and clip it to a low pulley. Face the machine and hold the frame for support. Lean forward a little from your hips with a slight bend in your standing knee. Breathe out as you kick the cuffed leg back and up, keeping it fairly straight. Squeeze your glute hard at the top. Breathe in as you bring the leg slowly back forward. Do all your reps, then switch legs.","tips":"You should feel a squeeze in the glute of the leg that moves. Keep your hips square to the machine, do not twist open. Move from the hip, not the lower back. A common mistake is arching your back to kick higher. Kick only as high as your back stays flat. Another mistake is swinging the leg fast. Slow down and pause at the top. Hold the machine firmly and keep your standing knee soft so you stay balanced."},"cable_abduction":{"how":"Put an ankle cuff on your outside ankle and clip it to a low pulley. Stand side on to the machine, with the cuffed leg furthest from it. Hold the frame with your near hand. Stand tall with a slight bend in your standing knee. Breathe out as you lift the cuffed leg out to the side, away from the machine. Keep your toes pointing forward. Pause at the top. Breathe in and bring the leg slowly back. Finish your reps, then switch sides.","tips":"You should feel this on the outer side of your hip and upper glute. Keep your body upright and lead with your heel. Move slowly and pause at the top. A common mistake is leaning your body away to lift the leg higher. Stay tall and lift only as far as you can without leaning. Another mistake is turning your toes up, which uses the wrong muscle. Keep them pointing forward. Hold on to the machine firmly so you do not lose your balance."},"adductor":{"how":"Sit in the hip adductor machine with your back flat against the pad. Place your legs on the outside of the pads so the pads press on your inner knees or thighs. Set the start so your legs are spread wide, with a gentle stretch. Hold the handles. Breathe out as you squeeze your legs together until the pads meet. Hold for a second. Breathe in as you let your legs open back out slowly.","tips":"You should feel this along your inner thighs. Squeeze the pads together firmly and pause. Control the weight as your legs open. A common mistake is letting the weight snap your legs open fast. Take two to three seconds on the way out. Another mistake is setting the start too wide, which can strain the groin. Start with a smaller stretch and widen it over time. Keep your back against the pad and your hips still the whole time."},"copenhagen":{"how":"Lie on your side next to a flat bench. Rest your top leg on the bench, with the inside of your knee or foot on it. Prop yourself up on your bottom forearm, elbow under your shoulder. Your bottom leg can hang under the bench or rest on the floor. Breathe out and lift your hips up until your body is in a straight line. Hold this position, breathing slowly and steadily. Lower down with control, then switch sides.","tips":"You should feel this along the inner thigh of your top leg and in the side of your stomach. Keep your hips high and your body straight like a plank. Push down into the bench with your top leg. A common mistake is letting the hips sag toward the floor. Squeeze up and hold a shorter time if needed. Another mistake is holding your breath, so breathe slowly. Start with your knee on the bench, which is easier, before you move to your foot."},"calf_leg_press":{"how":"Sit in the leg press machine with your back flat against the pad. Place only the balls of your feet on the bottom edge of the plate, about hip width apart. Press the plate up until your legs are straight but not locked hard. Release the safety. Breathe in and let your heels drop back toward you for a full stretch in your calves. Breathe out and push through the balls of your feet to point your toes as far as you can. Pause at the top.","tips":"You should feel this in your calves, with a deep stretch at the bottom. Pause at the top for a second and squeeze. Go slow, calves love a full range. A common mistake is bouncing quick, short reps. Slow down and use the whole range. Another mistake is bending your knees to help, so keep the legs straight. Keep your feet firmly on the plate so they cannot slip off. Put the safety back on before you take your feet off the plate."},"smith_calf":{"how":"Put a weight plate on the floor under the Smith bar. Set the bar at shoulder height. Step under it and rest it on your upper back. Place the balls of your feet on the edge of the plate, heels hanging off. Stand tall and unrack the bar. Breathe in and lower your heels as far as you can for a deep stretch. Breathe out and rise up onto your toes as high as you can. Hold for one second at the top, then lower slowly.","tips":"You should feel a deep stretch at the bottom and a strong squeeze in your calves at the top. Keep your legs straight and your body tall. Hold the top for a full second every rep. A common mistake is going quick and short. Use the full range from deep stretch to high toes. Another mistake is letting your feet slide on the plate, so use a plate with a solid edge and check your footing. Set the Smith safety stops just below your lowest point."},"ab_wheel":{"how":"Kneel on a soft mat with the ab wheel on the floor in front of your knees. Hold the handles with both hands, arms straight. Tuck your ribs down and squeeze your stomach, so your back is flat. Breathe in and slowly roll the wheel forward, letting your body stretch out. Go only as far as you can keep your back flat. Breathe out and pull the wheel back toward your knees using your stomach.","tips":"You should feel your whole stomach working hard, like a moving plank. Keep your ribs tucked and your bottom squeezed. Roll out slowly and pull back with control. A common mistake is letting the lower back sag and arch. Only roll as far as you can keep it flat, even if that is short. Another mistake is pushing your hips back first on the way in. Keep the body moving as one. If your lower back hurts, shorten the range and build up slowly."},"pallof":{"how":"Set a cable handle at about chest height. Stand side on to the machine and step out until the cable is tight. Hold the handle with both hands at the middle of your chest. Stand tall with your feet about shoulder width apart and knees soft. Brace your stomach. Breathe out as you press the handle straight out in front of you. Hold for a second without letting it turn you. Breathe in as you bring it back to your chest. Finish your reps, then face the other way.","tips":"You should feel your stomach and the sides of your waist working to stop you twisting. Keep your hips and shoulders facing forward the whole time. Press the handle straight out from the middle of your chest. A common mistake is letting the cable pull you around. Step closer to the machine or use less weight. Another mistake is leaning away from the cable, so stand tall. Move slowly. Keep a solid grip so the handle cannot snap back toward you."},"woodchop":{"how":"Set a cable handle at the top of the machine. Stand side on, a big step away, with your feet a bit wider than shoulder width. Hold the handle with both hands above your shoulder nearest the machine. Brace your stomach. Breathe out as you pull the handle down and across your body toward your opposite hip. Turn your hips and pivot your back foot as you go. Breathe in and let the handle return slowly up. Finish your reps, then switch sides.","tips":"You should feel this in the sides of your waist and your stomach. Turn from your hips and let your back foot pivot. Keep your arms fairly straight, they just guide the handle. A common mistake is pulling with your arms only. Think of turning your chest and hips together. Another mistake is twisting only at the lower back, so let the hips and feet turn too. Move with control both ways. Start light, because fast twisting with heavy weight can strain your back."},"neck_ext":{"how":"Lie face down on a flat bench with your head and neck past the end. Place a folded towel on the back of your head and put a light plate on top of it. Hold the plate in place with both hands. Let your chin drop slowly toward your chest. Breathe out as you lift your head up, looking forward. Stop when your head is in line with your body, or just a little above. Breathe in and lower your head slowly back down.","tips":"You should feel this in the back of your neck and upper back. Use a very light plate, the neck is easy to strain. Move slowly with a small, smooth range. A common mistake is going too heavy or jerking the head up. Drop the weight and slow down. Another mistake is tilting the head far back at the top, so stop when it is level with your body. Hold the plate firmly. Stop right away if you feel sharp pain, tingling or dizziness."}};
const FOCUS = {"squat":["Quads","Glutes"],"smith_squat":["Quads","Glutes"],"leg_press":["Quads"],"leg_press_high":["Glutes","Hamstrings"],"bulgarian":["Quads","Glutes"],"leg_ext":["Quads"],"leg_curl":["Hamstrings"],"rdl":["Hamstrings","Glutes"],"good_morning":["Hamstrings","Lower Back"],"hip_thrust":["Glutes"],"abductor":["Glutes"],"calf_standing":["Calves"],"calf_seated":["Calves"],"back_ext":["Lower Back"],"lunge":["Quads","Glutes"],"neck_flex":["Neck"],"neck_side":["Neck"],"neck_ext":["Neck"],"inc_smith_press":["Upper Chest"],"inc_db_press":["Upper Chest"],"mach_inc_press":["Upper Chest"],"mach_inc_fly":["Upper Chest"],"cable_fly_low":["Upper Chest"],"inc_bb_bench":["Upper Chest"],"landmine_press":["Upper Chest"],"flat_db_press":["Mid Chest"],"flat_smith":["Mid Chest"],"bb_bench":["Mid Chest"],"mach_chest_press":["Mid Chest"],"pec_deck":["Mid Chest"],"cable_fly_mid":["Mid Chest"],"pushup":["Mid Chest"],"cable_fly_high":["Lower Chest","Mid Chest"],"dip":["Lower Chest","Triceps"],"preacher_curl":["Biceps"],"incline_curl":["Biceps"],"db_curl":["Biceps"],"cable_curl":["Biceps"],"ez_curl":["Biceps"],"bayesian_curl":["Biceps"],"spider_curl":["Biceps"],"conc_curl":["Biceps"],"rope_hammer":["Biceps","Forearms"],"hammer_curl":["Biceps","Forearms"],"tri_overhead":["Triceps"],"tri_pushdown":["Triceps"],"rope_pushdown":["Triceps"],"skullcrusher":["Triceps"],"ez_skull":["Triceps"],"jm_press":["Triceps"],"cg_bench":["Triceps"],"db_oh_ext":["Triceps"],"cable_kickback":["Triceps"],"reverse_curl":["Forearms"],"wrist_curl":["Forearms"],"rev_wrist_curl":["Forearms"],"pullup":["Lats"],"chinup":["Lats"],"pulldown":["Lats"],"pulldown_close":["Lats"],"sa_pulldown":["Lats"],"rope_pullover":["Lats"],"straight_arm":["Lats"],"db_row":["Lats"],"meadows_row":["Lats"],"chest_sup_row":["Upper Back","Lats"],"cable_row":["Upper Back","Lats"],"mach_row":["Upper Back","Lats"],"tbar_row":["Upper Back","Lats"],"bb_row":["Upper Back","Lats"],"seal_row":["Upper Back","Lats"],"wide_cable_row":["Upper Back","Rear Delts"],"y_raise":["Upper Back","Traps"],"shrug":["Traps"],"bb_shrug":["Traps"],"deadlift":["Hamstrings","Glutes","Lower Back"],"cable_ohp_1arm":["Front Delts","Side Delts"],"bb_ohp":["Front Delts","Side Delts"],"db_ohp":["Front Delts","Side Delts"],"mach_shoulder_press":["Front Delts","Side Delts"],"arnold_press":["Front Delts","Side Delts"],"landmine_ohp":["Front Delts","Side Delts"],"cable_lat_raise":["Side Delts"],"db_lat_raise":["Side Delts"],"mach_lat_raise":["Side Delts"],"upright_row":["Side Delts","Traps"],"rev_pec_deck":["Rear Delts"],"db_rear_fly":["Rear Delts"],"face_pull":["Rear Delts"],"plank":["Abs"],"hang_leg_raise":["Abs"],"cable_crunch":["Abs"],"ab_wheel":["Abs"],"pallof":["Obliques"],"woodchop":["Obliques"],"copenhagen":["Adductors"],"hack_squat":["Quads"],"pendulum_squat":["Quads"],"front_squat":["Quads"],"goblet_squat":["Quads","Glutes"],"seated_leg_curl":["Hamstrings"],"lying_leg_curl":["Hamstrings"],"nordic_curl":["Hamstrings"],"db_rdl":["Hamstrings","Glutes"],"bb_hip_thrust":["Glutes"],"glute_kickback":["Glutes"],"cable_abduction":["Glutes"],"adductor":["Adductors"],"calf_leg_press":["Calves"],"smith_calf":["Calves"]};
const FIGURE_PATHS = {"c-adductor-side-lunge":"<path d=\"M91.9,83.1c1.7,0.3 3.4,1.0 4.9,1.9c1.2,-0.6 2.7,-0.7 4.1,-0.2c1.7,0.6 3.0,2.2 3.2,4.1l2.1,15.4c0.2,2.0 -0.8,3.9 -2.6,4.7l-5.8,2.7l18.8,13.8l25.8,15.6l11.4,4.2c1.8,0.6 2.7,2.6 2.1,4.5c-0.6,1.8 -2.5,2.8 -4.4,2.3l-12.0,-3.5c-0.1,-0.0 -0.3,-0.1 -0.5,-0.2c-0.1,-0.0 -0.2,-0.0 -0.3,-0.1l-27.4,-13.9c-0.0,-0.0 -0.1,-0.0 -0.1,-0.0c-0.1,-0.0 -0.3,-0.1 -0.4,-0.2l-23.5,-15.2c-0.9,0.0 -1.8,0.0 -2.7,-0.1c-0.3,-0.0 -0.7,-0.1 -1.0,-0.2l-4.0,1.9c-0.6,0.2 -1.2,0.4 -1.9,0.3l-8.2,4.5l-5.5,22.3c-0.0,0.0 -0.0,0.0 -0.0,0.0c-0.3,1.4 -1.4,2.6 -2.8,3.0l-12.1,3.5c-1.8,0.5 -3.8,-0.4 -4.4,-2.3c-0.6,-1.8 0.3,-3.8 2.1,-4.5l9.6,-3.5l3.4,-22.5c0.0,-0.3 0.1,-0.6 0.1,-0.9c-0.9,-1.1 -1.2,-2.8 -0.4,-4.3l6.4,-12.2c0.0,-0.0 0.0,-0.0 0.0,-0.1c0.0,-0.0 0.0,-0.1 0.1,-0.2l12.1,-19.9c0.9,-1.6 2.7,-2.5 4.6,-2.4c1.4,0.0 2.7,0.7 3.7,1.8c1.6,-0.3 3.5,-0.2 5.2,0.0zM77.9,107.0c0.1,-0.1 0.3,-0.2 0.4,-0.2c0.4,-1.9 0.6,-4.0 0.7,-6.2l-5.4,7.9l-1.5,2.4z\"/><circle cx=\"94\" cy=\"65\" r=\"10.5\"/>","c-biceps-wall-stretch":"<path d=\"M110.5,69.2c0.1,0.0 0.2,0.0 0.4,0.1c1.7,0.1 3.2,1.0 4.1,2.5l10.8,18.8c0.0,0.0 0.0,0.0 0.0,0.0c0.4,0.8 0.6,1.8 0.5,2.8l-1.5,10.9c-0.3,2.0 -2.1,3.5 -4.2,3.3c-2.0,-0.1 -3.6,-1.9 -3.5,-4.0l0.3,-9.5l-4.3,-6.5c-2.1,5.1 -4.6,11.2 -5.7,16.8c-0.0,0.3 -0.1,0.7 -0.2,1.0l9.6,24.3c0.2,0.5 0.3,1.0 0.3,1.6l1.6,22.4l7.3,2.5c1.8,0.6 2.8,2.5 2.2,4.4c-0.5,1.8 -2.4,2.9 -4.3,2.4l-9.9,-2.5c-0.4,-0.1 -0.8,-0.2 -1.2,-0.5c-0.8,-0.5 -1.5,-1.4 -1.7,-2.4c-0.0,-0.1 -0.0,-0.3 -0.0,-0.4l-3.9,-23.9l-7.7,-16.7l-6.2,16.6l-4.3,21.0l5.6,2.1c1.7,0.7 2.7,2.6 2.1,4.4c-0.6,1.8 -2.5,2.8 -4.3,2.3l-9.0,-2.5c-1.9,-0.5 -3.2,-2.3 -2.9,-4.3l2.8,-25.0c0.0,-0.3 0.0,-0.6 0.1,-0.9c0.0,-0.0 0.0,-0.1 0.0,-0.2l8.4,-27.3c0.0,-1.0 0.3,-2.1 0.9,-3.3c2.4,-5.5 4.0,-12.4 5.3,-17.9l-11.5,3.5c-0.1,0.0 -0.2,0.0 -0.4,0.1l-25.1,5.4c-1.2,0.2 -2.4,-0.0 -3.3,-0.8v61c0,1.3 -1.1,2.5 -2.5,2.5c-1.3,0 -2.5,-1.1 -2.5,-2.5v-115c0,-1.3 1.1,-2.5 2.5,-2.5c1.3,0 2.5,1.1 2.5,2.5l0,48c0.4,-0.3 0.9,-0.6 1.5,-0.7l24.6,-6.5l21.9,-8.0c1.5,-0.5 3.1,-0.3 4.5,0.4c0.1,0.0 0.2,0.0 0.4,0.1z\"/><circle cx=\"115\" cy=\"50\" r=\"10.5\"/>","c-calf-wall-stretch":"<path d=\"M95.8,74.4c0.7,-2.4 2.3,-4.0 4.2,-4.9c0.0,-0.0 0.0,-0.0 0.0,-0.0c1.4,-1.1 3.4,-1.4 5.1,-0.7l1.0,0.4c0.0,0 0.0,0.0 0.0,0.0c0.1,0.0 0.2,0.0 0.3,0.1c0.8,0.0 1.6,0.2 2.4,0.7l2.1,1.2l16.5,6.8l21.4,-10.5c1.0,-0.5 2.2,-0.5 3.2,-0.0v-29.4c0,-1.3 1.1,-2.5 2.5,-2.5c1.3,0 2.5,1.1 2.5,2.5v113c0,1.3 -1.1,2.5 -2.5,2.5c-1.3,0 -2.5,-1.1 -2.5,-2.5v-67.8l-17.2,9.6c-0.2,0.1 -0.5,0.2 -0.7,0.3c-1.2,0.4 -2.6,0.3 -3.7,-0.3l-19.4,-10.1c-2,5.3 -5.3,13.2 -6.8,20.4l16.5,12.5c1.1,0.8 1.9,2.0 2.1,3.4l3.5,24.8l8.6,3.5c1.7,0.7 2.6,2.7 2.0,4.5c-0.6,1.8 -2.6,2.7 -4.4,2.2l-10.9,-3.5c-1.4,-0.3 -2.5,-1.5 -2.9,-3.0l-5.6,-24.7l-17.0,-11.3l-16.1,21.2c-0.0,0.0 -0.0,0.1 -0.1,0.1c-0.1,0.2 -0.3,0.4 -0.5,0.5l-12.9,12.5l3.6,1.2c1.8,0.6 2.8,2.5 2.2,4.4c-0.5,1.8 -2.4,2.9 -4.3,2.4l-10.1,-2.5c-1.4,-0.3 -2.5,-1.4 -2.9,-2.9c-0.3,-1.3 0.0,-2.7 0.9,-3.7l15.8,-18.4l16.7,-24.4c0.1,-0.7 0.3,-1.5 0.7,-2.4c3.5,-8.6 4.9,-20.3 6.4,-25.4zM151.6,75.1c0.3,-0.0 0.6,-0.0 0.8,0.0v-0.5z\"/><circle cx=\"108\" cy=\"51\" r=\"10.5\"/>","c-cat-cow":"<path d=\"M128.4,87.5c1.9,-0.9 3.6,-0.8 4.9,-0.1c0.4,0.1 0.9,0.3 1.3,0.6c1.5,1.0 2.4,2.8 2.2,4.7l-0.0,0.4c0.0,0.1 0.0,0.2 0.0,0.3c0.0,0.1 0.0,0.2 0.0,0.4l9.1,24.2c0.1,0.3 0.2,0.7 0.3,1.2c0.0,0.1 0.0,0.3 0.0,0.5l0.4,22.9c0.0,0.9 -0.3,1.8 -0.9,2.5h14.0c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-125c-1.3,0 -2.5,-1.1 -2.5,-2.5c0,-1.3 1.1,-2.5 2.5,-2.5l24.1,0c-1.1,-0.2 -2.0,-1.0 -2.5,-2.1c-0.7,-1.7 0.1,-3.8 1.8,-4.6l9.7,-4.3l21.4,-11.4l-0.8,-27.4c-0.0,-2.1 1.0,-4.2 2.9,-5.3c1.8,-1.1 4.2,-1.1 6.0,-0.0c0.7,0.4 1.4,1.0 1.9,1.8c10.9,3.9 22.7,-0.3 28.6,-4.3zM139.1,143.2l-1.5,-22.1l-2.6,-5.9l-0.4,5.1l-0.5,22.8c-0.0,0.9 -0.3,1.7 -0.8,2.4h7c-0.5,-0.6 -0.8,-1.3 -0.9,-2.2zM126.1,143.1l-0.5,-22.8c-0.0,-0.1 -0.0,-0.2 0,-0.4c0,-0.0 0,-0.0 0.0,-0.1l0.5,-12.8c-5.6,2.0 -13.7,2.5 -21.5,1.0l5.4,16.4c0.8,2.6 -0.4,5.4 -2.9,6.4l-25.2,11.8c-0.0,0.0 -0.1,0.0 -0.1,0.0l-6.3,2.7h51.7c-0.5,-0.6 -0.8,-1.4 -0.8,-2.4zM68.7,144.6c-0.2,-0.5 -0.4,-1.1 -0.3,-1.7l-7.2,2.5c-0.1,0.0 -0.2,0.0 -0.3,0.1h8.5c-0.2,-0.2 -0.4,-0.5 -0.6,-0.8z\"/><circle cx=\"151\" cy=\"79\" r=\"10.5\"/>","c-childs-pose":"<path d=\"M92.3,131.1c-1.1,0.0 -2.2,-0.1 -3.1,-0.4l-0.9,0.4l-8.9,9.9c-0.6,0.7 -1.5,1.2 -2.4,1.4l-18.2,4.0h57.7l-17.7,-1.3c-1.9,-0.1 -3.5,-1.3 -4.3,-3.0c-0.7,-1.7 -0.5,-3.7 0.6,-5.3c0.5,-0.6 1.1,-1.1 1.8,-1.5l10.4,-5.1c-5.9,-0.1 -11.3,0.5 -14.8,0.9zM48.2,144.9c0,-0.0 -0.0,-0.0 -0.0,-0.0c-1.7,0.0 -3.4,-1.0 -3.9,-2.8c-0.5,-2.0 0.5,-4.1 2.5,-4.7l13.4,-4.2c2.1,3.7 6.1,6.2 10.7,6.2c6.7,0 12.3,-5.5 12.3,-12.3c0,-1.5 -0.2,-3.0 -0.8,-4.3l3.6,-4.5c0.3,-0.4 0.8,-0.8 1.3,-1.1c1.5,-1.7 3.7,-2.9 6.3,-3.1c6.4,-0.8 19.3,1.5 29.9,3.4c1.9,0.0 3.5,0.6 4.7,1.5c1.9,0.8 3.3,2.5 3.6,4.6c0.1,0.7 0.0,1.4 -0.0,2.2c0.0,0.3 0,0.6 -0.0,0.9c-0.0,0.3 -0.0,0.6 -0.1,0.9c0.0,0.3 0.0,0.6 -0.0,0.9c-0.2,2.1 -1.6,4.0 -3.6,4.9l-8.5,3.6l-0.3,0.2l14.2,2.8l9.6,0.4c1.9,0.0 3.4,1.6 3.4,3.6c0,0.9 -0.3,1.8 -1.0,2.5h5.4c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-116c-1.3,0 -2.5,-1.1 -2.5,-2.5c0,-1.3 1.1,-2.5 2.5,-2.5h14c-0.3,-0.4 -0.6,-0.9 -0.7,-1.5z\"/><circle cx=\"71\" cy=\"127\" r=\"10.5\"/>","c-cross-body-shoulder-stretch":"<path d=\"M99.2,80.8l1.0,0.0c0.2,0.3 0.4,0.7 0.8,1.0l8.1,8.1c-0.4,3.4 -0.7,7.0 -0.6,10.3c1.1,0.9 1.9,2.3 2.1,3.8l3.4,27.0c0.0,0.1 0.0,0.3 0.0,0.5l0.8,24.3l1.3,3.5c0.6,1.7 -0.1,3.6 -1.7,4.5c-1.6,0.8 -3.6,0.2 -4.6,-1.3l-2.3,-3.6c-0.3,-0.5 -0.5,-1.1 -0.6,-1.7l-3.1,-24.7l-3.8,-20.7l-3.8,20.7l-3.1,24.7c-0.0,0.6 -0.3,1.2 -0.6,1.7l-2.3,3.6c-0.9,1.5 -3,2.1 -4.6,1.3c-1.6,-0.8 -2.4,-2.7 -1.7,-4.5l1.3,-3.5l0.8,-24.3c0.0,-0.1 0.0,-0.3 0.0,-0.5l3.4,-27.0c0.1,-1.5 0.9,-2.9 2.1,-3.8c0.1,-7.6 -1.7,-16.6 -2.0,-21.7c-0.9,-0.4 -1.7,-1.2 -2.2,-2.1c-0.8,-1.6 -0.7,-3.6 0.2,-5.2c1.0,-1.5 2.8,-2.4 4.7,-2.2l13.2,1.0c0.8,-0.6 1.8,-1.0 2.9,-1.0c1.5,-0.0 2.9,0.5 3.9,1.6l0.1,0.0l24.9,1.6c2.1,0.1 3.7,1.9 3.6,4.0c-0.0,2.1 -1.8,3.7 -3.9,3.7l-17.2,-0.2l-1.2,-2.1c-0.8,-1.3 -2.1,-2.3 -3.5,-2.8l9.0,15.0c1.2,2.0 0.6,4.7 -1.4,6.1c-1.8,1.1 -4.2,0.8 -5.6,-0.6l-14.5,-14.3c-1.5,-1.4 -1.5,-3.8 -0.1,-5.4c0.3,-0.3 0.7,-0.6 1.1,-0.8c-0.0,-0.5 -0.0,-1.1 0.1,-1.7c-0.9,0.2 -1.7,0.7 -2.4,1.5c-1.3,1.4 -1.7,3.3 -1.3,5.0l-4.6,-0.0c1.1,1.0 2.6,1.6 4.2,1.6z\"/><circle cx=\"100\" cy=\"51\" r=\"10.5\"/>","c-doorway-chest-stretch":"<path d=\"M95.8,73.7c1.1,-2.2 3.0,-3.5 5.1,-4.0c0.8,-0.4 1.7,-0.6 2.6,-0.6c1.1,0.0 2.3,0.4 3.1,1.2c0.1,0.0 0.2,0.1 0.4,0.2c0.1,0.0 0.2,0.1 0.3,0.2c0.4,0.1 0.9,0.2 1.3,0.5l10.0,5.4l1.1,-15.9c0.1,-2.1 1.9,-3.7 4.0,-3.6c0.4,0.0 0.9,0.1 1.3,0.3c0,0 0,-21.4 0,-21.4c0,-1.3 1.1,-2.5 2.5,-2.5h20c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-17.5v112.5c0,1.3 -1.1,2.5 -2.5,2.5c-1.3,0 -2.5,-1.1 -2.5,-2.5v-63.2c-0.1,0.0 -0.2,0.1 -0.3,0.2c-1.3,0.7 -2.9,0.7 -4.2,0l-10.3,-4.7c-3,5.3 -8.9,14.0 -12.0,22.1l14.8,22.6c0.1,0.2 0.2,0.4 0.4,0.7c0.1,0.2 0.2,0.4 0.2,0.7l8.2,24.3l8.9,2.8c1.8,0.5 2.9,2.5 2.3,4.3c-0.5,1.8 -2.4,3 -4.2,2.5l-10.8,-2.5c-0.9,-0.1 -1.8,-0.7 -2.5,-1.5c-0.2,-0.3 -0.4,-0.6 -0.5,-1.0l-10.7,-24.8l-14.1,-19.3l-9.5,19.7l-7.6,20.6l5.1,1.9c1.7,0.7 2.7,2.6 2.1,4.4c-0.6,1.8 -2.5,2.8 -4.3,2.3l-8.8,-2.5c-0.1,-0.0 -0.2,-0.0 -0.3,-0.1c-2.0,-0.6 -3.2,-2.8 -2.6,-4.9l6.8,-25.2c0.0,-0.0 0.0,-0.1 0.0,-0.2c0.0,-0.2 0.1,-0.4 0.2,-0.6l11.6,-27.8c0.2,-1.0 0.6,-2.1 1.4,-3.2c0.1,-0.3 0.3,-0.6 0.5,-0.9l1.8,-5.3c0.0,-0.2 0.1,-0.4 0.3,-0.7c0.0,-0.0 0.0,-0.1 0.0,-0.1l4.2,-7.1c1.8,-4.3 3.2,-8.3 4.5,-10.7z\"/><circle cx=\"108\" cy=\"51\" r=\"10.5\"/>","c-easy-walk":"<path d=\"M94.8,75.0c0.5,-2.4 2.0,-4.1 3.9,-5.1c1.0,-1.0 2.5,-1.5 4.0,-1.3c0.6,0.0 1.2,0.2 1.7,0.5c0.1,0.0 0.2,0.0 0.4,0.0c0.1,0.0 0.2,0.0 0.4,0.1c1.6,-0.0 3.2,0.7 4.2,2.0l12.2,16.2l9.8,5.0c1.8,0.9 2.6,3.1 1.7,5.0c-0.8,1.8 -3.0,2.7 -4.9,2.0l-11.2,-4.4c-0.7,-0.2 -1.3,-0.7 -1.8,-1.3l-6.0,-7.0c-1.6,5.1 -3.5,11.4 -4.1,17.0c-0.0,0.4 -0.0,0.8 -0.1,1.2l10.6,22.7c0.0,0.1 0.0,0.2 0.1,0.3l10.2,24.6l8.1,2.8c1.8,0.6 2.8,2.5 2.2,4.4c-0.5,1.8 -2.4,2.9 -4.3,2.4l-10.1,-2.5c-1.1,-0.3 -2.1,-1.1 -2.6,-2.2l-12.9,-25.3l-9.6,-17.8l-10.1,18.8l-10.9,21.4l4.6,1.8c1.7,0.7 2.7,2.6 2.1,4.4c-0.6,1.8 -2.5,2.8 -4.3,2.3l-9.1,-2.5c-1.4,-0.4 -2.5,-1.5 -2.8,-3.0c-0.0,-0.1 -0.0,-0.2 -0.0,-0.4c-0.0,-0.6 0,-1.3 0.2,-2.0l10.9,-26.3c0.0,-0.1 0.0,-0.2 0.1,-0.3l12.1,-25.6c0.0,-0.8 0.2,-1.8 0.6,-2.8c0.4,-1.3 0.8,-2.8 1.2,-4.3c-0.1,0.1 -0.3,0.3 -0.5,0.4l-10.3,8.4c-1.6,1.3 -3.9,1.1 -5.3,-0.4c-1.4,-1.5 -1.3,-3.9 0.1,-5.3l9.2,-9.1l10.2,-14.5c0.0,-0.1 0.0,-0.3 0.1,-0.4z\"/><circle cx=\"108\" cy=\"51\" r=\"10.5\"/>","c-glute-stretch-seated":"<path d=\"M100.4,106.2c1.7,0.5 3.3,1.3 4.7,2.4c0.8,-0.3 1.7,-0.4 2.6,-0.3l8.6,1.2c0.7,0.0 1.5,0.3 2.2,0.8c1.3,0.9 2.0,2.5 1.8,4.2c-0.1,1.5 -1.1,2.8 -2.4,3.4c-0.1,0.0 -0.2,0.1 -0.4,0.1l-2.1,0.8c0.0,0.0 0.0,0.0 0.0,0.0c1.0,0.9 1.6,2.1 1.7,3.4l2.5,23.2l9.2,2.6c1.8,0.5 2.9,2.4 2.4,4.3c-0.1,0.6 -0.4,1.1 -0.9,1.6h9.4c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-87c-1.3,0 -2.5,-1.1 -2.5,-2.5c0,-1.3 1.1,-2.5 2.5,-2.5h69.4l-7.2,-1.5c-0.6,-0.1 -1.2,-0.4 -1.7,-0.8c-0.6,-0.5 -1.1,-1.3 -1.3,-2.2l-3.0,-15.1l-9.8,11.6c-1.4,1.6 -3.6,2.4 -5.7,2.0c-0.9,-0.1 -1.7,-0.5 -2.4,-1.0c-0.9,-0.0 -1.8,-0.1 -2.7,-0.4c-0.8,-0.2 -1.7,-0.6 -2.5,-1.1c-1.7,0.1 -3.4,-0.5 -4.6,-1.7l-19.7,-20.1c-0.2,-0.2 -0.5,-0.5 -0.7,-0.8c-1.0,-1.6 -1.1,-3.6 -0.2,-5.3c0.9,-1.6 2.6,-2.7 4.6,-2.7l20.8,0.1c-1.5,0.6 -2.8,2.0 -3.2,3.8c-0.4,1.8 0.1,3.6 1.2,4.8l-6.5,0.5l6.7,6.1c0.4,-1.8 0.8,-3.7 1.1,-5.5c0.3,0.2 0.8,0.4 1.2,0.5l12.8,3.5c0.0,0 0.0,0.0 0.0,0.0c2.1,0.6 4.4,-0.0 6.0,-1.6c1.2,-1.3 1.8,-3.0 1.6,-4.8l-1.5,0.6c-0.0,1.4 -0.6,2.8 -1.9,3.6c-0.5,0.3 -1.1,0.6 -1.7,0.7c-0.6,0.1 -1.3,0.0 -2.0,-0.0l-12.8,-3.5c-2.0,-0.5 -3.2,-2.6 -2.7,-4.6c0.4,-2.0 2.4,-3.3 4.5,-2.9l1.7,0.3l-2.1,-2.8c-0.0,0.3 -0.0,0.6 0,0.9c-0.4,-0.0 -0.9,0.0 -1.3,0.1c0.1,-0.8 0.2,-1.5 0.4,-2.2l-0.5,-0.7c-1.1,-1.5 -1.3,-3.5 -0.5,-5.2c0.7,-1.7 2.4,-2.8 4.3,-3.0c1.8,-0.1 3.5,0.7 4.6,2.1c1.7,-0.1 3.5,0.0 5.2,0.5zM100.2,110.5c-0.8,-1.3 -2.1,-2.2 -3.6,-2.7l5.1,8.0l0.6,-0.2c-0.3,-0.7 -0.5,-1.6 -0.4,-2.4z\"/><circle cx=\"105\" cy=\"89\" r=\"10.5\"/>","c-hamstring-stretch":"<path d=\"M90.5,100.3c1.7,-1.8 3.8,-2.5 6,-2.4c1.6,-0.3 3.4,0.0 4.6,1.2l2.6,2.4l15.8,13.9l19.1,12.1c1.5,-0.5 3.2,0.0 4.1,1.4c1.0,1.6 0.6,3.7 -0.8,4.9l-8.7,6.3c-0.8,0.6 -1.9,0.9 -3.0,0.7l-25.7,-2.8l-28.6,-1.0c-1.7,-0.0 -3.3,-0.8 -4.3,-2.1c-0.2,-0.1 -0.4,-0.3 -0.7,-0.5c-0.2,-0.2 -0.4,-0.4 -0.6,-0.6l-11.1,-7.2l-0.0,9.4l8.9,2.5c1.8,0.5 2.9,2.4 2.4,4.3c-0.0,0.2 -0.1,0.4 -0.2,0.6h77.7c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-101c-1.3,0 -2.5,-1.1 -2.5,-2.5c0,-1.3 1.1,-2.5 2.5,-2.5h9.7l-2.3,-0.5c-1.7,-0.2 -3.2,-1.7 -3.3,-3.6l-2.1,-21.6c-0.1,-1.1 0.0,-2.3 0.6,-3.4c1.3,-2.2 4.2,-3.1 6.6,-2.0c0.1,0.0 0.2,0.1 0.3,0.1c0.0,0.0 0.0,0.0 0.1,0.0l15.9,8.8c7.3,-6.9 14.0,-16.7 18,-21.0zM88.6,126.2l16.7,1.5c0.0,0.0 0.1,0.0 0.2,0.0c0.1,0.0 0.3,0.0 0.4,0.0l23.2,4.6c-0.2,-0.0 -0.3,-0.2 -0.5,-0.3l-11.8,-8.0l-2.0,-1.1c-0.2,-0.1 -0.4,-0.2 -0.6,-0.4l-2.7,-2.1l-0.9,-0.6c-0.1,-0.0 -0.2,-0.1 -0.4,-0.3l-3.6,-2.9l-4.3,-3.3c-3.2,3.2 -8.6,7.9 -13.5,13.0z\"/><circle cx=\"113\" cy=\"87\" r=\"10.5\"/>","c-hip-flexor-stretch":"<path d=\"M87.8,35.3c2.0,2.5 8.3,20.1 8.6,24.2c0.1,2.2 1.4,6.2 2.9,8.7c2.3,4.0 3.0,4.5 5.4,4.0c2.3,-0.4 3.9,0.4 10.0,5.7c8.6,7.4 11.4,11.6 13.6,20.3c1.2,5.0 2.1,6.6 3.7,7.1c3.1,0.9 5.7,3.5 7.3,7.1c2.1,4.9 0.7,26.8 -1.8,29.3c-2.3,2.3 -3.3,2.3 -5.8,-0.1c-1.5,-1.5 -2,-3.3 -2.0,-7.7c0,-3.1 -0.2,-8.0 -0.6,-10.9c-0.7,-6.2 -0.2,-6.0 -18.0,-6.4l-13.2,-0.2l-6.6,8.4c-13.7,17.5 -14.8,18.1 -33.2,18.7c-14.2,0.4 -16.2,-0.0 -16.2,-4.3c0,-3.5 1.6,-4.2 14.7,-5.7c6.7,-0.8 12.9,-2.0 13.8,-2.7c0.8,-0.7 5.8,-7.4 11.0,-15.0l9.4,-13.7l-0.8,-15.3c-0.7,-13.0 -1.4,-17.9 -5.1,-32.5c-3.6,-14.3 -4.1,-17.4 -3.0,-18.7zM39.5,151c0,-1.3 1.1,-2.5 2.5,-2.5h114c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-114c-1.3,0 -2.5,-1.1 -2.5,-2.5z\"/><circle cx=\"107\" cy=\"60\" r=\"10.5\"/>","c-lat-stretch":"<path d=\"M103.2,113.6c-0.0,0 -0.0,0 -0.0,0c0.0,-0.5 0.1,-1.0 0.1,-1.6c0,-6.7 -5.5,-12.3 -12.3,-12.3c-4.6,0 -8.6,2.5 -10.7,6.3l-4.7,-0.5c-0.1,-0.0 -0.1,-0.0 -0.2,-0.0c-0.1,-0.0 -0.2,-0.0 -0.4,-0.1l-11.2,-3.3h-0.3v18c0,1.2 -1.0,2.2 -2.2,2.2c-1.2,0 -2.2,-1.0 -2.2,-2.2l0,-18h-19.3v18c0,1.2 -1.0,2.2 -2.2,2.2c-1.2,0 -2.2,-1.0 -2.2,-2.2l0,-18h-2.8c-1.6,0 -3,-1.3 -3,-3c0,-1.6 1.3,-3 3,-3h18.6c-0.4,-0.7 -0.6,-1.5 -0.5,-2.4c0.2,-2.0 2.0,-3.6 4.1,-3.4l18.7,1.3c0.4,0.0 0.9,0.0 1.3,0.2c0.0,0.0 0.1,0.0 0.2,0.0l15.2,5.6l8.1,0.5c1.2,-1.0 2.8,-1.7 4.7,-1.8c4.8,-0.1 15.6,1.3 24.0,0.1c1.3,-0.2 2.5,-0.2 3.5,0.0c0.8,0.0 1.6,0.2 2.3,0.6c1.9,0.9 3.2,2.9 3.2,5.1l1.1,29.1l17.2,5.9c0.0,0.0 0.0,0.0 0.0,0.0l6.8,2.4c1.7,0.6 2.7,2.5 2.2,4.3c-0.1,0.5 -0.4,1.1 -0.8,1.5h3.4c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-140c-1.3,0 -2.5,-1.1 -2.5,-2.5c0,-1.3 1.1,-2.5 2.5,-2.5h118.9l-2.6,-0.5c-0.0,-0.0 -0.0,-0.0 -0.1,-0.0l-23.2,-4.8c-1.8,-0.3 -3.3,-1.7 -3.9,-3.6c-0.3,-1.0 -0.2,-2.2 0.1,-3.2l6.7,-21.4c-7.1,0.2 -14.7,1.6 -18.5,1.8zM153.7,145.3c-0.0,0.0 -0.1,0.1 -0.1,0.1l1.0,0z\"/><circle cx=\"91\" cy=\"112\" r=\"10.5\"/>","c-neck-side-stretch":"<circle cx=\"112\" cy=\"62\" r=\"10.5\"/><path d=\"M90.5 80.0 L93.0 112.0 L107.0 112.0 L109.5 80.0Z\"/><circle cx=\"100\" cy=\"80\" r=\"9.5\"/><circle cx=\"100\" cy=\"112\" r=\"7\"/><path d=\"M88.5 81.4 L86.0 103.5 L94.0 104.5 L97.5 82.6Z\"/><circle cx=\"93\" cy=\"82\" r=\"4.5\"/><circle cx=\"90\" cy=\"104\" r=\"4\"/><path d=\"M86.0 103.8 L85.5 125.8 L92.5 126.2 L94.0 104.2Z\"/><circle cx=\"90\" cy=\"104\" r=\"4\"/><circle cx=\"89\" cy=\"126\" r=\"3.5\"/><path d=\"M108.5 85.3 L134.3 75.8 L131.7 68.2 L105.5 76.7Z\"/><circle cx=\"107\" cy=\"81\" r=\"4.5\"/><circle cx=\"133\" cy=\"72\" r=\"4\"/><path d=\"M136.6 70.4 L127.2 50.6 L120.8 53.4 L129.4 73.6Z\"/><circle cx=\"133\" cy=\"72\" r=\"4\"/><circle cx=\"124\" cy=\"52\" r=\"3.5\"/><path d=\"M89.0 112.9 L89.5 136.9 L99.5 137.1 L101.0 113.1Z\"/><circle cx=\"95\" cy=\"113\" r=\"6\"/><circle cx=\"94.5\" cy=\"137\" r=\"5\"/><path d=\"M89.5 136.9 L90.0 160.9 L98.0 161.1 L99.5 137.1Z\"/><circle cx=\"94.5\" cy=\"137\" r=\"5\"/><circle cx=\"94\" cy=\"161\" r=\"4\"/><path d=\"M99.0 113.1 L100.5 137.1 L110.5 136.9 L111.0 112.9Z\"/><circle cx=\"105\" cy=\"113\" r=\"6\"/><circle cx=\"105.5\" cy=\"137\" r=\"5\"/><path d=\"M100.5 137.1 L102.0 161.1 L110.0 160.9 L110.5 136.9Z\"/><circle cx=\"105.5\" cy=\"137\" r=\"5\"/><circle cx=\"106\" cy=\"161\" r=\"4\"/>","c-overhead-side-bend":"<path d=\"M111.0,72.4c0.8,0.4 1.7,0.8 2.4,1.4l3.0,-8.4c4.5,-1.8 7.7,-6.2 7.7,-11.4c0,-2.1 -0.5,-4.1 -1.4,-5.8l0.9,-2.5c0.1,-0.3 0.3,-0.7 0.5,-1.0l8.5,-12.6c1.1,-1.7 3.5,-2.2 5.2,-1.1c1.7,1.1 2.3,3.4 1.3,5.2l-7.2,12.8l-10.5,33.2c-0.5,1.7 -2.0,3.1 -3.8,3.5c-0.2,0.0 -0.5,0.0 -0.7,0.1c-2.7,5.2 -8.6,13.7 -12.1,21.7c0.1,0.2 0.2,0.5 0.3,0.7l7.8,24.2c0.0,0.2 0.1,0.4 0.1,0.7l4.4,21.8l6.7,2.6c1.7,0.7 2.7,2.6 2.1,4.4c-0.6,1.8 -2.5,2.8 -4.3,2.3l-9.1,-2.5c-0.6,-0.1 -1.2,-0.5 -1.7,-1.0c-0.4,-0.4 -0.8,-1.0 -1.0,-1.7l-7.0,-23.4l-8.4,-21.4l-5.6,21.0c-0.0,0.0 -0.0,0.1 -0.0,0.1l-7.0,23.6c-0.2,0.6 -0.5,1.2 -1.0,1.7c-0.4,0.4 -1.0,0.8 -1.7,1.0l-9.1,2.5c-1.8,0.5 -3.7,-0.5 -4.3,-2.3c-0.6,-1.8 0.3,-3.8 2.1,-4.4l6.7,-2.6l4.4,-22.0c0.0,-0.0 0.0,-0.0 0.0,-0.1l5.8,-28.0c0.4,-2.1 2.0,-3.8 4.1,-4.5c0.0,-0.0 0.1,-0.0 0.1,-0.0c3.7,-7.9 6.1,-17.9 8.3,-23.4c-0.6,-0.8 -1.0,-1.9 -1.1,-3.0l-0.6,-30.1c-0.0,-0.4 -0.0,-0.9 0.0,-1.3c0.3,-1.6 1.4,-2.9 3.0,-3.4l25.1,-8.4c2.0,-0.6 4.1,0.3 4.9,2.3c0.7,2 -0.2,4.2 -2.2,4.9l-11.4,4.4c-0.9,-0.2 -1.9,-0.3 -2.9,-0.3c-6.7,0 -12.3,5.5 -12.3,12.3c0,4.5 2.5,8.5 6.2,10.7l0.4,6.5c1.5,0.1 3.2,0.5 4.7,1.2z\"/><circle cx=\"112\" cy=\"54\" r=\"10.5\"/>","c-overhead-triceps-stretch":"<path d=\"M91.1,77.4c0.1,-2.4 1.3,-4.3 2.9,-5.5l5.1,-9.8c3.0,-2.2 5.0,-5.7 5.1,-9.8l2.7,-5.2c0.8,-1.6 2.5,-2.5 4.2,-2.4c0.1,-0.0 0.3,-0.1 0.5,-0.2c2.0,-0.6 4.1,0.5 4.8,2.5l7.5,22.6c0.0,0.1 0.1,0.4 0.1,0.6c0.1,0.4 0.1,0.9 0.0,1.4c-0.0,0.9 -0.4,1.9 -1.1,2.6c-0.6,0.7 -1.5,1.2 -2.4,1.3l-12.3,3.2c-0.3,4.8 -2.9,15.4 -2.4,23.8c0.0,0.8 0.0,1.6 -0.0,2.3l8.0,25.5c0.1,0.4 0.2,0.9 0.2,1.4l0.8,24.3l1.3,3.5c0.6,1.7 -0.1,3.6 -1.7,4.5c-1.6,0.8 -3.6,0.2 -4.6,-1.3l-2.3,-3.6c-0.3,-0.5 -0.5,-1.1 -0.6,-1.7l-3.0,-24.2l-4.9,-13.0l-2.8,12.6l-3.1,24.6c-0.0,0.6 -0.3,1.2 -0.6,1.7l-2.3,3.6c-0.9,1.5 -3,2.1 -4.6,1.3c-1.6,-0.8 -2.4,-2.7 -1.7,-4.5l1.3,-3.5l0.8,-24.3c0,-0.0 0,-0.0 0,-0.0c0.0,-0.2 0.0,-0.4 0.0,-0.6l4.3,-26.4c-0.1,-0.9 -0.1,-2.0 0.1,-3.2c1.5,-8.3 0.3,-19.2 0.7,-24.0zM114.3,67.4l-2.6,-9.3l-5.0,10.8z\"/><circle cx=\"92\" cy=\"52\" r=\"10.5\"/>","c-pigeon-stretch":"<path d=\"M94.5,72.6c6.2,1.7 9.1,2.9 10.6,4.3c1.7,1.6 5.2,15.2 6.6,25.8l0.8,6.1h-3.8c-2.4,0 -3.8,0.4 -3.8,1.3c0,0.9 3.7,1.7 13.0,2.8c14.1,1.7 16.9,2.9 16.9,7.8c0,4.0 -3.0,6.0 -10.6,7.0c-9.9,1.2 -11.0,1.1 -13.2,-1.2c-2.2,-2.3 -1.3,-2.3 -55.9,0.0c-24,1.0 -26.1,0.8 -26.1,-3.4c0,-3 1.9,-4.0 9,-4.9c8.1,-1.0 29.2,-4.3 39.2,-6.1l8.7,-1.5v-6.2c0,-15.5 2.4,-29.7 5.4,-31.7zM29.5,135c0,-1.3 1.1,-2.5 2.5,-2.5h136c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-136c-1.3,0 -2.5,-1.1 -2.5,-2.5z\"/><circle cx=\"98.5\" cy=\"59.5\" r=\"10.5\"/>","c-puppy-pose":"<path d=\"M82.2,128.6c-1.8,1.1 -3.7,1.4 -5.5,1.1l-4.9,2.4l-8.1,9.4c-0.7,0.9 -1.7,1.5 -2.9,1.7l-19.8,3.0l100.1,0l-10.5,-1.4c-0.0,-0.0 -0.1,-0.0 -0.2,-0.0l-24.9,-4.8c-2.5,-0.3 -4.4,-2.5 -4.4,-5.1l0.0,-19.7c-7.4,4.8 -14.3,10.7 -18.6,13.4zM34.2,143.8c-1.9,0.1 -3.6,-1.2 -4.0,-3.1c-0.4,-2.0 0.8,-4.0 2.9,-4.5l12.0,-2.7c1.4,5.1 6.2,8.8 11.8,8.8c6.7,0 12.3,-5.5 12.3,-12.3c0,-2.7 -0.9,-5.3 -2.4,-7.4l2.5,-3.3c0.3,-2 1.4,-3.8 3.4,-5.1c5.5,-3.5 17.7,-9.1 26.4,-15.9c1.0,-0.9 2.0,-1.5 3.0,-1.8c1.2,-0.6 2.8,-0.8 4.2,-0.4c1.7,0.4 3.1,1.6 3.9,3.2c0.2,0.2 0.3,0.4 0.5,0.7c0.1,0.2 0.3,0.5 0.4,0.7c0.9,1.1 1.5,2.6 1.4,4.2l-0.1,2.6l5.5,21.7l22.0,8.1c0,0 0,0 0,0l9.7,3.4c1.8,0.6 2.8,2.5 2.2,4.4c-0.1,0.5 -0.4,1.0 -0.8,1.4h6.4c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-133c-1.3,0 -2.5,-1.1 -2.5,-2.5c0,-1.3 1.1,-2.5 2.5,-2.5h11.2c-1.0,-0.5 -1.8,-1.4 -2.0,-2.6zM143.4,146.3c-0.1,0.0 -0.3,0.1 -0.5,0.2h1.3z\"/><circle cx=\"57\" cy=\"130\" r=\"10.5\"/>","c-standing-quad-stretch":"<path d=\"M95,67.2c-1.4,0.7 -5.2,5.8 -8.8,11.7c-10.1,16.8 -15.0,23.2 -16.6,21.9c-1.9,-1.6 -5.8,-0.7 -6.2,1.3c-0.1,0.9 0.9,3.2 2.5,5.0c1.6,1.8 4.6,8.0 6.8,14.0c4.4,12.1 7.1,15.6 11.9,15.6c3.9,0 7.2,-3.0 11.7,-10.9l3.2,-5.6l1.2,19.9c1.0,16.9 1.4,20.1 2.9,21.2c2.2,1.6 3.5,1.6 5.7,0c2.4,-1.8 5.6,-52.6 3.6,-58.5c-1.0,-3.2 -0.9,-4.7 0.5,-10.2c0.9,-3.5 1.8,-6.5 2.0,-6.7c0.1,-0.1 1.9,0.1 3.9,0.8c5.2,1.7 9.6,0.5 14.9,-4.1c4.9,-4.3 5.6,-7.1 2.2,-9.2c-1.4,-0.8 -2.8,-0.5 -6.7,1.6c-2.7,1.5 -5.1,2.7 -5.4,2.7c-0.2,0 -3.0,-2.1 -6.2,-4.8c-3.2,-2.6 -7.1,-5.1 -8.8,-5.6c-5.8,-1.4 -11.9,-1.6 -14.4,-0.3M85.7,97.6l-8.7,10.6l3.2,5.8c1.7,3.2 3.4,5.8 3.7,5.8c0.2,0.0 2.2,-3.6 4.3,-8c2.1,-4.4 4.9,-8.9 6.3,-9.9c2.4,-1.9 2.4,-2.0 1.2,-8.4c-0.6,-3.5 -1.3,-6.5 -1.3,-6.5c-0.0,0 -4.0,4.7 -8.8,10.6\"/><circle cx=\"105\" cy=\"51.5\" r=\"10.5\"/>","c-upper-back-hug":"<path d=\"M100,69c1.8,0 3.6,0.3 5.2,0.9c1.3,-1.0 3.0,-1.3 4.6,-0.8c1.7,0.5 3.1,1.9 3.5,3.8c0.2,1.1 0.1,2.2 -0.3,3.2l4.2,16.5c0.4,1.4 0.1,3.1 -1.0,4.3c-1.6,1.7 -4.4,1.9 -6.2,0.2l-10,-8.9l-1.2,1.0l9.8,8.8c-0.0,0.7 -0.0,1.4 -0.0,2.0c1.1,0.9 1.9,2.3 2.1,3.8l3.4,27.0c0.0,0.1 0.0,0.3 0.0,0.5l0.8,24.3l1.3,3.5c0.6,1.7 -0.1,3.6 -1.7,4.5c-1.6,0.8 -3.6,0.2 -4.6,-1.3l-2.3,-3.6c-0.3,-0.5 -0.5,-1.1 -0.6,-1.7l-3.1,-24.7l-3.8,-20.7l-3.8,20.7l-3.1,24.7c-0.0,0.6 -0.3,1.2 -0.6,1.7l-2.3,3.6c-0.9,1.5 -3,2.1 -4.6,1.3c-1.6,-0.8 -2.4,-2.7 -1.7,-4.5l1.3,-3.5l0.8,-24.3c0.0,-0.1 0.0,-0.3 0.0,-0.5l3.4,-27.0c0.1,-1.5 0.9,-2.9 2.1,-3.8c0.0,-0.6 0.0,-1.3 -0.0,-2.0l3.6,-3.2c1.1,-1.0 1.8,-2.4 2.0,-3.9l-7.0,6.2c-1.8,1.6 -4.6,1.5 -6.2,-0.2c-1.1,-1.2 -1.4,-2.9 -1.0,-4.3l4.5,-17.6c0.5,-2.0 2.5,-3.3 4.6,-2.8c2.0,0.4 3.3,2.4 2.9,4.5l-0.7,4.0l1.9,-1.9l0.3,-1.8c0.5,-2.9 -1.3,-5.7 -4.2,-6.3c-2.1,-0.4 -4.2,0.3 -5.5,2.0c0.4,-1.7 1.7,-3.0 3.5,-3.5c1.6,-0.4 3.3,-0.1 4.6,0.8c1.6,-0.6 3.4,-0.9 5.2,-0.9z\"/><circle cx=\"100\" cy=\"51\" r=\"10.5\"/>","c-wall-pec-stretch":"<path d=\"M107.1,69.5c0.1,0.0 0.2,0.1 0.3,0.2c1.6,0.3 2.9,1.4 3.6,2.9l8.8,19.4c0.1,0.3 0.2,0.6 0.3,1c0.1,0.5 0.1,1.2 0.0,1.7l-1.5,9.8c-0.3,2.0 -2.1,3.4 -4.2,3.2c-2.0,-0.2 -3.5,-1.9 -3.5,-4.0l0.3,-8.8l-3.9,-7.4c-3.1,5.3 -6.9,11.8 -9.2,18.0c-0.0,0.1 -0.1,0.3 -0.1,0.4l9.6,23.8c0.2,0.6 0.3,1.3 0.3,2.0l0.7,22.1l6.3,2.4c1.7,0.7 2.7,2.6 2.1,4.4c-0.6,1.8 -2.5,2.8 -4.3,2.3l-8.9,-2.5c-1.1,-0.2 -2.1,-1.0 -2.6,-2.0c0.2,0.7 0.2,1.4 -0.0,2.2c-0.6,1.8 -2.5,2.8 -4.3,2.3l-8.9,-2.5c-1.8,-0.4 -3.1,-2.1 -3.1,-4.0l0.8,-24.6l-3.2,-27.2c-0.1,-0.9 0.0,-1.9 0.3,-2.8c0.2,-1.0 0.6,-2.1 1.4,-3.2c3.8,-6.3 6.8,-14.4 9.2,-20.4l-13.5,0.0c-0.0,0 -0.0,0 -0.0,0c-0.0,0 -0.0,0 -0.1,0l-23.9,-0.6c-0.1,0 -0.2,-0.0 -0.4,-0.0v73.1c0,1.3 -1.1,2.5 -2.5,2.5c-1.3,0 -2.5,-1.1 -2.5,-2.5v-115c0,-1.3 1.1,-2.5 2.5,-2.5c1.3,0 2.5,1.1 2.5,2.5v34.1c0.1,-0.0 0.2,-0.0 0.4,-0.0l23.9,-0.6l23.3,-1.3c1.3,-0.0 2.6,0.3 3.6,1.2c0.1,0.0 0.2,0.1 0.3,0.1zM96.1,131.6c0,0.0 0,0.0 0,0.0c0.0,0.3 0,0.7 -0.0,1.0l-2.7,21.5l5.8,2.2c0.8,0.3 1.4,0.9 1.8,1.6c-0.0,-0.2 -0.1,-0.5 -0.1,-0.7l-3.0,-24.0l-1.8,-4.0z\"/><circle cx=\"107\" cy=\"51\" r=\"10.5\"/>","c-wrist-flexor-stretch":"<path d=\"M100,69c1.8,0 3.6,0.3 5.2,0.9c1.2,-1.0 2.9,-1.3 4.6,-0.9l15.8,4.4l9.6,0.2l1.4,-0.4c1.3,-0.4 2.7,-0.1 3.7,0.6l1.5,0.0l1.4,-8.6c0.3,-1.9 2.2,-3.2 4.1,-2.9c1.9,0.3 3.3,2.1 3.0,4.1l-1.7,10.6c0.0,0.2 0.0,0.4 0.0,0.7c0,2.1 -1.6,3.8 -3.7,3.9l-9.6,0.2l-22.6,8.9c-1.3,0.5 -2.9,0.5 -4.2,-0.3l-15.8,-10c0.4,1.4 1.4,2.7 2.7,3.6l12.0,7.6c0.4,0.3 0.9,0.5 1.4,0.7c-0.2,2.5 -0.4,5.1 -0.3,7.6c1.1,0.9 1.9,2.3 2.1,3.8l3.4,27.0c0.0,0.1 0.0,0.3 0.0,0.5l0.8,24.3l1.3,3.5c0.6,1.7 -0.1,3.6 -1.7,4.5c-1.6,0.8 -3.6,0.2 -4.6,-1.3l-2.3,-3.6c-0.3,-0.5 -0.5,-1.1 -0.6,-1.7l-3.1,-24.7l-3.8,-20.7l-3.8,20.7l-3.1,24.7c-0.0,0.6 -0.3,1.2 -0.6,1.7l-2.3,3.6c-0.9,1.5 -3,2.1 -4.6,1.3c-1.6,-0.8 -2.4,-2.7 -1.7,-4.5l1.3,-3.5l0.8,-24.3c0.0,-0.1 0.0,-0.3 0.0,-0.5l3.4,-27.0c0.1,-1.5 0.9,-2.9 2.1,-3.8c0.1,-7.6 -1.7,-16.5 -2.0,-21.7l-0.4,-0.2c-1.5,-1 -2.5,-2.7 -2.3,-4.6c0.1,-1.8 1.2,-3.5 2.9,-4.3c1.6,-0.8 3.6,-0.6 5.2,0.4l0.2,0.1c1.6,-0.6 3.4,-0.9 5.1,-0.9zM102.7,73.6c-1.3,-0.9 -2.8,-1.3 -4.4,-1.1l5.5,3.9c-0.1,-0.2 -0.2,-0.5 -0.3,-0.8c-0.1,-0.5 -0.2,-1.0 -0.2,-1.5zM111.7,81.9l3.7,-1.3l-7.8,-1.5z\"/><circle cx=\"100\" cy=\"51\" r=\"10.5\"/>","w-90-90-hip-switch":"<path d=\"M104.3,111.2c1.7,0.5 3.3,1.3 4.7,2.3c0.2,-0.1 0.5,-0.1 0.8,-0.2c1.8,-0.4 3.7,0.2 5,1.6l12.4,14.0c0.0,0.0 0.1,0.1 0.2,0.2c0.1,0.1 0.2,0.2 0.2,0.4l11.4,19.3c1.0,1.8 0.5,4.1 -1.2,5.3c-1.7,1.1 -4.1,0.6 -5.3,-1.1l-1.0,-1.5l-8.5,10.8c-0.3,0.4 -0.7,0.7 -1.1,0.9h21.9c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-96c-1.3,0 -2.5,-1.1 -2.5,-2.5c0,-1.3 1.1,-2.5 2.5,-2.5h57.7c-0.1,-0.2 -0.2,-0.5 -0.2,-0.8c-0.3,-1.9 0.8,-3.7 2.7,-4.1l9.1,-2.0l1.6,-2.8l-20.1,0.7c-1.3,0.0 -2.7,-0.3 -3.8,-1.1c-0.9,-0.0 -1.8,-0.1 -2.7,-0.4c-0.8,-0.2 -1.7,-0.6 -2.5,-1.1c-0.2,0.0 -0.5,0.0 -0.7,0.0l-11.3,-0.6l-0.8,3.8c-0.4,2.0 -2.4,3.3 -4.5,2.9c-2.0,-0.3 -3.4,-2.3 -3.1,-4.4l0.4,-2.8l-0.9,-0.0l-0.6,6.7c-0.0,0.4 -0.1,0.8 -0.2,1.2c-0.5,1.3 -1.8,2.3 -3.2,2.5l-13.0,1.5c-1.9,0.2 -3.6,-1.1 -3.9,-3.0c-0.2,-1.9 0.9,-3.7 2.8,-4.0l9.2,-1.7l-0.7,-8.2c-0.1,-1.9 0.7,-3.8 2.4,-4.9c0.8,-0.5 1.8,-0.8 2.8,-0.7l7.2,-0.0l1.2,-7.4c0.1,-0.9 0.5,-1.7 1.2,-2.4l17.3,-19.6c1.2,-1.4 3.1,-2.0 4.9,-1.6c1.2,0.2 2.3,1.0 3.1,2.0c1.7,-0.1 3.5,0.0 5.2,0.5zM104.3,142.4l21.4,0.3l-5.2,-7.8l-9.3,-9.2c-1.8,4.5 -4.8,10.7 -6.8,16.7zM87.1,139.6c1.2,-4.3 2.1,-9.1 2.7,-13.4l-8.8,9.0l-0.9,4.4z\"/><circle cx=\"106\" cy=\"93\" r=\"10.5\"/>","w-ankle-rocks":"<path d=\"M91,97.1c1.2,-2.1 3.2,-3.3 5.3,-3.6c0.6,-0.2 1.2,-0.4 1.9,-0.4c1.4,-0.0 2.8,0.5 3.9,1.5c0.1,0.0 0.2,0.1 0.3,0.2c0.1,0.0 0.2,0.1 0.3,0.2c0.8,0.2 1.6,0.7 2.2,1.3l14.0,14.5c0.0,0.0 0.1,0.1 0.1,0.1l6.5,7.3c1.3,1.5 1.3,3.8 -0.1,5.3c-1.4,1.4 -3.8,1.5 -5.3,0.1l-0.2,-0.1c0.0,0.6 -0.0,1.4 -0.3,2.0l-7.4,20.2l6.3,1.4c1.8,0.4 3.0,2.1 2.7,4.0h16.4c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-104c-1.3,0 -2.5,-1.1 -2.5,-2.5c0,-1.3 1.1,-2.5 2.5,-2.5l1.4,0c-0.3,-0.4 -0.6,-0.9 -0.8,-1.4c-0.5,-1.8 0.4,-3.8 2.2,-4.4l9.7,-3.4c0.1,-0.0 0.2,-0.0 0.3,-0.1l21.6,-5.5l12.5,-21.0c0.3,-1 0.8,-2.0 1.6,-3c3.8,-4.5 6.5,-12.6 8.1,-15.3zM103.0,147.9l5.3,-19.5l-19.7,-2.5c-0.0,0 -0.0,-0.0 -0.1,-0.0l-12.2,18c-0.2,0.3 -0.4,0.6 -0.7,0.8c-0.8,0.8 -1.8,1.3 -2.9,1.4l-23.8,3.8l-6.0,1.5l61.0,0c-0.7,-0.9 -1.0,-2.2 -0.7,-3.5zM98.8,115.5l6.6,1.2c-0.0,-0.0 -0.0,-0.1 -0.1,-0.1c-0.0,-0.0 -0.0,-0.1 -0.1,-0.1l-3.5,-5.0c-0.9,1.2 -1.9,2.6 -2.9,4.0z\"/><circle cx=\"105\" cy=\"77\" r=\"10.5\"/>","w-band-dislocate":"<path d=\"M52 40Q100.0 28 148 40\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3.5\" stroke-linecap=\"round\"/><path d=\"M95.3 77.0 L77.0 57.3 L71.0 62.7 L88.7 83.0Z\"/><circle cx=\"92\" cy=\"80\" r=\"4.5\"/><circle cx=\"74\" cy=\"60\" r=\"4\"/><path d=\"M76.9 57.2 L58.5 38.6 L53.5 43.4 L71.1 62.8Z\"/><circle cx=\"74\" cy=\"60\" r=\"4\"/><circle cx=\"56\" cy=\"41\" r=\"3.5\"/><path d=\"M111.3 83.0 L129.0 62.7 L123.0 57.3 L104.7 77.0Z\"/><circle cx=\"108\" cy=\"80\" r=\"4.5\"/><circle cx=\"126\" cy=\"60\" r=\"4\"/><path d=\"M128.9 62.8 L146.5 43.4 L141.5 38.6 L123.1 57.2Z\"/><circle cx=\"126\" cy=\"60\" r=\"4\"/><circle cx=\"144\" cy=\"41\" r=\"3.5\"/><circle cx=\"100\" cy=\"58\" r=\"10.5\"/><path d=\"M90.5 80.0 L93.0 112.0 L107.0 112.0 L109.5 80.0Z\"/><circle cx=\"100\" cy=\"80\" r=\"9.5\"/><circle cx=\"100\" cy=\"112\" r=\"7\"/><path d=\"M89.0 112.9 L89.5 136.9 L99.5 137.1 L101.0 113.1Z\"/><circle cx=\"95\" cy=\"113\" r=\"6\"/><circle cx=\"94.5\" cy=\"137\" r=\"5\"/><path d=\"M89.5 136.9 L90.0 160.9 L98.0 161.1 L99.5 137.1Z\"/><circle cx=\"94.5\" cy=\"137\" r=\"5\"/><circle cx=\"94\" cy=\"161\" r=\"4\"/><path d=\"M99.0 113.1 L100.5 137.1 L110.5 136.9 L111.0 112.9Z\"/><circle cx=\"105\" cy=\"113\" r=\"6\"/><circle cx=\"105.5\" cy=\"137\" r=\"5\"/><path d=\"M100.5 137.1 L102.0 161.1 L110.0 160.9 L110.5 136.9Z\"/><circle cx=\"105.5\" cy=\"137\" r=\"5\"/><circle cx=\"106\" cy=\"161\" r=\"4\"/><path d=\"M70 166L130 166\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"5\" stroke-linecap=\"round\"/>","w-band-pull-apart":"<path d=\"M100,69c1.8,0 3.6,0.3 5.2,0.9c1.2,-0.9 2.7,-1.3 4.2,-1l21.1,4.5l21.6,1.5c2.1,0.1 3.7,1.9 3.6,4.0c-0.0,2.0 -1.8,3.7 -3.8,3.7v1.1c-14.4,6.6 -28.8,10.5 -43.2,11.6c-0.1,1.6 -0.1,3.1 -0.1,4.7c1.1,0.9 1.9,2.3 2.1,3.8l3.4,27.0c0.0,0.1 0.0,0.3 0.0,0.5l0.8,24.3l1.3,3.5c0.6,1.7 -0.1,3.6 -1.7,4.5c-1.6,0.8 -3.6,0.2 -4.6,-1.3l-2.3,-3.6c-0.3,-0.5 -0.5,-1.1 -0.6,-1.7l-3.1,-24.7l-3.8,-20.7l-3.8,20.7l-3.1,24.7c-0.0,0.6 -0.3,1.2 -0.6,1.7l-2.3,3.6c-0.9,1.5 -3,2.1 -4.6,1.3c-1.6,-0.8 -2.4,-2.7 -1.7,-4.5l1.3,-3.5l0.8,-24.3c0.0,-0.1 0.0,-0.3 0.0,-0.5l3.4,-27.0c0.1,-1.5 0.9,-2.9 2.1,-3.8c0.0,-1.5 -0.0,-3.1 -0.1,-4.7c-14.4,-1.1 -28.8,-5.0 -43.2,-11.6l0,-1.1c-2.0,0 -3.8,-1.6 -3.8,-3.7c-0.1,-2.1 1.5,-3.9 3.6,-4.0l21.6,-1.5l21.1,-4.5c1.5,-0.3 3.0,0.0 4.2,1c1.6,-0.6 3.4,-0.9 5.2,-0.9zM130.0,82.5c-0.1,0 -0.3,-0.0 -0.4,-0.0c-0.1,-0.0 -0.2,-0.0 -0.3,-0.0l-18.5,-2.8c-0.3,3.2 -1.0,7.5 -1.5,12.0c12.1,-0.9 24.2,-3.9 36.4,-8.8zM89.3,79.5l-18.5,2.8c-0.1,0.0 -0.2,0.0 -0.3,0.0c-0.1,0.0 -0.3,0.0 -0.4,0.0l-15.5,0.2c12.1,4.9 24.2,7.8 36.4,8.8c-0.4,-4.5 -1.2,-8.8 -1.5,-12.0z\"/><circle cx=\"100\" cy=\"51\" r=\"10.5\"/>","w-bodyweight-squat":"<path d=\"M106.2,73.1c1.7,0.4 3.4,1.2 4.7,2.2c1.2,-0.5 2.6,-0.5 3.9,-0.0l13.5,5.4l9.7,3.5c1.9,0.7 3,2.8 2.4,4.7c-0.5,1.9 -2.6,3.1 -4.6,2.6l-10.1,-2.4c-0.0,-0.0 -0.1,-0.0 -0.2,-0.0l-11.6,-3.5c-2.0,6.3 -6.2,15.9 -8.8,25.3l23.4,-0.3c1.5,-0.1 3.1,0.5 4.2,1.7c1.2,1.4 1.6,3.4 1.0,5.2l-8.8,25.0l9.3,3.9c1.7,0.7 2.6,2.8 1.9,4.6c-0.7,1.8 -2.7,2.7 -4.5,2.1l-12.9,-4.5c-0.0,-0.0 -0.0,-0.0 -0.0,-0.0c-1.6,-0.5 -2.7,-2 -2.8,-3.6c-0.0,-0.4 0.0,-0.9 0.1,-1.4l5.9,-22.1l-22.0,1.5c-1.4,0.1 -2.7,-0.3 -3.8,-1.0c-0.9,0.0 -1.8,-0.1 -2.7,-0.3c-0.8,-0.2 -1.7,-0.5 -2.5,-1.0l-18.8,1.8l3.8,21.6c0.0,0.0 0.0,0.1 0.0,0.2c0.2,1.9 -0.9,3.7 -2.7,4.3l-10.9,4.4c-1.7,0.7 -3.8,-0.0 -4.6,-1.8c-0.8,-1.7 -0.0,-3.8 1.6,-4.7l7.8,-3.9l-6.2,-23.3c-0.0,-0.2 -0.1,-0.5 -0.1,-0.8c-0.3,-2.7 1.5,-5.3 4.3,-5.8l22.7,-3.7c2.0,-7.3 3.2,-15.6 4.2,-22.3l-4.2,3.6c-0.2,0.2 -0.5,0.4 -0.9,0.6l-6.1,3.4c-1.7,0.9 -4.0,0.4 -5.1,-1.2c-1.1,-1.6 -0.7,-3.9 0.8,-5.2l5.4,-4.3l11.2,-11.4c1.3,-1.3 3.2,-1.8 5.1,-1.3c1.1,0.3 2.0,0.9 2.7,1.8c1.7,-0.2 3.5,-0.0 5.2,0.3z\"/><circle cx=\"110\" cy=\"55\" r=\"10.5\"/>","w-cat-cow":"<path d=\"M128.7,85.6c2.7,0.8 4.9,2.5 6.3,4.5c1.4,1.0 2.2,2.8 2.0,4.6l-0.0,0.8c0,0.0 0.0,0.1 0.0,0.1c0,0.1 0,0.2 0,0.3l9.1,21.9c0.1,0.2 0.1,0.4 0.2,0.6c0.1,0.4 0.1,0.8 0.1,1.3l0.4,22.8c0.0,0.9 -0.3,1.8 -0.9,2.5h14.0c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-125c-1.3,0 -2.5,-1.1 -2.5,-2.5c0,-1.3 1.1,-2.5 2.5,-2.5l24.1,0c-1.1,-0.2 -2.0,-1.0 -2.5,-2.1c-0.7,-1.7 0.1,-3.8 1.8,-4.6l9.7,-4.3l21.4,-11.4l-0.6,-23.8c-0.0,-0.1 -0.0,-0.3 -0.0,-0.5l-0.0,-1.3c0,-0.0 0,-0.0 0,-0.1c0,-0.0 0,-0.0 0,-0.1l-0.0,-1.5c-0.0,-2.1 1.0,-4.2 2.9,-5.3c0.0,-0.0 0.1,-0.0 0.2,-0.1c1.3,-1.3 3.2,-2.2 5.6,-2.6c10.9,-4.0 24.2,-4.9 30.9,-1.7zM139.1,143.2l-1.5,-22.1l-2.6,-5.4l-0.4,4.5l-0.5,22.8c-0.0,0.9 -0.3,1.7 -0.8,2.4h7c-0.5,-0.6 -0.8,-1.3 -0.9,-2.2zM126.1,143.1l-0.6,-22.9c0,-0.0 0,-0.0 0,-0.0c0,-0.1 0,-0.3 0.0,-0.4l0.9,-17.7c-6.2,-2.2 -15.6,-3.7 -24.2,-0.7l7.7,23.2c0.8,2.6 -0.4,5.5 -3.0,6.5l-25.0,11.7c-0.0,0.0 -0.1,0.0 -0.1,0.0l-6.3,2.7h51.7c-0.5,-0.6 -0.8,-1.4 -0.8,-2.4zM68.7,144.6c-0.2,-0.5 -0.4,-1.1 -0.3,-1.7l-7.2,2.5c-0.1,0.0 -0.2,0.0 -0.3,0.1h8.5c-0.2,-0.2 -0.4,-0.5 -0.6,-0.8z\"/><circle cx=\"151\" cy=\"91\" r=\"10.5\"/>","w-cossack-squat":"<path d=\"M92.3,84.1c1.7,0.4 3.3,1.3 4.7,2.3c1.4,-0.6 3.0,-0.5 4.4,0.2l8.8,4.8l14.0,1.5c2.0,0.2 3.6,2.0 3.4,4.1c-0.1,2.0 -1.9,3.7 -4,3.6l-14.8,-0.4c-0.5,0 -1.1,-0.1 -1.7,-0.3l-7.4,-3.0c-1.9,5.3 -5.9,13.5 -8.0,21.1l21.7,12.1l24.1,12.8l9.5,3.3c1.8,0.6 2.8,2.5 2.2,4.4c-0.5,1.8 -2.4,2.9 -4.3,2.4l-10.0,-2.5c-0.1,-0.0 -0.2,-0.0 -0.4,-0.1c-0.0,-0.0 -0.1,-0.0 -0.2,-0.1l-25.3,-10.8c-0.1,-0.0 -0.2,-0.0 -0.3,-0.1l-24.7,-11.9c-0.3,-0.1 -0.6,-0.3 -0.9,-0.5c-0.9,-0.0 -1.8,-0.1 -2.7,-0.3c-0.8,-0.2 -1.7,-0.6 -2.5,-1.1c-0.2,0.0 -0.4,0.0 -0.6,0.0l-12.5,-0.3l-2.5,21.9c-0.0,0.1 -0.0,0.3 -0.0,0.5c-0.1,0.5 -0.3,1.0 -0.6,1.4c-0.5,0.8 -1.4,1.3 -2.3,1.6l-11.9,3.5c-1.8,0.5 -3.8,-0.4 -4.4,-2.3c-0.6,-1.8 0.3,-3.8 2.1,-4.5l9.3,-3.4l0.7,-24.0c0,0 0,-0.0 0,-0.0c-0.0,-2.4 1.6,-4.5 3.9,-5.1c0.3,-0.1 0.7,-0.1 1.1,-0.1l15.2,-0.9c1.5,-5.2 2.4,-11.2 3.1,-16.2l-3.2,2.8c-0.9,0.8 -2.1,1.1 -3.3,1.0l-13.7,-0.5c-2.0,-0.0 -3.7,-1.8 -3.7,-3.9c0,-2.0 1.6,-3.8 3.7,-3.9l12.1,-0.5l9.2,-9.4c1.3,-1.3 3.2,-1.8 5.1,-1.3c1.1,0.3 2.1,1.0 2.7,1.9c1.7,-0.1 3.5,-0.0 5.2,0.4z\"/><circle cx=\"92\" cy=\"67\" r=\"10.5\"/>","w-cross-body-arm-swing":"<path d=\"M99.1,69.0c-0.1,0.0 -0.2,0.1 -0.3,0.2l6.8,0.3c0.2,-0.1 0.4,-0.2 0.6,-0.3c1.7,-0.7 3.7,-0.5 5.2,0.6l0.1,0.0l9.6,0.5c0.1,0.0 0.1,0.0 0.2,0.0l24.8,2.5c2.1,0.2 3.6,2.0 3.4,4.1c-0.1,2.1 -1.9,3.7 -4.1,3.5l-21.3,-1.1l5.0,3.8l23.5,0.5c2.1,0.0 3.8,1.7 3.8,3.9c0,2.1 -1.6,3.8 -3.8,3.9l-24.9,0.6c-0.0,0 -0.1,0 -0.2,0c-0.8,-0.0 -1.6,-0.2 -2.3,-0.7l-15.0,-10.1c-0.6,5.2 -1.8,12.4 -1.7,18.8c1.1,0.9 1.9,2.3 2.1,3.8l3.4,27.0c0.0,0.1 0.0,0.3 0.0,0.5l0.8,24.3l1.3,3.5c0.6,1.7 -0.1,3.6 -1.7,4.5c-1.6,0.8 -3.6,0.2 -4.6,-1.3l-2.3,-3.6c-0.3,-0.5 -0.5,-1.1 -0.6,-1.7l-3.1,-24.7l-3.8,-20.7l-3.8,20.7l-3.1,24.7c-0.0,0.6 -0.3,1.2 -0.6,1.7l-2.3,3.6c-0.9,1.5 -3,2.1 -4.6,1.3c-1.6,-0.8 -2.4,-2.7 -1.7,-4.5l1.3,-3.5l0.8,-24.3c0.0,-0.1 0.0,-0.3 0.0,-0.5l3.4,-27.0c0.1,-1.5 0.9,-2.9 2.1,-3.8c0.1,-7.6 -1.7,-16.6 -2.0,-21.8c-0.9,-0.4 -1.6,-1.2 -2.1,-2.1c-0.8,-1.6 -0.8,-3.6 0.1,-5.2c1,-1.5 2.7,-2.4 4.6,-2.3l5.8,0.3c0.4,-0.0 0.9,-0.1 1.4,-0.1zM98.4,79.2c1.1,1.0 2.6,1.6 4.2,1.6l6.8,0.0l-2.4,-1.6z\"/><circle cx=\"100\" cy=\"51\" r=\"10.5\"/>","w-dead-hang":"<path d=\"M50 30L150 30\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"6\" stroke-linecap=\"round\"/><path d=\"M96.2 78.4 L86.7 54.6 L79.3 57.4 L87.8 81.6Z\"/><circle cx=\"92\" cy=\"80\" r=\"4.5\"/><circle cx=\"83\" cy=\"56\" r=\"4\"/><path d=\"M86.7 54.5 L77.3 31.7 L70.7 34.3 L79.3 57.5Z\"/><circle cx=\"83\" cy=\"56\" r=\"4\"/><circle cx=\"74\" cy=\"33\" r=\"3.5\"/><path d=\"M112.2 81.6 L120.7 57.4 L113.3 54.6 L103.8 78.4Z\"/><circle cx=\"108\" cy=\"80\" r=\"4.5\"/><circle cx=\"117\" cy=\"56\" r=\"4\"/><path d=\"M120.7 57.5 L129.3 34.3 L122.7 31.7 L113.3 54.5Z\"/><circle cx=\"117\" cy=\"56\" r=\"4\"/><circle cx=\"126\" cy=\"33\" r=\"3.5\"/><circle cx=\"100\" cy=\"58\" r=\"10.5\"/><path d=\"M90.5 80.0 L93.0 112.0 L107.0 112.0 L109.5 80.0Z\"/><circle cx=\"100\" cy=\"80\" r=\"9.5\"/><circle cx=\"100\" cy=\"112\" r=\"7\"/><path d=\"M89.0 112.9 L89.5 136.9 L99.5 137.1 L101.0 113.1Z\"/><circle cx=\"95\" cy=\"113\" r=\"6\"/><circle cx=\"94.5\" cy=\"137\" r=\"5\"/><path d=\"M89.5 136.9 L90.0 160.9 L98.0 161.1 L99.5 137.1Z\"/><circle cx=\"94.5\" cy=\"137\" r=\"5\"/><circle cx=\"94\" cy=\"161\" r=\"4\"/><path d=\"M99.0 113.1 L100.5 137.1 L110.5 136.9 L111.0 112.9Z\"/><circle cx=\"105\" cy=\"113\" r=\"6\"/><circle cx=\"105.5\" cy=\"137\" r=\"5\"/><path d=\"M100.5 137.1 L102.0 161.1 L110.0 160.9 L110.5 136.9Z\"/><circle cx=\"105.5\" cy=\"137\" r=\"5\"/><circle cx=\"106\" cy=\"161\" r=\"4\"/>","w-face-pull-light":"<path d=\"M79.1,76.4c0.1,-2.5 1.3,-4.4 3.1,-5.6c0.6,-0.8 1.4,-1.4 2.4,-1.7l14.7,-4.8l-5.1,-2.6c-0.7,-0.3 -1.3,-0.9 -1.6,-1.6c1.6,-1.5 2.7,-3.5 3.3,-5.7c0.5,-0.0 1.0,0.0 1.6,0.3l0.4,0.1c1.2,-1.6 3.5,-1.9 5.2,-0.8l1.6,1.1l42.5,-5.1c0.5,-1.5 1.9,-2.6 3.6,-2.6c2.1,0 3.8,1.7 3.8,3.8c0,1.1 -0.5,2.1 -1.3,2.8l0,97.1c0,1.3 -1.1,2.5 -2.5,2.5c-1.3,0 -2.5,-1.1 -2.5,-2.5l0,-97.1c-0.2,-0.2 -0.5,-0.5 -0.7,-0.8l-38.8,4.6l9.4,6.4c1.0,0.6 1.8,1.6 2.1,2.8c0.5,2.3 -0.9,4.7 -3.2,5.3l-20.6,5.3c-0.3,5.1 -2.9,16.0 -2.5,24.8c0.0,0.5 0.0,1.1 0.0,1.6l13.5,25.3c0.3,0.7 0.6,1.4 0.6,2.3l0.7,22.3l6.3,2.4c1.7,0.7 2.7,2.6 2.1,4.4c-0.6,1.8 -2.5,2.8 -4.3,2.3l-8.9,-2.5c-1.1,-0.2 -2.1,-1.0 -2.6,-2.0c0.2,0.7 0.2,1.4 -0.0,2.2c-0.6,1.8 -2.5,2.8 -4.3,2.3l-8.9,-2.5c-1.8,-0.4 -3.1,-2.1 -3.1,-4.0l0.8,-24.2l-7.2,-26.1c-0.1,-0.4 -0.2,-0.9 -0.2,-1.4c-0.2,-1.0 -0.2,-2.2 0.1,-3.5c1.5,-8.7 0.3,-20 0.7,-25.0zM96.0,130.9c0.0,0.0 0.0,0.0 0.0,0.1c0.1,0.5 0.1,1.0 0.0,1.6l-2.7,21.7l5.8,2.2c0.8,0.3 1.4,0.9 1.8,1.6c-0.0,-0.2 -0.1,-0.5 -0.1,-0.7l-3,-23.7l-2,-3.3z\"/><circle cx=\"84\" cy=\"51\" r=\"10.5\"/>","w-glute-bridge":"<path d=\"M24 159L176 159\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"5\" stroke-linecap=\"round\"/><circle cx=\"40\" cy=\"145\" r=\"10.5\"/><path d=\"M64.4 155.3 L104.6 129.0 L97.4 117.0 L55.6 140.7Z\"/><circle cx=\"60\" cy=\"148\" r=\"8.5\"/><circle cx=\"101\" cy=\"123\" r=\"7\"/><path d=\"M104.2 128.1 L130.7 110.2 L125.3 101.8 L97.8 117.9Z\"/><circle cx=\"101\" cy=\"123\" r=\"6\"/><circle cx=\"128\" cy=\"106\" r=\"5\"/><path d=\"M123.0 106.2 L126.0 148.2 L134.0 147.8 L133.0 105.8Z\"/><circle cx=\"128\" cy=\"106\" r=\"5\"/><circle cx=\"130\" cy=\"148\" r=\"4\"/><path d=\"M128.0 155.5 L142.0 155.5 L142.0 148.5 L128.0 148.5Z\"/><circle cx=\"128\" cy=\"152\" r=\"3.5\"/><circle cx=\"142\" cy=\"152\" r=\"3.5\"/><path d=\"M63.9 151.5 L97.9 152.0 L98.1 146.0 L64.1 144.5Z\"/><circle cx=\"64\" cy=\"148\" r=\"3.5\"/><circle cx=\"98\" cy=\"149\" r=\"3\"/>","w-hip-circles":"<path d=\"M100,69c1.8,0 3.5,0.3 5.1,0.9c0.9,-0.7 2.1,-1.1 3.3,-1.1c1.8,0.0 3.5,1.1 4.4,2.7l9.9,19.2c0.0,0.1 0.1,0.2 0.1,0.3c0.8,1.8 0.3,3.9 -1.1,5.2l-10.1,10.3c-0.2,0.2 -0.4,0.3 -0.6,0.5l3.0,24.0c0.0,0.1 0.0,0.3 0.0,0.5l0.8,24.3l1.3,3.5c0.6,1.7 -0.1,3.6 -1.7,4.5c-1.6,0.8 -3.6,0.2 -4.6,-1.3l-2.3,-3.6c-0.3,-0.5 -0.5,-1.1 -0.6,-1.7l-3.1,-24.7l-3.8,-20.7l-3.8,20.7l-3.1,24.7c-0.0,0.6 -0.3,1.2 -0.6,1.7l-2.3,3.6c-0.9,1.5 -3,2.1 -4.6,1.3c-1.6,-0.8 -2.4,-2.7 -1.7,-4.5l1.3,-3.5l0.8,-24.3c0.0,-0.1 0.0,-0.3 0.0,-0.5l3.0,-24.0c-0.2,-0.1 -0.4,-0.3 -0.6,-0.5l-10.1,-10.3c-1.4,-1.2 -2,-3.4 -1.1,-5.2c0.0,-0.1 0.1,-0.2 0.1,-0.3l9.9,-19.2c0.8,-1.6 2.5,-2.7 4.4,-2.7c1.2,-0.0 2.4,0.3 3.3,1.1c1.6,-0.6 3.3,-0.9 5.1,-0.9zM86.5,92.5l4.8,5.7c-0.1,-3.9 -0.6,-8.2 -1.1,-11.9zM113.5,92.5l-3.7,-6.1c-0.5,3.7 -1.0,7.9 -1.1,11.9zM122.3,99.4c0.4,-0.7 1.4,-1.0 2.1,-0.6l1.8,1.0c0.0,0.0 0.1,0.0 0.2,0.1l1.4,1.1c0.0,0.0 0.0,0.0 0.0,0.0c0.0,0.0 0.1,0.1 0.1,0.1l1,1.1c0.1,0.1 0.1,0.2 0.2,0.3l0.6,1.1c0.0,0.1 0.1,0.3 0.1,0.5l0.2,1.2c0.0,0.0 0.0,0.1 0.0,0.2c0,0.0 0,0.1 -0.0,0.2l-0.2,1.2c-0.0,0.1 -0.1,0.3 -0.1,0.5l-0.6,1.1c-0.0,0.1 -0.1,0.2 -0.2,0.3l-0.9,1.0l1.2,2.1l-4.1,-0.0l-0.8,0.4c-0.7,0.4 -1.6,0.1 -2.1,-0.5l-0.2,0l0.1,-0.2c-0.3,-0.7 -0.0,-1.6 0.6,-2.0l0.8,-0.4l2.0,-3.5l0.7,1.3l0.1,-0.2l0.4,-0.8l0.1,-0.6l-0.1,-0.6l-0.4,-0.8l-0.8,-0.9l-1.2,-0.9l-1.7,-0.9c-0.7,-0.4 -1.0,-1.4 -0.6,-2.1zM77.6,112.5c-0.4,0.7 -1.4,1.0 -2.1,0.6l-1.8,-1.0c-0.0,-0.0 -0.1,-0.0 -0.2,-0.1l-1.4,-1.1c-0.0,-0.0 -0.0,-0.0 -0.0,-0.0c-0.0,-0.0 -0.1,-0.1 -0.1,-0.1l-1,-1.1c-0.1,-0.1 -0.1,-0.2 -0.2,-0.3l-0.6,-1.1c-0.0,-0.1 -0.1,-0.3 -0.1,-0.5l-0.2,-1.2c-0.0,-0.0 -0.0,-0.1 -0.0,-0.2c0,-0.0 0,-0.1 0.0,-0.2l0.2,-1.2c0.0,-0.1 0.1,-0.3 0.1,-0.5l0.6,-1.1c0.0,-0.1 0.1,-0.2 0.2,-0.3l0.9,-1.0l-1.2,-2.1l4.1,0.0l0.8,-0.4c0.7,-0.4 1.6,-0.1 2.1,0.5l0.2,0l-0.1,0.2c0.3,0.7 0.0,1.6 -0.6,2.0l-0.8,0.4l-2.0,3.5l-0.7,-1.3l-0.1,0.2l-0.4,0.8l-0.1,0.6l0.1,0.6l0.4,0.8l0.8,0.9l1.2,0.9l1.7,0.9c0.7,0.4 1.0,1.4 0.6,2.1z\"/><circle cx=\"100\" cy=\"51\" r=\"10.5\"/>","w-incline-push-up":"<path d=\"M123.4,84.5c2.2,-1.1 4.5,-1.0 6.5,-0.1c1.6,0.2 3.1,1.3 3.9,2.8c0.1,0.3 0.3,0.7 0.3,1.1c0.0,0.1 0.1,0.2 0.2,0.4c0.0,0.1 0.1,0.2 0.1,0.4c1.1,1.3 1.5,3.1 1.0,4.7l-3.4,12.0l16.8,10.7c1.1,0.7 1.8,2 1.8,3.2h15.1c1.6,0 3,1.3 3,3c0,1.6 -1.3,3 -3,3h-2.5v18c0,1.2 -1.0,2.2 -2.2,2.2c-1.2,0 -2.2,-1.0 -2.2,-2.2v-18h-17.9v18c0,1.2 -1.0,2.2 -2.2,2.2c-1.2,0 -2.2,-1.0 -2.2,-2.2v-18h-2.5c-1.6,0 -3,-1.3 -3,-3c0,-0.8 0.3,-1.6 0.9,-2.2l-15.6,-12.1c-0.2,-0.2 -0.5,-0.4 -0.7,-0.6c-0.2,-0.2 -0.4,-0.5 -0.6,-0.8c-4.3,1.9 -8.8,4.1 -12.8,6.5c-0.9,0.6 -1.7,1.0 -2.6,1.3l-21.3,16.1c-0.1,0.0 -0.2,0.1 -0.3,0.2l-24.5,15.9c-0.0,0.0 -0.1,0.1 -0.2,0.1c-0.2,0.1 -0.4,0.2 -0.7,0.3l-10.0,3.5c-1.8,0.6 -3.8,-0.2 -4.5,-2.0c-0.0,-0.1 -0.1,-0.3 -0.1,-0.5l-1.0,0.4c-1.7,0.7 -3.8,0.0 -4.7,-1.6c-0.8,-1.7 -0.2,-3.8 1.4,-4.7l9.5,-5.2l23.0,-17.7c0.0,-0.0 0.1,-0.1 0.2,-0.1l25.7,-18.1c0.1,-0.0 0.2,-0.1 0.3,-0.2c0.8,-0.7 1.8,-1.2 3.0,-1.6c10.6,-4.2 22.0,-12.0 28.2,-15.1zM28.5,155c0,-1.3 1.1,-2.5 2.5,-2.5h143c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-143c-1.3,0 -2.5,-1.1 -2.5,-2.5z\"/><circle cx=\"145\" cy=\"79\" r=\"10.5\"/>","w-jumping-jacks":"<path d=\"M100,69c1.79,0 3.58,0.33 5.17,0.95l19.47,-18.97l15.29,-19.4c1.31,-1.66 3.71,-1.97 5.4,-0.7c1.69,1.27 2.06,3.65 0.84,5.38l-14.51,20.35c-0.09,0.13 -0.2,0.26 -0.3,0.38c-0.02,0.03 -0.05,0.05 -0.07,0.08l-19.12,20.44c-0.42,0.44 -0.9,0.8 -1.43,1.07c-0.37,5.19 -2.22,14.16 -2.09,21.8c0.39,0.33 0.74,0.7 1.05,1.13l19.25,27.04l22.82,21.47l4.68,4.32c1.39,1.28 1.55,3.42 0.37,4.89c-1.18,1.48 -3.3,1.79 -4.86,0.71l-5.26,-3.63c-0.11,-0.07 -0.21,-0.15 -0.3,-0.23l-24.63,-20.03c-0.07,-0.06 -0.15,-0.12 -0.22,-0.18c-0.26,-0.23 -0.5,-0.49 -0.71,-0.77l-19.08,-24.28c-0.59,0.1 -1.19,0.16 -1.76,0.16c-0.57,0 -1.17,-0.05 -1.76,-0.16l-19.08,24.28c-0.21,0.28 -0.45,0.54 -0.71,0.77c-0.07,0.06 -0.14,0.12 -0.22,0.18l-24.63,20.03c-0.1,0.08 -0.2,0.16 -0.3,0.23l-5.26,3.63c-1.56,1.07 -3.68,0.76 -4.86,-0.71c-1.18,-1.48 -1.02,-3.61 0.37,-4.89l4.68,-4.32l22.82,-21.47l19.25,-27.04c0.3,-0.43 0.66,-0.8 1.05,-1.13c0.12,-7.64 -1.72,-16.61 -2.09,-21.8c-0.53,-0.27 -1.01,-0.63 -1.43,-1.07l-19.12,-20.44c-0.03,-0.03 -0.05,-0.05 -0.07,-0.08c-0.11,-0.12 -0.21,-0.25 -0.3,-0.38l-14.51,-20.35c-1.22,-1.72 -0.85,-4.11 0.84,-5.38c1.69,-1.27 4.08,-0.96 5.4,0.7l15.29,19.4l19.47,18.97c1.59,-0.62 3.38,-0.95 5.17,-0.95z\"/><circle cx=\"100\" cy=\"51\" r=\"10.5\"/>","w-leg-swing-front":"<path d=\"M102.3,69.0c1.7,0.1 3.5,0.5 5.1,1.2c1.0,-0.7 2.4,-1.0 3.7,-0.8c1.8,0.3 3.4,1.5 4.0,3.3l7.0,19.6c0.0,0.2 0.1,0.5 0.2,0.7c0.2,1.1 -0.0,2.4 -0.8,3.4l-6.4,8.6c-0.8,1.0 -2.1,1.6 -3.3,1.5l3.9,10.8l10.0,16.0l6.6,2.9c1.7,0.7 2.6,2.7 1.9,4.5c-0.6,1.8 -2.6,2.7 -4.4,2.1l-7.9,-2.5c-0.8,-0.2 -1.5,-0.6 -2.1,-1.4l-12.9,-16.2c-0.2,-0.3 -0.4,-0.7 -0.6,-1.0l-5.0,-10.4l-0.0,20.3c0,0.0 0,0.0 0,0.0c0,0.1 -0.0,0.2 -0.0,0.4l-2.1,24.9c-0.1,1.5 -1.1,2.8 -2.4,3.4l-8.0,3.5c-1.7,0.7 -3.8,0.0 -4.6,-1.6c-0.8,-1.7 -0.2,-3.8 1.4,-4.7l5.7,-3.2l-0.1,-22.4l-1.5,-27.1c-0.1,-2.0 0.8,-4 2.4,-5.1c0.5,-6.8 -0.3,-14.7 -0.6,-20.1l-13.6,4.5c-0.2,0.0 -0.4,0.1 -0.7,0.1c-0.5,0.0 -1.0,0.0 -1.5,-0.0l-22.8,-4.5c-0.2,-0.0 -0.5,-0.1 -0.7,-0.2v71.4c0,1.3 -1.1,2.5 -2.5,2.5c-1.3,0 -2.5,-1.1 -2.5,-2.5v-115c0,-1.3 1.1,-2.5 2.5,-2.5c1.3,0 2.5,1.1 2.5,2.5l0,36.4c0.6,-0.2 1.3,-0.3 2.0,-0.2l21.8,3.2l16.2,-6.6c1.7,-0.7 3.7,-0.4 5.2,0.7c0.0,0.0 0.1,0.1 0.2,0.1c1.6,-0.5 3.4,-0.7 5.2,-0.6zM112.9,93.6l-2.2,-5.3c-0.7,3.8 -1.5,8.1 -1.7,12.1z\"/><circle cx=\"102\" cy=\"51\" r=\"10.5\"/>","w-leg-swing-side":"<path d=\"M98,69c1.8,0 3.6,0.3 5.2,0.9c1.0,-0.8 2.4,-1.2 3.8,-1.0c1.8,0.2 3.4,1.4 4.1,3.2l7.9,20.1c0.4,1.0 0.4,2.2 0.0,3.3l-3.2,9.0l16.1,7.6c0.2,0.1 0.5,0.2 0.7,0.4l20.8,13.6l7.3,2.2c1.8,0.5 2.9,2.4 2.4,4.3c-0.4,1.8 -2.3,3.0 -4.1,2.6l-8.0,-1.5c-0.2,-0.0 -0.5,-0.1 -0.7,-0.2c-0.1,-0.0 -0.2,-0.1 -0.3,-0.1l-22.3,-11.8l-27.0,-11.0c-0.5,0.1 -1.0,0.2 -1.5,0.3l0,21.0c0,0.1 -0.0,0.3 -0.0,0.5l-2.1,24.7c-0.0,0.2 -0.0,0.5 -0.1,0.8c-0.3,1.1 -1.1,2.0 -2.1,2.5l-7.1,3.5c-1.7,0.8 -3.7,0.2 -4.7,-1.4c-0.9,-1.6 -0.4,-3.7 1.1,-4.8l4.8,-3.1l-0.1,-22.6l-1.5,-26.8c-0.1,-1.9 0.6,-3.7 2.1,-4.9c0.1,-6.9 -1.4,-15.0 -1.9,-20.3l-13.9,4.2c-0.7,0.2 -1.6,0.3 -2.4,0.1l-20.8,-4.5c-0.2,-0.0 -0.4,-0.1 -0.6,-0.2v71.4c0,1.3 -1.1,2.5 -2.5,2.5c-1.3,0 -2.5,-1.1 -2.5,-2.5v-115c0,-1.3 1.1,-2.5 2.5,-2.5c1.3,0 2.5,1.1 2.5,2.5v36.4c0.6,-0.2 1.3,-0.3 2.1,-0.2l19.9,3.2l16.2,-6.1c1.7,-0.6 3.6,-0.3 5.0,0.7c1.6,-0.6 3.4,-0.9 5.2,-0.9zM106.6,100.1l2.0,0.9l1.5,-6.6l-2.7,-5.9c-0.4,3.7 -0.9,7.8 -0.8,11.6z\"/><circle cx=\"96\" cy=\"51\" r=\"10.5\"/>","w-light-curl":"<path d=\"M100,69c1.8,0 3.6,0.3 5.1,0.9c1.0,-0.8 2.4,-1.2 3.8,-1.0c1.8,0.2 3.4,1.4 4.1,3.2l6.4,16.1l2.8,-5.3c-0.5,-0.4 -0.9,-1.1 -0.9,-1.9v-10c0,-1.3 1.1,-2.5 2.5,-2.5c1.3,0 2.5,1.1 2.5,2.5l0,3.1h0.8c1.1,-1.0 2.8,-1.3 4.3,-0.6c0.3,0.1 0.6,0.3 0.8,0.6h2.8v-3.1c0,-1.3 1.1,-2.5 2.5,-2.5c1.3,0 2.5,1.1 2.5,2.5v10c0,1.3 -1.1,2.5 -2.5,2.5c-1.3,0 -2.5,-1.1 -2.5,-2.5v-3.1h-1.7c-0.0,0.2 -0.1,0.5 -0.2,0.7l-10.3,22.0c-0.4,1.0 -1.2,1.9 -2.4,2.4c-2.2,0.9 -4.8,-0.0 -5.8,-2.2l-5.4,-12.0c-0.4,3.7 -0.8,7.8 -0.8,11.5c1.1,0.9 1.9,2.3 2.1,3.8l3.4,27.0c0.0,0.1 0.0,0.3 0.0,0.5l0.8,24.3l1.3,3.5c0.6,1.7 -0.1,3.6 -1.7,4.5c-1.6,0.8 -3.6,0.2 -4.6,-1.3l-2.3,-3.6c-0.3,-0.5 -0.5,-1.1 -0.6,-1.7l-3.1,-24.7l-3.8,-20.7l-3.8,20.7l-3.1,24.7c-0.0,0.6 -0.3,1.2 -0.6,1.7l-2.3,3.6c-0.9,1.5 -3,2.1 -4.6,1.3c-1.6,-0.8 -2.4,-2.7 -1.7,-4.5l1.3,-3.5l0.8,-24.3c0.0,-0.1 0.0,-0.3 0.0,-0.5l3.4,-27.0c0.1,-1.5 0.9,-2.9 2.1,-3.8c0.0,-3.7 -0.3,-7.7 -0.8,-11.5l-5.4,12.0c-1.0,2.2 -3.6,3.2 -5.8,2.2c-1.1,-0.4 -1.9,-1.3 -2.4,-2.4l-10.3,-22.0c-0.1,-0.2 -0.2,-0.5 -0.2,-0.7h-1.7v3.1c0,1.3 -1.1,2.5 -2.5,2.5c-1.3,0 -2.5,-1.1 -2.5,-2.5v-10c0,-1.3 1.1,-2.5 2.5,-2.5c1.3,0 2.5,1.1 2.5,2.5v3.1h2.8c0.2,-0.2 0.5,-0.4 0.8,-0.6c1.4,-0.7 3.2,-0.4 4.3,0.6h0.8v-3.1c0,-1.3 1.1,-2.5 2.5,-2.5c1.3,0 2.5,1.1 2.5,2.5v10c0,0.7 -0.3,1.4 -0.9,1.9l2.8,5.3l6.4,-16.1c0.6,-1.7 2.2,-2.9 4.1,-3.2c1.4,-0.1 2.8,0.2 3.8,1.0c1.6,-0.6 3.4,-0.9 5.1,-0.9z\"/><circle cx=\"100\" cy=\"51\" r=\"10.5\"/>","w-light-lat-pulldown":"<path d=\"M84.3,74.0c0.1,-0.0 0.2,-0.0 0.4,-0.0c0.1,-0.0 0.2,-0.0 0.3,-0.1c1.7,-0.5 3.7,-0.1 5.0,1.1l0.4,0.4c0.7,0.5 1.4,1.1 1.9,1.8l7.2,6.8h8.5c0.9,-0.8 2.3,-1.2 3.6,-0.8c0.0,0.0 0.1,0.0 0.2,0.0l0,-43.5c-0.4,-0.4 -0.8,-1.1 -0.8,-1.8c0,-1.3 1.1,-2.5 2.5,-2.5h36c1.3,0 2.5,1.1 2.5,2.5l0,111.5h2.5c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-83c-1.3,0 -2.5,-1.1 -2.5,-2.5c0,-1.3 1.1,-2.5 2.5,-2.5h16.7v-16.5h-11.7c-1.6,0 -3,-1.3 -3,-3c0,-1.6 1.3,-3 3,-3h25.2l-6.3,-1.7l-8.4,-1.0c-2.1,-0.2 -4.0,-1.6 -4.8,-3.7c-0.1,-0.3 -0.2,-0.6 -0.3,-1.0c-0.3,-0.9 -0.5,-2.1 -0.5,-3.4c-0.3,-7.7 -2.0,-16.3 -3.4,-23.3l-7.0,8.1c-0.4,0.5 -1.1,1.0 -1.8,1.3c-1.5,0.5 -3.3,0.2 -4.5,-0.8c-0.3,-0.2 -0.6,-0.6 -0.8,-0.9c-0.1,-0.2 -0.2,-0.4 -0.3,-0.7c-0.2,-0.5 -0.3,-1.1 -0.3,-1.7c0.0,-0.3 0.0,-0.7 0.1,-1.0l1.6,-6.9h-1.3c-1.6,0 -2.9,-1.3 -2.9,-2.9c0,-1.6 1.3,-2.9 2.9,-2.9l3.3,0c0.8,-0.7 2.0,-1.1 3.3,-0.9c0.7,0.1 1.3,0.4 1.9,0.9h0.4l6.2,-8.0c1.1,-1.4 2.8,-2.1 4.6,-1.9c0.1,-0.0 0.3,-0.0 0.4,-0.0zM147.5,40.5h-31.8v43.6h3.3c1.6,0 2.9,1.3 2.9,2.9c0,1.6 -1.3,2.9 -2.9,2.9l-4.6,0l-1.9,8.8c-0.1,0.8 -0.5,1.6 -1.1,2.2c-1.6,1.8 -4.4,1.9 -6.2,0.3l-10.1,-8.7c0.4,6.4 0.9,13.9 2.3,20.6l2.5,0.8l20.9,3.6c0.3,0.0 0.7,0.1 1.1,0.2c0.0,0.0 0.1,0.0 0.2,0.0c1.8,0.7 3.0,2.4 3.1,4.3l1.2,0.4c1.8,0.5 3.2,2.0 3.6,3.9l3.4,16.1l6.7,2.6c1.5,0.6 2.4,2.2 2.2,3.8h4.9zM127.5,149.1l-4.6,-1.3c-0.5,-0.1 -1.0,-0.4 -1.4,-0.7c-0.6,-0.5 -1.1,-1.2 -1.4,-2.1l-3.4,-13.9l-11.6,-3.2c0.6,0.5 0.9,1.3 0.9,2.2c0,1.6 -1.3,3 -3,3l-9.7,0v16.5h34.7c-0.1,-0.0 -0.3,-0.1 -0.4,-0.3z\"/><circle cx=\"84\" cy=\"57\" r=\"10.5\"/>","w-light-pushdown":"<path d=\"M81.9,75.8c0.3,-2.4 1.6,-4.3 3.4,-5.4c0.0,-0.0 0.0,-0.0 0.0,-0.0c1.2,-1.3 3.1,-2 4.9,-1.5c0.2,0.0 0.5,0.1 0.7,0.2c0.1,0.0 0.2,0.0 0.4,0.0c0.1,0.0 0.2,0.0 0.4,0.0c0.4,-0.0 0.8,-0.0 1.2,0c1.7,0.2 3.2,1.2 3.9,2.7c1.2,1.3 1.9,3 2.0,4.9l7.8,19.3c0.0,0.0 0.0,0.0 0.0,0.0l7.1,17.6l31.7,-71.5c-0.5,-0.6 -0.9,-1.5 -0.9,-2.5c0,-2.1 1.7,-3.8 3.8,-3.8c2.1,0 3.8,1.7 3.8,3.8c0,1.1 -0.5,2.1 -1.3,2.8v108.1c0,1.3 -1.1,2.5 -2.5,2.5c-1.3,0 -2.5,-1.1 -2.5,-2.5l0,-101.4l-30.4,68.5l0.1,0.3h4.8c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-5.0c-0.3,0.4 -0.8,0.8 -1.4,1.0c-1.6,0.7 -3.4,0.2 -4.5,-1.0h-1.0c-0.4,0.4 -0.9,0.8 -1.5,1.1c-0.7,0.2 -1.4,0.3 -2.2,0.1l2.4,4.8c0.3,0.6 0.5,1.4 0.5,2.1l0.7,22.3l6.3,2.4c1.7,0.7 2.7,2.6 2.1,4.4c-0.6,1.8 -2.5,2.8 -4.3,2.3l-8.9,-2.5c-1.1,-0.2 -2.1,-1.0 -2.6,-2.0c0.2,0.7 0.2,1.4 -0.0,2.2c-0.6,1.8 -2.5,2.8 -4.3,2.3l-8.9,-2.5c-1.8,-0.4 -3.1,-2.1 -3.1,-4.0l0.8,-24.3l-6.3,-26.3c-0.1,-0.5 -0.1,-1.1 -0.1,-1.6c-0.1,-1.0 -0.0,-2.2 0.3,-3.5c2.1,-8.6 1.6,-20.0 2.3,-25.1zM96.1,131.0c0.1,0.5 0.1,1.1 0.0,1.6l-2.7,21.6l5.8,2.2c0.8,0.3 1.4,0.9 1.8,1.6c-0.0,-0.2 -0.1,-0.5 -0.1,-0.7l-3.0,-23.8l-2.0,-3.5z\"/><circle cx=\"88\" cy=\"51\" r=\"10.5\"/>","w-push-up":"<path d=\"M129.18,117.16c2.44,-0.54 4.63,0.09 6.33,1.38c0.02,0.01 0.04,0.02 0.06,0.02c1.74,0.71 2.96,2.31 3.18,4.17c0.03,0.26 0.04,0.52 0.03,0.78c0.04,0.13 0.07,0.27 0.1,0.4c0.03,0.14 0.06,0.28 0.08,0.42c0.21,0.41 0.36,0.86 0.46,1.33c0.32,1.64 -0.17,3.33 -1.3,4.53c-0.91,1.75 -2.43,3.16 -4.57,3.8l-2.06,1.69l14.72,10.1c1.74,1.2 2.21,3.57 1.06,5.34c-1.15,1.77 -3.5,2.3 -5.31,1.2l-3.28,-2.02c-0.12,0.34 -0.29,0.67 -0.51,0.98c-1.24,1.71 -3.61,2.13 -5.36,0.94l-18.13,-12.36c-0.48,-0.29 -0.91,-0.66 -1.26,-1.13c-0.3,-0.39 -0.52,-0.82 -0.68,-1.26c-3.45,0.67 -6.92,1.47 -10.12,2.5c-1.1,0.44 -2.14,0.64 -3.1,0.65l-20.77,7.28c-0.08,0.03 -0.16,0.05 -0.23,0.08c-0.14,0.04 -0.29,0.08 -0.44,0.11l-24.18,5.41h103.1c1.38,0 2.5,1.12 2.5,2.5c0,1.38 -1.12,2.5 -2.5,2.5h-126c-1.38,0 -2.5,-1.12 -2.5,-2.5c0,-1.38 1.12,-2.5 2.5,-2.5h4.15c-1.2,-0.29 -2.22,-1.2 -2.6,-2.46c-0.55,-1.85 0.45,-3.8 2.27,-4.44l9.83,-3.42c0.05,-0.02 0.09,-0.03 0.14,-0.05l25.54,-8.06l25.23,-9.36c0.09,-0.03 0.19,-0.07 0.28,-0.1c0.94,-0.49 2.08,-0.81 3.41,-0.88c10.97,-1.41 23.52,-6.15 29.95,-7.58zM37.64,153.3l-0.76,0.19c-0.01,0 -0.03,0.01 -0.04,0.01h0.88c-0.03,-0.07 -0.06,-0.13 -0.09,-0.2z\"/><circle cx=\"150\" cy=\"114\" r=\"10.5\"/>","w-rowing-machine":"<path d=\"M77.6,80.1c0.1,-0.0 0.2,-0.0 0.4,-0.1c0.8,-0.4 1.7,-0.6 2.6,-0.6c1.1,0.0 2.2,0.4 3.1,1.2c1.9,0.8 3.5,2.5 4.2,4.9c0.8,3.1 1.6,8.4 2.8,14.1l2.4,0.3c1.6,0.2 2.8,1.4 3.2,2.8l1.4,0.0c1.1,0.0 2.0,0.5 2.7,1.3l61.5,6.5c0.3,-0.2 0.6,-0.3 1.0,-0.4c1.0,-0.1 1.9,0.3 2.5,1.1c0.4,0.3 0.6,0.9 0.5,1.5c-0.0,0.1 -0.0,0.2 -0.0,0.4l3.6,23.9c0.8,0.4 1.4,1.3 1.4,2.4c0,1.5 -1.2,2.7 -2.7,2.7h-123c-1.5,0 -2.7,-1.2 -2.7,-2.7c0,-1.5 1.2,-2.7 2.7,-2.7h50v-2.2h-21c-1.6,0 -3,-1.3 -3,-3c0,-1.6 1.3,-3 3,-3h24c1.6,0 3,1.3 3,3c0,1.3 -0.8,2.4 -2,2.8v2.4l65.2,0l-3.5,-22.8l-59.9,-6.3c-0.4,1.6 -2.0,2.8 -3.8,2.8l-4,-0.0c0.2,0.7 0.5,1.4 0.7,2.2c0.0,0.0 0.0,0.0 0.0,0.0l1.8,0.7l22.0,3.0l27.5,2.9l7.0,-3.9c1.6,-0.9 3.7,-0.3 4.8,1.2c0.8,1.4 0.6,3.1 -0.4,4.3c1.0,0.1 1.9,0.8 2.5,1.8c0.9,1.6 0.3,3.8 -1.2,4.8l-8.7,5.3c-0.5,0.3 -1.2,0.5 -1.9,0.5c-0.1,0.0 -0.2,0.0 -0.3,0l-28.9,-0.8c-0.1,0 -0.2,-0.0 -0.4,-0.0c-0.4,-0.0 -0.8,-0.1 -1.2,-0.2l-23.9,-7.8l-7.5,-0.6c-2.1,-0.1 -4.0,-1.5 -4.9,-3.5c-0.0,-0.1 -0.0,-0.2 -0.1,-0.3c-0.5,-0.9 -0.9,-2.0 -1.0,-3.4c-0.3,-2.1 -0.8,-4.3 -1.4,-6.5l-11.1,-0.1c-0.8,0.0 -1.6,-0.2 -2.4,-0.7c-1.7,-1.1 -2.4,-3.2 -1.9,-5.0l-1.9,-0.2c-1.1,-0.0 -2.2,-0.5 -3.0,-1.5c-1.6,-1.8 -1.5,-4.6 0.2,-6.2l15.9,-15.0c0.9,-0.9 2.1,-1.3 3.4,-1.4c0.1,-0.0 0.2,-0.0 0.4,-0.1z\"/><circle cx=\"75\" cy=\"63\" r=\"10.5\"/>","w-scapula-pull-up":"<path d=\"M100,78c1.5,0 3.1,0.2 4.6,0.7l6.2,-15c0.3,-0.6 0.6,-1.3 0.8,-2.0l3.1,-7.4c0,0 0,-0.0 0,-0.0l8.5,-21.3l-46.8,0l8.5,21.3c0,0 0,0.0 0,0.0l3.1,7.4c0.2,0.7 0.5,1.3 0.8,2.0l6.2,15c1.4,-0.4 3.0,-0.7 4.6,-0.7zM131.6,33.2l-8.4,24.1c-0.0,0.0 -0.0,0.1 -0.0,0.1l-9.9,27.2c-0.4,1.2 -1.3,2.2 -2.5,2.8c-0.3,5.1 -2.2,14.1 -2.0,21.8c1.3,1.1 2.1,2.7 2.1,4.5l0.4,24.8l1.6,17.0l3.2,2.3c1.5,1.0 1.9,3.1 1,4.7c-0.9,1.6 -3.0,2.2 -4.7,1.3l-5.0,-2.5c-1.1,-0.5 -2.0,-1.5 -2.3,-2.8l-4.1,-18.7c-0.0,-0.2 -0.0,-0.4 -0.1,-0.7l-0.8,-10.1l-0.8,10.1c-0.0,0.2 -0.0,0.4 -0.1,0.7l-3.5,16.1l2.5,1.8c1.5,1.0 1.9,3.1 1,4.7c-0.9,1.6 -3.0,2.2 -4.7,1.3l-5.0,-2.5c-1.5,-0.6 -2.5,-2.3 -2.4,-4.1l1.8,-18.9l0.4,-24.8c0.0,-1.7 0.8,-3.4 2.1,-4.5c0.1,-7.6 -1.7,-16.6 -2.0,-21.8c-1.1,-0.5 -2.0,-1.5 -2.5,-2.8l-9.9,-27.2c-0.0,-0.0 -0.0,-0.1 -0.0,-0.1l-8.4,-24.1c-0.0,-0.1 -0.0,-0.2 -0.1,-0.3h-17.2c-1.6,0 -2.9,-1.3 -2.9,-2.9c0,-1.6 1.3,-2.9 2.9,-2.9h98c1.6,0 2.9,1.3 2.9,2.9c0,1.6 -1.3,2.9 -2.9,2.9h-17.2c-0.0,0.1 -0.0,0.2 -0.1,0.3z\"/><circle cx=\"100\" cy=\"58\" r=\"10.5\"/>","w-scapula-push-up":"<path d=\"M126.1,96.8c2.3,-0.8 4.6,-0.5 6.4,0.5c0.8,0.1 1.5,0.5 2.2,1.1c0.9,0.8 1.5,2.0 1.7,3.3c0.0,0.1 0.1,0.2 0.1,0.3c0.0,0.1 0.1,0.2 0.1,0.4c0.3,0.5 0.6,1.0 0.7,1.7l4.7,19.4c0.0,0.0 0.0,0.1 0.0,0.2c0.0,0.3 0.1,0.7 0.1,1.0l0.4,21.7c0.0,2.1 -1.6,3.8 -3.7,3.9c-2.1,0.1 -3.9,-1.5 -4.0,-3.6l-1.5,-21.4l-1.2,-3.9l-0.8,3.5l0.3,21.4c0.0,2.1 -1.6,3.8 -3.7,3.9c-2.1,0.1 -3.9,-1.5 -4.0,-3.6l-1.5,-21.8c-0.0,-0.1 -0.0,-0.3 -0.0,-0.5c0.0,-0.2 0.0,-0.5 0.0,-0.7l1.3,-8.3c-6.5,1.9 -14.6,4.2 -21.4,7.4c-1.0,0.6 -2.0,0.9 -3.0,1.0l-20.9,10.2l-24.3,14.8c-0.0,0.0 -0.0,0.0 -0.1,0.0c-0.2,0.1 -0.5,0.2 -0.7,0.3l-4.6,1.6h102.4c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-119c-1.3,0 -2.5,-1.1 -2.5,-2.5c0,-1.3 1.1,-2.5 2.5,-2.5l3.1,0c-1.1,-0.2 -2.0,-1.0 -2.5,-2.1c-0.7,-1.7 0.1,-3.8 1.8,-4.6l9.4,-4.2l22.8,-16.6c0.2,-0.1 0.5,-0.3 0.8,-0.5l26.0,-13.3c0.0,-0.0 0.1,-0.0 0.1,-0.0c0.8,-0.6 1.9,-1.0 3.2,-1.3c10.8,-2.9 22.7,-9.4 29.0,-11.7zM38.6,151.3c-0.0,-0.1 -0.1,-0.2 -0.1,-0.4l-1.3,0.4c-0.1,0.0 -0.2,0.0 -0.3,0.1l1.8,0c-0.0,-0.0 -0.0,-0.1 -0.0,-0.1z\"/><circle cx=\"147\" cy=\"93\" r=\"10.5\"/>","w-shoulder-external-rotation":"<path d=\"M100,69c1.8,0 3.6,0.3 5.2,0.9c1.1,-0.8 2.5,-1.2 3.9,-1.0c1.8,0.2 3.4,1.5 4.0,3.3l7.9,21.3l23.9,0.5c2.1,0.0 3.8,1.7 3.8,3.9c0,2.1 -1.6,3.8 -3.8,3.9l-26.6,0.5c-1.9,0.1 -3.7,-0.8 -4.5,-2.7l-4.4,-10.4c-0.4,3.6 -0.8,7.4 -0.7,11.0c1.1,0.9 1.9,2.3 2.1,3.8l3.4,27.0c0.0,0.1 0.0,0.3 0.0,0.5l0.8,24.3l1.3,3.5c0.6,1.7 -0.1,3.6 -1.7,4.5c-1.6,0.8 -3.6,0.2 -4.6,-1.3l-2.3,-3.6c-0.3,-0.5 -0.5,-1.1 -0.6,-1.7l-3.1,-24.7l-3.8,-20.7l-3.8,20.7l-3.1,24.7c-0.0,0.6 -0.3,1.2 -0.6,1.7l-2.3,3.6c-0.9,1.5 -3,2.1 -4.6,1.3c-1.6,-0.8 -2.4,-2.7 -1.7,-4.5l1.3,-3.5l0.8,-24.3c0.0,-0.1 0.0,-0.3 0.0,-0.5l3.4,-27.0c0.1,-1.5 0.9,-2.9 2.1,-3.8c0.0,-3.5 -0.3,-7.3 -0.7,-11.0l-4.2,10l-2.4,11.4c-0.4,2.0 -2.4,3.3 -4.4,3.0c-2.0,-0.3 -3.4,-2.2 -3.2,-4.3l1.3,-11.8c0.0,-0.4 0.1,-0.8 0.2,-1.2l8.9,-24.2c0.6,-1.7 2.2,-3.0 4.0,-3.3c1.4,-0.2 2.8,0.1 3.9,1.0c1.6,-0.6 3.4,-0.9 5.2,-0.9z\"/><circle cx=\"100\" cy=\"51\" r=\"10.5\"/>","w-torso-twist":"<path d=\"M108.4,70.2c1.7,0.5 3.3,1.3 4.7,2.4c1.4,-0.5 3.1,-0.4 4.5,0.3l6.9,4.1c0.9,0.1 1.8,0.6 2.4,1.4l2.7,1.6l0.2,-6.4c0.0,-2.0 1.8,-3.7 3.9,-3.7c2.0,0 3.8,1.6 3.9,3.7l0.5,13.8c0.0,0.8 -0.1,1.7 -0.5,2.5c-1.1,2.1 -3.8,2.9 -6.0,1.8l-10.2,-5.3l-11.5,6.2c-1.4,0.7 -3.2,0.7 -4.5,-0.1c-0.6,-0.4 -1.2,-1.0 -1.5,-1.7l-8,-13.4c-0.2,1.5 0,3.1 0.8,4.5l5.7,9.5c0.4,0.9 1.2,1.8 2.1,2.4c1.8,1.1 4.1,1.2 6.0,0.3c-1.2,2.8 -2.3,5.7 -3.1,8.6c0.4,0.6 0.7,1.2 0.8,2.0l5.6,25.7c0.0,0.3 0.1,0.6 0.1,1.0l0.8,24.2l1.3,3.5c0.6,1.7 -0.1,3.6 -1.7,4.5c-1.6,0.8 -3.6,0.2 -4.6,-1.3l-2.3,-3.6c-0.3,-0.5 -0.5,-1.1 -0.6,-1.7l-3.0,-24.4l-5.5,-19.6l-2.1,19.1c0,0.0 -0.0,0.0 -0.0,0.1l-3.1,24.8c-0.0,0.6 -0.3,1.2 -0.6,1.7l-2.3,3.6c-0.9,1.5 -3,2.1 -4.6,1.3c-1.6,-0.8 -2.4,-2.7 -1.7,-4.5l1.3,-3.5l0.8,-24.3c0,-0.0 0,-0.1 0.0,-0.1l1.6,-28.4c0.1,-2.1 1.4,-4.1 3.3,-5.0c0.0,-0.0 0.1,-0.0 0.2,-0.1c2.3,-7.2 3.1,-16.3 4.2,-21.5l-0.8,-1.3c-0.9,-1.6 -0.9,-3.6 -0.0,-5.2c0.9,-1.6 2.7,-2.6 4.6,-2.5c1.6,0.0 3.1,0.8 4.0,2.2c1.7,-0.1 3.5,0.0 5.2,0.5zM110.7,81.0l-2.6,-5.1c-0.7,-1.4 -1.9,-2.5 -3.3,-3.1l5.2,10.3l2.5,-1.1c-0.5,-0.2 -1.0,-0.6 -1.4,-1.1z\"/><circle cx=\"108\" cy=\"51\" r=\"10.5\"/>","w-walking-lunge":"<path d=\"M106.8,69.0c0.1,0.0 0.2,0.0 0.4,0.0c0.2,-0.0 0.4,-0.0 0.7,0c1.8,0.1 3.5,1.2 4.3,3l0.0,0.0c0.8,1.0 1.4,2.3 1.6,3.7l6.0,13.1c0.1,0.4 0.3,0.8 0.3,1.2c0.2,1.6 -0.4,3.2 -1.7,4.2l-10.1,7.6c-0.0,0.3 -0.1,0.7 -0.1,1.1l19.3,6.7c2.2,0.7 3.6,2.9 3.4,5.2l-1.0,25.0l9.3,4.2c1.7,0.8 2.5,2.8 1.8,4.6c-0.1,0.4 -0.4,0.8 -0.7,1.1h4.4c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-108c-1.3,0 -2.5,-1.1 -2.5,-2.5c0,-1.3 1.1,-2.5 2.5,-2.5l6.1,0c-1.0,-0.2 -2.0,-1.0 -2.4,-2.1c-0.7,-1.7 0.0,-3.8 1.8,-4.6l11.6,-5.3l22.3,-12.3l15.8,-21.3c0.0,-0.6 0.2,-1.2 0.4,-1.9c1.4,-5.0 2.2,-10.9 2.7,-16.1l-7.6,5.6l4.2,6.7c1.1,1.7 0.6,4.0 -1.0,5.2c-1.7,1.1 -4.0,0.8 -5.3,-0.8l-7.4,-9.6c-1.0,-1.3 -1.2,-3.0 -0.5,-4.5c0.3,-0.6 0.7,-1.2 1.3,-1.7l19.5,-15.8c0.5,-0.5 1.0,-1 1.6,-1.3l0.6,-0.5c1.4,-1.1 3.4,-1.4 5.1,-0.7c0.0,0.0 0.1,0.0 0.2,0.1c0.1,0.0 0.2,0.0 0.4,0.0zM124.8,146.8c-1.0,-0.3 -1.9,-1.0 -2.4,-2.0c-0.2,-0.4 -0.3,-0.8 -0.4,-1.3c-0.0,-0.2 -0.0,-0.4 -0.0,-0.6l-0.9,-23.9l-20.2,-5.7l-16.6,19.9c-0.1,0.1 -0.2,0.3 -0.4,0.4c-0.5,0.5 -1.1,0.8 -1.7,1.1l-24.2,10.8c-0.0,0.0 -0.0,0.0 -0.1,0.0c-0.0,0.0 -0.1,0.0 -0.2,0.0l-12.1,4.5c-0.1,0.0 -0.2,0.1 -0.4,0.1l89.5,0z\"/><circle cx=\"108\" cy=\"51\" r=\"10.5\"/>","w-world-greatest-stretch":"<path d=\"M114.6,107.0c-0.8,0.4 -1.9,1.0 -3.1,1.6l-1.1,2.1l4.4,0.0c0.2,0 0.4,0.0 0.7,0.0c2.4,0.2 4.3,2.3 4.5,4.8l3.4,24.4l8.6,3.5c1.7,0.7 2.6,2.7 2.0,4.5c-0.1,0.4 -0.4,0.9 -0.7,1.2h15.4c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-123c-1.3,0 -2.5,-1.1 -2.5,-2.5c0,-1.2 0.9,-2.3 2.2,-2.4c-0.0,-0.1 -0.1,-0.2 -0.1,-0.3c-0.6,-1.8 0.3,-3.8 2.1,-4.4l8.4,-3.2l20.6,-13.5l21.3,-18.8c0.1,-0.1 0.3,-0.3 0.5,-0.4c0.7,-0.7 1.7,-1.3 3,-1.8c9.0,-4.0 18.6,-11.5 23.9,-14.5l-4.9,-13.6c-0.0,-0.2 -0.1,-0.5 -0.2,-0.7l-4.3,-22c-0.4,-2.0 0.8,-4.1 2.9,-4.5c2.0,-0.4 4.1,0.8 4.6,2.8l5.5,21.5l1.4,3.3c0,0.0 0,0.0 0,0.0c0,3.5 1.4,6.6 3.8,8.9l4.0,9.5c0.5,1.3 0.5,2.9 -0.1,4.2c-0.3,2.1 -1.5,4.0 -3.7,5.3zM118.9,146.9c-1.4,-0.3 -2.5,-1.5 -2.9,-3.0l-5.1,-22.5l-5.6,0.2l-2.3,21.8c-0.2,2.1 -2.1,3.6 -4.2,3.4c-2.1,-0.1 -3.6,-1.9 -3.5,-4.1l1.2,-20.8l-12.2,0.5c-1,0.0 -1.9,-0.1 -2.8,-0.5l-17.9,14.1c-0.0,0.0 -0.1,0.1 -0.2,0.1c-0.2,0.1 -0.5,0.3 -0.8,0.4l-22.3,11.8c-0.0,0.0 -0.1,0.0 -0.1,0.0c-0.2,0.1 -0.4,0.1 -0.6,0.2l-2.1,0.6h90.0z\"/><circle cx=\"123\" cy=\"79\" r=\"10.5\"/>","w-wrist-circles":"<path d=\"M100,69c1.8,0 3.6,0.3 5.2,0.9c0.6,-0.4 1.3,-0.8 2.1,-1c1.8,-0.3 3.7,0.2 4.9,1.6l12.3,14.2l9,-6.9c1.6,-1.2 4.0,-1.0 5.3,0.5c1.3,1.6 1.1,4 -0.3,5.4l-11.3,10.2c-0.0,0.0 -0.1,0.1 -0.2,0.1c-1.6,1.5 -4.1,1.5 -5.8,0.2c-0.2,-0.1 -0.4,-0.3 -0.5,-0.5l-10.4,-10.7c-0.6,5.0 -1.6,11.4 -1.5,17.1c1.1,0.9 1.9,2.3 2.1,3.8l3.4,27.0c0.0,0.1 0.0,0.3 0.0,0.5l0.8,24.3l1.3,3.5c0.6,1.7 -0.1,3.6 -1.7,4.5c-1.6,0.8 -3.6,0.2 -4.6,-1.3l-2.3,-3.6c-0.3,-0.5 -0.5,-1.1 -0.6,-1.7l-3.1,-24.7l-3.8,-20.7l-3.8,20.7l-3.1,24.7c-0.0,0.6 -0.3,1.2 -0.6,1.7l-2.3,3.6c-0.9,1.5 -3,2.1 -4.6,1.3c-1.6,-0.8 -2.4,-2.7 -1.7,-4.5l1.3,-3.5l0.8,-24.3c0.0,-0.1 0.0,-0.3 0.0,-0.5l3.4,-27.0c0.1,-1.5 0.9,-2.9 2.1,-3.8c0.0,-5.6 -0.9,-12.0 -1.5,-17.1l-10.4,10.7c-0.1,0.1 -0.3,0.3 -0.5,0.5c-1.7,1.3 -4.1,1.2 -5.8,-0.2c-0.0,-0.0 -0.1,-0.1 -0.2,-0.1l-11.3,-10.2c-1.5,-1.4 -1.7,-3.7 -0.3,-5.4c1.3,-1.6 3.7,-1.8 5.3,-0.5l9,6.9l12.3,-14.2c1.2,-1.4 3.1,-2.0 4.9,-1.6c0.7,0.1 1.5,0.5 2.1,1c1.6,-0.6 3.4,-0.9 5.2,-0.9zM59.0,90.4c-0.3,0.8 -1.2,1.1 -2.1,0.8l-1.9,-0.8c-0.0,-0.0 -0.1,-0.0 -0.2,-0.1c-0.0,-0.0 -0.1,-0.0 -0.1,-0.1l-1.7,-1.5c-0.0,-0.0 -0.1,-0.1 -0.1,-0.1c-0.0,-0.0 -0.0,-0.1 -0.1,-0.1l-1.3,-2.0c-0.0,-0.0 -0.0,-0.1 -0.1,-0.1c-0.0,-0.0 -0.0,-0.1 -0.0,-0.2l-0.9,-2.5c-0.0,-0.1 -0.0,-0.2 -0.0,-0.3l-0.4,-2.7c-0.0,-0.1 -0.0,-0.2 -0.0,-0.3l0.0,-2.8c0,-0.1 0.0,-0.2 0.0,-0.3l0.6,-2.7c0.0,-0.0 0.0,-0.1 0.0,-0.2c0.0,-0.0 0.0,-0.0 0.0,-0.0l1.1,-2.3c0.0,-0.1 0.1,-0.2 0.2,-0.3l0.3,-0.4l-1.5,-2.1l4.1,-0.3l0.7,-0.5c0.6,-0.4 1.6,-0.3 2.1,0.2l0.2,-0.0l-0.1,0.2c0.4,0.7 0.2,1.6 -0.4,2.1l-0.7,0.5l-1.6,3.7l-0.7,-1.0l-0.7,1.6l-0.5,2.4l-0.0,2.5l0.4,2.4l0.8,2.2l1.1,1.7l1.4,1.2l1.7,0.7c0.8,0.3 1.1,1.2 0.8,2.1zM140.9,90.4c-0.3,-0.8 0.0,-1.7 0.8,-2.1l1.7,-0.7l1.4,-1.2l1.1,-1.7l0.8,-2.2l0.4,-2.4l-0.0,-2.5l-0.5,-2.4l-0.7,-1.6l-0.7,1.0l-1.6,-3.7l-0.7,-0.5c-0.6,-0.4 -0.8,-1.4 -0.4,-2.1l-0.1,-0.2l0.2,0.0c0.5,-0.6 1.4,-0.7 2.1,-0.2l0.7,0.5l4.1,0.3l-1.5,2.1l0.3,0.4c0.0,0.1 0.1,0.2 0.2,0.3l1.1,2.3c0.0,0.0 0.0,0.0 0.0,0.0c0.0,0.0 0.0,0.1 0.0,0.2l0.6,2.7c0.0,0.1 0.0,0.2 0.0,0.3l0.0,2.8c0,0.1 -0.0,0.2 -0.0,0.3l-0.4,2.7c-0.0,0.1 -0.0,0.2 -0.0,0.3l-0.9,2.5c-0.0,0.0 -0.0,0.1 -0.0,0.2c-0.0,0.0 -0.0,0.1 -0.1,0.1l-1.3,2.0c-0.0,0.0 -0.0,0.1 -0.1,0.1c-0.0,0.0 -0.1,0.1 -0.1,0.1l-1.7,1.5c-0.0,0.0 -0.1,0.1 -0.1,0.1c-0.0,0.0 -0.1,0.0 -0.2,0.1l-1.9,0.8c-0.8,0.3 -1.7,-0.0 -2.1,-0.8z\"/><circle cx=\"100\" cy=\"51\" r=\"10.5\"/>"};
const FIGURE_FRAMES = {"c-adductor-side-lunge":"38 42 126 126","c-biceps-wall-stretch":"18 26 144 144","c-calf-wall-stretch":"39 28 133 133","c-cat-cow":"25 37 144 144","c-childs-pose":"25 65 136 136","c-cross-body-shoulder-stretch":"43 34 138 138","c-doorway-chest-stretch":"35 26 144 144","c-easy-walk":"33 34 137 137","c-glute-stretch-seated":"43 66 106 106","c-hamstring-stretch":"38 52 120 120","c-hip-flexor-stretch":"32 28 133 133","c-lat-stretch":"16 40 160 160","c-neck-side-stretch":"46 42 130 130","c-overhead-side-bend":"28 23 148 148","c-overhead-triceps-stretch":"34 34 137 137","c-pigeon-stretch":"22 16 156 156","c-puppy-pose":"14 47 152 152","c-standing-quad-stretch":"33 34 136 136","c-upper-back-hug":"31 34 138 138","c-wall-pec-stretch":"13 26 144 144","c-wrist-flexor-stretch":"48 34 138 138","w-90-90-hip-switch":"38 68 116 116","w-ankle-rocks":"24 50 124 124","w-band-dislocate":"25 25 150 150","w-band-pull-apart":"32 34 138 138","w-bodyweight-squat":"38 38 123 123","w-cat-cow":"25 43 144 144","w-cossack-squat":"36 45 121 121","w-cross-body-arm-swing":"51 34 138 138","w-dead-hang":"24 20 152 152","w-face-pull-light":"46 34 137 137","w-glute-bridge":"14 46 171 171","w-hip-circles":"31 34 138 138","w-incline-push-up":"22 32 162 162","w-jumping-jacks":"28 23 145 145","w-leg-swing-front":"18 26 146 146","w-leg-swing-side":"32 26 145 145","w-light-curl":"31 34 138 138","w-light-lat-pulldown":"42 28 134 134","w-light-pushdown":"44 28 142 142","w-push-up":"22 58 146 146","w-rowing-machine":"36 26 142 142","w-scapula-pull-up":"24 20 152 152","w-scapula-push-up":"22 48 142 142","w-shoulder-external-rotation":"44 34 138 138","w-torso-twist":"42 34 138 138","w-walking-lunge":"26 34 128 128","w-world-greatest-stretch":"16 32 142 142","w-wrist-circles":"31 34 138 138"};
const FIGURE_OF_MOVE = {"Arm circles":"w-cross-body-arm-swing","Band pull-aparts":"w-band-pull-apart","Scap push-ups":"w-scapula-push-up","Push-ups":"w-push-up","Wrist circles":"w-wrist-circles","Band dislocates":"w-band-dislocate","Shoulder external rotation":"w-shoulder-external-rotation","Incline push-ups":"w-incline-push-up","Cat-cow":"w-cat-cow","Dead hang":"w-dead-hang","Torso twists":"w-torso-twist","Scap pull-ups":"w-scapula-pull-up","Light face pulls":"w-face-pull-light","Light lat pulldown":"w-light-lat-pulldown","Bodyweight squats":"w-bodyweight-squat","Leg swings":"w-leg-swing-front","Hip circles":"w-hip-circles","Walking lunges":"w-walking-lunge","Ankle rocks":"w-ankle-rocks","Glute bridges":"w-glute-bridge","Cossack squats":"w-cossack-squat","World's greatest stretch":"w-world-greatest-stretch","Doorway chest stretch":"c-doorway-chest-stretch","Overhead triceps stretch":"c-overhead-triceps-stretch","Cross-body shoulder stretch":"c-cross-body-shoulder-stretch","Child's pose":"c-childs-pose","Wall pec stretch":"c-wall-pec-stretch","Biceps wall stretch":"c-biceps-wall-stretch","Wrist flexor stretch":"c-wrist-flexor-stretch","Lat stretch":"c-lat-stretch","Puppy pose":"c-puppy-pose","Upper back hug":"c-upper-back-hug","Overhead side bend":"c-overhead-side-bend","Neck side stretch":"c-neck-side-stretch","Hip flexor stretch":"c-hip-flexor-stretch","Hamstring stretch":"c-hamstring-stretch","Quad stretch":"c-standing-quad-stretch","Pigeon stretch":"c-pigeon-stretch","Adductor side lunge":"c-adductor-side-lunge","Calf wall stretch":"c-calf-wall-stretch","Seated glute stretch":"c-glute-stretch-seated"};
const figureSvg = k => FIGURE_PATHS[k] ? '<svg viewBox="' + FIGURE_FRAMES[k] + '" aria-hidden="true" class="ifig"><g fill="currentColor" fill-rule="evenodd">' + FIGURE_PATHS[k] + "</g></svg>" : "";
const kgTxt = k => (Math.round(k * 100) / 100).toString();
function snap(kg, step, dir) {
if (!step) return Math.max(0, Math.round(kg * 2) / 2);
const f = dir < 0 ? Math.floor : dir > 0 ? Math.ceil : Math.round;
return Math.max(step, f(kg / step + (dir ? 0 : 1e-9)) * step);
}
const e1rm = (kg, reps) => kg > 0 ? kg * (1 + Math.min(reps, 30) / 30) : reps;
const fill = (n, v) => Array.from({ length: n }, () => v);
const unit = ex => ex.t ? " s" : "";
function coachTarget(ex, hist, ctx) {
hist = hist.map(h => ({ d: h.d, sets: h.sets.map(s => Object.assign({}, s, { raw: s.raw != null ? s.raw : s.reps, reps: s.q === "cheated" ? Math.max(0, s.reps - 2) : s.reps })) }));
const t = coachCore(ex, hist, ctx);
if (ctx.light && t.kg != null) t.reason = "Light pump. Stop 2 to 3 reps short of failure. " + t.reason;
if (ctx.easy && t.tag !== "new") t.reason = "Easy week: keep 3 to 4 reps in the tank. " + t.reason;
if (ctx.easy && t.tag === "new") t.reason = t.reason.replace("with 2 left in the tank", "with 3 to 4 left in the tank");
return t;
}
function coachCore(ex, hist, ctx) {
const lo = ex.r[0], hi = ex.r[1], step = ex.step || 0, n = ctx.sets || 3, u = unit(ex);
if (!hist.length) {
return { kg: null, reps: fill(n, null), sets: n, tag: "new", reason: ex.eq === "bw"
? "First time. Do as many clean ones as you can, and stop 1 or 2 before failure."
: "First time. Pick a weight you can lift about " + Math.round((lo + hi) / 2) + " times with 2 left in the tank. Log what you really did." };
}
const last = hist[hist.length - 1];
const kg = last.sets[0].kg || 0;
let r = last.sets.map(s => s.reps);
while (r.length < n) r.push(r[r.length - 1]);
r = r.slice(0, n);
const lastTxt = "Last time " + (kg ? kgTxt(kg) + " kg × " : "") + last.sets.map(s => s.raw != null ? s.raw : s.reps).join(", ") + u + ".";
const bw = !kg;
const down = pct => { if (bw) return kg; let nk = snap(kg * (1 - pct), step, 0); if (nk >= kg) nk = kg - step; return Math.max(step || 0, nk); };
if (ctx.deload) {
return { kg, reps: fill(Math.ceil(n / 2), lo), sets: Math.ceil(n / 2), tag: "easy", reason: "Easy week. Half the sets, same weight. Stop 3 reps before failure. This is how you come back stronger." };
}
if (ctx.gap >= 14) {
const s = Math.max(1, Math.ceil(n * 2 / 3));
return { kg: down(0.2), reps: fill(s, bw ? Math.max(1, Math.round(r[0] * 0.8)) : lo), sets: s, tag: "back", reason: "You were away " + ctx.gap + " days. 20% lighter and fewer sets this week. Build back." };
}
if (ctx.gap >= 7) {
return { kg: down(0.1), reps: fill(n, bw ? Math.max(1, r[0] - 1) : lo), sets: n, tag: "back", reason: "You were away " + ctx.gap + " days. 10% lighter today. Back to normal next time." };
}
if (ctx.flags >= 2) {
const s = Math.max(1, n - 1);
return { kg, reps: r.slice(0, s), sets: s, tag: "hold", reason: "Bad sleep and low energy. One set less, same weight, no records today. " + lastTxt };
}
if (ctx.flags === 1) {
return { kg, reps: r, sets: n, tag: "hold", reason: "Rough night or low energy. Hold the weight and match last time. " + lastTxt };
}
if (hist.length >= 3 && !bw) {
const h3 = hist.slice(-3), tot = h => h.sets.reduce((a, s) => a + s.reps, 0);
if (h3.every(h => (h.sets[0].kg || 0) === kg) && tot(h3[2]) <= tot(h3[1]) && tot(h3[1]) <= tot(h3[0]) && !r.every(x => x >= hi)) {
return { kg: down(0.1), reps: fill(n, Math.min(hi, lo + 2)), sets: n, tag: "reset", reason: "Stuck for 3 sessions at " + kgTxt(kg) + " kg. Drop 10% and build back up. Check your sleep and food." };
}
}
if (!bw && r[0] <= lo - 3) {
const nk = down(0.04 * (lo - r[0]));
return { kg: nk, reps: fill(n, lo), sets: n, tag: "down", reason: "Too heavy. " + lastTxt + " That is " + (lo - r[0]) + " under the range. Go to " + kgTxt(nk) + " kg." };
}
if (!bw && last.sets[0].rir === 0 && r[0] < lo) {
const nk = down(0);
return { kg: nk, reps: fill(n, lo), sets: n, tag: "down", reason: "You hit failure early. " + lastTxt + " One step lighter." };
}
if (!bw && r[0] >= hi + 3 && !ex.t) {
const nk = snap(Math.max(kg * (1 + 0.04 * (r[0] - hi)), kg + step), step, 0);
return { kg: nk, reps: fill(n, lo), sets: n, tag: "up", reason: "Too light. " + lastTxt + " Go up to " + kgTxt(nk) + " kg." };
}
if (r.every(x => x >= hi)) {
if (bw) {
const add = ex.t ? 5 : 1;
return { kg, reps: r.map(x => x + add), sets: n, tag: "up", reason: lastTxt + " Top of the range. Add " + add + (ex.t ? " seconds" : " rep") + " to every set." };
}
const jump = step / kg;
const cap = ex.kind === "c" ? hi + 3 : Math.min(25, Math.max(hi + 5, 20));
if (jump > 0.10 && !r.every(x => x >= cap)) {
return { kg, reps: r.map(x => Math.min(cap, x + 1)), sets: n, tag: "reps", reason: lastTxt + " The next weight is a " + Math.round(jump * 100) + "% jump, too big. Add reps first, up to " + cap + ", then go up." };
}
return { kg: kg + step, reps: fill(n, lo), sets: n, tag: "up", reason: lastTxt + " Every set hit the top. Add " + kgTxt(step) + " kg." };
}
if (r[0] >= hi) {
return { kg, reps: r.map(x => x >= hi ? hi : x + 1), sets: n, tag: "reps", reason: lastTxt + " First set hit the top. Same weight. Bring the other sets up." };
}
return { kg, reps: r.map(x => Math.min(hi, Math.max(lo, x + 1))), sets: n, tag: "reps", reason: lastTxt + " Same weight. Beat it by 1 rep per set." };
}
function warmupSets(ex, kg) {
if (!kg || ex.kind !== "c" || ex.eq === "bw") return [];
const s = ex.step || 2.5;
const out = [[0.5, 8], [0.7, 4], [0.85, 2]].map(([p, reps]) => [snap(kg * p, s, 0), reps]).filter(w => w[0] < kg);
return out.filter((w, i) => i === 0 || w[0] !== out[i - 1][0]);
}
function stalled(hist) {
if (hist.length < 6) return false;
const best = h => Math.max(...h.sets.map(s => e1rm(s.kg || 0, s.reps)));
const b = hist.map(best), before = Math.max(...b.slice(0, -4)), recent = Math.max(...b.slice(-4));
return recent <= before * 1.002;
}
function trendSeries(weights) {            // weights: [{d, kg}] sorted by day
const out = []; let t = null, prev = null;
const dayNum = d => Math.round(Date.parse(d + "T00:00:00Z") / 864e5);
for (const w of weights) {
if (t === null) { t = w.kg; }
else {
const gap = dayNum(w.d) - dayNum(prev.d);
for (let i = 1; i <= gap; i++) { const v = prev.kg + (w.kg - prev.kg) * i / gap; t = t + 0.1 * (v - t); }
}
out.push({ d: w.d, kg: w.kg, trend: t }); prev = w;
}
return out;
}
function foodCheckin(days, s) {              // s: {tdee, kcalTarget, goalRate, exclude}
const last7 = days.slice(-7);
const isLogged = x => x.meals >= 2 && x.kcal >= 0.6 * s.kcalTarget;
const logged7 = last7.filter(isLogged).length, weigh7 = last7.filter(x => x.weighed).length;
const hold = why => ({ status: "hold", tdee: s.tdee, kcalTarget: s.kcalTarget, reason: why });
if (s.exclude) return hold("This week is not counted (" + s.exclude + "). Target stays at " + s.kcalTarget + ".");
if (logged7 < 4) return hold("Only " + logged7 + " of 7 days logged. Target stays at " + s.kcalTarget + ". Log at least 4 days.");
if (weigh7 < 3) return hold("Only " + weigh7 + " weigh-ins this week. Target stays at " + s.kcalTarget + ". Weigh in every morning.");
const lg = days.filter(isLogged), tr = days.filter(x => x.trend != null);
if (tr.length < 2) return hold("Not enough weight data yet. Target stays at " + s.kcalTarget + ".");
const meanKcal = lg.reduce((a, x) => a + x.kcal, 0) / lg.length;
const span = Math.max(1, (Date.parse(tr[tr.length - 1].d) - Date.parse(tr[0].d)) / 864e5);
const perDay = (tr[tr.length - 1].trend - tr[0].trend) / span;
const raw = meanKcal - perDay * 5800;
const tdee = Math.round(s.tdee + 0.5 * (raw - s.tdee));
const surplus = Math.min(400, Math.max(150, s.goalRate * 5800 / 7));
let target = tdee + surplus;
target = Math.max(s.kcalTarget - 150, Math.min(s.kcalTarget + 150, target));
target = Math.round(target / 25) * 25;
const wk = perDay * 7, dir = target > s.kcalTarget ? "up" : target < s.kcalTarget ? "down" : "same";
const reason = "Weight trend " + (wk >= 0 ? "+" : "") + wk.toFixed(2) + " kg a week, eating about " + Math.round(meanKcal / 10) * 10 + ". " +
(dir === "same" ? "Target stays at " + target + "." : "Target goes " + dir + " to " + target + ".");
return { status: "updated", tdee, raw: Math.round(raw), kcalTarget: target, weekly: wk, reason };
}
function rirTargets(ex, item, week, n) {
if (item && item.light) return fill(n, 3);   // 15.32: week 1, bad days, deloads and comebacks are set by brainRir()
const comp = ex.kind === "c";
return Array.from({ length: n }, (_, k) => k === n - 1 ? (comp ? 1 : 0) : (comp ? 2 : 1));
}
function effReps(s, tRir) {
let r = s.reps;
if (s.rir != null && tRir != null) r += Math.max(-3, Math.min(3, s.rir - tRir));
if (s.q === "cheated") r -= 2;
return Math.max(0, r);
}
function smartTarget(ex, hist, ctx) {
const adj = hist.map(h => ({ d: h.d, sets: h.sets.map(s => Object.assign({}, s, { raw: s.reps, reps: effReps(s, s.tRir), q: "clean" })) }));
return coachTarget(ex, adj, ctx);
}
function liveRows(ex, base, logged, rirT) {
const lo = ex.r[0], hi = ex.r[1], step = ex.step || 0, n = rirT.length, rows = [], events = [];
let kg = base.kg;
for (let k = 0; k < n; k++) {
const s = logged[k];
if (s) {
rows.push({ kg: s.kg, lo, hi, rir: rirT[k], done: true });
if (step && s.kg > 0) {
const eff = effReps(s, rirT[k]); let nk = s.kg, why = "";
if (eff >= hi + 2) { nk = s.kg + step * (eff >= hi + 5 ? 2 : 1); why = "Set " + (k + 1) + " was easier than the target, so the next sets go up to " + kgTxt(nk) + " kg."; }
else if (eff < lo - 1) { nk = Math.max(step, s.kg - step * (eff < lo - 3 ? 2 : 1)); why = "Set " + (k + 1) + " was harder than the target, so the next sets drop to " + kgTxt(nk) + " kg."; }
if (why && k < n - 1 && !logged[k + 1]) events.push({ k, ts: s.ts, text: why, from: s.kg, to: nk });
kg = nk;
} else if (kg == null) kg = s.kg;
continue;
}
rows.push({ kg, lo, hi, rir: rirT[k], done: false, adjusted: base.kg != null && kg != null && kg !== base.kg, reps: base.reps[k] != null ? base.reps[k] : base.reps[base.reps.length - 1] });
}
return { rows, events };
}
const BRAIN = {
rirBias: 1,            // T6: people guess about 1 rep too few left. Tapped F (0) is never corrected.
e1rmMaxRtf: 20,        // T13: no estimated max when reps to failure are over 20
bigJump: 0.10,         // T12: a jump over 10% is a big jump
overshoot: 5,          // T12: reps above the top allowed while waiting for a big jump
loadUpGap: -1,         // T11, T15: a set counts as "at the top" if it was at most 1 rep harder than planned
skipGap: 2,            // T15: every set 2 or more reps easier than planned = skip ahead
hardGap: -2,           // T15: 2 or more reps harder than planned
skipMaxPct: 0.25,      // safety: skip ahead never adds more than 25% in one go
spikeE1: 0.08, spikeKg: 0.15, dipE1: 0.08, levelOf: 3,   // T16
repRound: 0.34,        // predicted reps: 11.7 counts as 12, 11.5 stays 11
maxPredReps: 30,       // a weight you pick yourself: reps shown up to 30
bands: { HEAVY: [6, 10], MAIN: [8, 15], SMALL: [12, 20] },   // T4
plateauExp: 3, plateauGain: 0.01, plateauLook: 6, bandDays: 28,   // T17, T18
learning: 3,           // T31: first 3 exposures of an exercise are LEARNING
hardRir: 4,            // T1: hard set = RIR 0 to 4
sleepFlagMin: 360, sleepAvgMin: 390, sleepLowMin: 240,   // T55, T56: 6 h, 6.5 h, 4 h
deloadGapDays: 28,     // T21: no deload within 4 weeks of the last
score: { sets: 45, ex: 25, effort: 15, pr: 5, prMax: 10, extra: 5, extraSets: 4, trumpCap: 90 },   // T72
wAlpha: 0.1, wOutlier: 2,   // T64
};
const BRAIN_PROFILE_DEFAULT = {
rirBias: BRAIN.rirBias,
bar: { bb: 20, smith: 0 },   // kg of the bar, added to the plates for the maths (Smith: still to confirm with Nit)
weak: ["Quads", "Hamstrings", "Calves", "Biceps", "Triceps", "Core", "Glutes"],   // Phase 1 focus first (legs, calves), then arms
hold: ["Side delts", "Lats"],   // T35: kept, never get intensifiers (T44.5)
trainDays: 6,
phases: [   // T63, T68
{ to: "2027-04-30", mode: "bulk", rate: 0.4, band: [0.25, 0.55] },
{ to: "2027-06-30", mode: "cut", rate: -0.4, band: [-0.5, -0.35] },
{ to: "9999-12-31", mode: "keep", rate: 0, band: [-0.15, 0.15] },
],
foodMore: ["half a shake of milk, oats, banana and peanut butter", "2 eggs plus half a plate of rice"],
foodLess: ["half the rice at dinner", "skip the sugar in your coffee"],
};
function brainProfile() {
const p = (typeof KV !== "undefined" && KV.profile) || {};
return Object.assign({}, BRAIN_PROFILE_DEFAULT, p);
}
const brainPhase = d => { const ph = brainProfile().phases; return ph.find(x => d <= x.to) || ph[ph.length - 1]; };
const bandOf = (lo, hi) => hi <= 10 ? "HEAVY" : lo >= 12 ? "SMALL" : "MAIN";
function corrRir(rir, bias) { if (rir == null) return null; return rir <= 0 ? 0 : rir + bias; }
function e1Of(kg, rtf) { return kg > 0 && rtf <= BRAIN.e1rmMaxRtf ? kg * (1 + rtf / 30) : null; }
function predReps(e1, kg, tRir, bias) { if (!e1 || !kg) return null; const b = bias == null ? bBias() : bias, t = tRir <= 0 ? 0 : tRir + b; return Math.floor(30 * (e1 / kg - 1) - t + BRAIN.repRound); }
function median(a) { const b = a.slice().sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; }
const bBias = () => brainProfile().rirBias;
function brainSetE1(s, bias, ex) {
const b = bias == null ? bBias() : bias, r = corrRir(s.p > 0 ? 0 : s.rir, b), rtf = (s.reps || 0) + (r == null ? 0 : r), L = (s.kg || 0) > 0 ? (s.kg || 0) + barOf(ex) : 0;
return { rtf, e1: e1Of(L, rtf), show: L * (1 + Math.min(rtf, 30) / 30) };
}
function measure(h, ex, bias) {
const bar = barOf(ex), n = h.sets.length, defT = rirTargets(ex, null, 99, n);
const sets = h.sets.map((s, k) => {
const reps = s.q === "cheated" ? Math.max(0, s.reps - 2) : s.reps;
const tRir = s.tRir != null ? s.tRir : defT[k];
const rir = s.p > 0 ? 0 : s.rir, cr = corrRir(rir, bias), rtf = reps + (cr == null ? corrRir(tRir, bias) : cr);
return { kg: s.kg || 0, reps, rir, tRir, rtf, gap: rir == null ? 0 : rir - tRir, e1: e1Of((s.kg || 0) > 0 ? (s.kg || 0) + bar : 0, rtf) };   // gap: what you tapped minus what was planned
});
const e1s = sets.map(s => s.e1).filter(x => x != null);
const cnt = {}; sets.forEach(s => cnt[s.kg] = (cnt[s.kg] || 0) + 1);
const kg = +Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a] || b - a)[0];
return { d: h.d, sid: h.sid, sets, kg, top: Math.max(...sets.map(s => s.kg)), e1: e1s.length ? Math.max(...e1s) : null };
}
function classify(ms) {
const acc = [];
ms.forEach((m, i) => {
const lv = acc.filter(a => a.e1 != null).slice(-BRAIN.levelOf).map(a => a.e1);
if (!lv.length || m.e1 == null) { m.kind = "ok"; acc.push(m); return; }
const level = median(lv), lastKg = acc[acc.length - 1].kg;
const spike = m.e1 > level * (1 + BRAIN.spikeE1) || (lastKg > 0 && m.top > lastKg * (1 + BRAIN.spikeKg));
const dip = m.e1 < level * (1 - BRAIN.dipE1);
if (!spike && !dip) { m.kind = "ok"; acc.push(m); return; }
m.kind = spike ? "spike" : "dip"; m.was = m.kind;
const win = ms.slice(Math.max(0, i - 2), i + 1).filter(x => x.kind === m.kind);
if (win.length >= 2) { win.forEach(x => { if (!acc.includes(x)) { x.kind = "ok"; acc.push(x); } }); acc.sort((a, b) => ms.indexOf(a) - ms.indexOf(b)); }
});
return acc;
}
const neighbourBand = (b, ex) => b === "HEAVY" ? "MAIN" : b === "SMALL" ? "MAIN" : (ex.kind === "c" ? "HEAVY" : "SMALL");
function plateauScan(ex, ms, flagOf, foodFirst) {
const plan = bandOf(ex.r[0], ex.r[1]); let block = null, noProg = 0, flagged = 0, waitFood = 0; const e1s = [], repBest = {}, events = [];
ms.forEach((m, i) => {
if (block && m.d > block.end) block = null;
const prev = e1s.slice(-BRAIN.plateauLook).filter(x => x != null), pmax = prev.length ? Math.max(...prev) : null;
let repPR = false; m.sets.forEach(s => { if (repBest[s.kg] != null && s.reps > repBest[s.kg]) repPR = true; });
const prog = i < 1 || repPR || (m.e1 != null && pmax != null && m.e1 >= pmax * (1 + BRAIN.plateauGain));
m.sets.forEach(s => { repBest[s.kg] = Math.max(repBest[s.kg] || 0, s.reps); }); e1s.push(m.e1);
if (prog) { noProg = 0; flagged = 0; return; }
noProg++; if (flagOf && flagOf(m.d)) flagged++;
if (noProg < BRAIN.plateauExp - 1 + waitFood || flagged > 1) return;   // 3 sessions on the same numbers = the first one plus 2 with no progress (rulebook test 9)
if (!waitFood && foodFirst && foodFirst(m.d)) { waitFood = 2; events.push({ d: m.d, food: 1 }); return; }   // T17.4: eat more first, wait 2 more
waitFood = 0; noProg = 0; flagged = 0;
if (!block) { const b = neighbourBand(plan, ex); block = { start: addDaysB(m.d, 1), end: addDaysB(m.d, BRAIN.bandDays), band: b, r: BRAIN.bands[b], step: 1 }; }
else block.step = 2;
events.push({ d: m.d, step: block.step });
});
return { block, events, plan };
}
const addDaysB = (d, n) => { const t = new Date(d + "T12:00:00"); t.setDate(t.getDate() + n); return t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0"); };
const daysB = (a, b) => Math.round((Date.parse(b + "T12:00:00") - Date.parse(a + "T12:00:00")) / 864e5);
const fitN = (arr, n) => { const r = arr.slice(0, n); while (r.length < n) r.push(r[r.length - 1]); return r; };
const niceD = d => { const t = new Date(d + "T12:00:00"); return t.getDate() + " " + ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][t.getMonth()]; };
const stepUp = (w, step) => Math.round(Math.ceil((w + 1e-6) / step) * step * 100) / 100;
const stepDn = (w, step) => Math.max(step, Math.round(Math.floor((w - 1e-6) / step) * step * 100) / 100);
const BRAIN_RATIO = {
inc_db_press: [["flat_db_press", .85]], flat_db_press: [["inc_db_press", 1.15]], inc_smith_press: [["flat_smith", .85], ["inc_db_press", 1.7]], flat_smith: [["inc_smith_press", 1.15]],
mach_inc_press: [["inc_smith_press", 1], ["inc_db_press", 1.8]], smith_squat: [["squat", .9]], squat: [["smith_squat", 1.1]], leg_press_high: [["leg_press", .9]], leg_press: [["leg_press_high", 1.1]],
db_curl: [["hammer_curl", .9], ["incline_curl", 1.2]], incline_curl: [["db_curl", .8]], hammer_curl: [["db_curl", 1.1]], preacher_curl: [["db_curl", .9]],
pulldown_close: [["pulldown", 1]], pulldown: [["pulldown_close", 1]], cable_row: [["pulldown", .9]], db_row: [["chest_sup_row", 1.1]], chest_sup_row: [["db_row", .9]],
tri_pushdown: [["rope_pushdown", 1.1]], rope_pushdown: [["tri_pushdown", .9]], tri_overhead: [["tri_pushdown", .8]], db_lat_raise: [["cable_lat_raise", 1]], cable_lat_raise: [["db_lat_raise", 1]],
calf_seated: [["calf_standing", .6]], calf_standing: [["calf_seated", 1.6]], cable_fly_low: [["cable_fly_mid", 1]], pec_deck: [["mach_inc_fly", 1]], mach_inc_fly: [["pec_deck", 1]],
rev_pec_deck: [["face_pull", 1.3]], face_pull: [["rev_pec_deck", .75]], bb_ohp: [["db_ohp", 1.6]], db_ohp: [["bb_ohp", .6]], rdl: [["deadlift", .7]],
};
function brainSeedFrom(ex, d, bias) {
for (const [id, ratio] of BRAIN_RATIO[ex.id] || []) {
const h = brainHist(id).filter(x => x.d < d); if (!h.length) continue;
const rel = getEx(id) || { r: [8, 12], kind: "c" }, m = measure(h[h.length - 1], rel, bias); if (!m.e1) continue;
return { id, e1: m.e1 * ratio, name: rel.n || id };
}
return null;
}
let BRAIN_CACHE = { sig: "", day: {} };
function brainSig() { return (typeof EV !== "undefined" ? EV.length + ":" + (EV.length ? EV[EV.length - 1].id : "") : "") + ":" + (typeof KV !== "undefined" && KV.profile ? JSON.stringify(KV.profile).length : 0) + ":" + (typeof today === "function" ? today() : ""); }
function brainCacheOk() { const s = brainSig(); if (s !== BRAIN_CACHE.sig) BRAIN_CACHE = { sig: s, day: {} }; }
function brainAllSessions() { brainCacheOk(); const C = BRAIN_CACHE.day; return C.all || (C.all = (typeof sessionsSorted === "function" ? sessionsSorted() : []).filter(s => sessionSets(s.id).length)); }
function brainSessions() { brainCacheOk(); const C = BRAIN_CACHE.day; return C.ses || (C.ses = brainAllSessions().filter(s => !s.seed)); }
const brainHist = (id, skip) => (typeof histFor === "function" ? histFor(id, skip) : []).filter(h => !h.seed);
const barOf = ex => { if (!ex) return 0; const b = brainProfile().bar || {}; return ex.eq === "bb" ? (b.bb != null ? b.bb : 20) : ex.eq === "smith" ? (b.smith || 0) : 0; };
function sleepMin(d) { try { const g = typeof n4ghDay === "function" && n4ghDay(d); return g && g.sl ? g.sl : null; } catch (_) { return null; } }
function checkinOf(d) { return (typeof KV !== "undefined" && KV["checkin:" + d]) || null; }   // "good" | "ok" | "bad"; none = ok (T59.5)
function brainFlag(d) { const sl = sleepMin(d), bad = checkinOf(d) === "bad"; return { sleep: sl != null && sl < BRAIN.sleepFlagMin, bad, low: sl != null && sl < BRAIN.sleepLowMin, sl, on: (sl != null && sl < BRAIN.sleepFlagMin) || bad }; }
function brainRamp(d) {
const ds = [...new Set(brainSessions().filter(s => s.d <= d).map(s => s.d))];
if (!ds.includes(d)) ds.push(d);
ds.sort();
for (let i = ds.length - 1; i > 0; i--) {
const a = ds[i - 1], b = ds[i], gap = daysB(a, b), since = daysB(b, d);
if (since > 14) break;
if (gap < 7) continue;
if (gap <= 13) return since === 0 ? { pct: .95, setPct: 1, rir: 2, from: a, gap, wk: 1 } : null;
if (gap <= 28) return since < 7 ? { pct: .9, setPct: .6, rir: 2, from: a, gap, wk: 1 } : null;
return since < 7 ? { pct: .8, setPct: .5, rir: 3, from: a, gap, wk: 1 } : since < 14 ? { pct: .9, setPct: .75, rir: 2, from: a, gap, wk: 2 } : null;
}
return null;
}
function brainExAll() {
brainCacheOk(); const C = BRAIN_CACHE.day; if (C.exAll) return C.exAll;
const bias = bBias(), out = {};
Object.keys((typeof S !== "undefined" && S && S.byEx) || {}).forEach(id => {
const ex = getEx(id); if (!ex || ex.eq === "bw" || ex.t) return;
const h = brainHist(id); if (!h.length) return;
const ms = h.map(x => measure(x, ex, bias)); classify(ms);
out[id] = { ms, ev: plateauScan(ex, ms).events.filter(e => !e.food).map(e => e.d) };
});
return (C.exAll = out);
}
function brainSignals(t) {
const from = addDaysB(t, -14), bias = bBias(), A0 = brainExAll();
let A = 0, D = 0;
Object.keys(A0).forEach(id => {
const { ms, ev } = A0[id], past = ms.filter(m => m.d < t);
if (past.length <= BRAIN.learning + 2 || !past.some(m => m.d >= from)) return;   // T31: a LEARNING exercise is not a fatigue signal
if (past.some(m => m.d >= from && m.was === "dip") || ev.some(e => e >= from && e < t)) A++;
const now = past.filter(m => m.d >= addDaysB(t, -7)), then = past.filter(m => m.d >= addDaysB(t, -28) && m.d <= addDaysB(t, -18));
for (const m of now) { const o = then.find(x => x.kg === m.kg && Math.abs(x.sets[0].reps - m.sets[0].reps) <= 1); if (!o) continue;
const cr = ss => ss.filter(s => s.rir != null).map(s => corrRir(s.rir, bias)), a = cr(m.sets), b = cr(o.sets);
if (a.length && b.length && (b.reduce((x, y) => x + y, 0) / b.length) - (a.reduce((x, y) => x + y, 0) / a.length) >= 2) { D++; break; } }
});
const last6 = brainSessions().filter(s => s.d < t).slice(-6), B = last6.filter(s => checkinOf(s.d) === "bad").length >= 3;
const sl = [...Array(7)].map((_, i) => sleepMin(addDaysB(t, -1 - i))).filter(x => x != null), C = sl.length >= 4 && sl.reduce((a, b) => a + b, 0) / sl.length < BRAIN.sleepAvgMin;
const why = []; if (A >= 3) why.push(A + " lifts dipped or got stuck"); if (B) why.push("3 bad check-ins"); if (C) why.push("short sleep this week"); if (D >= 3) why.push("the same weights feel harder");
return { n: why.length, why };
}
const BRAIN_SIG = {};
function brainDeload(d) {
brainCacheOk(); const C = BRAIN_CACHE.day; if (C["dl:" + d] !== undefined) return C["dl:" + d];
let out = null; const ses = brainSessions();
if (ses.length && daysB(ses[0].d, d) >= 28) {
const trig = t => { const k = t + ":" + ses.filter(s => s.d < t).length + ":" + bBias(); if (BRAIN_SIG[k] === undefined) BRAIN_SIG[k] = brainRamp(t) ? { n: 0, why: [] } : brainSignals(t); return BRAIN_SIG[k]; };
const days = [...new Set(ses.filter(s => s.d >= addDaysB(d, -62) && s.d <= d).map(s => s.d))];
if (!days.includes(d)) days.push(d);
let start = null, why = null;
days.sort().forEach(t => { if (daysB(ses[0].d, t) < 28) return; if ((!start || daysB(start, t) >= BRAIN.deloadGapDays) && trig(t).n >= 2) { start = t; why = trig(t).why; } });
if (start && daysB(start, d) <= 6) out = { start, why };
}
return (C["dl:" + d] = out);
}
function brainDay(d) {
brainCacheOk(); const C = BRAIN_CACHE.day; if (C["d:" + d]) return C["d:" + d];
const ramp = brainRamp(d), flag = brainFlag(d), dl = ramp ? null : brainDeload(d);
return (C["d:" + d] = { d, ramp, flag, deload: dl, week: brainWeek(d) });
}
function brainWeek(d) { const s = brainSessions(); const f = s.length ? s[0].d : d; return Math.max(1, Math.floor(daysB(f <= d ? f : d, d) / 7) + 1); }
function brainSets(n, d) {
const D = brainDay(d);
if (D.ramp) return Math.max(1, Math.ceil(n * D.ramp.setPct));
if (D.deload) return Math.max(1, Math.ceil(n / 2));
if (D.flag.on) return n > 2 ? Math.max(2, n - 1) : n;
return n;
}
function brainRir(rirT, ex, d) {
const D = brainDay(d), heavy = bandOf(ex.r[0], ex.r[1]) === "HEAVY";
if (D.ramp) return rirT.map(() => D.ramp.rir);
if (D.deload) return rirT.map(() => 3);
if (D.flag.on) return rirT.map(r => Math.max(r, heavy ? 2 : 1));
if (D.week === 1) return rirT.map(() => 2);
return rirT;
}
function brainDayNote(d) {
const D = brainDay(d);
if (D.ramp) return "Coming back after " + D.ramp.gap + " days: " + Math.round(D.ramp.pct * 100) + "% of your old weights" + (D.ramp.setPct < 1 ? ", fewer sets" : "") + ", no failure.";
if (D.deload) return "Lighter week: " + D.deload.why.join(" and ") + ". Half the sets, same weights, 3 to 4 reps left.";
if (D.flag.low) return "Under 4 hours of sleep. A Trump Card or a rest day may be smarter today. Your call.";
if (D.flag.on) return (D.flag.sleep ? "Short sleep" : "Low energy") + ": one set less on each exercise, same weights, no failure.";
if (D.week === 1) return "Week 1: finding your weights. Stop with 2 to 3 reps left on every set.";
return "";
}
function brainExState(ex, hist, d) {
const bias = bBias(), ms = hist.map(h => measure(h, ex, bias)), acc = classify(ms);
const flagOf = x => brainFlag(x).on;
const foodFirst = x => { const ph = brainPhase(x); if (ph.mode !== "bulk") return false; const w = brainWeightAt(x); return w && w.rate != null && w.rate < 0 && w.rate14 != null && w.rate14 < 0; };
const pl = plateauScan(ex, ms.filter(m => m.d < d), flagOf, foodFirst);
let block = pl.block && d <= pl.block.end ? pl.block : null;
const lastKg = ms.length ? ms[ms.length - 1].kg : 0;
if (block && lastKg > 0 && (ex.step || 2.5) / (lastKg + barOf(ex)) > BRAIN.bigJump) { block = null; pl.block = null; pl.bigStep = true; }   // T12: small weights move by reps, not by a new rep range
return { ms, acc, pl, block };
}
function brainTarget(ex, hist, ctx) {
const d = ctx.d || (typeof today === "function" ? today() : "9999-12-31");
const n = ctx.sets || 3, step = ex.step || 2.5, bias = bBias();
const last0 = hist[hist.length - 1];
const bwOrTime = ex.eq === "bw" || ex.t;
const D = ctx.day || { flag: {}, week: 9 };
if (!hist.length) {
const seed = !bwOrTime && brainSeedFrom(ex, d, bias);
if (seed) { const hi = ex.r[1], w = Math.max(step, Math.floor((seed.e1 / (1 + (hi + 2 + bias) / 30) - barOf(ex)) / step) * step);
return { kg: w, reps: fitN([hi], n), sets: n, tag: "new", guess: true, brain: 1, reason: "First time. Worked out from your " + seed.name + ": try " + kgTxt(w) + " kg for about " + hi + " reps, 2 to 3 left in the tank." }; }
return smartTarget(ex, [], ctx);
}
if (bwOrTime || !(last0.sets[0] || {}).kg) return smartTarget(ex, hist, ctx);
const S0 = brainExState(ex, hist, d), all = S0.ms, acc = S0.acc, block = S0.block;
const lo = (block ? block.r : ex.r)[0], hi = (block ? block.r : ex.r)[1];
const rirT = ctx.rirT || rirTargets(ex, null, 99, n), last = all[all.length - 1];
if (D.ramp) {
const pre = all.filter(m => m.d <= D.ramp.from), ref = pre[pre.length - 1] || last;
const w = Math.max(step, Math.floor(ref.kg * D.ramp.pct / step) * step);
return { kg: w, reps: fitN(ref.sets.map(s => Math.max(lo, Math.min(hi, s.reps))), n), sets: n, tag: "back", brain: 1, e1: ref.e1, r: block ? block.r : null,
reason: "Back after " + D.ramp.gap + " days. " + Math.round(D.ramp.pct * 100) + "% of your " + kgTxt(ref.kg) + " kg. Stop with " + D.ramp.rir + " reps left." };
}
if (daysB(last0.d, d) >= 56) {
const w = Math.max(step, Math.floor(last.kg * .9 / step) * step);
return { kg: w, reps: fitN([hi], n), sets: n, tag: "back", brain: 1, e1: last.e1, r: block ? block.r : null, reason: "Not done for " + Math.round(daysB(last0.d, d) / 7) + " weeks. Start at " + kgTxt(w) + " kg and stop with 2 to 3 reps left." };
}
const ref = acc[acc.length - 1];
const note = last !== ref ? "Last time looked like a one-off " + (last.kind === "spike" ? "high" : "low") + " day, so this is based on " + niceD(ref.d) + ". " : "";
const lastTxt = note + "Last time " + kgTxt(ref.kg) + " kg × " + ref.sets.map(s => s.reps).join(", ") + ". ";
const kg = ref.kg, reps = ref.sets.map(s => s.reps), r = fitN(reps, n);
const tr = k => rirT[k] != null ? rirT[k] : rirT[rirT.length - 1];
const B0 = barOf(ex), predAt = (w, k) => predReps(ref.e1, w + B0, tr(k), bias);
const clampR = x => Math.max(lo, Math.min(hi, x));
const out = (k, rr, tag, why) => ({ kg: k, reps: fitN(rr, n), sets: n, tag, reason: (lastTxt + (typeof rangeNote === "string" ? rangeNote : "") + why).trim(), brain: 1, e1: ref.e1, r: block ? block.r : null });
const next = stepUp(kg, step), jump = (next - kg) / (kg + B0);
const pNext = ref.e1 ? predReps(ref.e1, next + B0, rirT[0] != null ? rirT[0] : 2, bias) : null;
const cap = jump > BRAIN.bigJump || (pNext != null && pNext < lo - 1) || (pNext == null && jump > BRAIN.bigJump / 2) ? hi + BRAIN.overshoot : hi;   // T12: build reps while the next weight is too far
const oneStep = D.week <= 2;   // T14.3: week 2 caps load increases at one step
const refBlock = S0.pl.block && ref.d >= S0.pl.block.start && ref.d <= S0.pl.block.end;
let rangeNote = "";
if (ref.e1 && (!!block !== !!refBlock)) {
const T = lo + 2, big = step / (kg + B0) > 0.2; let best = kg, bd = 99;
for (let w = Math.max(step, Math.floor(kg * (big ? 1 : .6) / step) * step); w <= kg * (big ? 1 : 1.4) + 1e-9; w = stepUp(w, step)) { const p = predAt(w, 0); if (p != null && p >= lo && Math.abs(p - T) < bd) { bd = Math.abs(p - T); best = w; } }
if (best === kg) rangeNote = block ? "Stuck for " + BRAIN.plateauExp + " sessions, so for 4 weeks this one moves to " + lo + " to " + hi + " reps. " : "The 4 weeks on new reps are done, back to " + lo + " to " + hi + ". ";
else return out(best, r.map((_, k) => clampR(predAt(best, k) || lo)), "reset", block
? "Stuck for " + BRAIN.plateauExp + " sessions, so for 4 weeks this one moves to " + lo + " to " + hi + " reps. New weight: " + kgTxt(best) + " kg."
: "The 4 weeks on new reps are done. Back to " + lo + " to " + hi + " reps at " + kgTxt(best) + " kg.");
}
if (ref.e1 && predAt(kg, 0) != null && predAt(kg, 0) < lo - 2) {
let w = stepDn(kg, step); while (w > step && predAt(w, 0) < lo) w = stepDn(w, step);
if ((kg - stepDn(kg, step)) / (kg + B0) > 0.2) return out(kg, r.map((_, k) => Math.max(1, predAt(kg, k))), "hold", "Heavy for the " + lo + " to " + hi + " range, but the next weight down is a big drop. Keep " + kgTxt(kg) + " kg and do what you can.");
return out(w, r.map((_, k) => clampR(predAt(w, k))), "down", "Too heavy for the " + lo + " to " + hi + " range. Go to " + kgTxt(w) + " kg.");
}
const half = m => brainFlag(m.d).on ? .5 : 1, w0 = half(ref);
if (ref.sets.some(s => s.gap * w0 <= BRAIN.hardGap)) {
const prev = acc[acc.length - 2], twice = prev && prev.kg === kg && prev.sets.some(s => s.gap * half(prev) <= BRAIN.hardGap);
if (twice) { const nk = stepDn(kg, step);
if ((kg - nk) / (kg + B0) > 0.2) return out(kg, r.map((x, k) => Math.max(1, Math.min(x, predAt(kg, k) || x))), "hold", "Harder than planned two times in a row. The next weight down is a big drop, so keep " + kgTxt(kg) + " kg and do a few reps less.");
return out(nk, r.map((_, k) => clampR(predAt(nk, k) || lo)), "down", "Harder than planned two times in a row. One step lighter: " + kgTxt(nk) + " kg."); }
if (bandOf(lo, hi) === "HEAVY") return out(kg, r, "hold", "That was harder than planned. Same weight, same reps. Aim to make it feel easier.");
}
if (ref.e1 && ref.sets.every(s => s.gap * w0 >= BRAIN.skipGap)) {
const want = clampR(Math.min(...reps)); let w = kg, t = next;
while (t <= kg * (1 + BRAIN.skipMaxPct) + 1e-9) { if (Math.round(30 * (ref.e1 / (t + B0) - 1) - corrRir(tr(0), bias)) >= want) w = t; if (oneStep) break; t = stepUp(t, step); }
if (w > kg) return out(w, r.map((_, k) => clampR(predAt(w, k))), "up", "Every set was much easier than planned. Jump to " + kgTxt(w) + " kg.");
}
const atTop = ref.sets.length >= Math.min(n, 2) && ref.sets.every(s => s.reps >= hi && s.gap >= BRAIN.loadUpGap);
const ev = S0.pl.events[S0.pl.events.length - 1];
const plNote = ev && ev.step === 2 && block ? " Stuck again: " + brainSwapTxt(ex) : "";
const foodNote = ev && ev.food && daysB(ev.d, d) < 21 ? " No progress lately and your weight is dropping: eat more before anything else changes." : "";
if (atTop) {
if (ref.e1) {
const p = r.map((_, k) => predAt(next, k));
if (p[0] >= lo - (jump <= BRAIN.bigJump ? 1 : 0)) return out(next, p.map(x => Math.max(lo - 1, Math.min(hi, x))), "up", "Every set hit the top. Go up to " + kgTxt(next) + " kg.");
if (ref.sets.every(s => s.reps >= hi + BRAIN.overshoot)) return out(next, p.map(x => Math.max(1, x)), "up", "Go up to " + kgTxt(next) + " kg. Fewer reps for a session or two, that is fine.");
} else if (ref.sets.every(s => s.reps >= hi + BRAIN.overshoot)) {
return out(next, fitN([lo], n), "up", "Go up to " + kgTxt(next) + " kg and start at " + lo + " reps.");
}
const t = r.map(x => Math.min(cap, x)), i = t.indexOf(Math.min(...t)); t[i] = Math.min(cap, t[i] + 1);
return out(kg, t, "reps", "The next weight is a " + Math.round(jump * 100) + "% jump, too big. Build to " + cap + " reps first.");
}
const t = r.slice(), i = t.indexOf(Math.min(...t));
t[i] = Math.min(cap, t[i] + 1);
for (let k = 0; k < t.length; k++) t[k] = Math.min(cap, Math.max(Math.min(lo, cap), t[k]));
const bigNote = cap > hi && Math.max(...t) >= hi - 1 ? " The next weight (" + kgTxt(next) + " kg) is a " + Math.round(jump * 100) + "% jump, so build past " + hi + " reps first, up to " + cap + "." : "";
return out(kg, t, "reps", "Same weight. Beat your weakest set by 1 rep." + bigNote + plNote + foodNote);
}
function brainTargetCtx(ex, hist, ctx) {
const t = brainTarget(ex, hist, ctx);
if (!t.brain) return t;
if (ctx.light) t.reason = "Light pump. Stop 2 to 3 reps short of failure. " + t.reason;
const dn = ctx.day ? brainDayNote(ctx.d) : "";
if (dn && t.tag !== "back") t.reason = dn + " " + t.reason;
return t;
}
function brainRepsAt(e1, kg, tRir, ex) { const p = predReps(e1, kg + barOf(ex), tRir, bBias()); return p == null ? null : Math.max(1, Math.min(BRAIN.maxPredReps, p)); }
function brainReplacements(exId, have) {
const ex = getEx(exId); if (!ex || typeof EXERCISES === "undefined") return [];
const F = (typeof FOCUS !== "undefined" && FOCUS) || {}, fa = F[exId] || [ex.m];
return EXERCISES.filter(o => o.id !== exId && (!have || have(o))).map(o => {
const fb = F[o.id] || [o.m]; let sc = 0;
if (fb[0] === fa[0]) sc += 10; fa.slice(1).forEach(m => { if (fb.includes(m)) sc += 2; });
if (o.kind === ex.kind) sc += 3; if (o.eq === ex.eq) sc += 1; if (o.eq === "bw" && ex.eq !== "bw") sc -= 4;
return { id: o.id, n: o.n, sc, ratio: ((BRAIN_RATIO[o.id] || []).find(x => x[0] === exId) || [0, .8])[1] };
}).filter(x => x.sc >= 10).sort((a, b) => b.sc - a.sc).slice(0, 3);
}
function brainSwapTxt(ex) { const r = brainReplacements(ex.id)[0]; return r ? "swap to " + r.n + " next block." : "try a different exercise for this muscle next block."; }
function brainQueue(from, n) {
const order = [], dm = typeof DAYMAP !== "undefined" ? DAYMAP : [];
for (let i = 0; i < 7; i++) if (dm[i]) order.push(dm[i]);
const wd = x => new Date(x + "T12:00:00").getDay(), out = []; if (!order.length) return out;
const all = brainSessions(), real = all.filter(s => s.dayKey && order.includes(s.dayKey) && s.d <= from);
const lastS = real[real.length - 1];
if (!lastS || daysB(lastS.d, from) > 6) { for (let i = 0; i < n; i++) out.push(dm[wd(addDaysB(from, i))] || null); return out; }
let idx = order.indexOf(lastS.dayKey), start = 0;
if (lastS.d === from) { out.push(lastS.dayKey); start = 1; }
const w0 = addDaysB(from, -wd(from));
let missed = 0; for (let x = w0; x < from; x = addDaysB(x, 1)) if (dm[wd(x)] && !all.some(s => s.d === x)) missed++;
for (let i = start; i < n; i++) {
const x = addDaysB(from, i), sameWeek = i < 7 - wd(from);
if (!dm[wd(x)] && !(missed >= 2 && sameWeek)) { out.push(null); continue; }   // the rest day stays rest unless 2+ days were missed this week
idx = (idx + 1) % order.length; out.push(order[idx]);
}
return out;
}
function brainWeights() { return (typeof weightList === "function" ? weightList() : []).filter(w => w.kg > 0); }
function brainTrend() {
brainCacheOk(); const C = BRAIN_CACHE.day; if (C.trend) return C.trend;
const ws = brainWeights(), out = []; let t = null;
ws.forEach((w, i) => {
if (t == null) { t = w.kg; out.push({ d: w.d, kg: w.kg, trend: t }); return; }
if (Math.abs(w.kg - t) > BRAIN.wOutlier) { const nx = ws[i + 1]; if (!(nx && daysB(w.d, nx.d) === 1 && Math.abs(nx.kg - w.kg) < 1)) { out.push({ d: w.d, kg: w.kg, trend: t, skip: 1 }); return; } }
t = t + BRAIN.wAlpha * (w.kg - t); out.push({ d: w.d, kg: w.kg, trend: t });
});
return (C.trend = out);
}
function trendOn(tr, d) { let v = null; for (const x of tr) { if (x.d > d) break; v = x.trend; } return v; }
function brainWeightAt(d) {
const tr = brainTrend(); if (!tr.length || tr[0].d > addDaysB(d, -14)) return { trend: trendOn(tr, d), rate: null, rate14: null };
const now = trendOn(tr, d), b = trendOn(tr, addDaysB(d, -14)), c = tr[0].d <= addDaysB(d, -28) ? trendOn(tr, addDaysB(d, -28)) : null;
return { trend: now, rate: (now - b) / 2, rate14: c != null ? (b - c) / 2 : null };
}
function brainWaistRise(d) {
const w = typeof S !== "undefined" && S && S.waists ? Object.values(S.waists).sort((a, b) => a.d < b.d ? -1 : 1) : []; if (w.length < 2) return false;
const now = w.filter(x => x.d <= d).pop(), old = w.filter(x => x.d <= addDaysB(d, -28)).pop(); if (!now || !old) return false;
return (now.inch - old.inch) * 2.54 > 1.5;
}
function brainFood(d) {
brainCacheOk(); const C = BRAIN_CACHE.day; if (C["fd:" + d]) return C["fd:" + d];
const tr = brainTrend(); if (!tr.length) return (C["fd:" + d] = { line: "Weigh in every morning and NitFit will track your trend.", kind: "none" });
const ph = brainPhase(d), p = brainProfile(), W = brainWeightAt(d);
if (W.rate == null) return (C["fd:" + d] = { line: "Trend weight " + W.trend.toFixed(1) + " kg. After two weeks of weigh-ins your weekly rate shows here.", kind: "none" });
let last = null; const first = tr[0].d;
for (let x = addDaysB(first, 21) > addDaysB(d, -60) ? addDaysB(first, 21) : addDaysB(d, -60); x <= d; x = addDaysB(x, 1)) {
if (last && daysB(last.d, x) < 14) continue;
const a = brainWeightAt(x), b = brainWeightAt(addDaysB(x, -7)); if (a.rate == null || b.rate == null) continue;
const phx = brainPhase(x), waist = brainWaistRise(x);
if (waist && phx.mode === "bulk" && a.rate >= phx.band[0]) last = { d: x, kind: "hold" };
else if (a.rate < phx.band[0] && b.rate < phx.band[0] && !(waist && phx.mode === "bulk")) last = { d: x, kind: "more" };
else if (a.rate > phx.band[1] && b.rate > phx.band[1]) last = { d: x, kind: "less" };
}
const rateTxt = (W.rate >= 0 ? "+" : "") + W.rate.toFixed(2) + " kg a week", aim = ph.mode === "keep" ? "holding steady" : (ph.mode === "bulk" ? "a bulk of " : "a cut of ") + Math.abs(ph.rate) + " kg a week";
const base = "Trend " + W.trend.toFixed(1) + " kg, " + rateTxt + ". You aim for " + aim + ".";
let res;
if (last && daysB(last.d, d) < 14) {
if (last.kind === "more") res = { kind: "more", line: base + " Eat more: add about 200 calories a day. For example " + p.foodMore.join(", or ") + "." };
else if (last.kind === "less") res = { kind: "less", line: base + " Ease off: about 150 calories less a day. For example " + p.foodLess.join(", or ") + "." };
else res = { kind: "hold", line: base + " Your waist went up more than 1.5 cm in 4 weeks. Hold food steady." };
} else {
const inBand = W.rate >= ph.band[0] && W.rate <= ph.band[1];
res = { kind: inBand ? "ok" : "watch", line: base + (inBand ? " On track." : " NitFit waits 2 weeks before it changes your food.") };
}
return (C["fd:" + d] = res);
}
const isHard = (rir, corrected) => rir == null || (corrected ? corrRir(rir, bBias()) : rir) <= BRAIN.hardRir;
function brainDayScore(d) {
brainCacheOk(); const C = BRAIN_CACHE.day; if (C["sc:" + d] !== undefined) return C["sc:" + d];
const ses = brainAllSessions().filter(s => s.d === d); if (!ses.length) return (C["sc:" + d] = null);
const bias = bBias(), Q = BRAIN.score;
const items = []; ses.forEach(s => (s.items || []).forEach(it => items.push(it)));
const sets = []; ses.forEach(s => sessionSets(s.id).forEach(x => sets.push(x)));
const planN = {}; items.forEach(it => planN[it.ex] = (planN[it.ex] || 0) + (it.n || it.sets || 0));
const planEx = Object.keys(planN), main = id => (getEx(id) || {}).m;
const byEx = {}; sets.forEach(x => (byEx[x.exId] = byEx[x.exId] || []).push(x));
const swapFor = {}; planEx.filter(id => !byEx[id]).forEach(id => { const o = Object.keys(byEx).find(e => !planN[e] && !Object.values(swapFor).includes(e) && main(e) === main(id)); if (o) swapFor[id] = o; });
let hardDone = 0, hardPlan = 0, exDone = 0, extra = 0;
planEx.forEach(id => {
const got = (byEx[id] || byEx[swapFor[id]] || []).slice().sort((a, b) => a.idx - b.idx), n = planN[id];
hardPlan += n; if (got.length) exDone++;
got.forEach((x, k) => { if (k < n) { if (isHard(x.rir, true)) hardDone++; } else if (x.rir != null && x.rir <= 1) extra++; });
});
const planMus = new Set(planEx.map(main));
Object.keys(byEx).filter(id => !planN[id] && !Object.values(swapFor).includes(id)).forEach(id => { if (planMus.has(main(id))) byEx[id].forEach(x => { if (x.rir != null && x.rir <= 1) extra++; }); });
if (!planEx.length) { hardPlan = 18; hardDone = sets.filter(x => isHard(x.rir, true)).length; }
const setsPts = Q.sets * Math.min(1, hardPlan ? hardDone / hardPlan : 0);
const exPts = planEx.length ? Q.ex * exDone / planEx.length : Q.ex * Math.min(1, Object.keys(byEx).length / 6);
const effHit = sets.filter(x => x.rir == null || Math.abs(corrRir(x.rir, bias) - (x.tRir != null ? x.tRir : 2)) <= 1).length;
const effPts = sets.length ? Q.effort * effHit / sets.length : 0;
const PR = brainPrDays(); let prs = 0;
Object.keys(byEx).forEach(id => { if (PR[id] && PR[id].has(d)) prs++; });
const prPts = Math.min(Q.prMax, prs * Q.pr), xPts = Q.extra * Math.min(1, extra / Q.extraSets) * (setsPts / Q.sets);
const perfect = setsPts >= Q.sets && exPts >= Q.ex && effPts >= Q.effort && prPts >= Q.prMax && xPts >= Q.extra;
const total = Math.min(perfect ? 100 : 99, Math.round(setsPts + exPts + effPts + prPts + xPts));
return (C["sc:" + d] = { total, parts: { sets: setsPts, ex: exPts, effort: effPts, records: prPts, extra: xPts }, prs, hardDone, hardPlan, extra, exDone, exPlan: planEx.length });
}
function brainPrDays() {
brainCacheOk(); const C = BRAIN_CACHE.day; if (C.prDays) return C.prDays;
const bias = bBias(), out = {};
Object.keys((typeof S !== "undefined" && S && S.byEx) || {}).forEach(id => {
const ex = getEx(id); if (!ex || ex.eq === "bw") return;
const h = histFor(id); let maxE = 0, n = 0; const rb = {}, days = new Set();
h.forEach(x => {
if (n >= BRAIN.learning && x.sets.some(st => { const e = brainSetE1(st, bias).e1; return (e && e > maxE + 0.01) || (rb[st.kg] != null && st.reps > rb[st.kg]); })) days.add(x.d);
x.sets.forEach(st => { const e = brainSetE1(st, bias).e1; if (e) maxE = Math.max(maxE, e); rb[st.kg] = Math.max(rb[st.kg] || 0, st.reps); }); n++;
});
out[id] = days;
});
return (C.prDays = out);
}
const BRAIN_DROPS_MAX = 3;   // drops after one set (Nit: 35 > 27.5 > 22.5 > 17.5)
function brainDropPlan(sess) {
brainCacheOk(); const C = BRAIN_CACHE.day, k0 = "dp:" + sess.id + ":" + (sess.items || []).map(x => x.ex).join(","); if (C[k0]) return C[k0];
const D = brainDay(sess.d), ph = brainPhase(sess.d), weak = brainProfile().weak || [], hold = brainProfile().hold || [];
let out = [];
if (!D.deload && !D.ramp && !D.flag.on && ph.mode !== "cut") {   // T44.4: never on a cut, a deload, a comeback or a bad day
const ok = (sess.items || []).map((it, i) => {
const ex = getEx(it.ex); if (!ex || it.light) return null;
const r = it.r || ex.r, band = bandOf(r[0], r[1]);
if (band === "HEAVY" || !["machine", "cable", "db"].includes(ex.eq) || ex.m === "Neck" || hold.includes(ex.m) || ex.t) return null;   // T39.1, T44.5
if (!brainHist(it.ex, sess.id).length) return null;   // the very first time you do it, find the weight first (T31)
return { i, pri: weak.includes(ex.m) ? 0 : 1 };
}).filter(Boolean);
out = ok.filter(x => x.pri === 0).concat(ok.filter(x => x.pri === 1)).slice(0, 3).map(x => x.i).sort((a, b) => a - b);   // T44.3, T44.5: weak points first, 3 at most
}
return (C[k0] = out);
}
const brainSetCounts = x => !x.w && isHard(x.rir, false);
const brainStreakNeed = () => Math.max(1, brainProfile().trainDays - 1);
const BRAIN_MIN = { HEAVY: 3.5, MAIN: 2.5, SMALL: 1.75 };
function brainTrump(items, minutes, weak) {
const W = weak || ["Quads", "Hamstrings", "Calves", "Biceps", "Triceps"];
const info = it => { const ex = getEx(it.ex) || { m: "", r: [8, 12] }, r = it.r || ex.r; return { m: ex.m, band: bandOf(r[0], r[1]) }; };
const ranked = items.map(it => { const f = info(it); return { it, f, s: (W.includes(f.m) ? 2 : 1) / BRAIN_MIN[f.band] }; }).sort((a, b) => b.s - a.s);
const first = ranked.find(x => x.f.band === "HEAVY" && W.includes(x.f.m)) || ranked.find(x => x.f.band === "HEAVY") || ranked[0];
const out = []; let t = 3 + 1.5;   // back fix 3 min, one warm-up
const add = (x, sets) => { const cost = sets * BRAIN_MIN[x.f.band] * (out.length % 2 ? .6 : 1) + 1; if (t + cost > minutes) return; t += cost;
out.push(Object.assign({}, x.it, { sets, n: sets, ss: out.length ? "T" + Math.ceil(out.length / 2) : undefined, trump: 1, last: out.length ? "drop" : undefined })); };
if (first) add(first, 2);
ranked.filter(x => x !== first).forEach(x => add(x, 1));
return { items: out, minutes: Math.round(t) };
}
const APP_VERSION = "15.73";
const DEMO = /[?&]demo=1/.test(location.search); // hidden test switch ?demo=1 in the address: example weeks instead of his log
const pad2 = n => String(n).padStart(2, "0");
const dstr = dt => dt.getFullYear() + "-" + pad2(dt.getMonth() + 1) + "-" + pad2(dt.getDate());
const today = () => dstr(new Date());
const addDays = (d, n) => {
const t = new Date(d + "T12:00:00");
t.setDate(t.getDate() + n);
return dstr(t);
};
const dow = d => new Date(d + "T12:00:00").getDay();
const daysBetween = (a, b) => Math.round((Date.parse(b + "T12:00:00") - Date.parse(a + "T12:00:00")) / 864e5);
const dayNum = d => Math.round(Date.parse(d + "T00:00:00Z") / 864e5);
let lastUidTime = 0,
lastUidCount = 0;
const uid = () => {
const t = Date.now();
if (t === lastUidTime) lastUidCount++;
else {
lastUidTime = t;
lastUidCount = 0;
}
return (
t.toString(36).padStart(9, "0") + lastUidCount.toString(36).padStart(3, "0") + Math.random().toString(36).slice(2, 7).padEnd(5, "0")
);
};
const tzOff = () => {
const o = -new Date().getTimezoneOffset(),
a = Math.abs(o);
return (o < 0 ? "-" : "+") + pad2(Math.floor(a / 60)) + ":" + pad2(a % 60);
};
const clone = o => JSON.parse(JSON.stringify(o));
const esc = s =>
String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
let idb = null;
const KV = {};
function idbOpen() {
return new Promise((res, rej) => {
const r = indexedDB.open("nitfit", 1);
r.onupgradeneeded = () => {
const db = r.result;
db.createObjectStore("events", { keyPath: "id" });
db.createObjectStore("kv");
db.createObjectStore("media");
};
r.onsuccess = () => res(r.result);
r.onerror = () => rej(r.error);
});
}
function idbDo(store, mode, fn) {
return new Promise((res, rej) => {
const t = idb.transaction(store, mode),
rq = fn(t.objectStore(store));
t.oncomplete = () => res(rq ? rq.result : undefined);
t.onerror = () => rej(t.error);
t.onabort = () => rej(t.error || new Error("Storage stopped"));
});
}
function kvSet(k, v) {
KV[k] = v;
return idbDo("kv", "readwrite", s => {
s.put(v, k);
}).catch(storageFail);
}
async function kvLoad() {
const keys = await idbDo("kv", "readonly", s => s.getAllKeys()),
vals = await idbDo("kv", "readonly", s => s.getAll());
keys.forEach((k, i) => (KV[k] = vals[i]));
}
let storageBroken = "";
function storageFail(e) {
storageBroken =
e && e.name === "QuotaExceededError"
? "Your phone is out of space. Free some space now."
: "Could not save to the phone. Close NitFit and open it again.";
render();
}
const DEFAULT_SETTINGS = {
theme: "dark",
vol: 0.6,
restOn: true,
smart: true,
warmAuto: false,
propagate: true,
rirTrack: true,
ssScroll: true,
autoNext: true,
keepAlive: true,
showClock: true,
dashHide: [],
};
let EV = [];
const eventIds = new Set();
let S = null;
function freshState() {
return {
sessions: {},
sets: {},
bySession: {},
byEx: {},
weights: {},
waists: {},
measures: {},
settings: clone(DEFAULT_SETTINGS),
program: {},
exo: {},
fixDone: {},
};
}
const evSort = (a, b) => (a.ts < b.ts ? -1 : a.ts > b.ts ? 1 : a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
function rebuild() {
EV.sort(evSort);
S = freshState();
if (DEMO) return demoFill(); // ?demo=1: example weeks instead of the log. The log itself is not touched
const dead = new Set();
for (const e of EV) if (e.type === "entity.deleted" && e.p) dead.add(e.p.ref);
for (const e of EV) if (!dead.has(e.id)) applyEvent(e);
}
function removeRef(id) {
const st = S.sets[id];
if (st) {
delete S.sets[id];
const a = S.bySession[st.sessionId],
b = S.byEx[st.exId];
if (a) a.splice(a.indexOf(id), 1);
if (b) b.splice(b.indexOf(id), 1);
return;
}
if (S.sessions[id]) {
delete S.sessions[id];
return;
}
for (const k of ["weights", "waists", "measures"])
for (const d in S[k])
if (S[k][d].id === id) {
delete S[k][d];
return;
}
}
function applyEvent(e) {
const p = e.p || {};
switch (e.type) {
case "session.started":
if (!p.v2) break;
S.sessions[e.id] = {
id: e.id,
d: e.d,
startTs: e.ts,
endTs: null,
dayKey: p.dayKey,
name: dayShort(p.name),
full: p.name || "",
items: p.items || [],
seed: p.src === "seed",
}; // seed: from the year of history, not logged by him
S.bySession[e.id] = S.bySession[e.id] || [];
break;
case "session.edited":
if (S.sessions[p.sessionId]) S.sessions[p.sessionId].items = p.items;
break;
case "session.finished":
if (S.sessions[p.sessionId]) S.sessions[p.sessionId].endTs = p.endTs || e.ts;
break;
case "set.logged":
if (!S.sessions[p.sessionId]) break;
S.sets[e.id] = {
id: e.id,
d: e.d,
ts: e.ts,
sessionId: p.sessionId,
exId: p.exId,
idx: p.idx,
kg: p.kg || 0,
reps: p.reps,
p: p.p || 0,
note: p.note || "",
rir: p.rir == null ? null : p.rir,
w: !!p.w,
q: p.q || "clean",
tKg: p.tKg,
tReps: p.tReps,
tRir: p.tRir,
};
(S.bySession[p.sessionId] = S.bySession[p.sessionId] || []).push(e.id);
(S.byEx[p.exId] = S.byEx[p.exId] || []).push(e.id);
break;
case "set.q":
if (S.sets[p.ref]) S.sets[p.ref].q = p.q;
break;
case "set.rir":
if (S.sets[p.ref]) S.sets[p.ref].rir = p.rir;
break;
case "set.note":
if (S.sets[p.ref]) S.sets[p.ref].note = p.note || "";
break;
case "set.edited":
if (S.sets[p.ref]) {
if (p.p != null) S.sets[p.ref].p = p.p;
if (p.kg != null) S.sets[p.ref].kg = p.kg;
if (p.reps != null) S.sets[p.ref].reps = p.reps;
}
break;
case "entity.deleted":
removeRef(p.ref);
break;
case "weight.logged":
S.weights[e.d] = { id: e.id, d: e.d, kg: p.kg, bf: p.bf == null ? null : p.bf };
break;
case "waist.logged":
S.waists[e.d] = { id: e.id, d: e.d, inch: p.inch };
break;
case "measure.logged":
S.measures[e.d] = Object.assign({ id: e.id, d: e.d }, p);
break;
case "settings.upserted":
Object.assign(S.settings, p);
break;
case "program.upserted":
if (p.dayKey && p.items) S.program[p.dayKey] = p.items;
if (p.dayKey && p.reset) delete S.program[p.dayKey];
break;
case "exercise.upserted":
S.exo[p.exId] = Object.assign(S.exo[p.exId] || {}, p);
break;
case "fix.done":
S.fixDone[p.sessionId] = p.done || [];
break;
}
}
function addEvent(type, p, d) {
const e = { id: uid(), ts: new Date().toISOString(), tz: tzOff(), d: d || today(), type, v: 1, dev: KV.dev, p };
EV.push(e);
eventIds.add(e.id);
applyEvent(e);
idbDo("events", "readwrite", s => {
s.put(e);
}).catch(storageFail);
markDirty(e.d.slice(0, 7));
syncSoon();
return e;
}
const dirtySeq = {};
function markDirty(m) {
dirtySeq[m] = (dirtySeq[m] || 0) + 1;
const a = KV.dirty || [];
if (!a.includes(m)) {
a.push(m);
kvSet("dirty", a);
}
}
const getEx = id => {
const b = EXMAP[id],
o = S.exo[id];
return b || o
? Object.assign(
{ id, n: id, m: "Other", eq: "machine", kind: "i", r: [10, 15], rest: 90, step: 2.5, cue: "" },
b,
o && o.custom ? o : {}
)
: null;
};
const allExercises = () =>
EXERCISES.map(e => getEx(e.id)).concat(
Object.values(S.exo)
.filter(o => o.custom && !EXMAP[o.exId])
.map(o => getEx(o.exId))
);
function histFor(exId, skipSid) {
const by = {},
ts = x => S.sessions[x.sid].startTs || "";
for (const id of S.byEx[exId] || []) {
const st = S.sets[id];
if (!st || st.w || st.sessionId === skipSid || !S.sessions[st.sessionId]) continue;
(by[st.sessionId] = by[st.sessionId] || []).push(st);
}
return Object.keys(by)
.map(sid => ({ sid, d: S.sessions[sid].d, seed: !!S.sessions[sid].seed, sets: by[sid].sort((a, b) => a.idx - b.idx) }))
.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : ts(a) < ts(b) ? -1 : ts(a) > ts(b) ? 1 : a.sid < b.sid ? -1 : 1)); // two workouts on one day stand in the order they were done
}
const sessionSets = sid => (S.bySession[sid] || []).map(id => S.sets[id]).filter(x => x && !x.w);
const sessionAllSets = sid => (S.bySession[sid] || []).map(id => S.sets[id]).filter(Boolean);
const sessionsSorted = () =>
Object.values(S.sessions).sort((a, b) =>
a.d < b.d ? -1 : a.d > b.d ? 1 : a.startTs < b.startTs ? -1 : a.startTs > b.startTs ? 1 : a.id < b.id ? -1 : 1
);
function activeSession() {
const open = sessionsSorted().filter(s => !s.endTs);
if (!open.length) return null;
const s = open[open.length - 1];
return Date.now() - Date.parse(s.startTs) < 18 * 3600e3 ? s : null;
}
const weightList = () => Object.values(S.weights).sort((a, b) => (a.d < b.d ? -1 : 1));
function programWeek(d) {
return brainWeek(d);
}
function setsFor(item, d) {
if (item.fixed) return item.sets;
const w = programWeek(d);
return w <= 4 ? item.sets : item.p5 || item.sets;
} // week 1 is full sets at 2 to 3 reps left (T14), not 2 sets
function planFor(dayKey) {
return S.program[dayKey] || (DAYS[dayKey] ? DAYS[dayKey].items : []);
}
const GITHUB_API = "https://api.github.com/repos/";
const repoName = () => KV.repo || "nitpaudel/nitfit-data";
const githubHeaders = () => ({ Authorization: "Bearer " + KV.token, Accept: "application/vnd.github+json" });
const toB64 = s => {
const b = new TextEncoder().encode(s);
let x = "";
for (let i = 0; i < b.length; i += 0x8000) x += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
return btoa(x);
};
const fromB64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, "")), c => c.charCodeAt(0)));
const githubError = r =>
Object.assign(
new Error(
r.status === 401
? "Your key stopped working. Paste a new one in Settings."
: r.status === 403
? "GitHub said no. The key needs Contents: Read and write on nitfit-data."
: r.status === 404
? "Can't find nitfit-data. Check the key was given access to it."
: "GitHub error " + r.status
),
{ status: r.status }
);
async function githubGet(path) {
const r = await fetch(GITHUB_API + repoName() + "/contents/" + path, { headers: githubHeaders(), cache: "no-store" });
if (r.status === 404) return null;
if (!r.ok) throw githubError(r);
const j = await r.json();
if (Array.isArray(j)) return { list: j };
if (j.size > 0 && !j.content) throw new Error("A data file got too big to read. Tell Claude.");
return { text: j.content ? fromB64(j.content) : "", sha: j.sha };
}
async function githubPut(path, text, sha, message) {
const body = { message, content: toB64(text) };
if (sha) body.sha = sha;
const r = await fetch(GITHUB_API + repoName() + "/contents/" + path, {
method: "PUT",
headers: Object.assign({ "Content-Type": "application/json" }, githubHeaders()),
body: JSON.stringify(body),
});
if (!r.ok) throw githubError(r);
}
const wait = ms => new Promise(r => setTimeout(r, ms));
const monthPath = m => "log/" + m.slice(0, 4) + "/" + m + ".jsonl";
let syncing = false,
syncAgain = false,
syncTimer = null,
syncPulled = 0;
function syncSoon() {
if (!KV.token) return;
clearTimeout(syncTimer);
syncTimer = setTimeout(() => syncNow(), 4000);
}
async function syncMonth(m) {
for (let attempt = 0; ; attempt++) {
const f = await githubGet(monthPath(m)),
remote = [],
keep = [];
for (const line of (f ? f.text : "").split("\n")) {
if (!line.trim()) continue;
try {
const o = JSON.parse(line);
if (o && o.id) remote.push(o);
else keep.push(line);
} catch (_) {
keep.push(line);
}
}
const fresh = remote.filter(o => !eventIds.has(o.id));
if (fresh.length) {
await idbDo("events", "readwrite", s => {
fresh.forEach(o => s.put(o));
});
fresh.forEach(o => {
EV.push(o);
eventIds.add(o.id);
});
syncPulled += fresh.length;
}
const rid = new Set(remote.map(o => o.id)),
mine = EV.filter(e => e.d && e.d.slice(0, 7) === m && !rid.has(e.id) && !(e.p && e.p.src === "seed")); // the year of history made on the phone never goes to the backup
if (!mine.length) return;
const merged = remote.concat(mine).sort(evSort),
mid = new Set(merged.map(o => o.id));
if (merged.length < remote.length || remote.some(o => !mid.has(o.id)))
throw new Error("Safety stop: saving would have removed data. Nothing was changed. Tell Claude.");
try {
await githubPut(
monthPath(m),
keep.concat(merged.map(o => JSON.stringify(o))).join("\n") + "\n",
f && f.sha,
"nitfit: " + m + " +" + mine.length
);
return;
} catch (e) {
if ((e.status === 409 || e.status === 422) && attempt < 5) {
await wait(400 * (attempt + 1));
continue;
}
throw e;
}
}
}
async function listMonths() {
const out = [],
top = await githubGet("log");
if (!top || !top.list) return out;
for (const y of top.list.filter(x => x.type === "dir")) {
const l = await githubGet("log/" + y.name);
if (l && l.list)
l.list.forEach(x => {
const m = /^(\d{4}-\d{2})\.jsonl$/.exec(x.name);
if (m) out.push(m[1]);
});
}
return out;
}
const buildExport = () => ({ app: "NitFit", schema: 1, exported: new Date().toISOString(), events: EV.slice().sort(evSort) });
async function monthlyBackup() {
const m = today().slice(0, 7);
if (KV.backupMonth === m || !EV.length) return;
const path = "backup/export-" + m + ".json";
const ex = buildExport();
ex.events = ex.events.filter(e => !(e.p && e.p.src === "seed"));
if (!(await githubGet(path))) await githubPut(path, JSON.stringify(ex), null, "nitfit: monthly backup " + m);
await kvSet("backupMonth", m);
}
async function syncNow(full) {
if (!KV.token) return false;
if (syncing) {
syncAgain = true;
return false;
}
syncing = true;
syncPulled = 0;
syncPaint();
let okAll = true;
try {
const t = today(),
months = new Set((KV.dirty || []).concat([t.slice(0, 7), addDays(t, -31).slice(0, 7)]));
if (full) (await listMonths()).forEach(m => months.add(m));
for (const m of Array.from(months).sort()) {
const seq = dirtySeq[m] || 0;
await syncMonth(m);
if ((dirtySeq[m] || 0) === seq)
await kvSet(
"dirty",
(KV.dirty || []).filter(x => x !== m)
);
else syncAgain = true;
}
await kvSet("lastSync", Date.now());
await kvSet("syncErr", "");
try {
await monthlyBackup();
} catch (_) {}
} catch (e) {
okAll = false;
await kvSet(
"syncErr",
navigator.onLine === false || e instanceof TypeError
? "Offline. It will save when you are back online."
: e.message || "Could not reach GitHub."
);
}
syncing = false;
if (syncPulled) {
rebuild();
render();
}
syncPaint();
if (syncAgain) {
syncAgain = false;
setTimeout(() => syncNow(), 300);
}
return okAll;
}
async function connectKey(token) {
token = (token || "").trim();
if (!token) throw new Error("Paste the key first.");
const r = await fetch(GITHUB_API + repoName(), {
headers: { Authorization: "Bearer " + token, Accept: "application/vnd.github+json" },
cache: "no-store",
});
if (r.status === 401) throw new Error("That key did not work. Copy it again from GitHub.");
if (r.status === 404)
throw new Error("The key can't see nitfit-data. When you make the key, pick Only select repositories, then nitfit-data.");
if (!r.ok) throw new Error("GitHub said " + r.status + ". Try again.");
const info = await r.json();
if (!info.private) throw new Error("nitfit-data is public. Make it private first.");
await kvSet("token", token);
EV.forEach(e => {
if (e.d) markDirty(e.d.slice(0, 7));
});
const ok = await syncNow(true);
if (!ok) {
const msg = KV.syncErr;
if (/Contents|said no/.test(msg)) {
await kvSet("token", "");
}
throw new Error(msg);
}
}
function syncStatus() {
if (storageBroken) return { c: "red", t: storageBroken };
if (!KV.token) return { c: "red", t: "Not backed up" };
if (KV.syncErr) return { c: /Offline/.test(KV.syncErr) ? "amber" : "red", t: KV.syncErr };
if (syncing) return { c: "amber", t: "Saving..." };
if ((KV.dirty || []).length) return { c: "amber", t: "Waiting to save" };
if (!KV.lastSync) return { c: "amber", t: "Not saved yet" };
const s = Math.round((Date.now() - KV.lastSync) / 1000);
return {
c: s > 86400 ? "red" : "green",
t:
"Saved " +
(s < 60
? "just now"
: s < 3600
? Math.round(s / 60) + " min ago"
: s < 86400
? Math.round(s / 3600) + " h ago"
: Math.round(s / 86400) + " days ago"),
};
}
async function importExport(obj) {
if (!obj || !Array.isArray(obj.events)) throw new Error("That is not a NitFit backup file.");
const fresh = obj.events.filter(o => o && o.id && o.type && !eventIds.has(o.id));
if (fresh.length) {
await idbDo("events", "readwrite", s => {
fresh.forEach(o => s.put(o));
});
fresh.forEach(o => {
EV.push(o);
eventIds.add(o.id);
if (o.d) markDirty(o.d.slice(0, 7));
});
rebuild();
syncSoon();
}
return fresh.length;
}
ACT.backup = () => {
const st = syncStatus();
let h =
'<div class="kv"><span>Status</span><b>' +
esc(st.t) +
'</b></div><div class="kv"><span>Private repo</span><b>' +
esc(repoName()) +
"</b></div>";
if (KV.token)
h +=
'<button class="big" style="margin-top:14px" data-a="syncNow">Back up now</button><button class="big soft" style="margin-top:10px" data-a="newKey">Change key</button>';
else h += keySteps();
openSheet("Backup", "Saves to GitHub automatically", h, { name: "backup" });
};
function keySteps() {
return (
'<ol class="ol" style="margin-top:12px"><li>Open <a href="https://github.com/settings/personal-access-tokens/new" target="_blank">github.com/settings/personal-access-tokens/new</a></li><li>Name: <b>NitFit backup</b>. Expiration: <b>No expiration</b>.</li><li>Repository access: <b>Only select repositories</b>, then <b>nitfit-data</b>.</li><li>Permissions: <b>Contents</b>, set to <b>Read and write</b>. Tap <b>Generate token</b> and copy it.</li></ol>' +
'<input class="field" id="keyIn" placeholder="Paste the key here" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="big" style="margin-top:10px" data-a="connect">Connect</button><p class="hint" id="keyErr"></p>'
);
}
ACT.newKey = () => openSheet("Change key", "", keySteps());
ACT.connect = async el => {
const err = $("#keyErr");
el.textContent = "Connecting...";
err.textContent = "";
try {
await connectKey($("#keyIn").value);
toast("Backed up");
closeSheet();
render();
} catch (e) {
err.textContent = e.message;
err.classList.add("err");
el.textContent = "Connect";
}
};
ACT.syncNow = async () => {
toast("Backing up...");
const ok = await syncNow(true);
toast(ok ? "Backed up" : KV.syncErr || "Could not back up");
if (openSheetName === "backup") ACT.backup();
};
function syncPaint() {}
ACT.exportFile = () => {
const blob = new Blob([JSON.stringify(buildExport())], { type: "application/json" }),
a = document.createElement("a");
a.href = URL.createObjectURL(blob);
a.download = "nitfit-" + today() + ".json";
document.body.appendChild(a);
a.click();
a.remove();
};
ACT.importFile = () => $("#importIn").click();
async function wipeOnce() {
if (KV.wipe1528) return;
const old = await idbDo("events", "readonly", s => s.getAll());
const drop = ["token", "dirty", "lastSync", "syncErr", "backupMonth"];
await idbDo("kv", "readwrite", s => {
drop.forEach(k => s.delete(k));
if (old.length) s.put({ at: new Date().toISOString(), events: old }, "wipedEvents-1528");
});
drop.forEach(k => {
delete KV[k];
});
await idbDo("events", "readwrite", s => {
s.clear();
});
try {
Object.keys(localStorage)
.filter(k => k.startsWith("nitfit:"))
.forEach(k => localStorage.removeItem(k));
} catch (_) {}
await idbDo("kv", "readwrite", s => {
s.put(Date.now(), "wipe1528");
});
KV.wipe1528 = Date.now();
}
const SEED_WEIGHTS = {
squat: [40, 65],
leg_press: [80, 140],
bulgarian: [8, 14],
leg_ext: [30, 50],
leg_curl: [25, 42.5],
calf_standing: [40, 70],
good_morning: [20, 35],
neck_flex: [2.5, 7.5],
neck_side: [2.5, 5],
inc_smith_press: [30, 50],
flat_db_press: [14, 24],
cable_fly_low: [7.5, 15],
preacher_curl: [8, 14],
tri_overhead: [12.5, 25],
incline_curl: [6, 12],
tri_pushdown: [15, 30],
face_pull: [12.5, 25],
pullup: [8, 12],
pulldown: [40, 60],
rope_pullover: [15, 27.5],
cable_ohp_1arm: [7.5, 15],
chest_sup_row: [14, 24],
cable_lat_raise: [2.5, 7.5],
rev_pec_deck: [20, 40],
y_raise: [2, 6],
reverse_curl: [6, 10],
rdl: [40, 70],
hip_thrust: [40, 80],
leg_press_high: [80, 140],
abductor: [30, 55],
calf_seated: [20, 40],
inc_db_press: [16, 26],
mach_inc_press: [30, 50],
mach_inc_fly: [25, 45],
db_curl: [8, 14],
skullcrusher: [8, 14],
rope_hammer: [12.5, 22.5],
rope_pushdown: [15, 27.5],
cable_row: [35, 55],
db_lat_raise: [4, 10],
bb_ohp: [25, 32.5],
cable_curl: [12.5, 22.5],
};
async function seedHistory() {
if (KV.seed1529) return;
{
await idbDo("kv", "readwrite", s => {
s.put("skipped", "seed1529");
});
KV.seed1529 = "skipped";
return;
}
const T = today(),
all = await idbDo("events", "readonly", s => s.getAll());
if (all.some(e => e.type === "session.started" && e.d < T)) {
await idbDo("kv", "readwrite", s => {
s.put("skipped", "seed1529");
});
KV.seed1529 = "skipped";
return;
}
let a = 20261221;
const R = () => {
a = (a + 0x6d2b79f5) >>> 0;
let t = a;
t = Math.imul(t ^ (t >>> 15), t | 1);
t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const out = [];
let n = 0;
const nid = () => "sd" + (n++).toString(36).padStart(6, "0") + "x";
const tz = tzOff(),
ev = (type, d, at, p) => {
const e = { id: nid(), ts: at.toISOString(), tz, d, type, v: 1, dev: KV.dev, p: Object.assign(p, { src: "seed" }) };
out.push(e);
return e;
};
const at = (d, h, m) => {
const q = d.split("-").map(Number);
return new Date(q[0], q[1] - 1, q[2], h, m, Math.floor(R() * 60));
};
const N = 364,
start = addDays(T, -N),
brk = [
[96, 104],
[231, 237],
]; // a week off in spring (sick), six days in winter
for (let i = 0; i < N; i++) {
const d = addDays(start, i),
p = i / (N - 1),
off = brk.some(([x, y]) => i >= x && i <= y);
if (R() < (off ? 0.45 : 0.86)) {
const kg = 58 + 3 * Math.pow(p, 0.9) + Math.sin(i / 9) * 0.25 + (R() - 0.5) * 0.6 - (off ? 0.4 : 0);
ev("weight.logged", d, at(d, 6, 20 + Math.floor(R() * 50)), { kg: Math.round(kg * 10) / 10 });
}
const dk = DAYMAP[dow(d)];
const last = i >= N - 3; // the last few days are always trained, so this week reads as real
if (!dk || off || (!last && R() < 0.07)) continue;
const day = last ? 0.5 + R() * 0.5 : R(),
short = day < 0.1,
low = day < 0.28,
easy = day > 0.9;
const items = DAYS[dk].items.map(it => Object.assign({}, it, { n: it.p5 && p > 0.55 ? it.p5 : it.sets }));
const evening = R() < 0.06,
t0 = at(d, evening ? 18 : 7 + Math.floor(R() * 2), Math.floor(R() * 50));
const ses = ev("session.started", d, t0, { v2: 1, dayKey: dk, name: dayFull(dk), items: items.map(it => Object.assign({}, it)) });
let t = t0.getTime() + (5 + R() * 5) * 60000,
done = 0;
const stopAt = short ? 2 + Math.floor(R() * 3) : 99;
items.forEach((it, ii) => {
if (ii >= stopAt || R() < (low ? 0.2 : 0.07)) return; // a skipped exercise, or a short day
const ex = EXMAP[it.ex] || {},
r = it.r || ex.r || [8, 12],
kgR = SEED_WEIGHTS[it.ex] || [20, 30],
bw = ex.eq === "bw";
const c = Math.pow(p, 0.75) + (R() - 0.5) * 0.03,
tgt = kgR[0] + (kgR[1] - kgR[0]) * Math.max(0, Math.min(1, c));
const step = ex.eq === "db" ? 2 : 2.5;
let kg = bw ? 0 : Math.max(step, Math.floor(tgt / step) * step),
base = bw ? Math.round(tgt) : r[0] + Math.round(((tgt - kg) / step) * (r[1] - r[0]));
if (low) base -= 1 + Math.floor(R() * 2);
if (!bw && low && R() < 0.25 && kg > step) {
kg -= step;
base += 2;
} // a light day
if (easy) base += 1;
let sets = it.n - (R() < (low ? 0.45 : 0.2) ? 1 : 0) - (low && R() < 0.15 ? 1 : 0) + (R() < 0.05 ? 1 : 0);
sets = Math.max(1, sets);
const rest = (ex.rest || 90) * 1000;
for (let k = 0; k < sets; k++) {
let reps = base - Math.floor(k * 0.7) + (R() < 0.25 ? (R() < 0.5 ? -1 : 1) : 0);
reps = bw ? Math.max(3, reps) : Math.max(Math.max(1, r[0] - 2), Math.min(r[1] + 1, reps));
let rir = Math.round(3 - k * 0.8 + (R() - 0.5) * 1.6 + (low ? -0.6 : 0) + (easy ? 1.2 : 0));
if (R() < 0.04) rir = 5 + Math.floor(R() * 2);
rir = Math.max(0, Math.min(6, rir));
t += rest * 0.7 + (30 + R() * 25) * 1000;
ev("set.logged", d, new Date(t), {
sessionId: ses.id,
exId: it.ex,
item: ii,
idx: k,
kg,
reps,
p: 0,
note: "",
rir,
tKg: kg,
tReps: base,
tRir: 2,
q: "clean",
});
done++;
}
t += (60 + R() * 90) * 1000; // walking to the next machine
});
if (!done) {
out.splice(out.indexOf(ses), 1);
continue;
}
const end = new Date(t + (4 + R() * 5) * 60000);
ev("session.finished", d, end, { sessionId: ses.id, endTs: end.toISOString() });
}
await idbDo("events", "readwrite", s => {
out.forEach(e => s.put(e));
});
await idbDo("kv", "readwrite", s => {
s.put(Date.now(), "seed1529");
});
KV.seed1529 = Date.now();
}
async function openLog() {
idb = await idbOpen();
await kvLoad();
await wipeOnce();
await seedHistory();
if (!KV.dev) await kvSet("dev", "d" + Math.random().toString(36).slice(2, 8));
EV = await idbDo("events", "readonly", s => s.getAll());
EV.forEach(e => eventIds.add(e.id));
rebuild();
if (!KV.plan3) switchToPlan3();
}
function switchToPlan3() {
Object.keys(S.program).forEach(k => addEvent("program.upserted", { dayKey: k, reset: true }));
Object.values(S.sessions)
.filter(x => x.d === today() && !x.endTs && !(S.bySession[x.id] || []).length && DAYS[x.dayKey])
.forEach(x =>
addEvent("session.edited", { sessionId: x.id, items: DAYS[x.dayKey].items.map(it => Object.assign({}, it, { n: it.sets })) }, x.d)
);
kvSet("plan3", Date.now());
}
let hapticSwitch = null,
lastHapticTap = 0;
function haptic() {
if (!setOn("vibe", true)) return;
try {
if (navigator.vibrate) return navigator.vibrate(8);
if (Date.now() - lastHapticTap < 250) return; // his tap has just played one
if (!hapticSwitch) {
hapticSwitch = document.createElement("label");
hapticSwitch.setAttribute("aria-hidden", "true");
hapticSwitch.style.cssText = "position:absolute;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none;overflow:hidden";
hapticSwitch.className = "hp0";
hapticSwitch.innerHTML = '<input type="checkbox" switch tabindex="-1">';
document.body.appendChild(hapticSwitch);
}
hapticSwitch.click();
} catch (_) {}
}
let audioContext = null,
wakeLock = null;
function ensureAudio() {
try {
if (!audioContext) audioContext = new (window.AudioContext || window.webkitAudioContext)();
if (audioContext.state === "suspended") audioContext.resume();
} catch (_) {}
}
async function wakeOn() {
try {
if ("wakeLock" in navigator && !wakeLock) wakeLock = await navigator.wakeLock.request("screen");
} catch (_) {}
}
function wakeOff() {
try {
if (wakeLock) wakeLock.release();
} catch (_) {}
wakeLock = null;
}
try {
if (navigator.audioSession) navigator.audioSession.type = "ambient";
} catch (_) {}
setInterval(() => {
try {
if (audioContext && audioContext.state === "running") audioContext.suspend();
} catch (_) {}
}, 2500);
try {
localStorage.removeItem("nitfit:rest");
} catch (_) {}
let audioUnlocked = false;
function unlockAudio() {
if (audioUnlocked) return;
audioUnlocked = true;
try {
if (navigator.audioSession) navigator.audioSession.type = "ambient";
} catch (_) {}
try {
ensureAudio();
if (!audioContext) return;
const b = audioContext.createBuffer(1, 1, 22050),
src = audioContext.createBufferSource();
src.buffer = b;
src.connect(audioContext.destination);
src.start(0);
} catch (_) {}
}
document.addEventListener("touchend", unlockAudio, { once: true, passive: true });
document.addEventListener("click", unlockAudio, { once: true });
function beep() {
try {
if (navigator.audioSession) navigator.audioSession.type = "ambient";
unlockAudio();
ensureAudio();
if (!audioContext) return;
const now = audioContext.currentTime,
vol = S.settings.vol == null ? 1 : S.settings.vol;
if (!vol) return;
[
[0, 1318.5],
[0.12, 1760],
[0.24, 2093],
].forEach(([dt, f]) => {
[1, 2].forEach(h => {
const o = audioContext.createOscillator(),
g = audioContext.createGain();
o.type = "sine";
o.frequency.value = f * h;
const pk = (h === 1 ? 0.55 : 0.12) * vol;
g.gain.setValueAtTime(0.0001, now + dt);
g.gain.exponentialRampToValueAtTime(pk, now + dt + 0.012);
g.gain.exponentialRampToValueAtTime(0.0001, now + dt + 0.55);
o.connect(g).connect(audioContext.destination);
o.start(now + dt);
o.stop(now + dt + 0.6);
});
});
} catch (_) {}
}
function countdownTone(go) {
if (!setOn("cdBeep", true)) return;
try {
ensureAudio();
if (!audioContext) return;
const vol = S.settings.vol == null ? 1 : S.settings.vol;
if (!vol) return;
const now = audioContext.currentTime,
f = go ? 1567.98 : 1046.5,
len = go ? 0.42 : 0.16;
[1, 2].forEach(h => {
const o = audioContext.createOscillator(),
g = audioContext.createGain();
o.type = "sine";
o.frequency.value = f * h;
g.gain.setValueAtTime(0.0001, now);
g.gain.exponentialRampToValueAtTime((h === 1 ? 0.5 : 0.08) * vol, now + 0.008);
g.gain.setValueAtTime((h === 1 ? 0.5 : 0.08) * vol, now + len * 0.45);
g.gain.exponentialRampToValueAtTime(0.0001, now + len);
o.connect(g).connect(audioContext.destination);
o.start(now);
o.stop(now + len + 0.02);
});
} catch (_) {}
}
const hapticsWork = "switch" in HTMLInputElement.prototype || /[?&]hp=1/.test(location.search);
function addHapticLabels(root) {
if (!root.querySelectorAll) return;
const L = root.matches && root.matches("[data-a]") ? [root] : [];
root.querySelectorAll("[data-a]").forEach(e => L.push(e));
L.forEach(e => {
const t = e.tagName;
if (
e.dataset.a === "n4wtype" ||
t === "INPUT" ||
t === "SELECT" ||
t === "TEXTAREA" ||
t === "LABEL" ||
t === "IMG" ||
e.namespaceURI !== "http://www.w3.org/1999/xhtml"
)
return;
const h = e.classList.contains("e6-c") ? e.firstElementChild || e : e,
c = h.lastElementChild;
if ((c && c.className === "hp") || h.querySelector(":scope > .hp")) return;
if (e.querySelector("input,textarea,select,[contenteditable]")) return; // a row he types in stays a row he types in
const l = document.createElement("label");
l.className = "hp";
l.setAttribute("aria-hidden", "true");
l.innerHTML = '<input type="checkbox" switch tabindex="-1">';
e.classList.add("hph");
h.insertBefore(l, (h !== e && h.querySelector(":scope > .e6-x")) || null);
}); // in edit mode the minus stays on top of its card's label
}
if (hapticsWork) {
const de = document.documentElement,
on = () => de.classList.toggle("hpoff", !!S && !setOn("vibe", true));
new MutationObserver(M => {
for (const m of M)
if (m.target.nodeType === 1 && m.target.className !== "hp") {
if (m.target.matches("[data-a]")) addHapticLabels(m.target);
for (const n of m.addedNodes)
if (n.nodeType === 1 && n.className !== "hp")
addHapticLabels(n.parentElement && n.parentElement.matches("[data-a]") ? n.parentElement : n);
}
}).observe(document.body, { childList: true, subtree: true });
addHapticLabels(document.body);
on();
{
const _t = ACT.setTog;
ACT.setTog = function () {
const r = _t.apply(this, arguments);
on();
return r;
};
}
{
const _r = render;
render = function () {
const r = _r.apply(this, arguments);
on();
return r;
};
}
window.addEventListener(
"click",
e => {
const t = e.target;
if (!t || !t.closest) return;
if (t.tagName === "INPUT" && t.parentNode && /^hp0?$/.test(t.parentNode.className)) {
e.stopImmediatePropagation();
return;
} // the switch itself: nothing else may hear it
if (t.className === "hp0") {
e.stopImmediatePropagation();
return;
}
if (t.className !== "hp") return;
let b = t.parentNode;
e.stopImmediatePropagation();
if (!b) return;
if (b.querySelector("[data-a]"))
for (const x of document.elementsFromPoint(e.clientX, e.clientY)) {
const q = x.closest("[data-a]");
if (q && q !== b && b.contains(q)) {
b = q;
break;
}
if (q === b && x.className !== "hp") break;
}
lastHapticTap = Date.now();
{
const r = b.getBoundingClientRect(),
X = e.clientX,
Y = e.clientY;
if (e.detail && (X < r.left - 2 || X > r.right + 2 || Y < r.top - 2 || Y > r.bottom + 2)) {
const q = document
.elementsFromPoint(X, Y)
.filter(x => x.className !== "hp")
.map(x => x.closest("[data-a]"))
.find(Boolean);
if (!q) return;
b = q;
}
}
setTimeout(() => {
if (b.isConnected)
b.dispatchEvent(
new MouseEvent("click", {
bubbles: true,
cancelable: true,
view: window,
detail: e.detail || 1,
clientX: e.clientX,
clientY: e.clientY,
screenX: e.screenX,
screenY: e.screenY,
})
);
}, 0);
},
true
);
}
let openSheetName = null;
function openSheet(title, sub, html, opts) {
opts = opts || {};
const sh = $("#sheet"),
body = $(".sbody", sh),
name = opts.name || title,
wasOpen = sh.classList.contains("on"),
goingBack = sheetGoingBack;
html = colorSheet(html);
document.body.classList.toggle("pzgray", name === "iwpause");
sh.classList.toggle("pz", name === "iwpause");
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
sh.style.transform = "";
$("#scrim").classList.add("on");
sh.classList.add("on");
if (opts.bottom) body.scrollTop = body.scrollHeight;
runRings(body);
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
sh.classList.toggle("stk", sheetStack.length > 0 && opts.name !== "sspick"); // the back arrow; Superset has none
sh.classList.toggle("mid", HALF_SHEETS.includes(name));
}
function closeSheet() {
$("#sheet").classList.remove("mid");
document.body.classList.remove("pzgray");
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
const PAGE_VIEWS = {};
function blurAll() {
const a = document.activeElement;
if (a && a !== document.body && a.blur && !(a.closest && a.closest("#sheet"))) a.blur();
}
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
m.classList.toggle("tseen", ok);
if (!ok) {
paneFill(m, TAB);
m.scrollTop = keep;
}
colorTheDay();
runRings(m); // a tab that was already there doesn't raise its bars again, like Apple's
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
function renderPage(keepScroll) {
if (PAGE && PAGE.kind === "log" && !activeSession()) {
PAGE = null;
pageStack = [];
} // the workout is over
renderCount++;
if (!PAGE && profileToReturnTo) {
const v = profileToReturnTo;
setTimeout(() => {
if (profileToReturnTo === v && !PAGE) profileToReturnTo = null;
}, 0);
}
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
drawMiniPlayer();
if (PAGE) {
bindPlainSwitch(pg);
runRings(pg);
watchScrollEdge(pg);
if (keepScroll) pg.scrollTop = y;
if (K === "log" && setOn("keepAlive")) wakeOn();
if (K === "n4weighin") {
PAGE.wv = null;
updateWeighInTop();
mountWeighIn();
}
if (K === "wsum") pg.scrollTop = 0;
if (K === "wlog" || K === "wsum") updateWorkoutNav();
} else if (!workoutFalling) pg.classList.remove("vup");
moveBarOutside();
requestAnimationFrame(layStacks);
runBarClock();
pauseHiddenSky();
}
const LOOK_ONLY_PAGES = /^n4(score|sets|ex|workouts|mon|scale|wgrp|m_\w+|b_\w+|h_.+)$|^w(log|sum)$/;
let homeStillSame = true;
const homeUnchanged = () => {
const ok = homeStillSame && paneIsFresh($("#main")) && $("#main").dataset.tab === TAB;
homeStillSame = true;
return ok;
};
function openPage(p) {
const from = PAGE,
pg = $("#page");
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
pg.scrollTop = 0;
const kept = PAGE && PAGE._dom;
if (kept) PAGE._dom = null;
if (usable) putPageBack(kept);
else {
if (kept) kept.h.remove();
renderPage();
}
if (!PAGE && !homeUnchanged()) {
const y = $("#main").scrollTop;
render();
$("#main").scrollTop = y;
}
if (!PAGE && profileToReturnTo) openProfile(profileToReturnTo); // back to the Profile sheet it was opened from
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
let ringTimer = 0;
function runRings(root) {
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
clearTimeout(ringTimer);
ringTimer = setTimeout(() => document.body.classList.remove("ringing"), 1050);
const wait = root && root.__slideAt ? Math.max(0, 380 - (Date.now() - root.__slideAt)) : 0;
if (wait) {
clearTimeout(ringTimer);
ringTimer = setTimeout(() => document.body.classList.remove("ringing"), 1050 + wait);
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
const KEPT_PAGES = /^n4(score|sets|ex|workouts|mon|scale|wgrp|steps|sleep|m_\w+|b_\w+|h_.+)$|^w(log|sum)$/;
const isKeptPage = p => !!(p && p._dom && p._dom.ev === EV.length && p._dom.gen === drawGeneration && p._dom.day === today());
function putPageAside(pg) {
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
return { h, y, ev: EV.length, gen: drawGeneration, day: today() };
}
function putPageBack(D) {
const pg = $("#page");
pg.textContent = "";
while (D.h.firstChild) pg.appendChild(D.h.firstChild);
D.h.remove();
pg.dataset.c = D.h.dataset.c;
watchScrollEdge(pg);
pauseHiddenSky();
}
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
ACT.tab = el => {
const t = el.dataset.tab;
if (editing) {
if (t === TAB) return editing.s.scrollTo({ top: 0, behavior: wantsNoMotion() ? "auto" : "smooth" });
ACT.e6done();
} // edit mode is open
tabScroll[TAB] = $("#main").scrollTop;
if (t === TAB) {
$("#main").scrollTo({ top: 0, behavior: "smooth" });
return;
}
const bs = tabButtons(),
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
};
if (el._glass) {
fade();
return;
}
if (to >= 0 && tabGlassInPlace()) {
tabGlass.run = true;
tabGlass.rid = (tabGlass.rid || 0) + 1;
tellTabGlass({ t: "fly", from: from >= 0 ? from : to, to, id: tabGlass.rid });
fade();
return;
}
placeTabPill();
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
let tallestHeight = window.innerHeight;
window.addEventListener("resize", () => {
tallestHeight = Math.max(tallestHeight, window.innerHeight);
});
function fixBottomGap() {
if (!isStandalone() || innerHeight > innerWidth * 3 || innerWidth > innerHeight) {
document.documentElement.style.setProperty("--vgap", "0px");
document.documentElement.classList.remove("gapfix");
return;
}
let pr = document.getElementById("vprobe");
if (!pr) {
pr = document.createElement("div");
pr.id = "vprobe";
pr.style.cssText = "position:absolute;left:-9px;top:0;width:1px;height:100vh;height:100lvh;visibility:hidden;pointer-events:none";
document.documentElement.appendChild(pr);
}
const vis = Math.min(innerHeight, document.documentElement.clientHeight || innerHeight);
const full = Math.max(screen.height, pr.getBoundingClientRect().height);
const g = Math.round(full - vis);
let gap = g > 10 && g < 80 ? g : 0;
const a = document.activeElement,
typing = a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA");
if (!gap && (typing || g >= 80) && fixBottomGap.last) gap = fixBottomGap.last;
if (gap) fixBottomGap.last = gap;
document.documentElement.style.setProperty("--vgap", gap + "px");
document.documentElement.classList.toggle("gapfix", gap > 0);
}
fixBottomGap();
addEventListener("resize", () => setTimeout(fixBottomGap, 60));
addEventListener("orientationchange", () => setTimeout(fixBottomGap, 300));
[50, 250, 700, 1500, 3000].forEach(t => setTimeout(fixBottomGap, t));
document.documentElement.classList.add("barwait");
setTimeout(() => {
fixBottomGap();
requestAnimationFrame(() => {
document.documentElement.classList.remove("barwait");
});
}, 320);
addEventListener("pageshow", () => {
fixBottomGap();
setTimeout(fixBottomGap, 300);
});
document.addEventListener("visibilitychange", () => {
if (document.visibilityState === "visible") {
fixBottomGap();
setTimeout(fixBottomGap, 300);
setTimeout(fixBottomGap, 1000);
}
});
if (window.visualViewport) visualViewport.addEventListener("resize", () => setTimeout(fixBottomGap, 60));
function healViewport(force) {
const a = document.activeElement;
if (a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA")) return;
window.scrollTo(0, 0);
if (!force && window.innerHeight >= tallestHeight - 4) return;
const els = [$("#main"), $("#page")],
ys = els.map(e => e.scrollTop);
els.forEach(e => {
e.style.display = "none";
});
void document.body.offsetHeight;
els.forEach((e, i) => {
e.style.display = "";
e.scrollTop = ys[i];
});
}
document.addEventListener("focusout", e => {
if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) {
setTimeout(healViewport, 150);
setTimeout(healViewport, 600);
}
});
if (window.visualViewport) visualViewport.addEventListener("resize", () => setTimeout(healViewport, 120));
document.addEventListener("visibilitychange", () => {
if (document.visibilityState === "visible") setTimeout(() => healViewport(true), 200);
});
let lastScrollY = 0,
scrollTravel = 0,
foldLockedUntil = 0;
function foldTabBar(on) {
if (document.body.classList.contains("tsmall") === on) return;
document.body.classList.toggle("tsmall", on);
foldLockedUntil = Date.now() + 280;
scrollTravel = 0;
}
function foldOnScroll(m) {
m.addEventListener(
"scroll",
() => {
if (m.id !== "main") return;
const y = m.scrollTop,
max = m.scrollHeight - m.clientHeight,
dy = y - lastScrollY;
lastScrollY = y;
if (y <= 0 || y >= max - 1) {
scrollTravel = 0;
if (y <= 0) foldTabBar(false);
return;
}
if (y < 40) {
scrollTravel = 0;
return foldTabBar(false);
}
if (Math.abs(dy) > 160) {
scrollTravel = 0;
return;
}
if (scrollTravel > 0 !== dy > 0 && Math.abs(dy) < 4) return;
scrollTravel = scrollTravel > 0 === dy > 0 ? scrollTravel + dy : dy;
if (Date.now() < foldLockedUntil) return;
if (scrollTravel > 36 && y > 100) foldTabBar(true);
else if (scrollTravel < -28) foldTabBar(false);
},
{ passive: true }
);
}
document.addEventListener("keydown", e => {
if (e.key !== "f" || !/dev/.test(location.search) || (e.target.closest && e.target.closest("input,textarea"))) return;
foldTabBar(!document.body.classList.contains("tsmall"));
});
(() => {
const vv = window.visualViewport;
if (!vv) return;
const fit = () => {
const sh = $("#sheet");
if (!sh) return;
const kb = Math.max(0, innerHeight - vv.height - vv.offsetTop);
const up = sh.classList.contains("mid") && kb > 80;
sh.style.bottom = up ? kb + "px" : "";
if (up) {
const h = Math.max(170, Math.min(innerHeight * 0.75 - kb, vv.height - 16)) + "px";
sh.style.setProperty("height", h, "important");
sh.style.setProperty("max-height", h, "important");
sh.__kb23 = 1;
} else if (sh.__kb23) {
sh.style.removeProperty("height");
sh.style.removeProperty("max-height");
sh.__kb23 = 0;
}
};
vv.addEventListener("resize", fit);
vv.addEventListener("scroll", fit);
})();
let tabDrag = null,
swallowTabClick = false,
pillX = null,
lensTimer = 0;
const tabButtons = () => $$("#tabs .tcap > button[data-tab]");
function movePill(b, jump) {
const pill = $("#tabs .pill");
if (!pill || !b) return;
if (jump) pill.style.transition = "none";
pill.style.setProperty("--x", b.offsetLeft + "px");
pill.style.width = b.offsetWidth + "px";
if (jump) {
pill.offsetWidth;
pill.style.transition = "";
}
}
function buildLens() {
const row = $("#tabs .lrow");
if (!row) return;
row.innerHTML = tabButtons()
.map(
b =>
'<span style="left:' +
b.offsetLeft +
"px;width:" +
b.offsetWidth +
"px;top:" +
b.offsetTop +
"px;height:" +
b.offsetHeight +
'px">' +
b.innerHTML +
"</span>"
)
.join("");
}
function placeLens(cx) {
const cap = $("#tabs .tcap"),
L = $("#tabs .lens"),
row = $("#tabs .lrow"),
b0 = tabButtons()[0];
if (!L || !b0) return;
const W = cap.offsetWidth,
H = cap.offsetHeight,
LW = Math.round(b0.offsetWidth * 1.16),
LH = Math.round(H * 1.22);
cx = Math.max(LW / 2 - 6, Math.min(W - LW / 2 + 6, cx));
const left = cx - LW / 2,
top = (H - LH) / 2;
L.style.width = LW + "px";
L.style.height = LH + "px";
L.style.top = top + "px";
L.style.transform = "translateX(" + left.toFixed(1) + "px)";
const T = $("#tabs");
T.style.setProperty("--lx", left.toFixed(1) + "px");
T.style.setProperty("--ly", top.toFixed(1) + "px");
if (T._lw !== LW || T._lh !== LH) {
T._lw = LW;
T._lh = LH;
T.style.setProperty("--lw", LW + "px");
T.style.setProperty("--lh", LH + "px");
T.style.setProperty(
"--lm",
'url("data:image/svg+xml,' +
encodeURIComponent(
"<svg xmlns='http://www.w3.org/2000/svg' width='" +
LW +
"' height='" +
LH +
"'><rect width='" +
LW +
"' height='" +
LH +
"' rx='" +
LH / 2 +
"' fill='black'/></svg>"
) +
'")'
);
tabButtons().forEach(b => {
b.style.setProperty("--ox", b.offsetLeft + "px");
b.style.setProperty("--oy", b.offsetTop + "px");
});
}
row.style.width = W + "px";
row.style.height = H + "px";
row.style.transformOrigin = cx.toFixed(1) + "px " + H / 2 + "px";
row.style.transform = "translate(" + (-left).toFixed(1) + "px," + (-top).toFixed(1) + "px) scale(1.12)";
}
function startGlass(on) {
$("#tabs").classList.toggle("held", on);
}
function placeTabPill(noAnim) {
const on = $("#tabs .tcap > button.on"),
pill = $("#tabs .pill");
if (!pill) return;
pill.style.opacity = on ? "" : 0;
if (!on) {
pillX = null;
return;
}
const c = on.offsetLeft + on.offsetWidth / 2,
moved = pillX != null && Math.abs(pillX - c) > 2;
pillX = c;
if (noAnim || !moved) return movePill(on, true);
pill.classList.remove("move");
void pill.offsetWidth;
pill.classList.add("move");
movePill(on);
}
function resetGlass() {
clearTimeout(lensTimer);
const t = $("#tabs"),
L = $("#tabs .lens");
if (t) t.classList.remove("held");
if (L) L.classList.remove("on", "glide");
}
function bindTabGlass() {
const cap = $("#tabs .tcap");
if (!cap || cap._glass) return;
cap._glass = 1;
lensEdgeMap();
placeTabPill(true);
initTabGlass();
const scale = () => cap.getBoundingClientRect().width / cap.offsetWidth;
const local = e => (e.clientX - cap.getBoundingClientRect().left) / scale();
const nearest = x => {
let best = null,
d = 1e9;
tabButtons().forEach(b => {
const k = Math.abs(b.offsetLeft + b.offsetWidth / 2 - x);
if (k < d) {
d = k;
best = b;
}
});
return best;
};
const hold = () => {
const D = tabDrag;
if (!D || D.held) return;
D.held = true;
clearTimeout(lensTimer);
try {
cap.setPointerCapture(D.id);
} catch (_) {}
buildLens();
const L = $("#tabs .lens");
L.classList.remove("glide");
placeLens(D.x);
startGlass(true);
L.classList.add("on");
D.hover = nearest(D.x);
haptic();
};
cap.addEventListener("pointerdown", e => {
tabDrag = { id: e.pointerId, x0: e.clientX, x: local(e), held: false, hover: null };
const D = tabDrag;
if (tabGlassInPlace()) {
D.gl = D.held = true;
try {
cap.setPointerCapture(D.id);
} catch (_) {}
const bs = tabButtons(),
on = bs.findIndex(b => b.classList.contains("on"));
tabGlass.run = true;
tabGlass.rid = (tabGlass.rid || 0) + 1;
tellTabGlass({ t: "down", x: D.x, from: on >= 0 ? tabGlass.centers[on] : D.x, on, id: tabGlass.rid });
D.hover = nearest(D.x);
haptic();
return;
}
D.t = setTimeout(hold, 170);
});
cap.addEventListener("pointermove", e => {
const D = tabDrag;
if (!D || D.id !== e.pointerId) return;
D.x = local(e);
if (D.gl) {
tellTabGlass({ t: "move", x: D.x });
const h = nearest(D.x);
if (h !== D.hover) {
if (Math.abs(e.clientX - D.x0) > 6) haptic();
D.hover = h;
}
e.preventDefault();
return;
}
if (!D.held && Math.abs(e.clientX - D.x0) > 6) {
clearTimeout(D.t);
hold();
}
if (!D.held) return;
placeLens(D.x);
const h = nearest(D.x);
if (h !== D.hover) {
haptic();
D.hover = h;
}
e.preventDefault();
});
const end = e => {
const D = tabDrag;
tabDrag = null;
if (!D) return;
clearTimeout(D.t);
if (!D.held) return;
swallowTabClick = true;
setTimeout(() => (swallowTabClick = false), 350);
const b = nearest(D.x),
L = $("#tabs .lens"),
c = b.offsetLeft + b.offsetWidth / 2;
if (D.gl) {
tellTabGlass({ t: "up", idx: tabButtons().indexOf(b) });
if (b.dataset.tab !== TAB && !(e && e.type === "pointercancel")) {
b._glass = 1;
try {
ACT.tab(b);
} catch (err) {
console.error(err);
}
b._glass = 0;
}
return;
}
const x0 = D.x,
t0 = performance.now(),
dur = 230;
const step = now => {
const k = Math.min(1, (now - t0) / dur),
e = 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);
placeLens(x0 + (c - x0) * e);
if (k < 1 && $("#tabs").classList.contains("held")) requestAnimationFrame(step);
};
requestAnimationFrame(step);
lensTimer = setTimeout(() => {
movePill(b, true);
resetGlass();
if (b.dataset.tab !== TAB) {
pillX = c;
try {
ACT.tab(b);
} catch (err) {
console.error(err);
}
}
}, 240);
};
cap.addEventListener("pointerup", end);
cap.addEventListener("pointercancel", end);
addEventListener(
"pointerup",
() =>
setTimeout(() => {
if (!tabDrag) resetGlass();
}, 400),
true
);
document.addEventListener("visibilitychange", () => {
tabDrag = null;
resetGlass();
if (tabGlass.run) {
tabGlass.run = false;
tellTabGlass({ t: "stop" });
$("#tabs").classList.remove("lgon");
placeTabPill(true);
}
});
cap.addEventListener(
"click",
e => {
if (swallowTabClick) {
e.stopPropagation();
e.preventDefault();
swallowTabClick = false;
}
},
true
);
window.addEventListener("resize", () => {
buildLens();
placeTabPill(true);
});
}
function lensEdgeMap() {
const W = 160,
H = 100,
c = document.createElement("canvas");
c.width = W;
c.height = H;
const x = c.getContext("2d"),
img = x.createImageData(W, H),
d = img.data,
r = H / 2;
for (let j = 0; j < H; j++)
for (let i = 0; i < W; i++) {
const px = i + 0.5,
py = j + 0.5,
cx = Math.max(r, Math.min(W - r, px)),
dx = px - cx,
dy = py - r,
dist = Math.hypot(dx, dy) || 1;
const edge = Math.min(1, Math.max(0, 1 - (r - dist) / (r * 0.34))),
k = edge * edge * (3 - 2 * edge),
o = (j * W + i) * 4;
d[o] = 128 - (dx / dist) * k * 127;
d[o + 1] = 128 - (dy / dist) * k * 127;
d[o + 2] = 128;
d[o + 3] = 255;
}
x.putImageData(img, 0, 0);
const fe = document.getElementById("lgwImg");
if (fe) {
fe.setAttribute("href", c.toDataURL());
fe.setAttributeNS("http://www.w3.org/1999/xlink", "href", c.toDataURL());
}
}
(function glassPress() {
const SEL = ".head .ib";
let cur = null;
const off = () => {
if (cur) {
const c = cur;
cur = null;
setTimeout(() => c.classList.remove("pr"), 90);
}
};
document.addEventListener(
"pointerdown",
e => {
const b = e.target.closest && e.target.closest(SEL);
if (!b || b.disabled) return;
off();
cur = b;
b.classList.add("pr");
},
true
);
["pointerup", "pointercancel"].forEach(t => document.addEventListener(t, off, true));
document.addEventListener(
"pointermove",
e => {
if (cur && e.buttons && !cur.contains(document.elementFromPoint(e.clientX, e.clientY))) off();
},
true
);
})();
const tabGlass = { ok: false, ready: false, run: false, M: 16 };
function glassEngine(post) {
const VS =
"attribute vec2 a;varying vec2 vP;uniform vec2 uCan;void main(){vP=(a*.5+.5)*uCan;vP.y=uCan.y-vP.y;gl_Position=vec4(a,0.,1.);}";
const FS =
"precision highp float;varying vec2 vP;uniform sampler2D tA,tB;uniform vec2 uCan,uBar;uniform vec4 uLens,uTint,uPill;" +
"uniform float uM,uMag,uRef,uBand,uRim,uDpr,uSh,uPA,uCA,uCh;" +
"void main(){vec2 q=vP-vec2(uM);vec2 dl=q-uLens.xy;float hw=uLens.z,hh=uLens.w;" +
"float sx=max(abs(dl.x)-(hw-hh),0.);vec2 e=vec2(sx*sign(dl.x),dl.y);float le=length(e);float d=le-hh;vec2 n=e/max(le,1e-3);" +
"float ins=clamp(.5-d*uDpr,0.,1.);vec4 outc=texture2D(tA,vP/uCan);" +
"float t=clamp(-d/(hh*.55),0.,1.);float k=(1.-t);k=k*k;" +
"vec2 src=uLens.xy+dl/uMag-n*k*uRef;vec4 con=texture2D(tB,(src+vec2(uM))/uCan);" +
"if(uCh>0.){vec2 o=n*k*uRef*uCh;vec4 cr=texture2D(tB,(src-o+vec2(uM))/uCan);vec4 cb=texture2D(tB,(src+o+vec2(uM))/uCan);con=vec4(cr.r,con.g,cb.b,max(max(cr.a,con.a),cb.a));}con*=uCA;" +
"vec2 bc=uBar*.5;float bsx=max(abs(q.x-bc.x)-(bc.x-bc.y),0.);float bd=length(vec2(bsx,q.y-bc.y))-bc.y;" +
"vec4 col=uPill*uPA;vec4 tc=uTint*clamp(.5+bd*uDpr,0.,1.);col=tc+col*(1.-tc.a);col=con+col*(1.-con.a);" +
"float band=(1.-smoothstep(1.2,7.,-d))*smoothstep(0.,1.2,-d)*smoothstep(.45,.92,abs(n.y))*uBand;" +
"col=vec4(col.rgb*(1.-band),col.a+band*(1.-col.a));" +
"float rim=(1.-smoothstep(0.,1.6,-d))*(.28+.55*max(0.,dot(n,vec2(-.45,-.89)))+.3*max(0.,dot(n,vec2(.45,.89))))*uRim;" +
"col=vec4(vec3(rim)+col.rgb*(1.-rim),rim+col.a*(1.-rim));" +
"float ds=length(vec2(sx,dl.y-3.))-hh;float sh=(1.-ins)*exp(-max(ds,0.)/5.)*.22*uSh;" +
"vec4 bl=outc+vec4(0.,0.,0.,sh)*(1.-outc.a);gl_FragColor=col*ins+bl*(1.-ins);}";
let gl,
U,
cv,
D,
TA = [],
TR = [],
TB,
S = null,
raf = 0,
shown = false;
const now = () => performance.now();
const RAF = typeof requestAnimationFrame === "function" ? requestAnimationFrame.bind(self) : f => setTimeout(() => f(now()), 16);
const CAF = typeof cancelAnimationFrame === "function" ? cancelAnimationFrame.bind(self) : clearTimeout;
let SW = null; // testing only (?lgsoft): the same glass drawn by the processor when a browser has no WebGL
function init(c, soft) {
cv = c;
gl = cv.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
if (!gl && soft) {
SW = cv.getContext("2d");
return;
}
if (!gl) throw new Error("no webgl");
const sh = (t, s) => {
const o = gl.createShader(t);
gl.shaderSource(o, s);
gl.compileShader(o);
if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o));
return o;
};
const pr = gl.createProgram();
gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS));
gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
gl.linkProgram(pr);
if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error("link");
gl.useProgram(pr);
const b = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, b);
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
const al = gl.getAttribLocation(pr, "a");
gl.enableVertexAttribArray(al);
gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
U = {};
[
"tA",
"tB",
"uCan",
"uBar",
"uLens",
"uTint",
"uPill",
"uM",
"uMag",
"uRef",
"uBand",
"uRim",
"uDpr",
"uSh",
"uPA",
"uCA",
"uCh",
].forEach(k => (U[k] = gl.getUniformLocation(pr, k)));
gl.uniform1i(U.tA, 0);
gl.uniform1i(U.tB, 1);
}
function tex(img, t) {
if (SW) {
const c = new OffscreenCanvas(img.width, img.height),
x = c.getContext("2d");
x.drawImage(img, 0, 0);
const d = x.getImageData(0, 0, img.width, img.height).data,
f = new Float32Array(d.length);
for (let i = 0; i < d.length; i += 4) {
const a = d[i + 3] / 255;
f[i] = (d[i] / 255) * a;
f[i + 1] = (d[i + 1] / 255) * a;
f[i + 2] = (d[i + 2] / 255) * a;
f[i + 3] = a;
}
return { w: img.width, h: img.height, f };
}
t = t || gl.createTexture();
gl.bindTexture(gl.TEXTURE_2D, t);
gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
[gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(p => gl.texParameteri(gl.TEXTURE_2D, p, gl.LINEAR));
[gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(p => gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE));
return t;
}
function clr() {
if (SW) SW.clearRect(0, 0, cv.width, cv.height);
else {
gl.clearColor(0, 0, 0, 0);
gl.clear(gl.COLOR_BUFFER_BIT);
}
}
function softDraw(TX, P) {
const { cx, hw, hh, A } = P;
const W = cv.width,
H = cv.height,
img = SW.createImageData(W, H),
o = img.data,
dpr = D.dpr,
M = D.M,
CW = D.CW,
CH = D.CH;
const ss = (a, b, x) => {
const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
return t * t * (3 - 2 * t);
};
const smp = (T, u, v, out) => {
const X = u * T.w - 0.5,
Y = v * T.h - 0.5,
x0 = Math.floor(X),
y0 = Math.floor(Y),
fx = X - x0,
fy = Y - y0;
for (let c = 0; c < 4; c++) out[c] = 0;
for (let j = 0; j < 2; j++)
for (let i = 0; i < 2; i++) {
const xx = Math.max(0, Math.min(T.w - 1, x0 + i)),
yy = Math.max(0, Math.min(T.h - 1, y0 + j)),
w = (i ? fx : 1 - fx) * (j ? fy : 1 - fy),
k = (yy * T.w + xx) * 4;
for (let c = 0; c < 4; c++) out[c] += T.f[k + c] * w;
}
};
const t0 = D.tint,
pc = D.pill,
tint = [t0[0] * t0[3], t0[1] * t0[3], t0[2] * t0[3], t0[3] * A],
pil = [pc[0] * pc[3], pc[1] * pc[3], pc[2] * pc[3], pc[3]];
const PA = P.PA,
mag = P.mag,
ref = P.ref,
bandK = P.band,
rimK = P.rim,
shK = P.sh,
ca = P.ca,
ch = P.ch,
ly = D.H / 2,
cr = [0, 0, 0, 0],
cb = [0, 0, 0, 0];
const oc = [0, 0, 0, 0],
cc = [0, 0, 0, 0],
bx = D.W / 2,
by = D.H / 2;
for (let py = 0; py < H; py++)
for (let px = 0; px < W; px++) {
const vx = (px + 0.5) / dpr,
vy = (py + 0.5) / dpr,
qx = vx - M,
qy = vy - M,
dx = qx - cx,
dy = qy - ly;
const sx = Math.max(Math.abs(dx) - (hw - hh), 0),
ex = sx * Math.sign(dx),
ey = dy,
le = Math.hypot(ex, ey),
d = le - hh,
nx = ex / Math.max(le, 1e-3),
ny = ey / Math.max(le, 1e-3);
const ins = Math.max(0, Math.min(1, 0.5 - d * dpr));
smp(TX, vx / CW, vy / CH, oc);
const ds = Math.hypot(sx, dy - 3) - hh,
sh = (1 - ins) * Math.exp(-Math.max(ds, 0) / 5) * 0.22 * shK;
let r = oc[0],
g = oc[1],
b = oc[2],
a = oc[3] + sh * (1 - oc[3]);
if (ins > 0) {
const tt = Math.max(0, Math.min(1, -d / (hh * 0.55))),
k = (1 - tt) * (1 - tt);
const sxp = cx + dx / mag - nx * k * ref + M,
syp = ly + dy / mag - ny * k * ref + M;
smp(TB, sxp / CW, syp / CH, cc);
if (ch > 0) {
const ox = nx * k * ref * ch,
oy = ny * k * ref * ch;
smp(TB, (sxp - ox) / CW, (syp - oy) / CH, cr);
smp(TB, (sxp + ox) / CW, (syp + oy) / CH, cb);
cc[0] = cr[0];
cc[2] = cb[2];
cc[3] = Math.max(cr[3], cc[3], cb[3]);
}
for (let c = 0; c < 4; c++) cc[c] *= ca;
const bsx = Math.max(Math.abs(qx - bx) - (bx - by), 0),
bd = Math.hypot(bsx, qy - by) - by,
tf = Math.max(0, Math.min(1, 0.5 + bd * dpr));
let c0 = pil[0] * PA,
c1 = pil[1] * PA,
c2 = pil[2] * PA,
c3 = pil[3] * PA;
const t3 = tint[3] * tf;
c0 = tint[0] * tf + c0 * (1 - t3);
c1 = tint[1] * tf + c1 * (1 - t3);
c2 = tint[2] * tf + c2 * (1 - t3);
c3 = t3 + c3 * (1 - t3);
c0 = cc[0] + c0 * (1 - cc[3]);
c1 = cc[1] + c1 * (1 - cc[3]);
c2 = cc[2] + c2 * (1 - cc[3]);
c3 = cc[3] + c3 * (1 - cc[3]);
const band = (1 - ss(1.2, 7, -d)) * ss(0, 1.2, -d) * ss(0.45, 0.92, Math.abs(ny)) * bandK;
c0 *= 1 - band;
c1 *= 1 - band;
c2 *= 1 - band;
c3 = c3 + band * (1 - c3);
const rim =
(1 - ss(0, 1.6, -d)) * (0.28 + 0.55 * Math.max(0, -0.45 * nx - 0.89 * ny) + 0.3 * Math.max(0, 0.45 * nx + 0.89 * ny)) * rimK;
c0 = rim + c0 * (1 - rim);
c1 = rim + c1 * (1 - rim);
c2 = rim + c2 * (1 - rim);
c3 = rim + c3 * (1 - rim);
r = c0 * ins + r * (1 - ins);
g = c1 * ins + g * (1 - ins);
b = c2 * ins + b * (1 - ins);
a = c3 * ins + a * (1 - ins);
}
const i4 = (py * W + px) * 4;
if (a > 0) {
o[i4] = (r / a) * 255;
o[i4 + 1] = (g / a) * 255;
o[i4 + 2] = (b / a) * 255;
o[i4 + 3] = a * 255;
}
}
SW.putImageData(img, 0, 0);
}
function spring(key, target, k, z, dt) {
const v = S[key + "v"],
x = S[key],
c = 2 * Math.sqrt(k) * z,
a = -k * (x - target) - c * v;
S[key + "v"] = v + a * dt;
S[key] = x + S[key + "v"] * dt;
}
function shape() {
const lens = { hw: D.tabW * (D.lw || 0.52), hh: D.H * (D.lh || 0.55) },
pill = { hw: D.tabW / 2, hh: D.pillH / 2 };
const p = Math.max(0, Math.min(1.15, S.s)),
A = Math.max(0, Math.min(1, p)),
sp = Math.abs(S.xv),
q = S.q || 1;
const hw = (pill.hw + (lens.hw - pill.hw) * p) * q,
hh = (pill.hh + (lens.hh - pill.hh) * p) * (q < 1 ? 1 + (1 - q) * 0.35 : 1 - (q - 1) * 0.25);
const cx = Math.max(hw - 6, Math.min(D.W - hw + 6, S.x));
const pa = D.paHi
? (t => 1 - t * t * (3 - 2 * t))(Math.max(0, Math.min(1, (A - D.paLo) / (D.paHi - D.paLo))))
: Math.max(0, 1 - A * 2.2);
return {
cx,
hw,
hh,
A,
PA: pa,
mag: 1 + (D.mag == null ? 0.16 : D.mag) * A,
ref: (8 * A + Math.min(9, sp * 0.004)) * (D.refK || 1),
band: 0.42 * A,
rim: Math.min(1, (D.rimLo ? Math.max(0, A - D.rimLo) / (1 - D.rimLo) : A) * 1.35) * (D.rimK || 1),
sh: A * (D.shK || 1),
ca: D.dim ? 1 - D.dim * Math.max(0, Math.min(1, (1 - q) / 0.15)) : 1,
ch: (D.chroma || 0) * A,
};
}
function draw() {
const P = shape(),
TX = (S.end ? TR : TA)[S.on] || TA[0];
if (SW) return softDraw(TX, P);
gl.viewport(0, 0, cv.width, cv.height);
gl.activeTexture(gl.TEXTURE0);
gl.bindTexture(gl.TEXTURE_2D, TX);
gl.activeTexture(gl.TEXTURE1);
gl.bindTexture(gl.TEXTURE_2D, TB);
gl.uniform2f(U.uCan, D.CW, D.CH);
gl.uniform2f(U.uBar, D.W, D.H);
gl.uniform1f(U.uM, D.M);
gl.uniform1f(U.uDpr, D.dpr);
gl.uniform4f(U.uLens, P.cx, D.H / 2, P.hw, P.hh);
const t = D.tint,
pc = D.pill;
gl.uniform4f(U.uTint, t[0] * t[3], t[1] * t[3], t[2] * t[3], t[3] * P.A);
gl.uniform4f(U.uPill, pc[0] * pc[3], pc[1] * pc[3], pc[2] * pc[3], pc[3]);
gl.uniform1f(U.uPA, P.PA);
gl.uniform1f(U.uMag, P.mag);
gl.uniform1f(U.uRef, P.ref);
gl.uniform1f(U.uBand, P.band);
gl.uniform1f(U.uRim, P.rim);
gl.uniform1f(U.uSh, P.sh);
gl.uniform1f(U.uCA, P.ca);
gl.uniform1f(U.uCh, P.ch);
gl.clearColor(0, 0, 0, 0);
gl.clear(gl.COLOR_BUFFER_BIT);
gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}
const LGM = { holdK: 520, flyK: 272, sK: 600, qK: 420, relaxK: 110, swell: 0.07, land: 0.85, vRef: 1600 };
function loop() {
if (!S) return;
const tn = now(),
DT = Math.min(0.034, Math.max(0.004, (tn - S.t) / 1000)) * (self.LGSLOW || 1);
S.t = tn;
const nSub = Math.max(1, Math.ceil(DT / 0.004)),
dt = DT / nSub; // small steps, so the springs move the same at 60 and 120 frames a second
for (let i = 0; i < nSub && S; i++) if (step(dt)) return;
if (!S) return;
draw();
if (!shown) {
shown = true;
post({ t: "shown", id: S.id });
}
raf = RAF(loop);
}
function step(dt) {
const vn = Math.min(1, Math.abs(S.xv) / LGM.vRef),
segW = D.tabW;
if (S.mode === "hold") {
spring("x", S.tx, Math.abs(S.tx - S.x) > segW * 0.6 ? LGM.flyK : LGM.holdK, 1, dt);
spring("s", 1, 500, 0.85, dt);
spring("q", 1 + LGM.swell * vn, LGM.qK, 1, dt);
} else if (S.mode === "pop") {
spring("s", 1, 500, 0.85, dt);
spring("q", 1, LGM.qK, 1, dt);
if (now() - S.pt > 170 / (self.LGSLOW || 1)) {
S.mode = "end";
S.end = true;
S.on = S.to;
}
} else if (S.mode === "fly") {
spring("x", S.tx, LGM.flyK, 1, dt);
const d = Math.abs(S.x - S.tx),
far = S.d0 >= segW * 0.35,
u = 1 - d / Math.max(S.d0, 1);
spring("s", far ? Math.max(0, Math.min(1, (0.9 - u) / 0.3)) : 0, LGM.sK, 1, dt);
spring("q", far && u > 0.88 ? LGM.land : 1 + LGM.swell * vn, LGM.qK, 1, dt);
if (d < 0.8 && Math.abs(S.xv) < 25) {
S.mode = "end";
S.end = true;
S.on = S.to;
}
} else if (S.mode === "end") {
spring("x", S.tx, LGM.flyK, 1, dt);
spring("s", -0.02, LGM.sK, 1, dt);
spring("q", 1, LGM.relaxK, 1, dt);
if (S.s <= 0.01 && Math.abs(S.q - 1) < 0.004 && Math.abs(S.qv) < 0.05 && Math.abs(S.x - S.tx) < 0.4) {
S.s = 0;
S.q = 1;
S.x = S.tx;
draw();
const id = S.id;
S = null;
post({ t: "done", id });
return true;
}
}
return false;
}
function begin(x, on) {
if (!S) {
S = { x, xv: 0, s: 0, sv: 0, q: 1, qv: 0, tx: x, mode: "hold", on: Math.max(0, on), to: on, end: false, t: now() };
shown = false;
CAF(raf);
raf = RAF(loop);
} else {
S.mode = "hold";
S.end = false;
}
}
return m => {
try {
if (m.t === "init") {
init(m.cv, m.soft);
return;
}
if (m.t === "tex") {
D = m.d;
if (cv.width !== D.pw || cv.height !== D.ph) {
cv.width = D.pw;
cv.height = D.ph;
}
TA = m.A.map((b, i) => tex(b, TA[i]));
TR = m.R.map((b, i) => tex(b, TR[i]));
TB = tex(m.B, TB);
m.A.concat(m.R, [m.B]).forEach(b => b.close && b.close());
post({ t: "ready" });
return;
}
if (!D) return;
if (m.t === "down") {
begin(m.from, m.on);
if (m.re) S.on = Math.max(0, m.on);
S.tx = m.x;
if (S.id !== m.id) {
S.id = m.id;
shown = false;
}
} else if (m.t === "move") {
if (S && S.mode === "hold") S.tx = m.x;
} else if (m.t === "up") {
if (S) {
S.mode = "fly";
S.tx = D.centers[m.idx];
S.to = m.idx;
S.d0 = Math.abs(S.x - S.tx);
}
} else if (m.t === "fly") {
begin(D.centers[m.from], m.from);
S.mode = m.from === m.to ? "pop" : "fly";
S.pt = now();
S.tx = D.centers[m.to];
S.to = m.to;
S.d0 = Math.abs(S.x - S.tx);
if (S.id !== m.id) {
S.id = m.id;
shown = false;
}
} else if (m.t === "clear") {
if (!S) clr();
} else if (m.t === "stop") {
S = null;
CAF(raf);
clr();
} else if (m.t === "slow") self.LGSLOW = m.v;
} catch (err) {
post({ t: "error", e: String(err) });
}
};
}
function tabGlassSignature() {
const cap = $("#tabs .tcap");
if (!cap) return "";
return (
tabButtons()
.map(b => {
const i = b.querySelector(".tic"),
l = b.querySelector(".tlb");
return [b.offsetLeft, b.offsetWidth, i.offsetTop, i.offsetLeft, l.offsetTop, l.offsetHeight, b.dataset.look].join(",");
})
.join("|") +
"|" +
cap.offsetWidth +
"x" +
cap.offsetHeight
);
}
function tabGlassInPlace() {
return !!tabGlass.ready;
}
function checkTabGlass() {
if (!tabGlass.ok || tabGlass.run || !tabGlass.ready || document.hidden || $("#tabs").hidden) return;
if (tabGlassSignature() !== tabGlass.sig) buildTabGlass();
}
setInterval(checkTabGlass, 1500);
function tellTabGlass(m, transfer) {
if (tabGlass.worker) tabGlass.worker.postMessage(m, transfer || []);
else if (tabGlass.local) tabGlass.local(m);
}
function onTabGlassMessage(m) {
const T = $("#tabs");
if (m.t === "ready") tabGlass.ready = true;
else if (m.t === "shown") {
if (tabGlass.run && m.id === tabGlass.rid) T.classList.add("lgon");
} else if (m.t === "done") {
if (m.id !== tabGlass.rid) return;
tabGlass.run = false;
const b = tabButtons().find(x => x.classList.contains("on"));
if (b) {
movePill(b, true);
pillX = b.offsetLeft + b.offsetWidth / 2;
}
T.classList.remove("lgon");
requestAnimationFrame(() => tellTabGlass({ t: "clear" }));
} else if (m.t === "error") {
console.error("glass", m.e);
tabGlass.ok = tabGlass.ready = false;
T.classList.remove("lgon");
tabGlass.run = false;
}
}
function initTabGlass() {
const cap = $("#tabs .tcap");
if (!cap || tabGlass.cv) return;
try {
const cv = document.createElement("canvas");
cv.className = "lgl";
cap.appendChild(cv);
tabGlass.cv = cv;
let done = false;
if (cv.transferControlToOffscreen && typeof Worker === "function" && !/[?&]noworker/.test(location.search)) {
try {
const src = "self.LGSLOW=1;const h=(" + glassEngine.toString() + ")(m=>postMessage(m));onmessage=e=>h(e.data);";
const w = new Worker(URL.createObjectURL(new Blob([src], { type: "text/javascript" })));
const off = cv.transferControlToOffscreen();
w.onmessage = e => onTabGlassMessage(e.data);
w.onerror = e => {
console.error(e);
};
w.postMessage({ t: "init", cv: off }, [off]);
tabGlass.worker = w;
tabGlass.mode = "worker";
done = true;
} catch (err) {
console.error(err);
}
}
if (!done) {
const h = glassEngine(m => setTimeout(() => onTabGlassMessage(m), 0));
h({ t: "init", cv });
tabGlass.local = h;
tabGlass.mode = "page";
}
tabGlass.ok = true;
buildTabGlass();
window.addEventListener("resize", () => buildTabGlass());
if (window.ResizeObserver)
new ResizeObserver(() => {
if (!tabGlass.run && cap.offsetWidth && (!tabGlass.ready || tabGlassSignature() !== tabGlass.sig)) buildTabGlass();
}).observe(cap); // the bar goes away under every page; coming back at the same size it needs no new pictures
document.addEventListener("visibilitychange", () => {
if (document.visibilityState === "visible")
setTimeout(() => {
if (!tabGlass.run && tabGlassSignature() !== tabGlass.sig) buildTabGlass();
}, 400);
});
[600, 1800].forEach(t =>
setTimeout(() => {
if (!tabGlass.run && tabGlassSignature() !== tabGlass.sig) buildTabGlass();
}, t)
);
} catch (err) {
console.error(err);
tabGlass.ok = false;
}
}
const glassIconCache = {};
function loadGlassIcon(svg, color, px) {
const c = svg.cloneNode(true);
c.removeAttribute("class");
c.setAttribute("color", color);
c.setAttribute("width", px);
c.setAttribute("height", px);
const s = new XMLSerializer().serializeToString(c);
if (glassIconCache[s]) return glassIconCache[s];
const im = new Image();
im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
return (glassIconCache[s] = im.decode().then(() => im));
}
let tabGlassBuild = 0;
async function buildTabGlass() {
if (!tabGlass.ok || tabGlass.run) return;
const my = ++tabGlassBuild;
tabGlass.ready = false;
try {
await document.fonts.ready;
} catch (_) {}
const cap = $("#tabs .tcap"),
M = tabGlass.M,
W0 = cap.offsetWidth,
H0 = cap.offsetHeight;
tabGlass.cv.style.cssText = "left:" + -M + "px;top:" + -M + "px;width:" + (W0 + 2 * M) + "px;height:" + (H0 + 2 * M) + "px";
const cvr = tabGlass.cv.getBoundingClientRect(),
sc = cvr.width / (W0 + 2 * M) || 1,
cr = { left: cvr.left + M * sc, top: cvr.top + M * sc };
const W = W0,
H = H0,
dpr = Math.min(3, devicePixelRatio || 1),
CW = W + 2 * M,
CH = H + 2 * M;
const cs = getComputedStyle($("#tabs")),
acc = cs.getPropertyValue("--gacc").trim() || "#3E9BFF";
const btns = tabButtons(),
txt = cs.getPropertyValue("--gltext").trim() || "#f5f5f7";
const rel = el => {
const r = el.getBoundingClientRect();
return { x: (r.left - cr.left) / sc + M, y: (r.top - cr.top) / sc + M, w: r.width / sc, h: r.height / sc };
};
const draw = async (inLens, onIdx, rest) => {
const c = document.createElement("canvas");
c.width = Math.round(CW * dpr);
c.height = Math.round(CH * dpr);
const x = c.getContext("2d");
x.scale(dpr, dpr);
for (let i = 0; i < btns.length; i++) {
const b = btns[i],
svg = b.querySelector(inLens || i === onIdx ? ".tic .f" : ".tic .o") || b.querySelector(".tic svg"),
color = inLens || (rest && i === onIdx) ? acc : txt;
const r = rel(svg),
im = await loadGlassIcon(svg, color, Math.round(r.w * dpr));
x.drawImage(im, r.x, r.y, r.w, r.h);
const l = b.querySelector(".tlb"),
lr = rel(l),
ls = getComputedStyle(l);
x.font = ls.fontWeight + " " + ls.fontSize + " " + ls.fontFamily;
if ("letterSpacing" in x) x.letterSpacing = ls.letterSpacing;
x.textAlign = "center";
x.fillStyle = color;
const mk = document.createElement("span");
mk.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
l.appendChild(mk);
const base = (mk.getBoundingClientRect().top - cr.top) / sc + M;
mk.remove();
if (!inLens) {
x.shadowColor = "rgba(0,0,0,.35)";
x.shadowBlur = 8 * dpr;
}
x.fillText(l.textContent, lr.x + lr.w / 2, base);
x.shadowColor = "transparent";
x.shadowBlur = 0;
}
return createImageBitmap(c);
};
const A = [],
R = [];
for (let i = 0; i < btns.length; i++) {
A.push(await draw(false, i));
R.push(await draw(false, i, true));
}
const B = await draw(true, -1);
if (my !== tabGlassBuild) return;
tabGlass.sig = tabGlassSignature();
const pillEl = $("#tabs .pill"),
pcs = pillEl ? getComputedStyle(pillEl).backgroundColor : "rgba(8,8,10,.62)";
const num = s => (s.match(/[\d.]+/g) || [0, 0, 0, 1]).map(Number),
pv = num(pcs);
const d = {
W,
H,
CW,
CH,
M,
dpr,
pw: Math.round(CW * dpr),
ph: Math.round(CH * dpr),
tabW: btns[0].offsetWidth,
pillH: pillEl ? pillEl.offsetHeight : 50,
tint: (v => [v[0] / 255, v[1] / 255, v[2] / 255, v.length > 3 ? v[3] : 1])(num(cs.getPropertyValue("--gl"))),
pill: [pv[0] / 255, pv[1] / 255, pv[2] / 255, pv.length > 3 ? pv[3] : 1],
centers: btns.map(b => b.offsetLeft + b.offsetWidth / 2),
};
Object.assign(tabGlass, d);
tellTabGlass({ t: "tex", d, A, R, B }, A.concat(R, [B]));
}
const switchGlass = { ok: false, ready: false, run: false, rid: 0, b: 0, M: 20, owner: null, sig: "", eat: 0, G: null };
const switchButtons = seg => [...seg.querySelectorAll(":scope > button")];
const switchGlassDebug = t => {
if (/[?&]lgdbg/.test(location.search)) document.title = "LG " + t;
}; // testing only
function tellSwitchGlass(m, tr) {
if (switchGlass.w) switchGlass.w.postMessage(m, tr || []);
else if (switchGlass.local) switchGlass.local(m);
}
function initSwitchGlass() {
if (switchGlass.cv) return switchGlass.ok;
const cv = document.createElement("canvas");
cv.className = "lgs";
cv.setAttribute("aria-hidden", "true");
switchGlass.cv = cv;
try {
let done = false;
if (cv.transferControlToOffscreen && typeof Worker === "function" && !/[?&]noworker/.test(location.search)) {
try {
const src = "self.LGSLOW=1;const h=(" + glassEngine.toString() + ")(m=>postMessage(m));onmessage=e=>h(e.data);";
const w = new Worker(URL.createObjectURL(new Blob([src], { type: "text/javascript" })));
const off = cv.transferControlToOffscreen();
w.onmessage = e => onSwitchGlassMessage(e.data);
w.onerror = e => {
console.error(e);
};
w.postMessage({ t: "init", cv: off, soft: /[?&]lgsoft/.test(location.search) }, [off]);
switchGlass.w = w;
done = true;
} catch (err) {
console.error(err);
}
}
if (!done) {
const h = glassEngine(m => setTimeout(() => onSwitchGlassMessage(m), 0));
h({ t: "init", cv, soft: /[?&]lgsoft/.test(location.search) });
switchGlass.local = h;
}
switchGlass.ok = true;
} catch (err) {
console.error(err);
switchGlass.ok = false;
switchGlassDebug("initfail " + err);
}
return switchGlass.ok;
}
function onSwitchGlassMessage(m) {
const seg = switchGlass.owner;
switchGlassDebug(m.t + (m.e ? ":" + m.e : "") + " " + (switchGlass.w ? "w" : "p"));
if (m.t === "ready") {
switchGlass.ready = true;
switchGlass.key = switchGlass.nkey;
if (seg) seg.classList.add("lgr");
} else if (m.t === "shown") {
if (switchGlass.run && m.id === switchGlass.rid && seg) seg.classList.add("lgon");
} else if (m.t === "done") {
if (m.id !== switchGlass.rid) return;
endSwitchGlass();
} else if (m.t === "error") {
console.error("glass switch", m.e);
switchGlass.ok = switchGlass.ready = false;
endSwitchGlass();
if (seg) seg.classList.remove("lgr");
}
}
function endSwitchGlass() {
switchGlass.run = false;
clearTimeout(switchGlass.safe);
const seg = switchGlass.owner;
if (seg) seg.classList.remove("lgon");
if (switchGlass.later) switchGlass.later(200); // anything that moved while the glass was up gets drawn again
requestAnimationFrame(() => {
if (!switchGlass.run) tellSwitchGlass({ t: "clear" });
});
}
function switchGlassSignature(seg) {
return (
switchButtons(seg)
.map(b => b.offsetLeft + "," + b.offsetWidth + "," + b.offsetTop + "," + b.textContent)
.join("|") +
"|" +
seg.offsetWidth +
"x" +
seg.offsetHeight
);
}
async function buildSwitchGlass(seg) {
if (!seg || !initSwitchGlass() || switchGlass.run) return;
const my = ++switchGlass.b;
switchGlass.ready = false;
if (switchGlass.owner && switchGlass.owner !== seg) switchGlass.owner.classList.remove("lgr", "lgon");
switchGlass.owner = seg;
seg.classList.remove("lgr");
try {
await document.fonts.ready;
} catch (_) {}
if (my !== switchGlass.b || !seg.isConnected || switchGlass.run) return;
const M = switchGlass.M,
W = seg.offsetWidth,
H = seg.offsetHeight,
btns = switchButtons(seg),
th = seg.querySelector(".n4-th");
if (!W || !H || !btns.length) return;
const cv = switchGlass.cv;
if (cv.parentNode !== seg) seg.appendChild(cv);
cv.style.cssText = "left:" + -M + "px;top:" + -M + "px;width:" + (W + 2 * M) + "px;height:" + (H + 2 * M) + "px";
const cvr = cv.getBoundingClientRect(),
sc = cvr.width / (W + 2 * M) || 1,
cr = { left: cvr.left + M * sc, top: cvr.top + M * sc };
const dpr = Math.min(3, devicePixelRatio || 1),
CW = W + 2 * M,
CH = H + 2 * M;
const off = btns.find(b => !b.classList.contains("on")) || btns[0],
txt = getComputedStyle(off).color || "#fff";
switchGlass.nkey = [
switchGlassSignature(seg),
dpr,
txt,
getComputedStyle(seg).backgroundColor,
th && getComputedStyle(th).backgroundColor,
th && th.offsetHeight,
getComputedStyle(off).font,
].join("~");
if (switchGlass.key === switchGlass.nkey) {
switchGlass.centers = btns.map(b => b.offsetLeft + b.offsetWidth / 2);
switchGlass.sig = switchGlassSignature(seg);
switchGlass.ready = true;
seg.classList.add("lgr");
return;
}
switchGlass.key = "";
const spots = btns.map(b => {
const rg = document.createRange();
rg.selectNodeContents(b);
const r = rg.getBoundingClientRect(),
cs = getComputedStyle(b);
return {
x: (r.left + r.width / 2 - cr.left) / sc + M,
y: (r.top + r.height / 2 - cr.top) / sc + M,
t: b.textContent.trim(),
fs: cs.fontSize,
ff: cs.fontFamily,
ls: cs.letterSpacing,
};
});
const draw = (mode, onIdx) => {
const c = document.createElement("canvas");
c.width = Math.round(CW * dpr);
c.height = Math.round(CH * dpr);
const x = c.getContext("2d");
x.scale(dpr, dpr);
x.textAlign = "center";
x.textBaseline = "alphabetic";
spots.forEach((p, i) => {
const bold = mode === "b" || i === onIdx;
x.font = (bold ? 600 : 500) + " " + p.fs + " " + p.ff;
if ("letterSpacing" in x && p.ls && p.ls !== "normal") x.letterSpacing = p.ls;
x.fillStyle = txt;
const mt = x.measureText(p.t),
A = mt.fontBoundingBoxAscent,
D = mt.fontBoundingBoxDescent;
const base = A != null && D != null ? p.y + (A - D) / 2 : p.y + parseFloat(p.fs) * 0.35;
x.fillText(p.t, p.x, base);
});
return createImageBitmap(c);
};
const A = [],
R = [];
for (let i = 0; i < btns.length; i++) {
A.push(await draw("a", i));
R.push(await draw("r", i));
}
const B = await draw("b", -1);
if (my !== switchGlass.b || !seg.isConnected || switchGlass.run) {
A.concat(R, [B]).forEach(b => b.close && b.close());
return;
}
const num = s => (String(s).match(/[\d.]+/g) || [0, 0, 0, 1]).map(Number),
pv = num(th ? getComputedStyle(th).backgroundColor : "rgb(92,92,97)");
const d = {
W,
H,
CW,
CH,
M,
dpr,
pw: Math.round(CW * dpr),
ph: Math.round(CH * dpr),
tabW: btns[0].offsetWidth,
pillH: th ? th.offsetHeight : H - 4,
lw: 0.595,
lh: 0.595,
refK: 0.55,
mag: 0,
rimK: 0.4,
rimLo: 0.45,
shK: 0.6,
dim: 0.35,
chroma: 0.12,
paLo: 0.35,
paHi: 0.85,
tint: (v => [v[0] / 255, v[1] / 255, v[2] / 255, 0.9])(num(getComputedStyle(seg).backgroundColor)),
pill: [pv[0] / 255, pv[1] / 255, pv[2] / 255, pv.length > 3 ? pv[3] : 1],
centers: btns.map(b => b.offsetLeft + b.offsetWidth / 2),
};
switchGlass.centers = d.centers;
switchGlass.sig = switchGlassSignature(seg);
tellSwitchGlass({ t: "tex", d, A, R, B }, A.concat(R, [B]));
const sl = /[?&]lgslow=([\d.]+)/.exec(location.search);
if (sl) tellSwitchGlass({ t: "slow", v: +sl[1] }); // testing only: slow motion
}
function attachSwitchGlass(seg) {
if (seg._lgs) return;
seg._lgs = 1;
if (window.ResizeObserver)
new ResizeObserver(() => {
if (seg === switchGlass.owner && switchGlass.later) switchGlass.later(120);
}).observe(seg); // the switch changed size: draw the glass again
const scale = () => seg.getBoundingClientRect().width / seg.offsetWidth || 1;
const local = e => (e.clientX - seg.getBoundingClientRect().left) / scale();
const near = x => {
let best = 0,
d = 1e9;
switchButtons(seg).forEach((b, i) => {
const k = Math.abs(b.offsetLeft + b.offsetWidth / 2 - x);
if (k < d) {
d = k;
best = i;
}
});
return best;
};
seg.addEventListener("pointerdown", e => {
if (e.button > 0 || switchGlass.G) return;
if (!switchGlass.ready || switchGlass.owner !== seg || switchGlassSignature(seg) !== switchGlass.sig) {
if (!switchGlass.run) buildSwitchGlass(seg);
return;
} // the plain switch answers this one
const on = Math.max(
0,
switchButtons(seg).findIndex(b => b.classList.contains("on"))
),
x = local(e);
switchGlass.G = { id: e.pointerId, x0: e.clientX, x, hover: near(x), on };
try {
seg.setPointerCapture(e.pointerId);
} catch (_) {}
switchGlass.run = true;
switchGlass.rid++;
clearTimeout(switchGlass.safe);
tellSwitchGlass({ t: "down", x, from: switchGlass.centers[on], on, re: 1, id: switchGlass.rid });
haptic();
});
seg.addEventListener("pointermove", e => {
const G = switchGlass.G;
if (!G || G.id !== e.pointerId) return;
G.x = local(e);
tellSwitchGlass({ t: "move", x: G.x });
const h = near(G.x);
if (h !== G.hover) {
if (Math.abs(e.clientX - G.x0) > 6) haptic();
G.hover = h;
}
e.preventDefault();
});
const end = e => {
const G = switchGlass.G;
if (!G || G.id !== e.pointerId) return;
switchGlass.G = null;
const cancel = e.type === "pointercancel",
idx = cancel ? G.on : near(G.x),
b = switchButtons(seg)[idx];
switchGlass.eat = Date.now() + 450;
tellSwitchGlass({ t: "up", idx });
const rid = switchGlass.rid;
switchGlass.safe = setTimeout(() => {
if (switchGlass.run && switchGlass.rid === rid) {
tellSwitchGlass({ t: "stop" });
endSwitchGlass();
}
}, 1600);
if (!cancel && idx !== G.on && b && ACT[b.dataset.a]) {
try {
ACT[b.dataset.a](b);
} catch (err) {
console.error(err);
}
}
};
seg.addEventListener("pointerup", end);
seg.addEventListener("pointercancel", end);
seg.addEventListener("lostpointercapture", e => {
if (switchGlass.G && switchGlass.G.id === e.pointerId) end({ type: "pointerup", pointerId: e.pointerId });
});
seg.addEventListener(
"click",
e => {
if (Date.now() < switchGlass.eat) {
e.stopPropagation();
e.preventDefault();
}
},
true
);
}
function findSwitch() {
const pg = $("#page"),
seg = pg && pg.classList.contains("on") ? pg.querySelector(".n4-seg") : null;
switchGlassDebug("scan " + !!seg);
if (!seg) return;
attachSwitchGlass(seg);
if (!switchGlass.run && (switchGlass.owner !== seg || !switchGlass.ready || switchGlassSignature(seg) !== switchGlass.sig))
buildSwitchGlass(seg);
}
(function lgsBoot() {
const pg = document.getElementById("page");
if (!pg) return setTimeout(lgsBoot, 300);
let q = 0;
const later = (switchGlass.later = ms => {
clearTimeout(q);
q = setTimeout(findSwitch, ms);
});
new MutationObserver(() => later(switchGlass.key ? 60 : 520)).observe(pg, {
childList: true,
attributes: true,
attributeFilter: ["class"],
}); // the first pictures are drawn when the page has stopped sliding
if (window.ResizeObserver) new ResizeObserver(() => later(120)).observe(pg);
addEventListener("resize", () => later(150));
document.addEventListener("visibilitychange", () => {
if (switchGlass.run || switchGlass.G) {
switchGlass.G = null;
tellSwitchGlass({ t: "stop" });
endSwitchGlass();
}
if (document.visibilityState === "visible") later(400);
});
later(300);
})();
let setPad = null;
const setPadKey = () => activeSession().id + ":" + setPad.i + ":" + setPad.k;
function setPadContext() {
const s = activeSession(),
R = rowsFor(s, setPad.i);
return { s, R, ex: R.ex, it: s.items[setPad.i], st: R.logged[setPad.k], r: R.rows[setPad.k] };
}
function openSetPad(i, k, f) {
if (setPad) commitSetPad();
const s = activeSession();
if (!s) return;
setPad = { i, k, f: f === "kg" && (getEx(s.items[i].ex) || {}).eq === "bw" ? "reps" : f, buf: "", typed: false };
document.body.classList.add("kpon");
renderPage(true);
drawSetPad();
scrollToSetPadRow();
}
ACT.kpOpen = el => {
haptic();
openSetPad(+el.dataset.i, +el.dataset.k, el.dataset.f);
};
function scrollToSetPadRow() {
requestAnimationFrame(() =>
setTimeout(() => {
if (!setPad) return;
const row = $('.tr[data-i="' + setPad.i + '"][data-k="' + setPad.k + '"]'),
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
function commitSetPad() {
if (setPadOverLimit()) {
setPad.typed = false;
setPad.buf = "";
return;
} // more than a set can have: not kept
if (!setPad || !setPad.typed || setPad.f === "rir") return;
const c = setPadContext(),
v = setPad.buf;
if (c.st) {
const n = numIn(v);
if (n == null) return;
addEvent(
"set.edited",
setPad.f === "kg"
? { ref: c.st.id, kg: n }
: setPad.f === "reps"
? { ref: c.st.id, reps: Math.round(n) }
: { ref: c.st.id, p: Math.round(n) }
);
return;
}
const D = (typedSets[setPadKey()] = typedSets[setPadKey()] || {});
D[setPad.f] = v;
if (setPad.f === "kg") D.prop = false;
if (setPad.f === "kg" && setOn("propagate") && v !== "")
for (let k2 = setPad.k + 1; k2 < c.it.n; k2++) {
if (c.R.logged[k2]) continue;
const D2 = (typedSets[activeSession().id + ":" + setPad.i + ":" + k2] =
typedSets[activeSession().id + ":" + setPad.i + ":" + k2] || {});
if (!D2.kg || D2.prop) {
D2.kg = v;
D2.prop = true;
}
}
}
function closeSetPad(silent) {
if (!setPad) return;
if (!silent) commitSetPad();
setPad = null;
document.body.classList.remove("kpon");
$("#kp").classList.remove("on");
if (!silent) renderPage(true);
}
function setPadValue() {
const c = setPadContext(),
D = typedSets[setPadKey()] || {};
if (setPad.typed) return setPad.buf;
if (setPad.f === "kg") return c.st ? fmtKg(c.st.kg) : D.kg != null && D.kg !== "" ? D.kg : c.r.kg != null ? fmtKg(c.r.kg) : "";
if (setPad.f === "p") return c.st ? String(c.st.p || 0) : String(D.p || 0);
return c.st ? String(c.st.reps) : D.reps != null && D.reps !== "" ? D.reps : String(c.r.reps != null ? c.r.reps : c.r.lo);
}
let noteKey = null;
ACT.kpKey = el => {
if (setPad) return withSetLimit(() => typeOnSetPad(el.dataset.v));
};
function typeOnSetPad(v) {
haptic();
if (setPad.f === "rir") {
if (v === "del" || v === ".") return;
return ACT.kpRir({ dataset: { v: String(Math.min(6, +v)) } });
}
if (!setPad.typed) {
setPad.buf = v === "del" ? String(setPadValue() || "") : "";
setPad.typed = true;
}
if (v === "del") setPad.buf = setPad.buf.slice(0, -1);
else if (v === ".") {
if (setPad.f === "kg" && !setPad.buf.includes(".")) setPad.buf = (setPad.buf || "0") + ".";
} else if (setPad.buf.replace(".", "").length < 5) setPad.buf = setPad.buf === "0" ? v : setPad.buf + v;
showSetPadValue();
if (setPad.f === "kg") drawSetPad();
}
ACT.kpMode = el => {
commitSetPad();
const v = el.dataset.v;
setPad = { i: setPad.i, k: setPad.k, f: setPad.f === v && v === "rir" ? "reps" : v, buf: "", typed: false };
if (setPad.f === "p") toast("Now typing partial reps");
else if (setPad.f === "rir") toast("Type reps in reserve, 0 to 6");
haptic();
drawSetPad();
};
ACT.kpRir = el => {
const c = setPadContext(),
cur = c.st ? c.st.rir : pendingRir[setPadKey()] !== undefined ? pendingRir[setPadKey()] : c.r.rir;
let v = +el.dataset.v;
if (v === cur) v = null;
if (c.st) addEvent("set.rir", { ref: c.st.id, rir: v });
else pendingRir[setPadKey()] = v;
haptic();
const keep = { i: setPad.i, k: setPad.k, f: setPad.f === "rir" ? "reps" : setPad.f };
commitSetPad();
setPad = Object.assign(keep, { typed: false, buf: "" });
renderPage(true);
drawSetPad();
};
const padValues = {};
let numberPad = null;
function numberField(k, val, unit, label, step, ph) {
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
function numberFieldEl() {
return $('[data-a="gpOpen"][data-k="' + numberPad.k + '"]');
}
function showNumberPadValue() {
const el = numberFieldEl();
if (!el) return;
const v = numberPad.typed ? numberPad.buf : padValues[numberPad.k] != null ? padValues[numberPad.k] : "";
const t = $(".gv", el) || el;
t.textContent = v || (numberPad.typed ? "" : el.dataset.ph || (el.classList.contains("wbox") ? "kg" : ""));
t.classList.toggle("ph", !v);
$$(".gfield.act").forEach(x => x.classList.remove("act"));
el.classList.add("act");
}
ACT.gpOpen = el => {
if (setPad) closeSetPad();
if (numberPad) commitNumberPad();
const k = el.dataset.k;
if (k.startsWith("t:")) {
const [, rk, f] = k.split(":");
padValues[k] = String(targetsDraft.rows[+rk][f]);
}
numberPad = {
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
drawNumberPad();
el.scrollIntoView({ block: "center", behavior: "smooth" });
};
function commitNumberPad() {
if (!numberPad || !numberPad.typed) return;
padValues[numberPad.k] = numberPad.buf;
if (numberPad.k.startsWith("t:") && targetsDraft) {
const [, rk, f] = numberPad.k.split(":");
targetsDraft.rows[+rk][f] = Math.max(0, Math.round(numIn(numberPad.buf) || 0));
}
}
function closeNumberPad() {
if (!numberPad) return;
commitNumberPad();
const k = numberPad.k;
numberPad = null;
document.body.classList.remove("gpon");
const kp = $("#kp");
kp.classList.remove("on", "gp");
$$(".gfield.act").forEach(x => x.classList.remove("act"));
if (k.startsWith("t:") && targetsDraft && openSheetName === "targets") drawTargets();
}
function drawNumberPad() {
const el = $("#kp"),
L = { 2: "ABC", 3: "DEF", 4: "GHI", 5: "JKL", 6: "MNO", 7: "PQRS", 8: "TUV", 9: "WXYZ" };
const k = v =>
'<button class="ik" data-a="gpKey" data-v="' + v + '"><b>' + v + "</b>" + (L[v] ? "<i>" + L[v] + "</i>" : "") + "</button>";
el.innerHTML =
'<div class="ipad">' +
[1, 2, 3, 4, 5, 6, 7, 8, 9].map(k).join("") +
(numberPad.int ? '<span class="ik blank"></span>' : '<button class="ik blank" data-a="gpKey" data-v=".">.</button>') +
k(0) +
'<button class="ik blank" data-a="gpKey" data-v="del" aria-label="Delete"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20.4 4.6h-9.1c-.56 0-1.09.23-1.46.64L4.2 11.03a1.42 1.42 0 0 0 0 1.94l5.64 5.79c.37.41.9.64 1.46.64h9.1c1.05 0 1.9-.85 1.9-1.9V6.5c0-1.05-.85-1.9-1.9-1.9z"/><path d="M12.7 9.7l5.1 4.6M17.8 9.7l-5.1 4.6"/></svg></button></div>';
el.classList.add("on", "gp");
showNumberPadValue();
requestAnimationFrame(() => document.body.style.setProperty("--kph", el.offsetHeight + "px"));
}
ACT.gpKey = el => {
if (numberPad) withNumberLimit(() => typeOnNumberPad(el.dataset.v));
};
function typeOnNumberPad(v) {
haptic();
if (!numberPad.typed) {
numberPad.buf = v === "del" ? String(padValues[numberPad.k] || "") : "";
numberPad.typed = true;
}
if (v === "del") numberPad.buf = numberPad.buf.slice(0, -1);
else if (v === ".") {
if (!numberPad.int && !numberPad.buf.includes(".")) numberPad.buf = (numberPad.buf || "0") + ".";
} else if (numberPad.buf.replace(".", "").length < 5) numberPad.buf = numberPad.buf === "0" ? v : numberPad.buf + v;
showNumberPadValue();
}
document.addEventListener(
"pointerdown",
e => {
if (
numberPad &&
!e.target.closest("#kp") &&
!e.target.closest(".gfield") &&
!e.target.closest('[data-a="entrySave"],[data-a="tSave"],[data-a="saveMeas"]')
)
closeNumberPad();
},
true
);
function showSetPadValue() {
const cell = $('.tr[data-i="' + setPad.i + '"][data-k="' + setPad.k + '"] .cellb[data-f="' + (setPad.f === "kg" ? "kg" : "reps") + '"]');
if (!cell) return;
const t = $(".nv", cell) || cell,
c = setPadContext(),
D = typedSets[setPadKey()] || {};
$$(".cellb.act").forEach(x => x.classList.remove("act"));
if (!setPad.typed && setPad.f !== "p") {
t.textContent = setPadValue();
cell.classList.add("ph", "act");
return;
}
if (setPad.f === "kg") {
t.textContent = setPad.buf;
cell.classList.remove("ph");
} else {
const full =
setPad.f === "reps" ? (setPad.typed ? setPad.buf : "") : c.st ? c.st.reps : D.reps || (c.r.reps != null ? c.r.reps : c.r.lo),
pp = setPad.f === "p" ? (setPad.typed ? setPad.buf : "") : c.st ? c.st.p : D.p;
t.innerHTML = esc(String(full)) + (setPad.f === "p" || +pp ? '<em class="pp">+' + esc(String(pp || "")) + "</em>" : "");
cell.classList.remove("ph");
}
cell.classList.add("act");
}
function padKeysHtml(act, corner) {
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
function drawSetPad() {
const el = $("#kp");
if (!setPad) {
el.classList.remove("on");
return;
}
const c = setPadContext(),
rirOn = setOn("rirTrack"),
pk = setPadKey(),
rirCur = c.st ? c.st.rir : pendingRir[pk] !== undefined ? pendingRir[pk] : c.r.rir,
isKg = setPad.f === "kg";
let top = "";
if (isKg) {
const v = numIn(setPadValue());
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
const p = setPad.f === "p",
corner = isKg
? '<button class="kk" data-a="kpKey" data-v=".">.</button>'
: '<button class="kk fn fp15" data-a="kpFP" aria-label="Full or partial reps"><b><em class="' +
(p ? "" : "on") +
'">F</em>/<em class="' +
(p ? "on" : "") +
'">P</em></b></button>';
el.innerHTML = '<div class="kp-top">' + top + "</div>" + padKeysHtml("kpKey", corner);
el.classList.add("on");
showSetPadValue();
}
ACT.kpFP = () => {
if (!setPad) return;
ACT.kpMode({ dataset: { v: setPad.f === "p" ? "reps" : "p" } });
};
let renderCount = 0;
document.addEventListener(
"pointerdown",
e => {
if (!setPad || e.target.closest("#kp") || e.target.closest('[data-a="kpOpen"]') || e.target.closest("#sheet")) return;
commitSetPad();
setPad = null;
document.body.classList.remove("kpon");
$("#kp").classList.remove("on");
const n = renderCount;
setTimeout(() => {
if (!setPad && renderCount === n && PAGE) renderPage(true);
}, 360);
},
true
);
const SET_LIMITS = { kg: [500, "Weights go up to 500 kg"], reps: [100, "Reps go up to 100"], p: [50, "Partial reps go up to 50"] };
let limitNoteTimer = 0;
function showLimitNote(anchor, msg) {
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
clearTimeout(limitNoteTimer);
limitNoteTimer = setTimeout(() => {
e.classList.remove("on", "pop");
limitNoteTimer = setTimeout(() => {
e.style.visibility = "hidden";
}, 320);
}, 2400);
}
const setPadOverLimit = () => {
if (!setPad || !SET_LIMITS[setPad.f]) return false;
const n = numIn(setPad.buf);
return n != null && n > SET_LIMITS[setPad.f][0];
};
const setPadCell = () =>
setPad &&
($('[data-a="kpOpen"][data-i="' + setPad.i + '"][data-k="' + setPad.k + '"][data-f="' + setPad.f + '"]') ||
$('.tr[data-i="' + setPad.i + '"][data-k="' + setPad.k + '"]'));
function withSetLimit(change) {
const b = setPad.buf,
t = setPad.typed,
f = setPad.f,
r = change();
if (setPad && setPad.f === f && setPadOverLimit()) {
setPad.buf = b;
setPad.typed = t;
showSetPadValue();
if (setPad.f === "kg") drawSetPad();
showLimitNote(setPadCell(), SET_LIMITS[setPad.f][1]);
}
return r;
}
const numberPadLimit = () => {
if (!numberPad) return null;
if (numberPad.k === "wIn") return [300, "Body weight goes up to 300 kg"];
if (/:reps$|:r$/.test(numberPad.k) || numberPad.unit === "reps") return [100, "Reps go up to 100"];
if (numberPad.unit === "kg") return [500, "Weights go up to 500 kg"];
if (numberPad.unit === "cm") return [300, "That is more than 300 cm"];
if (numberPad.unit === "%") return [75, "Body fat goes up to 75%"];
return null;
};
function withNumberLimit(change) {
const b = numberPad.buf,
t = numberPad.typed;
change();
const L = numberPadLimit(),
v = numberPad && numIn(numberPad.buf);
if (numberPad && L && v != null && v > L[0]) {
numberPad.buf = b;
numberPad.typed = t;
showNumberPadValue();
showLimitNote(numberFieldEl(), L[1]);
}
}
const plainRanges = {}; // which range each page is on
const RANGE_DAYS = { D: 1, W: 7, M: 30, Y: 365 };
const plainRangeOf = (k, def) => plainRanges[k] || def || "W";
const rangeDates = r => {
const d = today();
return { from: addDays(d, -(RANGE_DAYS[r] - 1)), to: d };
};
ACT.rngSet = el => {
const k = el.dataset.k,
v = el.dataset.v;
if (plainRanges[k] === v) return;
plainRanges[k] = v;
haptic();
paintPlainSwitch(el.closest(".rsg"), el);
renderPage(true);
};
function plainSwitchHtml(key, opts, cur) {
return (
'<div class="rsg" data-k="' +
key +
'"><i class="rth"></i>' +
opts
.map(
o => '<button class="' + (o === cur ? "on" : "") + '" data-a="rngSet" data-k="' + key + '" data-v="' + o + '">' + o + "</button>"
)
.join("") +
"</div>"
);
}
function paintPlainSwitch(g, on, jump) {
if (!g) return;
const th = $(".rth", g);
if (!th) return;
on = on || $("button.on", g) || $("button", g);
$$("button", g).forEach(b => b.classList.toggle("on", b === on));
if (jump) th.style.transition = "none";
th.style.width = on.offsetWidth + "px";
th.style.setProperty("--x", on.offsetLeft + "px");
if (jump) {
th.offsetWidth;
th.style.transition = "";
} else {
th.classList.remove("sq");
void th.offsetWidth;
th.classList.add("sq");
}
}
function bindPlainSwitch(root) {
$$(".rsg", root || document).forEach(g => {
if (g._b) return;
g._b = 1;
const th = $(".rth", g),
btns = () => $$("button", g);
paintPlainSwitch(g, null, true);
const localX = e => e.clientX - g.getBoundingClientRect().left;
const near = x => {
let best = null,
d = 1e9;
btns().forEach(b => {
const k = Math.abs(b.offsetLeft + b.offsetWidth / 2 - x);
if (k < d) {
d = k;
best = b;
}
});
return best;
};
let D = null;
g.addEventListener("pointerdown", e => {
D = { id: e.pointerId, x0: e.clientX, drag: false, hov: null };
D.t = setTimeout(() => {
if (D) {
D.drag = true;
g.classList.add("held");
haptic();
}
}, 150);
});
g.addEventListener("pointermove", e => {
if (!D || D.id !== e.pointerId) return;
if (!D.drag && Math.abs(e.clientX - D.x0) > 6) {
clearTimeout(D.t);
D.drag = true;
g.classList.add("held");
haptic();
}
if (!D.drag) return;
const x = localX(e),
w = th.offsetWidth,
lim = g.clientWidth - w - 3;
th.style.transition = "none";
th.style.setProperty("--x", Math.max(3, Math.min(lim, x - w / 2)) + "px");
const h = near(x);
if (h !== D.hov) {
haptic();
D.hov = h;
btns().forEach(b => b.classList.toggle("on", b === h));
}
e.preventDefault();
});
const end = () => {
const d = D;
D = null;
if (!d) return;
clearTimeout(d.t);
g.classList.remove("held");
th.style.transition = "";
if (!d.drag || !d.hov) {
paintPlainSwitch(g, null, false);
return;
}
paintPlainSwitch(g, d.hov);
const k = g.dataset.k,
v = d.hov.dataset.v;
if (plainRanges[k] !== v) {
plainRanges[k] = v;
setTimeout(() => renderPage(true), 60);
}
};
g.addEventListener("pointerup", end);
g.addEventListener("pointercancel", end);
g.addEventListener(
"click",
e => {
if (e.target.closest("button") && g.classList.contains("held")) {
e.stopPropagation();
e.preventDefault();
}
},
true
);
});
}
const plainHead = (title, sub, right) =>
'<div class="nph"><div class="nphr"><button class="nbk press" data-a="pageBack" aria-label="Back">' +
ICON.back +
"</button>" +
(right || "") +
"</div><h1>" +
esc(title) +
"</h1>" +
(sub ? "<p>" + esc(sub) + "</p>" : "") +
"</div>";
const plainTotal = (label, value, unit, sub, blue) =>
'<div class="npt"><span>' +
label +
'</span><div class="nptv' +
(blue === false ? "" : " bl") +
'">' +
value +
(unit ? "<small>" + unit + "</small>" : "") +
"</div>" +
(sub ? "<em>" + sub + "</em>" : "") +
"</div>";
const plainTitle = t => '<h2 class="nph2">' + esc(t) + "</h2>";
const plainRow = (act, extra, name, sub, right) =>
'<button class="nprw press" data-a="' +
act +
'"' +
(extra || "") +
'><div class="m"><b>' +
esc(name) +
"</b>" +
(sub ? "<span>" + esc(sub) + "</span>" : "") +
"</div><em>" +
right +
"</em>" +
ICON.chevRow +
"</button>";
const plainCard = inner => '<div class="npc">' + inner + "</div>";
const PLAIN_RANGE_NAMES = { D: "Today", W: "Last 7 days", M: "Last 30 days", Y: "" };
function musclePageHtml(m) {
const k = "p:m:" + m,
r = plainRangeOf(k),
{ from } = rangeDates(r),
d = today();
const wk = muscleSets(RANGE_DAYS[r], d)[m] || 0;
let h = plainHead(m, PLAIN_RANGE_NAMES[r]) + plainSwitchHtml(k, ["D", "W", "M", "Y"], r);
h += plainTotal("Total", fmtKg(wk), "sets", dShort(from) + " – " + dShort(d) + " " + d.slice(0, 4));
h += '<div class="npc nmp">' + muscleThumb(m) + "</div>";
const sets = setsIn(from, d, x => tagsOf(x.exId).includes(m)),
by = {};
sets.forEach(x => {
const q = (by[x.exId] = by[x.exId] || { n: 0, d: x.d, half: tagsOf(x.exId)[0] !== m });
q.n += q.half ? 0.5 : 1;
if (x.d > q.d) q.d = x.d;
});
const ks = Object.keys(by).sort((a, b) => by[b].n - by[a].n);
h +=
plainTitle("Worked by") +
(ks.length
? plainCard(
ks
.map(id =>
plainRow(
"openEx",
' data-ex="' + id + '"',
(getEx(id) || {}).n || id,
by[id].half ? "Counts as half" : WEEKDAYS[dow(by[id].d)].slice(0, 3) + " " + dShort(by[id].d),
fmtKg(by[id].n) + " sets"
)
)
.join("")
)
: plainCard('<p class="npem">Nothing logged for this muscle yet.</p>'));
return h + plainPad();
}
const plainPad = () => '<div class="nppad"></div>';
ACT.muscle = el => openPage({ kind: "muscle", m: el.dataset.m });
function muscleSets(days, d) {
const from = addDays(d, -(days - 1)),
out = {};
Object.values(S.sets).forEach(x => {
if (x.w || x.d < from || x.d > d) return;
tagsOf(x.exId).forEach((m, i) => {
out[m] = (out[m] || 0) + (i === 0 ? 1 : 0.5);
});
});
return out;
}
const textHash = s => {
let h = 2166136261;
for (let i = 0; i < s.length; i++) {
h ^= s.charCodeAt(i);
h = Math.imul(h, 16777619);
}
return (h >>> 0) / 4294967295;
};
function demoStartWeight(exId) {
const e = getEx(exId) || {},
eq = e.eq || "";
if (eq === "bw") return 0;
const band = eq === "db" ? [7.5, 22.5] : eq === "cable" ? [15, 45] : eq === "bar" ? [20, 60] : [20, 55];
const v = band[0] + textHash(exId) * (band[1] - band[0]);
return Math.round(v / 2.5) * 2.5;
}
function demoFill() {
if (!DEMO || Object.keys(S.sessions).length) return;
const d = today(),
WEEKS = 52;
let n = 0;
for (let back = WEEKS * 7; back >= 0; back--) {
const x = addDays(d, -back),
dk = dayKeyFor(x);
if (!dk || !planFor(dk).length) continue;
if (back && textHash(x + "skip") < 0.18) continue; // a few missed days, like real life
const week = Math.floor((WEEKS * 7 - back) / 7);
const items = itemsForDay(dk, x),
sid = "demo-" + x;
const mins = 48 + Math.round(textHash(x + "t") * 28);
S.sessions[sid] = {
id: sid,
d: x,
dayKey: dk,
name: DAYS[dk].name,
demo: 1,
startTs: x + "T06:10:00.000Z",
endTs:
x + "T" + String(6 + Math.floor((10 + mins) / 60)).padStart(2, "0") + ":" + String((10 + mins) % 60).padStart(2, "0") + ":00.000Z",
items: items.map(i => ({ ex: i.ex, sets: i.n, r: i.r })),
};
S.bySession[sid] = [];
items.forEach((it, ii) => {
if (textHash(x + it.ex) < 0.1) return; // the odd exercise skipped
const e = getEx(it.ex) || {},
lo = (it.r || e.r || [8, 12])[0],
hi = (it.r || e.r || [8, 12])[1];
const kg = demoStartWeight(it.ex) + Math.floor(week / 8) * 2.5;
const lazy = textHash(x + "lz"); // how hard that day felt
const drop = textHash(x + it.ex + "d") < 0.24 ? 1 + Math.round(textHash(x + it.ex + "d2")) : 0;
const bonus = textHash(x + it.ex + "b") > 0.91 ? 1 : 0;
const nSets = Math.max(1, it.n - drop + bonus);
for (let s = 0; s < nSets; s++) {
const id = sid + "-" + n++;
S.sets[id] = {
id,
d: x,
ts: new Date(Date.parse(x + "T06:12:00.000Z") + ((S.bySession[sid].length * (mins - 6)) / 26) * 60000).toISOString(),
sessionId: sid,
exId: it.ex,
idx: s,
kg: kg ? Math.round((kg + s * 2.5) * 2) / 2 : 0,
reps: Math.max(4, Math.round(hi - s - textHash(id) * 2)),
p: 0,
note: "",
rir: Math.min(5, Math.round(textHash(id + "r") * 1.8 + lazy * 3.6)),
w: false,
q: "clean",
};
S.bySession[sid].push(id);
(S.byEx[it.ex] = S.byEx[it.ex] || []).push(id);
}
});
if (!S.bySession[sid].length) {
delete S.sessions[sid];
delete S.bySession[sid];
}
}
const tsid = "demo-" + d;
if (S.sessions[tsid]) {
const planned = {};
(S.sessions[tsid].items || []).forEach(i => {
planned[i.ex] = 1;
});
const spare = Object.keys(EXMAP)
.filter(k => !planned[k])
.slice(0, 2);
spare.forEach(ex => {
const kg = demoStartWeight(ex) || 0;
for (let s = 0; s < 3; s++) {
const id = tsid + "-x" + ex + s;
S.sets[id] = {
id,
d,
ts: d + "T07:20:00.000Z",
sessionId: tsid,
exId: ex,
idx: s,
kg: kg ? Math.round(kg * 2) / 2 : 0,
reps: 10 - s,
p: 0,
note: "",
rir: s === 2 ? 0 : 1,
w: false,
q: "clean",
};
S.bySession[tsid].push(id);
(S.byEx[ex] = S.byEx[ex] || []).push(id);
}
});
}
for (let back = WEEKS * 7; back >= 0; back--) {
const x = addDays(d, -back);
if (!back || textHash(x + "w") < 0.26) continue;
const kg = 63.4 + ((WEEKS * 7 - back) / (WEEKS * 7)) * 1.9 + (textHash(x + "n") - 0.5) * 0.7;
S.weights[x] = { id: "demo-w-" + x, d: x, kg: Math.round(kg * 10) / 10, bf: null, demo: 1 };
if (dow(x) === 6)
S.waists[x] = { id: "demo-t-" + x, d: x, inch: Math.round((31.6 - ((WEEKS * 7 - back) / (WEEKS * 7)) * 0.9) * 10) / 10, demo: 1 };
}
}
const BACK_ICON =
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
const CARD_ARROW =
'<span class="n4-chev"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></span>';
const PLUS_ICON =
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';
const backButton = '<a class="n4-circ" data-a="pageBack" aria-label="Back">' + BACK_ICON + "</a>";
const pageNav = (title, right) =>
'<div class="n4-nav">' + backButton + "<h1>" + title + "</h1>" + (right || '<span class="n4-sp"></span>') + "</div>";
const pageShell = (title, cls, body, right, style) =>
'<div class="n4-pg ' +
cls +
'"' +
(style ? ' style="' + style + '"' : "") +
">" +
pageNav(title, right) +
(body || '<div id="app"></div>') +
"</div>";
const graphPage = (title, cls, unit, more, right) => ({
h: pageShell(title, "n4-glow " + cls, "", right),
i: Object.assign({ unit, def: "W", ranges: {} }, more),
});
const HOME_PAGES = {
n4sets: graphPage("Sets", "n4-k-sets", "sets"),
n4ex: graphPage("Exercises", "n4-k-ex", "exercises"),
n4workouts: graphPage("Workouts", "n4-k-work", "workouts"),
n4scale: graphPage(
"Scale weight",
"n4-k-scale n4-scalepg",
"kg",
{ rk: ["W", "M", "6M", "Y"], avgRanges: ["W", "M", "6M", "Y"] },
'<a class="n4-circ" data-a="n4wlog" aria-label="Add weight">' + PLUS_ICON + "</a>"
),
n4steps: graphPage("Steps", "n4-k-steps", "steps", { rk: ["W", "M", "6M", "Y"] }),
n4sleep: graphPage("Sleep", "n4-k-sleep", "", { rk: ["W", "M", "6M", "Y"] }),
};
const TODAY = today();
const dayRecords = {"2026-10-01":{"f":0.811,"s":14,"x":[5,2,2,2,2,1],"t":"c","k":525,"kt":1390,"st":7786,"di":5.68,"el":25,"h":7,"m":38,"n":"Chest + Arms A"},
"2026-10-02":{"f":0.772,"s":14,"x":[4,3,2,2,2,1],"t":"b","k":485,"kt":1326,"st":2488,"di":1.82,"el":20,"h":7,"m":51,"n":"Back + Shoulders A"},
"2026-10-03":{"f":0.832,"s":14,"x":[4,3,2,2,2,1],"t":"l","k":543,"kt":1352,"st":6170,"di":4.5,"el":38,"h":7,"m":64,"n":"Legs A"},
"2026-10-04":{"f":0.12,"s":0,"x":[],"t":"","k":222,"kt":1049,"st":2690,"di":1.96,"el":13,"h":0},
"2026-10-05":{"f":0.188,"s":0,"x":[],"t":"","k":125,"kt":978,"st":3222,"di":2.35,"el":15,"h":0},
"2026-10-06":{"f":0.763,"s":14,"x":[5,2,2,2,2,1],"t":"c","k":476,"kt":1343,"st":8027,"di":5.86,"el":28,"h":7,"m":40,"n":"Chest + Arms B"},
"2026-10-07":{"f":0.85,"s":14,"x":[3,3,3,2,2,1],"t":"b","k":394,"kt":1291,"st":3115,"di":2.27,"el":6,"h":7,"m":53,"n":"Back + Shoulders B"},
"2026-10-08":{"f":0.835,"s":13,"x":[3,2,2,2,2,2],"t":"l","k":520,"kt":1328,"st":7823,"di":5.71,"el":8,"h":7,"m":66,"n":"Legs B"},
"2026-10-09":{"f":0.318,"s":0,"x":[],"t":"","k":223,"kt":1017,"st":4971,"di":3.63,"el":30,"h":0},
"2026-10-10":{"f":0.871,"s":14,"x":[4,4,2,2,1,1],"t":"c","k":470,"kt":1362,"st":6819,"di":4.98,"el":38,"h":7,"m":42,"n":"Chest + Arms A"},
"2026-10-11":{"f":0.153,"s":0,"x":[],"t":"","k":252,"kt":1053,"st":1920,"di":1.4,"el":35,"h":0},
"2026-10-12":{"f":0.283,"s":0,"x":[],"t":"","k":265,"kt":1098,"st":4781,"di":3.49,"el":33,"h":0},
"2026-10-13":{"f":0.812,"s":14,"x":[4,3,2,2,2,1],"t":"b","k":528,"kt":1311,"st":5550,"di":4.05,"el":8,"h":7,"m":55,"n":"Back + Shoulders A"},
"2026-10-14":{"f":0.871,"s":14,"x":[4,3,3,2,1,1],"t":"l","k":456,"kt":1281,"st":7836,"di":5.72,"el":26,"h":7,"m":68,"n":"Legs A"},
"2026-10-15":{"f":0.858,"s":14,"x":[3,3,3,2,2,1],"t":"c","k":469,"kt":1263,"st":5558,"di":4.06,"el":19,"h":7,"m":44,"n":"Chest + Arms B"},
"2026-10-16":{"f":0.167,"s":0,"x":[],"t":"","k":205,"kt":1050,"st":4476,"di":3.27,"el":35,"h":0},
"2026-10-17":{"f":0.776,"s":14,"x":[4,3,2,2,2,1],"t":"b","k":500,"kt":1284,"st":5520,"di":4.03,"el":36,"h":7,"m":57,"n":"Back + Shoulders B"},
"2026-10-18":{"f":0.125,"s":0,"x":[],"t":"","k":121,"kt":950,"st":4999,"di":3.65,"el":16,"h":0},
"2026-10-19":{"f":0.274,"s":0,"x":[],"t":"","k":250,"kt":1058,"st":2340,"di":1.71,"el":14,"h":0},
"2026-10-20":{"f":0.746,"s":13,"x":[3,2,2,2,2,2],"t":"l","k":399,"kt":1234,"st":4642,"di":3.39,"el":20,"h":7,"m":70,"n":"Legs B"},
"2026-10-21":{"f":0.814,"s":14,"x":[3,3,3,2,2,1],"t":"c","k":553,"kt":1425,"st":7332,"di":5.35,"el":6,"h":7,"m":46,"n":"Chest + Arms A"},
"2026-10-22":{"f":0.816,"s":14,"x":[3,3,2,2,2,2],"t":"b","k":443,"kt":1266,"st":5417,"di":3.95,"el":21,"h":7,"m":59,"n":"Back + Shoulders A"},
"2026-10-23":{"f":0.211,"s":0,"x":[],"t":"","k":171,"kt":972,"st":5440,"di":3.97,"el":32,"h":0},
"2026-10-24":{"f":0.305,"s":0,"x":[],"t":"","k":156,"kt":960,"st":4483,"di":3.27,"el":17,"h":0},
"2026-10-25":{"f":0.302,"s":0,"x":[],"t":"","k":178,"kt":1075,"st":1554,"di":1.13,"el":24,"h":0},
"2026-10-26":{"f":0.156,"s":0,"x":[],"t":"","k":238,"kt":1023,"st":1570,"di":1.15,"el":18,"h":0},
"2026-10-27":{"f":0.829,"s":14,"x":[4,3,3,2,1,1],"t":"l","k":529,"kt":1373,"st":5356,"di":3.91,"el":12,"h":7,"m":72,"n":"Legs A"},
"2026-10-28":{"f":0.125,"s":0,"x":[],"t":"","k":181,"kt":1042,"st":4141,"di":3.02,"el":10,"h":0},
"2026-10-29":{"f":0.782,"s":14,"x":[5,3,3,1,1,1],"t":"c","k":518,"kt":1359,"st":6719,"di":4.9,"el":34,"h":7,"m":48,"n":"Chest + Arms B"},
"2026-10-30":{"f":0.245,"s":0,"x":[],"t":"","k":223,"kt":1117,"st":3651,"di":2.67,"el":13,"h":0},
"2026-10-31":{"f":0.21,"s":0,"x":[],"t":"","k":181,"kt":1003,"st":1876,"di":1.37,"el":35,"h":0},
"2026-11-01":{"f":0.831,"s":14,"x":[4,4,2,2,1,1],"t":"b","k":444,"kt":1317,"st":6046,"di":4.41,"el":21,"h":7,"m":61,"n":"Back + Shoulders B"},
"2026-11-02":{"f":0.224,"s":0,"x":[],"t":"","k":110,"kt":978,"st":1733,"di":1.27,"el":4,"h":0},
"2026-11-03":{"f":0.789,"s":15,"x":[4,3,2,2,2,1,1],"t":"l","k":497,"kt":1294,"st":4577,"di":3.34,"el":18,"h":7,"m":74,"n":"Legs B"},
"2026-11-04":{"f":0.76,"s":13,"x":[4,2,2,2,2,1],"t":"c","k":405,"kt":1256,"st":6264,"di":4.57,"el":19,"h":7,"m":50,"n":"Chest + Arms A"},
"2026-11-05":{"f":0.846,"s":14,"x":[4,3,2,2,2,1],"t":"b","k":500,"kt":1355,"st":5821,"di":4.25,"el":8,"h":7,"m":63,"n":"Back + Shoulders A"},
"2026-11-06":{"f":0.863,"s":14,"x":[3,3,2,2,2,2],"t":"l","k":538,"kt":1389,"st":4030,"di":2.94,"el":25,"h":7,"m":39,"n":"Legs A"},
"2026-11-07":{"f":0.316,"s":0,"x":[],"t":"","k":254,"kt":1054,"st":4654,"di":3.4,"el":4,"h":0},
"2026-11-08":{"f":0.855,"s":15,"x":[4,3,2,2,2,1,1],"t":"c","k":397,"kt":1279,"st":3673,"di":2.68,"el":5,"h":7,"m":52,"n":"Chest + Arms B"},
"2026-11-09":{"f":0.862,"s":14,"x":[4,3,2,2,2,1],"t":"b","k":526,"kt":1331,"st":5803,"di":4.24,"el":27,"h":7,"m":65,"n":"Back + Shoulders B"},
"2026-11-10":{"f":0.85,"s":14,"x":[4,3,3,2,1,1],"t":"l","k":480,"kt":1284,"st":8218,"di":6,"el":22,"h":7,"m":41,"n":"Legs B"},
"2026-11-11":{"f":0.787,"s":14,"x":[3,3,3,2,2,1],"t":"c","k":528,"kt":1370,"st":8045,"di":5.87,"el":10,"h":7,"m":54,"n":"Chest + Arms A"},
"2026-11-12":{"f":0.816,"s":16,"x":[3,3,2,2,2,2,2],"t":"b","k":490,"kt":1344,"st":7307,"di":5.33,"el":18,"h":7,"m":67,"n":"Back + Shoulders A"},
"2026-11-13":{"f":0.8,"s":16,"x":[4,3,2,2,2,2,1],"t":"l","k":472,"kt":1262,"st":5314,"di":3.88,"el":24,"h":7,"m":43,"n":"Legs A"},
"2026-11-14":{"f":0.148,"s":0,"x":[],"t":"","k":189,"kt":1008,"st":2241,"di":1.64,"el":14,"h":0},
"2026-11-15":{"f":0.882,"s":16,"x":[4,3,2,2,2,2,1],"t":"c","k":553,"kt":1452,"st":7801,"di":5.69,"el":30,"h":7,"m":56,"n":"Chest + Arms B"},
"2026-11-16":{"f":0.78,"s":13,"x":[3,3,2,2,2,1],"t":"b","k":443,"kt":1285,"st":2643,"di":1.93,"el":31,"h":7,"m":69,"n":"Back + Shoulders B"},
"2026-11-17":{"f":0.849,"s":16,"x":[5,4,3,1,1,1,1],"t":"l","k":560,"kt":1416,"st":2864,"di":2.09,"el":24,"h":7,"m":45,"n":"Legs B"},
"2026-11-18":{"f":0.211,"s":0,"x":[],"t":"","k":134,"kt":1034,"st":4182,"di":3.05,"el":17,"h":0},
"2026-11-19":{"f":0.792,"s":16,"x":[4,4,2,2,2,1,1],"t":"c","k":483,"kt":1298,"st":5351,"di":3.91,"el":15,"h":7,"m":58,"n":"Chest + Arms A"},
"2026-11-20":{"f":0.258,"s":0,"x":[],"t":"","k":166,"kt":1012,"st":3925,"di":2.87,"el":12,"h":0},
"2026-11-21":{"f":0.778,"s":12,"x":[6,2,2,1,1],"t":"b","k":475,"kt":1275,"st":8118,"di":5.93,"el":35,"h":7,"m":71,"n":"Back + Shoulders A"},
"2026-11-22":{"f":0.828,"s":15,"x":[3,3,3,2,2,1,1],"t":"l","k":518,"kt":1405,"st":7368,"di":5.38,"el":18,"h":7,"m":47,"n":"Legs A"},
"2026-11-23":{"f":0.81,"s":14,"x":[4,3,3,2,1,1],"t":"c","k":448,"kt":1280,"st":2803,"di":2.05,"el":37,"h":7,"m":60,"n":"Chest + Arms B"},
"2026-11-24":{"f":0.838,"s":14,"x":[3,3,3,2,2,1],"t":"b","k":523,"kt":1389,"st":5638,"di":4.12,"el":31,"h":7,"m":73,"n":"Back + Shoulders B"},
"2026-11-25":{"f":0.852,"s":15,"x":[7,3,1,1,1,1,1],"t":"l","k":531,"kt":1384,"st":3270,"di":2.39,"el":22,"h":7,"m":49,"n":"Legs B"},
"2026-11-26":{"f":0.815,"s":15,"x":[3,3,2,2,2,2,1],"t":"c","k":394,"kt":1215,"st":8398,"di":6.13,"el":34,"h":7,"m":62,"n":"Chest + Arms A"},
"2026-11-27":{"f":0.826,"s":12,"x":[4,3,3,1,1],"t":"b","k":468,"kt":1269,"st":7581,"di":5.53,"el":11,"h":7,"m":38,"n":"Back + Shoulders A"},
"2026-11-28":{"f":0.215,"s":0,"x":[],"t":"","k":144,"kt":956,"st":5958,"di":4.35,"el":34,"h":0},
"2026-11-29":{"f":0.129,"s":0,"x":[],"t":"","k":183,"kt":1015,"st":4488,"di":3.28,"el":21,"h":0},
"2026-11-30":{"f":0.198,"s":0,"x":[],"t":"","k":192,"kt":990,"st":6474,"di":4.73,"el":11,"h":0},
"2026-12-01":{"f":0.172,"s":0,"x":[],"t":"","k":278,"kt":1135,"st":1766,"di":1.29,"el":27,"h":0},
"2026-12-02":{"f":0.713,"s":9,"x":[5,2,1,1],"t":"l","k":558,"kt":1371,"st":7461,"di":5.45,"el":24,"h":7,"m":51,"n":"Legs A"},
"2026-12-03":{"f":0.767,"s":12,"x":[4,3,3,1,1],"t":"c","k":516,"kt":1345,"st":5510,"di":4.02,"el":28,"h":7,"m":64,"n":"Chest + Arms B"},
"2026-12-04":{"f":0.889,"s":16,"x":[3,3,3,2,2,2,1],"t":"b","k":433,"kt":1313,"st":3896,"di":2.84,"el":16,"h":7,"m":40,"n":"Back + Shoulders B"},
"2026-12-05":{"f":0.287,"s":0,"x":[],"t":"","k":178,"kt":1024,"st":2398,"di":1.75,"el":6,"h":0},
"2026-12-06":{"f":0.859,"s":14,"x":[4,3,2,2,2,1],"t":"l","k":481,"kt":1355,"st":7749,"di":5.66,"el":22,"h":7,"m":53,"n":"Legs B"},
"2026-12-07":{"f":0.78,"s":16,"x":[4,3,3,3,3],"t":"l","k":444,"kt":1319,"st":4948,"di":3.61,"el":4,"h":7,"m":64,"n":"Legs A"},
"2026-12-08":{"f":0.85,"s":18,"x":[4,4,3,4,3],"t":"p","k":393,"kt":1276,"st":2748,"di":2.01,"el":13,"h":7,"m":58,"n":"Push A"},
"2026-12-09":{"f":0.91,"s":20,"x":[4,4,4,3,3,2],"t":"u","k":465,"kt":1363,"st":4012,"di":2.93,"el":15,"h":7,"m":61,"n":"Pull A"},
"2026-12-10":{"f":0.72,"s":15,"x":[4,3,3,2,3],"t":"l","k":469,"kt":1318,"st":8736,"di":6.38,"el":4,"h":7,"m":55,"n":"Legs B"},
"2026-12-11":{"f":0.86,"s":19,"x":[4,4,3,5,3],"t":"p","k":483,"kt":1350,"st":3238,"di":2.36,"el":34,"h":7,"m":60,"n":"Push B"},
"2026-12-12":{"f":0.88,"s":17,"x":[5,3,3,3,3],"t":"l","k":486,"kt":1312,"st":4218,"di":3.13,"el":24,"h":7,"m":62,"n":"Legs C"}};
const demoWeights = {"2026-01-01":61.5,"2026-01-02":61.5,"2026-01-05":61.7,"2026-01-06":61.8,"2026-01-07":61.4,"2026-01-08":61.8,"2026-01-09":61.6,"2026-01-10":61.6,
"2026-01-12":61.8,"2026-01-14":61.9,"2026-01-15":61.6,"2026-01-17":61.6,"2026-01-18":61.8,"2026-01-19":61.6,"2026-01-20":61.6,"2026-01-21":62,
"2026-01-22":61.9,"2026-01-23":61.7,"2026-01-24":61.9,"2026-01-26":61.6,"2026-01-27":61.9,"2026-01-29":61.9,"2026-01-30":61.7,"2026-01-31":61.5,
"2026-02-02":61.6,"2026-02-04":61.6,"2026-02-06":61.3,"2026-02-08":61.6,"2026-02-09":61.3,"2026-02-10":61.7,"2026-02-11":61.7,"2026-02-12":61.7,
"2026-02-13":61.5,"2026-02-14":61.6,"2026-02-15":61.8,"2026-02-17":61.5,"2026-02-18":61.5,"2026-02-19":61.7,"2026-02-20":61.5,"2026-02-21":61.6,
"2026-02-22":61.7,"2026-02-24":61.8,"2026-02-25":62,"2026-02-26":61.8,"2026-02-27":61.7,"2026-02-28":62.1,"2026-03-01":62.1,"2026-03-02":62.1,
"2026-03-03":62.1,"2026-03-04":61.9,"2026-03-05":62,"2026-03-06":62.2,"2026-03-07":62.1,"2026-03-09":62.4,"2026-03-10":62.2,"2026-03-12":62.4,
"2026-03-13":62.2,"2026-03-15":62.2,"2026-03-17":62.4,"2026-03-18":62.4,"2026-03-19":62.5,"2026-03-20":62.2,"2026-03-21":62.1,"2026-03-22":62.2,
"2026-03-24":62.4,"2026-03-25":62.1,"2026-03-27":62.2,"2026-03-28":62.1,"2026-03-29":61.9,"2026-03-30":62,"2026-03-31":62.2,"2026-04-01":61.9,
"2026-04-03":62,"2026-04-04":62.1,"2026-04-05":62,"2026-04-06":62,"2026-04-07":62.2,"2026-04-08":62.3,"2026-04-09":62.3,"2026-04-10":61.9,
"2026-04-11":61.9,"2026-04-12":61.9,"2026-04-13":62.3,"2026-04-14":62,"2026-04-15":62.4,"2026-04-16":62,"2026-04-17":62.1,"2026-04-18":62.2,
"2026-04-21":62.5,"2026-04-22":62.6,"2026-04-23":62.6,"2026-04-24":62.6,"2026-04-25":62.7,"2026-04-26":62.7,"2026-04-27":62.8,"2026-04-30":62.7,
"2026-05-01":62.8,"2026-05-02":62.5,"2026-05-03":62.8,"2026-05-04":62.6,"2026-05-05":62.9,"2026-05-06":63,"2026-05-07":62.9,"2026-05-08":62.6,
"2026-05-09":62.9,"2026-05-10":62.8,"2026-05-11":62.9,"2026-05-12":62.9,"2026-05-13":62.9,"2026-05-14":62.9,"2026-05-15":62.6,"2026-05-16":62.7,
"2026-05-17":63,"2026-05-19":63,"2026-05-20":63,"2026-05-21":62.7,"2026-05-22":62.8,"2026-05-23":62.9,"2026-05-24":62.9,"2026-05-27":62.6,
"2026-05-28":62.7,"2026-05-29":62.4,"2026-05-30":62.4,"2026-05-31":62.8,"2026-06-02":62.7,"2026-06-05":62.7,"2026-06-06":62.6,"2026-06-07":62.8,
"2026-06-08":62.6,"2026-06-09":62.4,"2026-06-10":62.7,"2026-06-14":62.7,"2026-06-15":62.8,"2026-06-16":62.7,"2026-06-18":63,"2026-06-19":63,
"2026-06-20":63.1,"2026-06-21":62.8,"2026-06-22":63,"2026-06-23":63.1,"2026-06-24":63.3,"2026-06-25":63.3,"2026-06-26":63.3,"2026-06-27":63,
"2026-06-29":63.3,"2026-06-30":63.3,"2026-07-02":63.2,"2026-07-03":63.5,"2026-07-04":63.2,"2026-07-05":63.5,"2026-07-06":63.6,"2026-07-07":63.6,
"2026-07-12":63.5,"2026-07-13":63.4,"2026-07-15":63.2,"2026-07-16":63.4,"2026-07-18":63.4,"2026-07-19":63.2,"2026-07-20":63.1,"2026-07-21":63.2,
"2026-07-22":63,"2026-07-24":62.9,"2026-07-25":62.9,"2026-07-26":63,"2026-07-27":63.1,"2026-07-28":62.9,"2026-07-29":63.1,"2026-07-30":63.2,
"2026-07-31":62.9,"2026-08-01":63.1,"2026-08-02":63.2,"2026-08-03":63,"2026-08-04":63.4,"2026-08-05":63.2,"2026-08-07":63,"2026-08-08":63.5,
"2026-08-09":63.2,"2026-08-10":63.3,"2026-08-11":63.3,"2026-08-13":63.2,"2026-08-15":63.4,"2026-08-16":63.7,"2026-08-17":63.4,"2026-08-19":63.7,
"2026-08-21":63.5,"2026-08-23":63.8,"2026-08-24":63.9,"2026-08-25":63.7,"2026-08-26":64,"2026-08-27":64,"2026-08-28":64.1,"2026-08-29":64,
"2026-08-30":63.9,"2026-09-01":64.1,"2026-09-02":64.1,"2026-09-03":63.9,"2026-09-04":63.7,"2026-09-07":63.8,"2026-09-08":63.7,"2026-09-10":64,
"2026-09-11":63.7,"2026-09-12":63.9,"2026-09-13":63.9,"2026-09-14":63.6,"2026-09-15":63.7,"2026-09-16":63.8,"2026-09-17":63.8,"2026-09-18":63.9,
"2026-09-20":63.6,"2026-09-21":63.6,"2026-09-22":63.5,"2026-09-24":63.7,"2026-09-25":63.8,"2026-09-26":63.7,"2026-09-27":63.6,"2026-09-29":63.8,
"2026-09-30":63.5,"2026-10-01":63.6,"2026-10-02":63.8,"2026-10-03":64,"2026-10-04":64,"2026-10-05":63.6,"2026-10-07":63.9,"2026-10-08":64,
"2026-10-09":63.9,"2026-10-10":64,"2026-10-12":64.1,"2026-10-13":64,"2026-10-14":64.1,"2026-10-15":64.4,"2026-10-16":64.1,"2026-10-17":64.1,
"2026-10-18":64.4,"2026-10-19":64.3,"2026-10-21":64.2,"2026-10-22":64.3,"2026-10-23":64.4,"2026-10-24":64.5,"2026-10-25":64.6,"2026-10-26":64.2,
"2026-10-28":64.5,"2026-10-29":64.6,"2026-10-31":64.2,"2026-11-01":64.4,"2026-11-02":64.5,"2026-11-03":64.5,"2026-11-04":64.6,"2026-11-05":64.2,
"2026-11-06":64.4,"2026-11-08":64.5,"2026-11-09":64.3,"2026-11-10":64.2,"2026-11-11":64.4,"2026-11-12":64.3,"2026-11-13":64.5,"2026-11-14":64.6,
"2026-11-15":64.5,"2026-11-16":64.4,"2026-11-17":64.5,"2026-11-18":64.5,"2026-11-19":64.8,"2026-11-20":64.9,"2026-11-21":64.8,"2026-11-25":64.7,
"2026-11-26":64.8,"2026-11-27":65,"2026-11-30":65.1,"2026-12-01":65,"2026-12-02":65.1,"2026-12-03":65,"2026-12-04":65,"2026-12-05":65.2,
"2026-12-06":65.1,"2026-12-07":65,"2026-12-08":65.2,"2026-12-09":65.1,"2026-12-10":65.2,"2026-12-11":65.4,"2026-12-12":65.3};
const setsByExercise = {};
(function n4fill() {
const PLAN = ["", "l", "p", "u", "l", "p", "l"], NX = { l: 5, p: 5, u: 6 }, NM = { l: "Legs", p: "Push", u: "Pull" };
let d = Object.keys(dayRecords).sort().pop();
while (d < TODAY) {
const p = d.split("-").map(Number), x = new Date(p[0], p[1] - 1, p[2] + 1);
d = x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0");
let a = (+d.replace(/-/g, "")) >>> 0; const R = () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; };
const ty = PLAN[x.getDay()], isT = d === TODAY, tr = ty && !isT;
const st = isT ? 245 : 1500 + Math.round(R() * 5000);
if (tr) {
const n = NX[ty], sets = 15 + Math.round(R() * 6), xs = Array(n).fill(1);
for (let i = n; i < sets; i++) xs[Math.floor(R() * n)]++;
xs.sort((u, v) => v - u);
const k = 390 + Math.round(R() * 170);
dayRecords[d] = { f: +(.7 + R() * .22).toFixed(3), s: sets, x: xs, t: ty, k, kt: k + 780 + Math.round(R() * 120), st, di: +(st * .00073).toFixed(2), el: 3 + Math.round(R() * 30), h: 7, m: 50 + Math.round(R() * 15), n: NM[ty] };
} else {
const k = isT ? 21 : 110 + Math.round(R() * 170);
dayRecords[d] = { f: 0, s: 0, x: [], t: "", k, kt: k + (isT ? 380 : 800), st, di: +(st * .00073).toFixed(2), el: isT ? 1 : 3 + Math.round(R() * 30), h: 0 };
if (isT && ty) dayRecords[d].pl = { t: ty, x: NX[ty] };
}
}
if (dayRecords[TODAY] && !dayRecords[TODAY].s) dayRecords[TODAY].f = 0;   // nothing trained yet today: ring and score at 0
})();
if (DEMO) (function lvWeighFill() {
const ks = Object.keys(demoWeights).sort(); let d = ks[ks.length - 1], v = demoWeights[d];
while ((d = shiftDay(d, 1)) < TODAY) { let a = (+d.replace(/-/g, "") * 2654435761) >>> 0; const r = () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; };
if (r() < .22) continue; v = Math.round((v + .012 + (r() - .5) * .5) * 10) / 10; demoWeights[d] = v; }
})();
if (!DEMO) {
Object.keys(demoWeights).forEach(k => delete demoWeights[k]);
Object.keys(dayRecords).forEach(d => { Object.assign(dayRecords[d], { k: 0, kt: 0, st: 0, di: 0, el: 0 }); delete dayRecords[d]._kb; });
}
const ALL_RANGES = ["D", "W", "M", "6M", "Y"];
const hourAxis = v => (v >= 1000 ? v / 1000 + "k" : fmtNumber(v));
function monthsInWeeks(nm, mon) {
const T = TODAY,
t = dateOf(T),
y = t.getFullYear(),
m = t.getMonth(),
iso = (a, b) => {
const d = new Date(a, b, 1, 12);
return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
};
const ms = [...Array(nm)].map((_, i) => iso(y, m - nm + 1 + i)),
first = ms[0] + "-01",
dim = k => new Date(+k.slice(0, 4), +k.slice(5), 0).getDate(),
g = [],
xs = [];
for (let w = shiftDay(first, -((dateOf(first).getDay() + 7 - mon) % 7)), left = []; w <= T; w = shiftDay(w, 7)) {
const ds = [...Array(7)].map((_, k) => shiftDay(w, k)).filter(d => d >= first),
mid = shiftDay(w, 3);
if (mid < first) {
left = ds;
continue;
}
const mi = Math.min(nm - 1, Math.max(0, ms.indexOf(mid.slice(0, 7)) < 0 ? nm - 1 : ms.indexOf(mid.slice(0, 7)))),
inM = mid.slice(0, 7) === ms[mi],
day = inM ? +mid.slice(8) : dim(ms[mi]),
j = Math.ceil(day / 7) - 1,
d0 = ((day - 1) % 7) + 1,
k = Math.floor((dim(ms[mi]) - d0) / 7) + 1;
g.push(left.concat(ds));
xs.push((mi + (Math.min(j, k - 1) + 0.5) / k) / nm);
left = [];
}
return {
g,
xs,
ms,
from: first,
now: (nm - 1 + +T.slice(8) / dim(ms[nm - 1])) / nm,
xl: ms.map((q, i) => ({ x: i / nm, t: MONTHS[+q.slice(5) - 1][0] })),
vl: [...Array(nm + 1)].map((_, i) => i / nm),
};
}
const fiveColumns = mo => ({
vl: [0, 0.2, 0.4, 0.6, 0.8, 1],
xl: [0, 6, 12, 18, 24].map(i => ({ x: i / 30, t: String(dateOf(mo[i]).getDate()) })),
});
const barCentre = (r, i) => (r.xs ? r.xs[i] : (i + 0.5) / r.bars.length); // the middle of bar or point i, from 0 to 1
const canGlide = r => !!(r.tips && r.kind === "bars" && r.bars.some(v => v));
function glideMarks(r, i, avgOn) {
const n = r.bars.length,
b0 = r.min || 0,
top = r.max - b0,
v = r.bars[i],
x = (barCentre(r, i) * 100).toFixed(3) + "%",
y = u => Math.max(0, ((u - b0) / top) * 100).toFixed(3) + "%";
return (
'<i class="n4-sl" style="left:' +
x +
";bottom:" +
(r.line ? "0" : y(v)) +
'"></i>' +
(r.line ? '<i class="n4-sd" style="left:' + x + ";bottom:" + y(v) + '"></i>' : "") +
(r.line && avgOn && r.av && r.av[i] ? '<i class="n4-sd n4-sa" style="left:' + x + ";bottom:" + y(r.av[i]) + '"></i>' : "")
);
}
function barGraph(r, avgOn, pick) {
const n = r.bars.length,
b0 = r.min || 0,
top = r.max - b0,
bw = r.bw || 0.6;
let h =
'<div class="n4-ch' +
(avgOn ? " n4-avg" : "") +
(pick != null ? " n4-gon" : "") +
(drawStill ? " n4-still" : "") +
'"><div class="n4-pl' +
(canGlide(r) ? " n4-gl" : "") +
'">';
r.ticks.forEach(t => {
h += '<span class="n4-hl" style="bottom:' + ((t - b0) / top) * 100 + '%"><b>' + hourAxis(t) + "</b></span>";
});
(r.vl || []).forEach(x => {
h += '<span class="n4-vl" style="left:' + x * 100 + '%"></span>';
});
h += '<div class="n4-bars">';
if (r.line) h += lineGraph(r, n, b0, top, pick);
else if (r.dots)
r.bars.forEach((v, i) => {
if (!v) return;
const lo = r.lo[i],
hi = r.hi[i];
h +=
'<em data-i="' +
i +
'" class="n4-dot' +
(i === pick ? " n4-sel" : "") +
'" style="left:' +
barCentre(r, i) * 100 +
"%;bottom:calc(" +
((lo - b0) / top) * 100 +
"% - 4px);height:calc(" +
((hi - lo) / top) * 100 +
'% + 8px)"></em>';
});
else
r.bars.forEach((v, i) => {
if (!v) return;
const w = (bw / n) * 100,
l = barCentre(r, i) * 100 - w / 2;
h +=
'<em data-i="' +
i +
'"' +
(i === pick ? ' class="n4-sel"' : "") +
' style="left:' +
l +
"%;width:" +
w +
"%;height:" +
Math.max(0.6, ((v - b0) / top) * 100) +
'%"></em>';
});
h += "</div>";
if (r.avg && !r.line) {
const f = r.avg.from || 0,
l = (barCentre(r, f) - bw / n / 2) * 100;
h += '<span class="n4-av" style="bottom:' + ((r.avg.v - b0) / top) * 100 + "%;left:" + l + '%"><b>' + r.avg.text + "</b></span>";
}
if (r.empty) h += '<div class="n4-empty">' + r.empty + "</div>";
h += '<div class="n4-mk">' + (pick != null && !avgOn ? glideMarks(r, pick, false) : "") + "</div>";
h += '</div><div class="n4-xl">';
(r.xl || []).forEach(s => {
h += '<span class="' + (s.c ? "n4-c" : "") + (s.on ? " n4-on" : "") + '" style="left:' + s.x * 100 + '%">' + s.t + "</span>";
});
return h + "</div></div>";
}
function smoothPath(P) {
if (P.length < 2) return P.length ? "M" + P[0][0] + " " + P[0][1] : "";
const n = P.length,
dx = [],
m = [],
t = [];
for (let i = 0; i < n - 1; i++) {
dx[i] = P[i + 1][0] - P[i][0];
m[i] = dx[i] ? (P[i + 1][1] - P[i][1]) / dx[i] : 0;
}
t[0] = m[0];
t[n - 1] = m[n - 2];
for (let i = 1; i < n - 1; i++)
t[i] = m[i - 1] * m[i] <= 0 ? 0 : (3 * (dx[i - 1] + dx[i])) / ((2 * dx[i] + dx[i - 1]) / m[i - 1] + (dx[i] + 2 * dx[i - 1]) / m[i]);
let d = "M" + P[0][0].toFixed(1) + " " + P[0][1].toFixed(1);
for (let i = 0; i < n - 1; i++) {
const h = dx[i] / 3;
d +=
" C" +
[P[i][0] + h, P[i][1] + t[i] * h, P[i + 1][0] - h, P[i + 1][1] - t[i + 1] * h, P[i + 1][0], P[i + 1][1]]
.map(v => v.toFixed(1))
.join(" ");
}
return d;
}
function lineGraph(r, n, b0, top, pick) {
const cy = r.cy,
now = cy ? (r.now != null ? r.now : cy.to / n) * 1000 : 0,
X = i => {
const x = barCentre(r, i) * 1000;
return cy ? Math.min(x, now) : x;
},
Y = v => (1 - (v - b0) / top) * 1000;
const P = [],
A = [],
at = [];
r.bars.forEach((v, i) => {
if (v) {
P.push([X(i), Y(v)]);
at.push(i);
if (r.av) A.push([P[P.length - 1][0], Y(r.av[i])]);
}
});
if (cy && cy.v && (!at.length || at[0] > 0) && cy.pre) {
const q = [X(0), Y(cy.pre)];
P.unshift(q);
if (A.length) A.unshift([q[0], A[0][1]]);
}
if (cy && cy.v && P.length && now - P[P.length - 1][0] > 1) {
P.push([now, P[P.length - 1][1]]);
if (A.length) A.push([now, A[A.length - 1][1]]);
}
const one = P.length === 1;
if (one) {
const [x, y] = P[0];
P.unshift([Math.max(0, x - 70), y]);
} // a single value is a short flat line
let h = '<div class="n4-lw n4-lm"><div>';
if (r.fill && at.length > 1)
h +=
'<svg class="n4-lg n4-lf" viewBox="0 0 1000 1000" preserveAspectRatio="none"><defs><linearGradient id="n4lf" x1="0" y1="' +
Math.min(...P.map(q => q[1])).toFixed(0) +
'" x2="0" y2="1000" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="var(--c)" stop-opacity=".28"/><stop offset="1" stop-color="var(--c)" stop-opacity="0"/></linearGradient></defs><path d="' +
smoothPath(P) +
" L" +
P[P.length - 1][0] +
" 1000 L" +
P[0][0] +
' 1000 Z"/></svg>'; // soft fill under the line, like the graph in Apple's new Health app
h +=
'<svg class="n4-lg" viewBox="0 0 1000 1000" preserveAspectRatio="none"><path d="' +
smoothPath(P) +
'" vector-effect="non-scaling-stroke"/></svg></div></div>';
if (A.length === 1) {
A[0][0] = 0;
A.push([1000, A[0][1]]);
} // one workout in the range still gets its Average line
if (A.length > 1)
h +=
'<div class="n4-lgav"><svg viewBox="0 0 1000 1000" preserveAspectRatio="none"><path d="' +
smoothPath(A) +
'" vector-effect="non-scaling-stroke"/></svg></div>';
return h;
}
const pickedDayOf = k => (PAGE && PAGE.kind === k && PAGE.day && PAGE.day !== TODAY && HOME_PAGES[k].i.dayR ? PAGE.day : null); // D for the day you came from
const rangeData = (k, st) => {
const R = HOME_PAGES[k].i.ranges,
d = st.r === "D" && pickedDayOf(k);
if (d) return HOME_PAGES[k].i.dayR(d);
return (weekStartDay() && R[st.r + "_m"]) || R[st.r];
};
function graphHead(cfg, r, i, avgOn) {
let u = r.unit === undefined ? cfg.unit : r.unit,
lbl = r.label,
val = r.value;
const f = r.fv || fmtNumber;
if (i != null) {
lbl = r.tips[i];
val = f(r.bars[i]);
if (r.pu) u = r.pu; // Workouts bars are minutes (or hours), the heading counts workouts
}
if (r.ex) return exerciseGraphHead(r, i, u);
if (u === "workouts" || u === "exercises") {
lbl = u[0].toUpperCase() + u.slice(1) + (lbl === "Total" || lbl === "Today" ? "" : ", " + lbl);
u = "";
} // the long word stands small above the number
if (val === "1" && u && /s$/.test(u)) u = u.slice(0, -1);
const la = avgOn && r.line && r.av ? r.av.filter(Boolean).pop() : 0; // with Average on, its number stands on the right in the colour of its line
if (la)
return (
'<div class="n4-hd2 n4-hda"><span>Average</span><b>' +
f(i != null && r.av[i] ? r.av[i] : la) +
(u ? "<small>" + u + "</small>" : "") +
"</b></div><span>" +
lbl +
"</span><b>" +
val +
(u ? "<small>" + u + "</small>" : "") +
"</b>"
);
const sd = i == null && r.side ? '<div class="n4-hd2"><span>' + r.side[0] + "</span><b>" + r.side[1] + "</b></div>" : ""; // what the bars show, when that is not what is counted
if (cfg === HOME_PAGES.n4sleep.i) val = val.replace(/(\d+)h (\d+)m/, "$1<small>h</small> $2<small>m</small>");
return sd + "<span>" + lbl + "</span><b>" + val + (u ? "<small>" + u + "</small>" : "") + "</b>";
}
function exerciseGraphHead(r, i, u) {
const x = r.ex,
j =
i != null
? i
: x.j != null
? x.j
: r.bars.reduce(
(b, v, k) => (v && (b < 0 || v > r.bars[b] || (v === r.bars[b] && x.sets[k].reps >= x.sets[b].reps)) ? k : b),
-1
),
z = x.sets[j];
return (
(z && !x.bw
? '<div class="n4-hd2 n4-hxs' +
((fmtNumber(z.kg) + z.reps).length > 5 ? " n4-hxl" : "") +
'"><span>' +
(i != null && x.by ? "This set" : "Best set") +
"</span><b>" +
fmtNumber(z.kg) +
"<small>kg</small><u>×</u>" +
z.reps +
"</b></div>"
: "") +
"<span>" +
(i != null ? r.tips[i] : x.t) +
"</span><b>" +
(!z
? "0<small>" + u + "</small>"
: x.bw
? z.reps + "<small>" + (z.reps === 1 ? "rep" : "reps") + "</small>"
: fmtNumber(z.kg) + "<small>kg</small>") +
"</b>"
);
}
const averageButtonText = (r, on, i) => {
const v = on && r.ex && r.av ? (i != null ? r.av[i] : r.mean) : 0;
return "Average" + (v ? "<em>" + fmtNumber(v) + "<small>" + (r.ex.bw ? "reps" : "kg") + "</small></em>" : "");
};
function graphPageBody(k) {
const cfg = HOME_PAGES[k].i,
st = graphState(k),
r = rangeData(k, st);
const canAvg = !!r.avg && (cfg.avgRanges || []).indexOf(st.r) >= 0;
if (!canAvg) st.avg = false;
if (st.avg || st.pick == null || !canGlide(r) || !r.bars[st.pick]) st.pick = null;
let h =
(cfg.top ? cfg.top(st.r) : "") +
'<div class="n4-hd' +
(st.pick != null ? " n4-pick" : "") +
'">' +
graphHead(cfg, r, st.pick, st.avg) +
"</div>";
h += '<div id="n4viz">' + (r.kind === "html" ? r.html : barGraph(r, st.avg, st.pick)) + "</div>";
h +=
'<div id="n4pill">' +
(canAvg
? '<button class="n4-pill' + (st.avg ? " n4-on" : "") + '" data-a="n4avg">' + averageButtonText(r, st.avg) + "</button>"
: r.pill !== undefined
? r.pill
: !r.ex && cfg.avgRanges && cfg.avgRanges.length
? '<div class="n4-pill n4-off">Average</div>'
: "") +
"</div>";
h +=
'<div id="n4below">' +
(st.r === "D" && pickedDayOf(k)
? cfg.dayBelow(pickedDayOf(k))
: (cfg.below && (cfg.below[st.r] !== undefined ? cfg.below[st.r] : cfg.below.all)) || "") +
"</div>";
return h;
}
const rangesOf = k => (HOME_PAGES[k] && HOME_PAGES[k].i && HOME_PAGES[k].i.rk) || ALL_RANGES; // a page can have fewer ranges (Scale weight: W M 6M Y)
function rangeSwitchHtml(k) {
const st = graphState(k),
rk = rangesOf(k);
if (rk.indexOf(st.r) < 0) st.r = rk[0];
const i = rk.indexOf(st.r);
return (
'<div class="n4-seg" style="grid-template-columns:repeat(' +
rk.length +
',1fr)"><i class="n4-th" style="width:calc((100% - 4px) / ' +
rk.length +
");transform:translateX(" +
i * 100 +
'%)"></i>' +
rk
.map(
x =>
'<button data-a="n4r" data-r="' +
x +
'"' +
(x === st.r ? ' class="on"' : "") +
' style="font-weight:' +
(x === st.r ? 600 : 500) +
'">' +
x +
"</button>"
)
.join("") +
"</div>"
);
}
function dateAxis(n) {
const pad = "padding:0 calc(50% / " + n + ")";
if (n < 3)
return (
'<div class="n4-ebt" style="' +
pad +
'"><i></i><span></span>' +
(n > 1 ? "<i></i>" : "") +
'</div><div class="n4-ebx" style="' +
pad +
'"><span>1st</span>' +
(n > 1 ? "<span>" + ordinal(n) + "</span>" : "") +
"</div>"
);
const m = Math.round((n - 1) / 2),
f = m / (n - 1);
return (
'<div class="n4-ebt" style="' +
pad +
'"><i></i><span style="flex:' +
m +
'"></span><i></i><span style="flex:' +
(n - 1 - m) +
'"></span><i></i></div>' +
'<div class="n4-ebx n4-ebx3" style="' +
pad +
'"><div><span>1st</span><span style="left:' +
(f * 100).toFixed(2) +
'%">' +
ordinal(m + 1) +
"</span><span>" +
ordinal(n) +
"</span></div></div>"
);
}
let drawStill = false; // picking a bar redraws the graph without making it rise again
const graphStates = {}; // per page: { r: range, avg: on/off, pick: bar index }
const graphState = k => graphStates[k] || (graphStates[k] = { r: (HOME_PAGES[k].i || {}).def || "W", avg: false, pick: null });
document.addEventListener(
"pointerdown",
e => {
const t = e.target,
in_ = sel => !!(t.closest && t.closest(sel));
if ((pickedCardDay.sets != null || pickedCardDay.ex != null) && !in_(".n4-dcard,.n4-wkcard")) {
["sets", "ex"].forEach(k => {
if (pickedCardDay[k] != null) {
pickedCardDay[k] = null;
redrawDayCard(k);
}
});
}
if (pickedWorkoutDay != null && !in_(".n4-dcard,.n4-wkcard")) {
pickedWorkoutDay = null;
redrawWorkoutsCard();
}
if (pickedHour != null && !in_(".n4-mbars")) {
const b = $(".n4-mbars");
if (b) showHour(b, null);
else pickedHour = null;
}
const k = PAGE && PAGE.kind;
if (k && HOME_PAGES[k] && HOME_PAGES[k].i && !in_(".n4-pl") && !in_(".n4-seg")) {
const st = graphState(k);
if (st.pick != null) {
st.pick = null;
drawStill = true;
redrawGraph();
drawStill = false;
}
}
},
true
);
let glide = null;
function glideIndexAt(pl, r, x) {
const rc = pl.getBoundingClientRect(),
p = (x - rc.left) / rc.width;
let k = -1,
d = 1e9;
r.bars.forEach((v, i) => {
const q = Math.abs(barCentre(r, i) - p);
if (v && q < d) {
d = q;
k = i;
}
});
return k;
}
function showGlide(i) {
const box = $("#n4in"),
k = PAGE && PAGE.kind;
if (!glide || !box || glide.k !== k || !HOME_PAGES[k] || !HOME_PAGES[k].i) return;
const cfg = HOME_PAGES[k].i,
st = graphState(k),
r = rangeData(k, st),
hd = $(".n4-hd", box),
mk = $(".n4-mk", box),
ch = $(".n4-ch", box);
if (!hd || !mk || !ch) return;
hd.classList.toggle("n4-pick", i != null);
hd.innerHTML = graphHead(cfg, r, i, st.avg);
const pb = $(".n4-pill.n4-on", box);
if (pb && r.ex) pb.innerHTML = averageButtonText(r, true, i);
mk.innerHTML = i != null ? glideMarks(r, i, st.avg) : "";
ch.classList.toggle("n4-gon", i != null);
$$(".n4-bars [data-i]", ch).forEach(b => b.classList.toggle("n4-sel", i != null && b.dataset.i === String(i)));
}
document.addEventListener("pointerdown", e => {
const pl = e.target.closest && e.target.closest(".n4-gl"),
k = PAGE && PAGE.kind;
if (!pl || e.button > 0 || glide || !k || !HOME_PAGES[k] || !HOME_PAGES[k].i) return;
const st = graphState(k),
i = glideIndexAt(pl, rangeData(k, st), e.clientX);
if (i < 0) return;
glide = { id: e.pointerId, k, x: e.clientX, t: Date.now(), i, was: st.pick, moved: false };
showGlide(i);
});
document.addEventListener("pointermove", e => {
if (!glide || glide.id !== e.pointerId) return;
const pl = $("#n4in .n4-gl"),
k = PAGE && PAGE.kind;
if (!pl || k !== glide.k) return;
if (Math.abs(e.clientX - glide.x) > 6) glide.moved = true;
const i = glideIndexAt(pl, rangeData(k, graphState(k)), e.clientX);
if (i >= 0 && i !== glide.i) {
glide.i = i;
showGlide(i);
}
});
const endGlide = e => {
if (!glide || glide.id !== e.pointerId) return;
const G = glide,
st = HOME_PAGES[G.k] && HOME_PAGES[G.k].i ? graphState(G.k) : null;
if (!st || !PAGE || PAGE.kind !== G.k) {
glide = null;
return;
}
if (e.type === "pointercancel")
st.pick = G.was; // the finger was scrolling the page
else st.pick = !G.moved && Date.now() - G.t < 350 && !st.avg && G.was !== G.i ? G.i : null; // a quick tap keeps the bar
showGlide(st.pick);
glide = null;
};
document.addEventListener("pointerup", endGlide);
document.addEventListener("pointercancel", endGlide);
const wrapHomePage = (k, body, cls) => '<div class="n4' + (cls ? " " + cls : "") + '" data-n4="' + k + '">' + body + "</div>";
function homePageHtml(k) {
if (k === "n4steps")
fillHealthPage(
k,
d => (dayRecords[d] || {}).st || 0,
v => settingNumber(Math.round(v)),
"No steps yet",
"NitFit can't read your steps yet. When that link is built, every day fills in here by itself."
);
if (k === "n4sleep")
fillHealthPage(
k,
sleepHours,
v => {
const m = Math.round(v * 60);
return Math.floor(m / 60) + "h " + (m % 60) + "m";
},
"No sleep yet",
"Once your band is linked, every night fills in here by itself."
);
if (k.startsWith("n4h_")) buildExercisePage(k);
if (k.startsWith("n4b_") && HOME_PAGES[k]) fillBandPage(k); // the pages of the Health tab (health/)
syncDayRecords();
return colorPage(k, homePageUntoned(k));
}
function homePageUntoned(k) {
if (PAGE_VIEWS[k]) return PAGE_VIEWS[k](); // Settings, Body details and their pages
if (k === "n4score") return wrapHomePage(k, scorePageHtml(PAGE.day || TODAY), "n4-quiet"); // speed: only the ring moves, once the page has stopped sliding
if (k === "n4weighin")
return wrapHomePage(
k,
'<div class="n4-pg n4-k-weigh n4-wipg"><div class="n4-snav">' +
backButton +
'<div class="n4-tt">Weigh-in</div></div><div id="n4wi">' +
weighInPageBody() +
"</div></div>"
);
if (!HOME_PAGES[k]) return "";
drawStill = true; // speed: a page slides in with its graph finished; only a change of range moves it
const graph = rangeSwitchHtml(k) + '<div id="n4in">' + graphPageBody(k) + "</div>";
drawStill = false;
return wrapHomePage(k, HOME_PAGES[k].h.replace('<div id="app"></div>', graph));
}
function redrawGraph() {
const k = PAGE && PAGE.kind,
box = $("#n4in");
if (!k || !box || !HOME_PAGES[k] || !HOME_PAGES[k].i) return;
const st = graphState(k),
seg = $("#page .n4-seg");
if (seg) {
$(".n4-th", seg).style.transform = "translateX(" + rangesOf(k).indexOf(st.r) * 100 + "%)";
$$("button", seg).forEach(b => {
b.style.fontWeight = b.dataset.r === st.r ? "600" : "500";
b.classList.toggle("on", b.dataset.r === st.r);
});
}
const h = graphPageBody(k),
j = h.indexOf('<div id="n4below">'),
nb = $("#n4below", box);
if (j > 0 && nb && box._n4b === h.slice(j)) {
while (box.firstChild && box.firstChild !== nb) box.removeChild(box.firstChild);
nb.insertAdjacentHTML("beforebegin", h.slice(0, j));
} else {
box.innerHTML = h;
box._n4b = j > 0 ? h.slice(j) : null;
}
requestAnimationFrame(layStacks);
}
ACT.n4go = el => {
const k = el.dataset.k;
if (!PAGE && k === "n4body") return openPage({ kind: k, tone: "m" });
if (PAGE && PAGE.kind === "n4score" && /^n4(sets|ex|workouts|m_\w+)$/.test(k)) {
const st = graphState(k),
r0 = st.r;
st.r = "D";
st.pick = null;
return openPage({ kind: k, day: PAGE.day || TODAY, _r0: r0 });
}
openPage({ kind: k });
};
ACT.n4r = el => {
const k = PAGE && PAGE.kind;
if (!k) return;
const st = graphState(k);
if (st.r === el.dataset.r) return;
st.r = el.dataset.r;
st.pick = null;
haptic();
redrawGraph();
};
ACT.n4avg = () => {
const k = PAGE && PAGE.kind;
if (!k) return;
const st = graphState(k);
haptic();
if (st.pick != null) {
st.pick = null;
drawStill = true;
redrawGraph();
drawStill = false;
}
st.avg = !st.avg;
const ch = $("#n4in .n4-ch"),
pill = $("#n4in .n4-pill");
if (!ch || !pill) return redrawGraph();
void ch.offsetWidth;
ch.classList.toggle("n4-avg", st.avg);
pill.classList.toggle("n4-on", st.avg);
const hd = $("#n4in .n4-hd");
if (hd) hd.innerHTML = graphHead(HOME_PAGES[k].i, rangeData(k, st), null, st.avg);
pill.innerHTML = averageButtonText(rangeData(k, st), st.avg);
};
const dayKindOf = dk => (/^chest/.test(dk) ? "c" : /^back/.test(dk) ? "b" : /^legs/.test(dk) ? "l" : "");
const KIND_PICTURES = {
c: "pictures/workouts-small/chest.webp",
b: "pictures/workouts-small/back.webp",
l: "pictures/workouts-small/legs-front.webp",
lB: "pictures/workouts-small/legs-back.webp",
};
const MUSCLE_KEYS = {
Biceps: "biceps",
Calves: "calves",
Chest: "chest",
Core: "abs",
Abs: "abs",
Forearms: "forearms",
Glutes: "glutes",
Hamstrings: "hams",
Lats: "lats",
Quads: "quads",
"Rear delts": "reardelts",
"Rear Delts": "reardelts",
Shoulders: "frontdelts",
"Front Delts": "frontdelts",
"Side delts": "sidedelts",
"Side Delts": "sidedelts",
Traps: "traps",
Triceps: "triceps",
"Upper back": "upperback",
"Upper Back": "upperback",
"Upper Chest": "chest",
"Mid Chest": "chest",
"Lower Chest": "chest",
"Lower Abs": "abs",
"Upper Abs": "abs",
Obliques: "abs",
};
const DAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
let syncedState = "";
function trainingDays() {
const days = {},
T = TODAY;
Object.values(S.sets).forEach(x => {
if (x.w || !x.d || x.d > T) return;
const s = S.sessions[x.sessionId];
const r = (days[x.d] = days[x.d] || { sets: [], ses: {} });
r.sets.push(x);
if (s) r.ses[s.id] = s;
});
return days;
}
const memo = { e: null, n: -1, s: null, m: {} };
function makeMemo(k, fn) {
if (memo.e !== EV || memo.n !== EV.length || memo.s !== S.sets) {
memo.e = EV;
memo.n = EV.length;
memo.s = S.sets;
memo.m = {};
}
const m = memo.m;
return k in m ? m[k] : (m[k] = fn());
}
function lazyField(o, k, fn) {
Object.defineProperty(o, k, {
configurable: true,
enumerable: true,
get() {
const v = fn();
Object.defineProperty(o, k, { configurable: true, enumerable: true, writable: true, value: v });
return v;
},
});
return o;
}
const sessionMinutes = s => makeMemo("min" + s.id, () => sesMins(s)); // first set to last set (sesTime in workout/plan.js)
const exerciseName = id => makeMemo("nm" + id, () => (getEx(id) || {}).n || id);
const sessionName = s => s.name || (DAYS[s.dayKey] || {}).name || "Workout";
function syncDayRecords() {
const sig =
Object.keys(S.sets).length +
":" +
Object.keys(S.sessions).length +
":" +
Object.keys(S.weights).length +
":" +
(EV.length ? EV[EV.length - 1].id : "");
if (sig === syncedState) return;
syncedState = sig;
const D = trainingDays(),
T = TODAY;
Object.keys(dayRecords).forEach(d => {
const r = dayRecords[d];
Object.assign(r, { f: 0, s: 0, x: [], t: "", n: "", h: 0, m: 0 });
delete r.pl;
});
Object.keys(D).forEach(d => {
const r = (dayRecords[d] =
dayRecords[d] || (DEMO ? { k: 300, kt: 1100, st: 4000, di: 2.9, el: 10 } : { k: 0, kt: 0, st: 0, di: 0, el: 0 })),
day = D[d],
ses = Object.values(day.ses);
const per = {};
day.sets.forEach(x => {
per[x.exId] = (per[x.exId] || 0) + 1;
});
const main = ses.sort((a, b) => sessionSets(b.id).length - sessionSets(a.id).length)[0];
const plan = main && main.items ? main.items.reduce((a, it) => a + (it.n || it.sets || 0), 0) : 0;
r.s = day.sets.length;
r.x = Object.values(per).sort((a, b) => b - a);
r.t = main ? dayKindOf(main.dayKey || "") : "";
r.n = main ? sessionName(main) : "";
r.h = main ? new Date(sesTime(main).a).getHours() : 7;
r.m = ses.reduce((a, s) => a + sessionMinutes(s, sessionSets(s.id)), 0);
const sc = brainDayScore(d);
r.f = sc ? sc.total / 100 : plan ? Math.min(1, r.s / plan) : Math.min(1, r.s / 18);
r.sc = sc;
});
if (!DEMO) {
const ks = Object.keys(D).sort();
if (ks.length)
for (let d = ks[0]; d <= T; d = shiftDay(d, 1))
if (!dayRecords[d]) dayRecords[d] = { f: 0, s: 0, x: [], t: "", n: "", h: 0, m: 0, k: 0, kt: 0, st: 0, di: 0, el: 0 };
}
const dk = brainQueue(T, 1)[0],
tr = dayRecords[T];
if (tr && !tr.s && dk && planFor(dk).length) tr.pl = { t: dayKindOf(dk), x: planFor(dk).length };
Object.keys(setsByExercise).forEach(k => delete setsByExercise[k]);
Object.keys(musclesByExercise).forEach(k => delete musclesByExercise[k]);
const byEx = {};
Object.keys(D)
.sort()
.forEach(d =>
D[d].sets.forEach(x => {
const nm = exerciseName(x.exId);
((byEx[nm] = byEx[nm] || {})[d] = byEx[nm][d] || []).push(x);
})
);
Object.keys(byEx).forEach(nm => {
setsByExercise[nm] = Object.keys(byEx[nm])
.sort()
.map(d => [d, byEx[nm][d].map(x => (x.kg || 0) + "x" + x.reps).join(",")]);
const id = byEx[nm][Object.keys(byEx[nm])[0]][0].exId,
f = FOCUS[id] || [(getEx(id) || {}).m],
mm = {};
f.forEach((m, i) => {
const k = MUSCLE_KEYS[m];
if (k && mm[k] == null) mm[k] = i ? 0.5 : 1;
});
musclesByExercise[nm] = mm;
});
exerciseHistoryCache = null;
weekStatsCache = null;
fillGraphPages(D);
fillScalePage();
}
function niceMax(v) {
if (v <= 4) return 4;
const p = Math.pow(10, Math.floor(Math.log10(v))),
m = [1, 2, 2.5, 4, 5, 8, 10].find(q => q * p >= v);
let n = m * p;
if (n % 2) n += 1;
return n;
}
function barRange(kind, bars, bw, vl, xl, tips, value, extra) {
const mx = niceMax(Math.max(1, ...bars) * 1.12);
return Object.assign(
{ kind: "bars", label: "Total", value: fmtNumber(value), bars, max: mx, ticks: [0, mx / 2, mx], bw, vl, xl, tips },
extra || {}
);
}
function rangeBuckets(mon) {
const T = TODAY,
td = dateOf(T),
w0 = shiftDay(T, -((td.getDay() + 7 - mon) % 7));
const week = [...Array(7)].map((_, i) => shiftDay(w0, i));
const month = [...Array(30)].map((_, i) => shiftDay(T, i - 29));
const y = td.getFullYear(),
yr = [...Array(12)].map((_, i) => y + "-" + String(i + 1).padStart(2, "0"));
return lazyField({ T, week, month, yr }, "six", () => monthsInWeeks(6, mon));
}
const hoursMinutesHtml = m => {
m = Math.round(m);
const h = Math.floor(m / 60),
r = m % 60;
return h >= 100
? fmtNumber(Math.round(m / 60)) + "<small>h</small>"
: (h ? h + "<small>h</small>" : "") + (r || !h ? (h ? " " : "") + r + "<small>m</small>" : "");
};
function fillGraphPage(key, unit, dayV0, headOf, opts) {
const D = daysFromLog,
P = HOME_PAGES[key];
const DV = {},
dayV = d => (d in DV ? DV[d] : (DV[d] = dayV0(d)));
const R = {},
o = opts || {},
avgT = (v, u) => (o.hours && u === "hr" ? v.toFixed(1) + " hr" : o.mins ? v.toFixed(1) + " min" : v.toFixed(1));
const sum = ds => ds.reduce((a, d) => a + dayV(d), 0),
heads = ds => headOf(ds);
const tm = ds => (o.hours ? { side: ["Time", hoursMinutesHtml(sum(ds))] } : {}); // the bars are time, so the time stands beside the count
const first = Object.keys(D).reduce((a, d) => (a && a < d ? a : d), "") || TODAY,
avg = (bars, label, u, f0, to0) => {
const from =
f0 != null
? f0
: Math.max(
0,
bars.findIndex(v => v > 0)
);
const b = bars.slice(from, to0);
const v = b.length ? b.reduce((a, x) => a + x, 0) / b.length : 0;
return { v, label, text: avgT(v, u) + " a " + (/^D/.test(label) ? "day" : /^W/.test(label) ? "week" : "month"), from };
}; // the number says what it is, "15.7 a week"
[0, 1].forEach(mon => {
const B = rangeBuckets(mon),
sfx = mon ? "_m" : "",
T = B.T,
td = dateOf(T);
const dayR = d => {
const hb = Array(24).fill(0);
(D[d] ? D[d].sets : []).forEach(x => {
const h = new Date(x.ts).getHours();
hb[h] += o.hourV ? o.hourV(x) : 1;
});
if (o.hourFix) o.hourFix(hb, d);
return barRange(
"D",
hb,
0.7,
[0, 0.25, 0.5, 0.75, 1],
[
{ x: 0, t: "12 AM" },
{ x: 0.25, t: "6 AM" },
{ x: 0.5, t: "12 PM" },
{ x: 0.75, t: "6 PM" },
],
[...Array(24)].map((_, h) => hourName(h) + " to " + hourName((h + 1) % 24)),
heads([d]),
Object.assign(tm([d]), d === T ? {} : { label: longDayName(d) }, o.pu ? { pu: "min" } : {})
);
};
if (!mon) {
lazyField(R, "D", () => dayR(T));
P.i.dayR = dayR;
}
lazyField(R, "W" + sfx, () => {
const wv = B.week.map(d => (d > T ? 0 : dayV(d)));
return barRange(
"W",
wv,
0.7,
[...Array(8)].map((_, i) => i / 7),
B.week.map((d, i) => ({ x: i / 7, t: DAYS_SHORT[dateOf(d).getDay()], on: d === T })),
B.week.map(d => DAYS_SHORT[dateOf(d).getDay()] + " " + dateOf(d).getDate() + " " + MONTHS_SHORT[dateOf(d).getMonth()]),
heads(B.week.filter(d => d <= T)),
Object.assign(
tm(B.week.filter(d => d <= T)),
{
avg: avg(
wv,
"Daily average",
"min",
Math.max(
0,
B.week.findIndex(d => d >= first)
),
B.week.indexOf(T) + 1
),
},
o.pu ? { pu: "min" } : {}
)
);
}); // Average works on W too
lazyField(R, "M" + sfx, () => {
const mb = B.month.map(dayV),
five = fiveColumns(B.month);
return barRange(
"M",
mb,
0.66,
five.vl,
five.xl,
B.month.map(d => DAYS_SHORT[dateOf(d).getDay()] + " " + dateOf(d).getDate() + " " + MONTHS_SHORT[dateOf(d).getMonth()]),
heads(B.month),
Object.assign(tm(B.month), { avg: avg(mb, "Daily average", "min") }, o.pu ? { pu: "min" } : {})
);
});
lazyField(R, "6M" + sfx, () => {
const G = B.six,
wb = G.g.map(q => {
const ds = q.filter(d => d <= T);
const v = sum(ds);
return o.hours ? Math.round((v / 60) * 100) / 100 : v;
});
return barRange(
"6M",
wb,
0.66,
G.vl,
G.xl,
G.g.map(q => "Week of " + dateOf(q[0]).getDate() + " " + MONTHS_SHORT[dateOf(q[0]).getMonth()]),
heads(G.g.flat().filter(d => d <= T)),
Object.assign(
tm(G.g.flat().filter(d => d <= T)),
{ xs: G.xs, avg: avg(wb, "Weekly average", o.hours ? "hr" : "") },
o.hours ? { pu: "hr" } : {}
)
);
});
if (!mon)
lazyField(R, "Y", () => {
const yd = m => Object.keys(D).filter(d => d.slice(0, 7) === m);
const yb = B.yr.map(m => {
const v = sum(yd(m));
return o.hours ? Math.round((v / 60) * 100) / 100 : v;
});
return barRange(
"Y",
yb,
0.62,
[...Array(13)].map((_, i) => i / 12),
B.yr.map((m, i) => ({ x: i / 12, t: MONTHS[i][0] })),
B.yr.map((m, i) => MONTHS[i].slice(0, 3) + " " + td.getFullYear()),
heads(B.yr.flatMap(yd)),
Object.assign(
tm(B.yr.flatMap(yd)),
{ avg: avg(yb, "Monthly average", o.hours ? "hr" : "", null, td.getMonth() + 1) },
o.hours ? { pu: "hr" } : {}
)
);
});
});
P.i.ranges = R;
P.i.unit = unit;
P.i.avgRanges = ["W", "M", "6M", "Y"];
if (o.below) {
P.i.below = o.below();
P.i.dayBelow = d => o.below(d);
}
}
const longDayName = d => DAYS_SHORT[dateOf(d).getDay()] + " " + dateOf(d).getDate() + " " + MONTHS_SHORT[dateOf(d).getMonth()];
let daysFromLog = {};
function fillGraphPages(D) {
daysFromLog = D;
const setsOf = d => (D[d] ? D[d].sets.length : 0),
exOf = d => (D[d] ? new Set(D[d].sets.map(x => x.exId)).size : 0);
const sesOf = d => (D[d] ? Object.values(D[d].ses) : []),
minsOf = d => sesOf(d).reduce((a, s) => a + sessionMinutes(s, sessionSets(s.id)), 0);
fillGraphPage("n4sets", "sets", setsOf, ds => ds.reduce((a, d) => a + setsOf(d), 0), { below: d => listsBelow("sets", null, d) });
fillGraphPage("n4ex", "exercises", exOf, ds => ds.reduce((a, d) => a + exOf(d), 0), {
below: d => listsBelow("ex", null, d),
hourV: () => 0, // an hour's bar counts the exercises you started then, not their sets
hourFix: (hb, d) => {
const seen = {};
(D[d] ? D[d].sets.slice() : [])
.sort((a, b) => (a.ts < b.ts ? -1 : 1))
.forEach(x => {
if (!seen[x.exId]) {
seen[x.exId] = 1;
hb[new Date(x.ts).getHours()]++;
}
});
},
});
fillGraphPage("n4workouts", "workouts", minsOf, ds => ds.reduce((a, d) => a + sesOf(d).length, 0), {
pu: 1,
hours: 1,
mins: 1,
hourV: () => 0,
hourFix: (hb, T) =>
sesOf(T).forEach(s => {
hb[new Date(sesTime(s).a).getHours()] += sessionMinutes(s, sessionSets(s.id));
}),
below: d => listsBelow("work", null, d),
});
const mw = x => musclesByExercise[exerciseName(x.exId)] || {},
r1 = v => Math.round(v * 2) / 2;
Object.keys(MUSCLE_NAMES).forEach(k => {
const key = "n4m_" + k,
of = d => r1(D[d] ? D[d].sets.reduce((a, x) => a + (brainSetCounts(x) ? mw(x)[k] || 0 : 0), 0) : 0); // hard sets only (T1)
HOME_PAGES[key] = graphPage(MUSCLE_NAMES[k], "n4-k-body", "sets");
fillGraphPage(key, "sets", of, ds => r1(ds.reduce((a, d) => a + of(d), 0)), {
hourV: x => (brainSetCounts(x) ? mw(x)[k] || 0 : 0),
below: d => listsBelow("mus", k, d),
});
});
}
function fillScalePage() {
const P = HOME_PAGES.n4scale;
const m = weightByDay(),
T = TODAY,
td = dateOf(T),
mon = weekStartDay(),
R = {};
const keys = Object.keys(m)
.filter(k => k <= T)
.sort(),
last = keys[keys.length - 1],
lv = last ? m[last] : 0;
const lbl =
last === T
? "Today"
: last
? DAYS_SHORT[dateOf(last).getDay()] + " " + dateOf(last).getDate() + " " + MONTHS_SHORT[dateOf(last).getMonth()]
: "Today";
const trail = vals =>
vals.map((v, i) => {
if (!v) return 0;
const w = vals.slice(Math.max(0, i - 6), i + 1).filter(Boolean);
return Math.round((w.reduce((a, b) => a + b, 0) / w.length) * 1000) / 1000;
});
const before = d => {
const k = keys.filter(q => q < d).pop();
return k ? m[k] : 0;
};
const mk = (bars, xl, vl, tips, from, to) => {
const nz = bars.filter(Boolean),
a = Math.min(...nz, nz.length ? Infinity : lv || 60),
b = Math.max(...nz, nz.length ? -Infinity : lv || 60);
let lo = Math.floor(a - 0.2),
hi = Math.ceil(b + 0.2);
if ((hi - lo) % 2) {
if (a - lo < hi - b) lo--;
else hi++;
}
return {
kind: "bars",
line: true,
fill: true,
label: lbl,
value: lv ? lv.toFixed(1) : "--",
fv: v => v.toFixed(1),
bars,
av: trail(bars),
min: lo,
max: hi,
ticks: [lo, (lo + hi) / 2, hi],
bw: 0.66,
xl,
vl,
tips,
avg: nz.length ? { v: 0, text: "", label: "Average" } : null,
cy: { pre: before(from), to, v: lv, live: last === T },
};
};
const mean = ds => {
const v = ds.map(d => m[d]).filter(x => x != null);
return v.length ? Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 10) / 10 : 0;
};
const w0 = shiftDay(T, -((td.getDay() + 7 - mon) % 7)),
wk = [...Array(7)].map((_, i) => shiftDay(T, i - 6)); // W is the last 7 days, so a new week never starts empty
const W = mk(
wk.map(d => (d > T ? 0 : m[d] || 0)),
wk.map((d, i) => ({ x: i / 7, t: DAYS_SHORT[dateOf(d).getDay()], on: d === T })),
[...Array(8)].map((_, i) => i / 7),
wk.map(d => DAYS_SHORT[dateOf(d).getDay()] + " " + dateOf(d).getDate() + " " + MONTHS_SHORT[dateOf(d).getMonth()]),
wk[0],
7
);
const mo = [...Array(30)].map((_, i) => shiftDay(T, i - 29));
const M = mk(
mo.map(d => m[d] || 0),
fiveColumns(mo).xl,
fiveColumns(mo).vl,
mo.map(d => DAYS_SHORT[dateOf(d).getDay()] + " " + dateOf(d).getDate() + " " + MONTHS_SHORT[dateOf(d).getMonth()]),
mo[0],
30
);
const G = monthsInWeeks(6, mon),
H = Object.assign(
mk(
G.g.map(mean),
G.xl,
G.vl,
G.g.map(q => "Week of " + dateOf(q[0]).getDate() + " " + MONTHS_SHORT[dateOf(q[0]).getMonth()]),
G.from,
G.g.length
),
{ xs: G.xs, now: G.now }
);
const yr = [...Array(12)].map((_, i) => td.getFullYear() + "-" + String(i + 1).padStart(2, "0"));
const Y = mk(
yr.map(y => mean(keys.filter(k => k.slice(0, 7) === y))),
yr.map((y, i) => ({ x: i / 12, t: MONTHS[i][0] })),
[...Array(13)].map((_, i) => i / 12),
yr.map((y, i) => MONTHS[i].slice(0, 3) + " " + td.getFullYear()),
yr[0] + "-01",
td.getMonth() + td.getDate() / new Date(td.getFullYear(), td.getMonth() + 1, 0).getDate()
);
Object.assign(R, { W, M, "6M": H, Y });
["W", "M", "6M"].forEach(k => {
R[k + "_m"] = R[k];
});
P.i.ranges = R;
scaleMonth = M;
const B = (P.i.below = {});
["W", "M", "6M", "Y"].forEach(r => lazyField(B, r, () => weighInLists(r, m, wk, keys)));
lazyField(B, "all", () => B.W);
}
function reloadOnNewDay() {
if (
today() === TODAY ||
editing ||
holdMenu ||
cardSheet ||
activeSession() ||
($("#sheet") && $("#sheet").classList.contains("on")) ||
$("#n4cal") ||
/^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName || "")
)
return;
location.reload();
}
document.addEventListener("visibilitychange", () => {
if (document.visibilityState === "visible") reloadOnNewDay();
});
setInterval(reloadOnNewDay, 20000);
const BODY_MASK_OF = { "Upper Chest": "Chest", "Mid Chest": "Chest", "Lower Chest": "Chest", "Lower Abs": "Abs", "Upper Abs": "Abs" };
let weekStatsCache = null;
function weekStats() {
const key = TODAY + homeSettings().wkStart + ":" + Object.keys(S.sets).length;
if (weekStatsCache && weekStatsCache.key === key) return weekStatsCache;
const D = trainingDays(),
first = Object.keys(D).sort()[0] || TODAY,
weeks = [],
lifts = {};
for (let ws = weekStartDate(first); ws <= TODAY; ws = addDays(ws, 7)) weeks.push({ s: ws, e: addDays(ws, 6), n: 0 });
for (let d = weeks[0].s; d <= TODAY; d = addDays(d, 1)) {
const W = weeks[Math.floor(daysBetween(weeks[0].s, d) / 7)],
r = D[d];
if (!W || !r) continue;
W.n += Object.keys(r.ses).length;
new Set(r.sets.filter(x => x.kg > 0).map(x => x.exId)).forEach(id => {
lifts[id] = (lifts[id] || 0) + 1;
});
}
let streak = 0;
const need = brainStreakNeed();
for (let i = weeks.length - 1; i >= 0; i--) {
if (weeks[i].n >= need) streak++;
else if (i < weeks.length - 1 && !weekHasPause(weeks[i].s)) break;
} // a streak week = at least 5 of 6 sessions (T73)
return (weekStatsCache = { key, weeks, lifts, streak });
}
const sampleExerciseMuscles =
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const musclesByExercise = {
"Back squat": { quads: 1, glutes: 1 },
"Leg press": { quads: 1, glutes: 0.5 },
"Romanian deadlift": { hams: 1, glutes: 1 },
"Lying leg curl": { hams: 1 },
"Standing calf raise": { calves: 1 },
"Incline dumbbell press": { chest: 1, frontdelts: 0.5 },
"Flat bench press": { chest: 1, triceps: 0.5 },
"Seated dumbbell shoulder press": { frontdelts: 1, triceps: 0.5 },
"Cable lateral raise": { sidedelts: 1 },
"Overhead cable triceps extension": { triceps: 1 },
"Pull-ups": { lats: 1, biceps: 0.5 },
"Lat pulldown": { lats: 1, biceps: 0.5 },
"Chest-supported row": { upperback: 1, lats: 0.5, reardelts: 0.5 },
"Face pull": { reardelts: 1, traps: 0.5 },
"Incline dumbbell curl": { biceps: 1, forearms: 0.5 },
"Preacher curl": { biceps: 1, forearms: 0.5 },
};
let exerciseHistoryCache = null;
function exerciseHistory() {
if (exerciseHistoryCache) return exerciseHistoryCache;
const day = {},
mus7 = {},
mus26 = {},
best = {},
first = {},
nSess = {};
const t7 = shiftDay(TODAY, -6),
t26 = shiftDay(TODAY, -181);
for (const name in setsByExercise)
for (const [d, s] of setsByExercise[name]) {
if (d > TODAY) continue;
const sets = s.split(","),
n = sets.length,
kg = Math.max(...sets.map(x => +x.split("x")[0]));
day[d] = (day[d] || 0) + n;
nSess[name] = (nSess[name] || 0) + 1;
if (!first[name]) first[name] = { d, kg, r: +sets[0].split("x")[1] };
if (!best[name] || kg > best[name].kg) best[name] = { d, kg };
const mm = musclesByExercise[name] || {};
for (const m in mm) {
if (d >= t7) mus7[m] = (mus7[m] || 0) + n * mm[m];
if (d >= t26) mus26[m] = (mus26[m] || 0) + n * mm[m];
}
}
const days = Object.keys(day).sort();
let streak = 0,
w = weekStartOf(TODAY); // first day of this week
if (!days.some(d => d >= w)) w = shiftDay(w, -7);
while (days.some(d => d >= w && d <= shiftDay(w, 6))) {
streak++;
w = shiftDay(w, -7);
}
exerciseHistoryCache = { day, days, mus7, mus26, best, first, nSess, streak, sets: days.reduce((a, d) => a + day[d], 0) };
return exerciseHistoryCache;
}
const newestRecords = () => {
const B = exerciseHistory().best;
return Object.keys(B)
.filter(n => B[n].kg > 0)
.map(n => ({ n, d: B[n].d, kg: B[n].kg }))
.sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : b.kg - a.kg));
};
const ROW_ARROW =
'<svg class="n4-rch" viewBox="0 0 8 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 1.5l5 5-5 5"/></svg>';
function daysInRange(r) {
const T = TODAY,
td = dateOf(T),
mon = weekStartDay();
if (r === "D") return [T];
if (r === "W") {
const w0 = shiftDay(T, -((td.getDay() + 7 - mon) % 7));
return [...Array(7)].map((_, i) => shiftDay(w0, i)).filter(d => d <= T);
}
if (r === "M") return [...Array(30)].map((_, i) => shiftDay(T, i - 29));
if (r === "6M") {
return monthsInWeeks(6, mon)
.g.flat()
.filter(d => d <= T);
} // the same six months as the graph
return Object.keys(daysFromLog).filter(d => d.slice(0, 4) === T.slice(0, 4));
}
const LIST_TITLES = { D: "Today", W: "This week", M: "Last 30 days", "6M": "Last 6 months", Y: "This year" };
const clockText = ts => {
const t = new Date(ts),
h = t.getHours();
return (h % 12 || 12) + ":" + String(t.getMinutes()).padStart(2, "0") + (h < 12 ? " AM" : " PM");
};
function sessionRow(s) {
const sets = sessionSets(s.id).filter(x => !x.w),
k = dayKindOf(s.dayKey || ""),
th = k === "l" && /B$/.test(s.dayKey) ? KIND_PICTURES.lB : KIND_PICTURES[k] || KIND_PICTURES.c,
d = dateOf(s.d),
two = daysFromLog[s.d] && Object.keys(daysFromLog[s.d].ses).length > 1;
return (
'<button class="n4-li n4-th" data-a="wlogOpen" data-id="' +
esc(s.id) +
'"><span class="n4-tm"><img decoding="sync" src="' +
th +
'" alt=""></span><div class="n4-m"><b>' +
WEEKDAY_NAMES[d.getDay()] +
"</b><span>" +
d.getDate() +
" " +
MONTHS_SHORT[d.getMonth()] +
(two ? ", " + clockText(sesTime(s).a) : "") +
", " +
sessionMinutes(s, sets) +
" min</span></div><em>" +
sets.length +
(sets.length === 1 ? " set" : " sets") +
"</em>" +
ROW_ARROW +
"</button>"
);
}
function exerciseRows(ds, cap, mus) {
const per = {},
ses = {};
ds.forEach(d =>
(daysFromLog[d] ? daysFromLog[d].sets : []).forEach(x => {
if (mus && !(musclesByExercise[exerciseName(x.exId)] || {})[mus]) return;
per[x.exId] = (per[x.exId] || 0) + 1;
const s = S.sessions[x.sessionId];
if (s) (ses[x.exId] = ses[x.exId] || new Set()).add(sessionName(s));
})
);
return Object.keys(per)
.sort((a, b) => per[b] - per[a])
.slice(0, cap || 40)
.map(id => {
const nm = exerciseName(id),
wh = [...(ses[id] || [])].sort().join(", ");
return (
'<a data-a="n4exd" data-i="' +
esc(id) +
'" data-x="' +
esc(nm) +
'" class="n4-li n4-th"><span class="n4-tm"><img decoding="sync" loading="lazy" src="' +
exThumbSrc(id) +
'" alt=""></span><div class="n4-m"><b>' +
esc(nm) +
"</b><span>" +
esc(wh) +
"</span></div><em>" +
per[id] +
(per[id] === 1 ? " set" : " sets") +
"</em>" +
ROW_ARROW +
"</a>"
);
})
.join("");
}
const sessionsOn = ds => {
const all = [];
ds.forEach(d => {
if (daysFromLog[d]) Object.values(daysFromLog[d].ses).forEach(s => all.push(s));
});
return all.sort((a, b) => (a.startTs < b.startTs ? 1 : -1));
};
const sessionRows = ds => sessionsOn(ds).reverse().map(sessionRow).join(""); // D and W run like the graph, Sunday on top and the newest day at the bottom
const plural = (n, w) => fmtNumber(n) + " " + w + (n === 1 ? "" : "s");
function sumSessions(ses) {
let sets = 0,
min = 0;
ses.forEach(s => {
const x = sessionSets(s.id);
sets += x.filter(z => !z.w).length;
min += sessionMinutes(s, x);
});
return { n: ses.length, sets, time: min < 60 ? min + " min" : Math.round(min / 60) + " hr" };
}
const monthName = m => MONTHS[+m.slice(5) - 1] + (m.slice(0, 4) === TODAY.slice(0, 4) ? "" : " " + m.slice(0, 4));
function monthRows(ds, kind, r) {
const by = {};
sessionsOn(ds).forEach(s => {
const m = s.d.slice(0, 7);
(by[m] = by[m] || []).push(s);
});
return Object.keys(by)
.sort()
.reverse()
.map(m => {
const x = sumSessions(by[m]),
w = kind === "work",
a = plural(x.n, "workout"),
b = plural(x.sets, "set");
return (
'<button class="n4-li n4-mr" data-a="lvMon" data-m="' +
m +
'" data-r="' +
r +
'" data-w="' +
(w ? 1 : 0) +
'"><div class="n4-m"><b>' +
monthName(m) +
"</b><span>" +
(w ? b : a) +
", " +
x.time +
"</span></div><em>" +
(w ? a : b) +
"</em>" +
ROW_ARROW +
"</button>"
);
})
.join("");
}
ACT.lvMon = el => {
haptic();
openPage({ kind: "n4mon", m: el.dataset.m, r: el.dataset.r, w: +el.dataset.w });
};
const fourWeeks = () => {
const d = daysInRange("M");
return [d.slice(0, 8), d.slice(8, 16), d.slice(16, 23), d.slice(23)];
};
function daySpan(ds) {
const a = dateOf(ds[0]),
b = dateOf(ds[ds.length - 1]),
m = x => " " + MONTHS_SHORT[x.getMonth()];
return a.getDate() + (a.getMonth() === b.getMonth() ? "" : m(a)) + " to " + b.getDate() + m(b);
}
function weekRows(kind) {
const W = fourWeeks().map(ds => ({ ds, ses: sessionsOn(ds) })),
w = kind === "work";
if (!W.some(x => x.ses.length)) return "";
return W.map(({ ds, ses }, i) => {
const x = sumSessions(ses),
a = plural(x.n, "workout"),
b = plural(x.sets, "set"),
t =
'<div class="n4-m"><b>Week ' +
(i + 1) +
"</b><span>" +
daySpan(ds) +
(x.n ? ", " + (w ? b : a) : "") +
"</span></div><em>" +
(w ? a : b) +
"</em>";
return x.n
? '<button class="n4-li n4-mr" data-a="lvWeek" data-i="' + i + '" data-w="' + (w ? 1 : 0) + '">' + t + ROW_ARROW + "</button>"
: '<div class="n4-li n4-mr n4-wk0">' + t + '<i class="n4-rch"></i></div>';
}).join("");
}
ACT.lvWeek = el => {
haptic();
openPage({ kind: "n4mon", wk: +el.dataset.i, w: +el.dataset.w });
};
PAGE_VIEWS.n4mon = () => {
const p = PAGE.w ? "n4workouts" : "n4sets",
wk = PAGE.wk != null,
ds = wk ? fourWeeks()[PAGE.wk] : daysInRange(PAGE.r).filter(d => d.slice(0, 7) === PAGE.m),
ses = wk ? sessionsOn(ds).reverse() : sessionsOn(ds),
x = sumSessions(ses);
const v = PAGE.w ? [x.n, "workout"] : [x.sets, "set"];
return wrapHomePage(
p,
pageShell(
spanTitle(),
"n4-glow " + (PAGE.w ? "n4-k-work" : "n4-k-sets"),
'<div class="n4-hd"><span>' +
(PAGE.w ? "Workouts" + (wk ? ", " + daySpan(ds) : "") : wk ? daySpan(ds) : "Total") +
"</span><b>" +
fmtNumber(v[0]) +
(PAGE.w ? "" : "<small>" + v[1] + (v[0] === 1 ? "" : "s") + "</small>") +
"</b></div>" +
'<h2 class="n4-sh">Workouts</h2><div class="n4-list">' +
(ses.map(sessionRow).join("") || '<p class="n4-none">Nothing logged in this time.</p>') +
'</div><div style="height:50px"></div>'
)
);
};
function listsBelow(kind, mus, day) {
const out = {},
make = r => {
const ds = day ? [day] : daysInRange(r),
t = day && day !== TODAY ? longDayName(day) : LIST_TITLES[r],
ses = r === "Y" || r === "6M" ? monthRows(ds, kind, r) : r === "M" ? weekRows(kind) : sessionRows(ds),
ex = exerciseRows(ds, 200, mus);
const none = '<p class="n4-none">' + (r === "D" ? "Nothing logged yet today." : "Nothing logged in this time.") + "</p>";
if (!DEMO && !ses && !ex)
return kind === "mus" && /^(lats|sidedelts)$/.test(mus)
? '<h2 class="n4-sh">Where it is</h2><div class="n4-mpic"><img decoding="sync" src="pictures/cards/' +
mus +
'-large.webp" alt=""></div>'
: ""; // nothing logged, no list
if (kind === "mus")
return (
(/^(lats|sidedelts)$/.test(mus)
? '<h2 class="n4-sh">Where it is</h2><div class="n4-mpic"><img decoding="sync" src="pictures/cards/' +
mus +
'-large.webp" alt=""></div>'
: "") +
'<h2 class="n4-sh">Exercises · ' +
t +
'</h2><div class="n4-list">' +
(ex || none) +
"</div>"
);
if (kind === "work") return '<h2 class="n4-sh">Workouts · ' + t + '</h2><div class="n4-list">' + (ses || none) + "</div>";
if (kind === "ex") return '<h2 class="n4-sh">Exercises · ' + t + '</h2><div class="n4-list">' + (ex || none) + "</div>";
return (
'<h2 class="n4-sh">Workouts · ' +
t +
'</h2><div class="n4-list">' +
(ses || none) +
"</div>" +
(ex ? '<h2 class="n4-sh">Sets by exercise</h2><div class="n4-list">' + ex + "</div>" : "")
);
};
if (day) return make("D");
ALL_RANGES.forEach(r => lazyField(out, r, () => make(r)));
return lazyField(out, "all", () => out.W);
}
const kgText = v => (v == null ? "--" : v.toFixed(1) + " kg");
const meanWeight = (m, ds) => {
const v = ds.map(d => m[d]).filter(x => x != null);
return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
};
const weighInRows = (m, ds) =>
ds
.filter(d => m[d] != null)
.sort()
.reverse()
.map(d => {
const x = dateOf(d);
return (
'<button class="n4-li n4-mr" data-a="lvWgDay" data-d="' +
d +
'"><div class="n4-m"><b>' +
WEEKDAY_NAMES[x.getDay()] +
"</b><span>" +
x.getDate() +
" " +
MONTHS_SHORT[x.getMonth()] +
"</span></div><em>" +
kgText(m[d]) +
"</em>" +
ROW_ARROW +
"</button>"
);
})
.join("");
function weighInLists(r, m, wk, keys) {
let h = "";
if (r === "W") h = weighInRows(m, wk);
else if (r === "M") {
const W = fourWeeks();
if (W.some(ds => ds.some(d => m[d] != null)))
h = W.map((ds, i) => {
const v = meanWeight(m, ds),
t = '<div class="n4-m"><b>Week ' + (i + 1) + "</b><span>" + daySpan(ds) + "</span></div><em>" + kgText(v) + "</em>";
return v != null
? '<button class="n4-li n4-mr" data-a="lvWgGrp" data-i="' + i + '">' + t + ROW_ARROW + "</button>"
: '<div class="n4-li n4-mr n4-wk0">' + t + '<i class="n4-rch"></i></div>';
}).join("");
} else {
const T = TODAY,
ds = r === "Y" ? keys.filter(d => d.slice(0, 4) === T.slice(0, 4)) : daysInRange("6M").filter(d => m[d] != null),
by = {};
ds.forEach(d => (by[d.slice(0, 7)] = by[d.slice(0, 7)] || []).push(d));
h = Object.keys(by)
.sort()
.reverse()
.map(
k =>
'<button class="n4-li n4-mr" data-a="lvWgGrp" data-m="' +
k +
'" data-r="' +
r +
'"><div class="n4-m"><b>' +
monthName(k) +
"</b><span>" +
plural(by[k].length, "weigh-in") +
"</span></div><em>" +
kgText(meanWeight(m, by[k])) +
"</em>" +
ROW_ARROW +
"</button>"
)
.join("");
}
return h
? '<h2 class="n4-sh">Weigh-ins \u00b7 ' + (r === "W" ? "Last 7 days" : LIST_TITLES[r]) + '</h2><div class="n4-list">' + h + "</div>"
: "";
}
ACT.lvWgDay = el => {
haptic();
openPage({ kind: "n4weighin", wsel: el.dataset.d });
};
ACT.lvWgGrp = el => {
haptic();
openPage(el.dataset.m ? { kind: "n4wgrp", m: el.dataset.m, r: el.dataset.r } : { kind: "n4wgrp", wk: +el.dataset.i });
};
PAGE_VIEWS.n4wgrp = () => {
const m = weightByDay(),
wk = PAGE.wk != null,
ds = wk
? fourWeeks()[PAGE.wk]
: (PAGE.r === "Y" ? Object.keys(m) : daysInRange("6M")).filter(d => d.slice(0, 7) === PAGE.m && d <= TODAY),
v = meanWeight(m, ds);
return wrapHomePage(
"n4scale",
pageShell(
spanTitle(),
"n4-glow n4-k-scale n4-scalepg",
'<div class="n4-hd"><span>' +
(wk ? daySpan(ds) : "Average") +
"</span><b>" +
(v == null ? "--" : v.toFixed(1)) +
"<small>kg" +
(wk ? " average" : "") +
'</small></b></div><h2 class="n4-sh">Weigh-ins</h2><div class="n4-list">' +
weighInRows(m, ds) +
'</div><div style="height:50px"></div>'
)
);
};
const spanTitle = () => (PAGE.wk != null ? "Week " + (PAGE.wk + 1) : MONTHS[+PAGE.m.slice(5) - 1] + " " + PAGE.m.slice(0, 4)); // the title of a page of one week or month
const FIXED_CARDS = ["score"],
FIRST_CARDS = FIXED_CARDS.concat(["sets", "ex", "work", "weighin", "m-lats", "m-sidedelts", "scale"]),
LAYOUT_VERSION = 2;
const CARD_IDS = [
"work",
"ex",
"sets",
"weighin",
"scale",
"steps",
"sleep",
"records",
"next",
"streak",
"strength",
"goal",
"last",
"time",
"wdays",
"sizes",
"stepgoal",
"dist",
"bedtime",
"stages",
];
function readLayout(L, meas, lay) {
if (!Array.isArray(L)) return FIRST_CARDS.slice();
const has = L.includes("weighin"),
ok = id =>
CARD_IDS.includes(id) ||
(id.startsWith("m-") && MUSCLE_NAMES[id.slice(2)]) ||
(id.startsWith("b-") && (meas || []).some(m => m && "b-" + m.id === id)),
out = [];
L.forEach(id => {
if (typeof id !== "string") return;
if (id === "weigh" && !has) id = "weighin";
if (ok(id) && !out.includes(id)) out.push(id);
});
if (lay !== LAYOUT_VERSION) {
const top = ["sets", "ex", "work", "weighin"].filter(id => id === "ex" || id === "work" || out.includes(id));
return FIXED_CARDS.concat(
top,
out.filter(id => !top.includes(id))
);
}
return FIXED_CARDS.concat(out);
}
const MUSCLE_NAMES = {
lats: "Lats",
sidedelts: "Side Delts",
chest: "Chest",
biceps: "Biceps",
triceps: "Triceps",
frontdelts: "Front Delts",
reardelts: "Rear Delts",
upperback: "Upper Back",
traps: "Traps",
abs: "Abs",
forearms: "Forearms",
quads: "Quads",
hams: "Hamstrings",
glutes: "Glutes",
calves: "Calves",
};
const cardPicture = p => "pictures/cards/" + p + ".webp";
const BODY_PARTS = {
waist: "Waist",
chest: "Chest",
arms: "Arms",
shoulders: "Shoulders",
thighs: "Thighs",
calves: "Calves",
neck: "Neck",
forearms: "Forearms",
glutes: "Hips",
};
const FIRST_MEASURES = [
{ id: "waist", n: "Waist", p: "waist", v: DEMO ? 30.7 : 0 },
{ id: "chest", n: "Chest", p: "chest", v: DEMO ? 39.5 : 0 },
{ id: "arms", n: "Arms", p: "arms", v: DEMO ? 14.2 : 0 },
{ id: "shoulders", n: "Shoulders", p: "shoulders", v: DEMO ? 47 : 0 },
{ id: "thighs", n: "Thighs", p: "thighs", v: DEMO ? 22.4 : 0 },
{ id: "calves", n: "Calves", p: "calves", v: DEMO ? 14.6 : 0 },
];
const CONNECTIONS = [
["apple", "Apple Health"],
["fitbit", "Fitbit"],
];
const FIRST_NOTIFICATIONS = {
all: true,
wo: true,
woT: "6:30 AM",
woD: "Mon to Sat",
wi: true,
wiT: "7:00 AM",
rest: true,
pb: true,
wk: true,
wkT: "Sunday, 8:00 PM",
};
function homeSettings() {
const c = (S.settings && S.settings.n4) || {};
return {
prof: Object.assign({ name: "Nit Paudel", user: "nit", goal: "V-taper by July 2027" }, c.prof || {}),
dash: readLayout(c.dash, c.meas || FIRST_MEASURES, c.lay),
lay: LAYOUT_VERSION,
lift: c.lift || "",
look: c.look && typeof c.look === "object" ? c.look : {},
pause: Array.isArray(c.pause) ? c.pause : [],
mus: c.mus || ["lats", "sidedelts"],
musAsked: !!c.musAsked,
body: Object.assign({ h: 176, bd: "", sex: "", w0: 0, wg: 72, unit: "in" }, c.body || {}),
meas: c.meas || FIRST_MEASURES.map(x => Object.assign({}, x)),
notif: Object.assign({}, FIRST_NOTIFICATIONS, c.notif || {}),
conn: c.conn || {},
goal: c.goal || 6,
split: c.split || 6,
rest: c.rest || 2,
wkStart: c.wkStart || "sun",
fb: c.fb || [],
health: c.health && typeof c.health === "object" ? c.health : {}, // the order of the cards on Summary (health/order.js)
app: Object.assign({ start: "dashboard", ask: false, recap: false, calm: false }, c.app || {}), // Settings, When NitFit opens and Less motion
};
}
function goalStartWeight(c) {
const b = c.body,
m = weightByDay(),
d = Object.keys(m)
.filter(x => x <= TODAY)
.sort()[0];
return +b.w0 > 0 && (b.w0t || +b.w0 !== 63.4) ? +b.w0 : d ? m[d] : 0;
}
function saveHomeSettings(patch) {
const c = homeSettings();
Object.assign(c, patch);
addEvent("settings.upserted", { n4: c });
homeStillSame = false;
}
const settingNumber = v => Number(v).toLocaleString("en-US");
function dashboardHtml() {
syncDayRecords();
const c = homeSettings();
return wrapHomePage(
"n4dash",
'<div class="n4-dhead"><h1 class="n4-lt">Dashboard</h1><a class="n4-avatar" data-a="n4acct" aria-label="Profile">' +
avatarFace() +
'</a></div><div class="n4-dpad">' +
(storageBroken ? '<div class="n4-live"><div class="d2bk"><i></i>' + esc(storageBroken) + "</div></div>" : "") +
'<div class="n4-dg">' +
cardsHtml(c.dash, c) +
"</div></div>"
); // hold a card to move, add or remove cards
}
function weekScore(t) {
const d = thisWeekDays(t || TODAY).filter(
x => x <= TODAY && !isPausedDay(x) && ((dayRecords[x] || {}).s || (x === TODAY ? brainQueue(x, 1)[0] : dayKeyFor(x)))
);
return d.length ? d.reduce((a, x) => a + ((dayRecords[x] || {}).f || 0), 0) / d.length : 0;
} // rest days don't pull the week down
function scoreCard() {
const f = weekScore(),
p = currentPause(),
day = p && p.b === TODAY; // p: the score is paused
return (
'<a class="n4-card n4-ring n4-k-score n4-w2" data-a="n4go" data-k="n4score"><b class="n4-ct">Training score</b>' +
CARD_ARROW +
'<div class="n4-rw"><div class="n4-rd">' +
(p ? grayRing(108, 21) : ringDial(108, 21, f, "n4-k-score", true)) +
"</div>" +
(p
? '<div class="n4-rm n7-pz"><span>' +
(day ? "Paused" : "Paused until") +
"</span><b>" +
(day ? "Today" : dateText(dayAfterPause(p))) +
"</b></div>"
: '<div class="n4-rm"><span>This week</span><b class="n4-cc">' + Math.round(f * 100) + "<i>/100</i></b></div>") +
"</div></a>"
);
}
const pickedCardDay = { sets: null, ex: null };
function dayCardBody(kind, still) {
const days = thisWeekDays(TODAY),
recs = days.map(d => dayRecords[d]),
sel = pickedCardDay[kind];
const val = (r, d) => (!r || d > TODAY ? 0 : kind === "sets" ? r.s || 0 : (r.x || []).length);
const vals = days.map((d, i) => val(recs[i], d)),
mx = Math.max(1, ...vals) * 1.1,
ti = days.indexOf(TODAY);
let top;
if (sel == null) top = '<span class="n4-cs">This week</span><b class="n4-big n4-cc">' + vals.reduce((a, b) => a + b, 0) + "</b>";
else {
const d = dateOf(days[sel]);
top =
'<span class="n4-cs">' +
WEEKDAY_NAMES[d.getDay()].slice(0, 3) +
" " +
d.getDate() +
" " +
MONTHS[d.getMonth()].slice(0, 3) +
'</span><b class="n4-big n4-cc">' +
(vals[sel] || "Rest") +
"</b>";
}
const cols = vals
.map(
(v, i) =>
'<i data-a="n4dbar" data-c="' +
kind +
'" data-i="' +
i +
'" class="' +
(sel != null && sel !== i ? "n4-dim" : "") +
'">' +
(v ? '<em style="height:' + Math.round((v / mx) * 100) + '%"></em>' : "") +
"</i>"
)
.join("");
const lab = weekLetters()
.split("")
.map(
(l, i) => '<span class="' + (i === sel ? "n4-sel" : i === ti && sel == null ? "n4-on" : i > ti ? "n4-ft" : "") + '">' + l + "</span>"
)
.join("");
return (
top +
'<div class="n4-wk n4-wkw' +
(still ? " n4-still" : "") +
'"><div class="n4-wp">' +
cols +
'</div><div class="n4-wx">' +
lab +
"</div></div>"
);
}
function dayCard(kind) {
const t = kind === "sets" ? "Sets" : "Exercises",
k = kind === "sets" ? "n4-k-sets" : "n4-k-ex";
return (
'<div class="n4-card n4-mini ' +
k +
' n4-dcard" data-a="n4dcard" data-c="' +
kind +
'"><b class="n4-ct">' +
t +
"</b>" +
CARD_ARROW.replace('<span class="n4-chev">', '<span class="n4-chev" data-a="n4go" data-k="n4' + kind + '">') +
'<div class="n4-dcb">' +
dayCardBody(kind) +
"</div></div>"
);
}
function redrawDayCard(kind) {
$$('.n4-dcard[data-c="' + kind + '"] .n4-dcb').forEach(b => {
b.innerHTML = dayCardBody(kind, true);
});
} // bars rise on open, not on a tap
ACT.n4dbar = el => {
const k = el.dataset.c,
i = +el.dataset.i;
pickedCardDay[k] = pickedCardDay[k] === i ? null : i;
haptic();
redrawDayCard(k);
};
ACT.n4dcard = el => {
const k = el.dataset.c;
if (pickedCardDay[k] != null) {
pickedCardDay[k] = null;
haptic();
redrawDayCard(k);
return;
}
openPage({ kind: "n4" + k });
};
const cardsHtml = (ids, c) => ids.map(id => cardHtml(id, c).replace(/^(\s*<(?:a|div)\b)/, '$1 data-cid="' + id + '"')).join("");
function weekBarsMini(vals, ti) {
const mx = Math.max(1, ...vals) * 1.1;
return (
'<div class="n4-wk"><div class="n4-wp">' +
vals.map(v => "<i>" + (v ? '<em style="height:' + Math.round((v / mx) * 100) + '%"></em>' : "") + "</i>").join("") +
'</div><div class="n4-wx">' +
weekLetters()
.split("")
.map((l, k) => "<span" + (k === ti ? ' class="n4-on"' : k > ti ? ' class="n4-ft"' : "") + ">" + l + "</span>")
.join("") +
"</div></div>"
);
}
function thisWeekDays(t) {
const m0 = weekStartOf(t || TODAY);
return [...Array(7)].map((_, k) => shiftDay(m0, k));
}
function sleepHours(d) {
if (d > TODAY) return 0;
const gs = n4ghDay(d);
if (gs && gs.sl) return gs.sl / 60;
if (!DEMO) return 0; // hours; only a Fitbit knows them
let a = (+d.replace(/-/g, "") * 7919) >>> 0;
a = (a * 1664525 + 1013904223) >>> 0;
return 6.1 + (a / 4294967296) * 2.1;
}
function muscleSetsThisWeek(k) {
const P = HOME_PAGES["n4m_" + k],
R = P && P.i.ranges;
return R ? +(R[homeSettings().wkStart === "mon" ? "W_m" : "W"] || {}).value || 0 : 0;
}
const SAMPLE_SIZES = { waist: 30.7, chest: 39.5, arms: 14.2, shoulders: 47, thighs: 22.4, calves: 14.6 };
function cardHtml(id, c) {
if (CARDS[id]) return CARDS[id](c);
const card = (act, title, sub, inner) =>
'<a class="n4-card n4-mini n4-ins n4-k-body" ' +
act +
'><b class="n4-ct">' +
title +
"</b>" +
CARD_ARROW +
'<span class="n4-cs">' +
sub +
"</span>" +
inner +
"</a>";
const pic = src => '<img class="n4-bodyc" src="' + src + '" alt="">',
big = v => '<b class="n4-big n4-cc">' + v + "</b>";
if (id.startsWith("m-")) {
const k = id.slice(2),
n = muscleSetsThisWeek(k);
return card(opensPage("n4m_" + k), MUSCLE_NAMES[k] || k, "This week", pic(cardPicture(k)) + big(!n && showSamples ? 9 : fmtNumber(n)));
}
const m = c.meas.find(x => "b-" + x.id === id);
if (!m) return "";
const v = +m.v || 0,
smp = !v && showSamples ? SAMPLE_SIZES[m.id] || 31 : 0,
num = big((v ? v.toFixed(1) : smp || "--") + (v || smp ? '<small class="lo">' + c.body.unit + "</small>" : ""));
return card(
opensPage("n4body"),
esc(m.n),
"Latest",
(v || smp) && cardLook(id, c) === "tape"
? num + tapeSvg(v || smp, c.body.unit)
: pic(cardPicture(BODY_PARTS[m.p] ? m.p : "waist")) + num
);
}
let scaleMonth = null;
function scaleCard() {
const r = scaleMonth,
card = (label, value, avg, svg) =>
'<a class="n4-card n4-w2 n4-scw n4-k-scale" data-a="n4go" data-k="n4scale"><b class="n4-ct">Scale weight</b>' +
CARD_ARROW +
'<span class="n4-cs">Last 30 days</span><div class="n4-scs">' +
'<div><span><i class="n4-dot"></i>' +
label +
'</span><b class="n4-cc">' +
value +
'<small>kg</small></b></div><div><span><i class="n4-dot n4-g"></i>Average</span><b>' +
avg +
"<small>kg</small></b></div></div>" +
svg +
"</a>";
const nz = r.bars.concat(r.av || []).filter(Boolean),
mid = nz.length ? (Math.min(...nz) + Math.max(...nz)) / 2 : 60,
half = nz.length ? Math.max(0.6, (Math.max(...nz) - Math.min(...nz)) / 2) * 1.12 : 1; // the line uses the whole card
const X = i => 4 + (i * 310) / 29,
Y = v => 96 - ((v - mid) / half) * 84,
pts = [],
apts = [];
let prev = null;
r.bars.forEach((v, i) => {
const u = v || prev;
if (u) {
pts.push([X(i), Y(u)]);
apts.push([X(i), Y(r.av[i] || u)]);
prev = u;
}
});
if (pts.length < 2) {
const mo0 = [...Array(30)].map((_, i) => shiftDay(TODAY, i - 29)),
lab0 = i => dateOf(mo0[i]).getDate() + " " + MONTHS_SHORT[dateOf(mo0[i]).getMonth()];
let tk0 = "";
for (let i = 0; i < 30; i++)
tk0 +=
i === 0 || i === 15 || i === 29
? '<line x1="' +
X(i).toFixed(1) +
'" x2="' +
X(i).toFixed(1) +
'" y1="193" y2="200" stroke="rgba(235,235,245,.45)" stroke-width="1" stroke-linecap="round"/>'
: '<circle cx="' + X(i).toFixed(1) + '" cy="196.5" r=".9" fill="rgba(235,235,245,.32)"/>';
const one = pts.length
? '<line x1="' +
Math.max(4, pts[0][0] - 12).toFixed(1) +
'" x2="' +
pts[0][0].toFixed(1) +
'" y1="' +
pts[0][1].toFixed(1) +
'" y2="' +
pts[0][1].toFixed(1) +
'" stroke="var(--c)" stroke-width="2.3" stroke-linecap="round"/>'
: "";
const svg0 =
'<svg class="n4-scg" viewBox="0 0 318 220" preserveAspectRatio="none" width="100%" height="220">' +
one +
tk0 +
'<text x="3.0" y="215" class="n4-sct">' +
lab0(0) +
'</text><text x="164.3" y="215" class="n4-sct" text-anchor="middle">' +
lab0(15) +
'</text><text x="315.0" y="215" class="n4-sct" text-anchor="end">' +
lab0(29) +
"</text></svg>";
return card(pts.length ? r.label : "Today", r.value, pts.length ? r.value : "--", svg0);
}
const d = smoothPath(pts),
da = smoothPath(apts),
avg = Math.round((r.bars.filter(Boolean).reduce((a, b) => a + b, 0) / Math.max(1, r.bars.filter(Boolean).length)) * 10) / 10;
const l = pts[pts.length - 1],
mo = [...Array(30)].map((_, i) => shiftDay(TODAY, i - 29)),
lab = i => dateOf(mo[i]).getDate() + " " + MONTHS_SHORT[dateOf(mo[i]).getMonth()];
let tk = "";
for (let i = 0; i < 30; i++)
tk +=
i === 0 || i === 15 || i === 29
? '<line x1="' +
X(i).toFixed(1) +
'" x2="' +
X(i).toFixed(1) +
'" y1="193" y2="200" stroke="rgba(235,235,245,.45)" stroke-width="1" stroke-linecap="round"/>'
: '<circle cx="' + X(i).toFixed(1) + '" cy="196.5" r=".9" fill="rgba(235,235,245,.32)"/>';
const svg =
'<svg class="n4-scg" viewBox="0 0 318 220" preserveAspectRatio="none" width="100%" height="220"><defs><linearGradient id="n4scf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--c)" stop-opacity=".26"/><stop offset="1" stop-color="var(--c)" stop-opacity="0"/></linearGradient></defs>' +
'<path d="' +
d +
" L" +
l[0].toFixed(1) +
" 192 L" +
pts[0][0].toFixed(1) +
' 192 Z" fill="url(#n4scf)"/><path d="' +
da +
'" fill="none" stroke="rgba(235,235,245,.42)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>' +
'<path d="' +
d +
'" fill="none" stroke="var(--c)" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>' +
tk +
'<text x="3.0" y="215" class="n4-sct">' +
lab(0) +
'</text><text x="164.3" y="215" class="n4-sct" text-anchor="middle">' +
lab(15) +
'</text><text x="315.0" y="215" class="n4-sct" text-anchor="end">' +
lab(29) +
"</text></svg>";
return card(r.label, r.value, avg.toFixed(1), svg);
}
let pickedWorkoutDay = null;
function workoutsCardBody(still) {
const days = [...Array(7)].map((_, i) => shiftDay(weekStartOf(TODAY), i)),
recs = days.map(d => dayRecords[d]);
const n = sessionsOn(days.filter(d => d <= TODAY)).length,
sel = pickedWorkoutDay,
sr = sel != null ? recs[sel] : null;
let top;
if (sel == null) top = '<span class="n4-cs">This week</span><b class="n4-big n4-cc">' + n + "</b>";
else {
const d = dateOf(days[sel]);
top =
'<span class="n4-cs">' +
WEEKDAY_NAMES[d.getDay()].slice(0, 3) +
" " +
d.getDate() +
" " +
MONTHS[d.getMonth()].slice(0, 3) +
'</span><b class="n4-big n4-cc">' +
(sr && sr.s ? Math.max(1, sr.m) + "<small>min</small>" : "Rest") +
"</b>";
}
const ti = days.indexOf(TODAY);
const cols = recs
.map((r, i) => {
const v = r && r.m && days[i] <= TODAY ? Math.round(r.f * 100) : 0; // rest day = empty
return (
'<i data-a="n4wkbar" data-i="' +
i +
'" class="' +
(sel != null && sel !== i ? "n4-dim" : "") +
(sel === i ? " n4-on" : "") +
'">' +
(v ? '<em style="height:' + v + '%"></em>' : "") +
"</i>"
);
})
.join("");
const lab = weekLetters()
.split("")
.map(
(l, i) => '<span class="' + (i === sel ? "n4-sel" : i === ti && sel == null ? "n4-on" : i > ti ? "n4-ft" : "") + '">' + l + "</span>"
)
.join("");
return (
top +
'<div class="n4-wk n4-wkw' +
(still ? " n4-still" : "") +
'"><div class="n4-wp">' +
cols +
'</div><div class="n4-wx">' +
lab +
"</div></div>"
);
}
function redrawWorkoutsCard() {
$$(".n4-wkcard").forEach(c => {
const chev = c.querySelector(".n4-chev"),
ct = c.querySelector(".n4-ct");
c.innerHTML = "";
c.append(ct, chev);
c.insertAdjacentHTML("beforeend", workoutsCardBody(true));
});
}
ACT.n4wkbar = el => {
const i = +el.dataset.i;
pickedWorkoutDay = pickedWorkoutDay === i ? null : i;
haptic();
redrawWorkoutsCard();
};
ACT.n4wkcard = () => {
if (pickedWorkoutDay != null) {
pickedWorkoutDay = null;
haptic();
redrawWorkoutsCard();
return;
}
openPage({ kind: "n4workouts" });
};
function applyStartSettings() {
const a = homeSettings().app;
applyLessMotion();
if (START_TABS.some(x => x[0] === a.start)) TAB = a.start;
setTimeout(greetOnOpen, 1100);
}
function greetOnOpen() {
if (
document.visibilityState !== "visible" ||
PAGE ||
openSheetName ||
profileViews ||
$("#n4cal") ||
$("#e6") ||
$("#e6h") ||
$("#e6a") ||
activeSession()
)
return;
const a = homeSettings().app,
t = today(),
h = new Date().getHours(),
was = k => {
try {
return localStorage.getItem(k);
} catch (_) {
return t;
}
},
now = (k, v) => {
try {
localStorage.setItem(k, v);
} catch (_) {}
};
if (a.ask && h >= 4 && h < 12 && !S.weights[t] && was("nitfit:asked") !== t) {
now("nitfit:asked", t);
return ACT.n4wlog();
}
const w = weekStartOf(t);
if (a.recap && was("nitfit:recap") !== w && finishedWorkouts(sessionsOn(weekOf(1))).length) {
now("nitfit:recap", w);
openProfile(["root", "week"]);
}
}
const smallCard = (k, act, t, sub, inner, more) =>
'<a class="n4-card n4-mini n4-ins ' +
k +
'" ' +
act +
'><b class="n4-ct">' +
t +
"</b>" +
CARD_ARROW +
'<span class="n4-cs">' +
sub +
"</span>" +
inner +
(more || "") +
"</a>";
const bigNumber = (v, u) => '<b class="n4-big n4-cc">' + v + (u ? "<small>" + u + "</small>" : "") + "</b>";
const hoursMinutes = h => {
const m = Math.round(h * 60);
return Math.floor(m / 60) + "<small>h</small> " + (m % 60) + "<small>m</small>";
};
const emptyNote = t => bigNumber("--") + '<span class="n6-no">' + t + "</span>";
const opensPage = k => 'data-a="n4go" data-k="' + k + '"';
const SAMPLE_WEEK = [7420, 5210, 8130, 6890, 6240, 7010, 5830],
SAMPLE_SLEEP = [7.4, 6.8, 7.9, 6.5, 7.2, 7.6, 7];
const weekBars = f => {
const wk = thisWeekDays(),
ti = wk.indexOf(TODAY);
return weekBarsMini(
wk.map((d, i) => (i > ti ? 0 : f(d, i))),
ti
);
};
function nextWorkout() {
const T = TODAY,
q = brainQueue(T, 9),
done = (dayRecords[T] || {}).s > 0;
for (let i = done ? 1 : 0; i < q.length; i++)
if (q[i] && DAYS[q[i]])
return { dk: q[i], when: i === 0 ? "Today" : i === 1 ? "Tomorrow" : WEEKDAY_NAMES[dateOf(shiftDay(T, i)).getDay()] };
return null;
}
const bestLifts = () => {
const L = weekStats().lifts || {};
return Object.keys(L)
.filter(id => L[id] > 1)
.sort((a, b) => ((getEx(b) || {}).kind === "c") - ((getEx(a) || {}).kind === "c") || L[b] - L[a]);
}; // the big lifts first
function liftPoints(c) {
const all = bestLifts();
return c.lift && all.includes(c.lift) ? c.lift : all[0] || null;
}
let lineGradientId = 0;
function miniLine(V) {
const gid = "n6lg" + lineGradientId++;
const lo = Math.min(...V),
hi = Math.max(...V),
d = Math.max(hi - lo, hi * 0.04, 1),
P = V.map((v, i) => [2 + (i * 134) / (V.length - 1), hi - lo < 1e-6 ? 30 : 52 - ((v - lo) / d) * 44]),
p = smoothPath(P);
return (
'<svg class="n6-ln" viewBox="0 0 138 64" preserveAspectRatio="none"><defs><linearGradient id="' +
gid +
'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--c)" stop-opacity=".26"/><stop offset="1" stop-color="var(--c)" stop-opacity="0"/></linearGradient></defs><path d="' +
p +
' L136 64 L2 64 Z" fill="url(#' +
gid +
')"/><path d="' +
p +
'" fill="none" stroke="var(--c)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>'
);
}
const CARDS = {
score: () => scoreCard(),
sets: () => dayCard("sets"),
ex: () => dayCard("ex"),
scale: () => scaleCard(),
work: () =>
'<div class="n4-card n4-mini n4-ins n4-k-work n4-wkcard" data-a="n4wkcard"><b class="n4-ct">Workouts</b>' +
CARD_ARROW.replace('">', '" data-a="n4go" data-k="n4workouts">') +
workoutsCardBody(showSamples || drawingPictures) +
"</div>",
weighin() {
const w = weightByDay()[TODAY],
on = w != null || showSamples;
return (
'<a class="n4-card n4-mini n4-ins n4-k-weigh n6-wi" data-a="n4go" data-k="n4weighin">' +
skyHtml("card", on) +
'<b class="n4-ct">Weigh-in</b>' +
CARD_ARROW +
'<span class="n4-cs">Today</span>' +
(on ? bigNumber((w == null ? 60.9 : w).toFixed(1), "kg") : '<b class="n4-big n6-ny">Not yet</b>') +
"</a>"
);
},
steps() {
const st = d => (dayRecords[d] || {}).st || 0,
has = Object.keys(dayRecords).some(d => dayRecords[d].st > 0),
k = "n4-k-steps",
a = opensPage("n4steps");
if (!has && showSamples)
return smallCard(
k,
a,
"Steps",
"Today",
bigNumber("6,240"),
weekBars((d, i) => SAMPLE_WEEK[i])
);
return has
? smallCard(k, a, "Steps", "Today", bigNumber(settingNumber(st(TODAY))), weekBars(st))
: smallCard(k, a, "Steps", "Today", emptyNote("Shows up here once your steps are linked"));
},
sleep() {
const k = "n4-k-sleep",
a = opensPage("n4sleep"),
wk = thisWeekDays(),
v = sleepHours(TODAY),
has = v > 0 || wk.some(d => sleepHours(d) > 0);
if (!has && showSamples)
return smallCard(
k,
a,
"Sleep",
"Last night",
bigNumber(hoursMinutes(7.2)),
weekBars((d, i) => SAMPLE_SLEEP[i])
);
return has
? smallCard(k, a, "Sleep", "Last night", bigNumber(v ? hoursMinutes(v) : "--"), weekBars(sleepHours))
: smallCard(k, a, "Sleep", "Last night", emptyNote("Shows up here once your band is linked"));
},
next() {
const q = nextWorkout(),
k = "n4-k-work";
if (!q) return smallCard(k, opensPage("n4workouts"), "Next up", "Plan", emptyNote("Your next workout shows up here"));
const P = [DAYS[q.dk].name].concat(DAYS[q.dk].full ? DAYS[q.dk].full.split(" + ").map(x => x.replace(/ [ABC]$/, "")) : []),
it = planFor(q.dk),
sets = it.reduce((a, x) => a + (x.n || x.sets || 0), 0),
pic = { c: "chest", b: "lats", l: "quads" }[dayKindOf(q.dk)] || "chest";
return smallCard(
k,
'data-a="n6next"',
"Next up",
q.when,
bigNumber(esc(P[0])) + (P.length > 1 ? '<span class="n6-nx">' + esc(P.slice(1).join(", ")) + "</span>" : ""),
'<img class="n4-bodyc n6-nb" src="pictures/cards/' +
pic +
'.webp" alt=""><span class="n6-ft">' +
plural(it.length, "exercise") +
"<br>" +
plural(sets, "set") +
"</span>"
);
},
strength(c) {
const id = liftPoints(c),
k = "n4-k-rec";
if (!id)
return showSamples
? smallCard(k, "", "Strength", "Back squat", bigNumber("92", "kg"), miniLine([80, 81, 84, 84, 87, 86, 90, 92]))
: smallCard(k, opensPage("n4workouts"), "Strength", "Heaviest set", emptyNote("Do a lift twice and its line starts here"));
const H = oneRowPerDay(histFor(id)).filter(x => x.d <= TODAY && x.sets.length),
bw = hasNoWeights(getEx(id), H),
all = H.map(x => ({ d: x.d, e: Math.max(...x.sets.map(z => (bw ? z.reps || 0 : z.kg || 0))) })),
L = all.slice(-10),
nm = exerciseName(id);
const R30 = all.filter(x => x.d > shiftDay(TODAY, -30)),
top = Math.max(...(R30.length ? R30 : L.slice(-1)).map(x => x.e)); // the best of 30 days, the same number its page opens on
return smallCard(
k,
'data-a="n4exd" data-k="p" data-i="' + esc(id) + '" data-x="' + esc(nm) + '"',
"Strength",
esc(nm),
bw ? bigNumber(Math.round(top), "reps") : bigNumber(fmtNumber(top), "kg"),
miniLine(L.map(x => x.e))
);
},
goal(c) {
const m = weightByDay(),
ks = Object.keys(m)
.filter(d => d <= TODAY)
.sort(),
now = ks.length ? m[ks[ks.length - 1]] : null,
g = +c.body.wg,
w0 = goalStartWeight(c),
k = "n4-k-scale";
if ((now == null || !g) && !showSamples)
return smallCard(
k,
opensPage(g ? "n4scale" : "n4body"),
"Goal weight",
"Now",
emptyNote(g ? "Weigh in once and the way to " + fmtNumber(g) + " kg starts" : "Set your goal in Body details")
);
const N = now == null ? 65.4 : now,
G = g || 72,
W = w0 || 63,
f = G === W ? 1 : Math.max(0, Math.min(1, (N - W) / (G - W))),
left = Math.abs(Math.round((G - N) * 10) / 10);
return smallCard(
k,
opensPage("n4scale"),
"Goal weight",
"Now",
bigNumber(N.toFixed(1), "kg"),
'<span class="n6-lf">' +
(f >= 1 || !left ? "You made it" : fmtNumber(left) + " kg to go") +
'</span><div class="n6-pb"><i style="width:' +
Math.max(4, f * 100).toFixed(1) +
'%"></i></div><div class="n6-px"><span>' +
fmtNumber(W) +
"</span><span>" +
fmtNumber(G) +
"</span></div>"
);
},
streak() {
const w = weekStats(),
n = !w.streak && showSamples ? 8 : w.streak,
W = w.weeks || [];
let st = null,
left = w.streak;
for (let i = W.length - 1; i >= 0 && left; i--)
if (W[i].n >= brainStreakNeed()) {
st = W[i];
left--;
}
const since = st
? (dateText(st.s).length > 6 ? "Since " : "Since<br>") + dateText(st.s)
: showSamples
? "Since<br>1 Nov"
: "Finish your week to light it";
return smallCard(
"n4-k-work",
opensPage("n4workouts"),
"Streak",
"Full weeks",
bigNumber(n),
FLAME_ICON + '<span class="n6-ft n7-w">' + since + "</span>"
);
},
last() {
const s = sessionsOn([...Array(120)].map((_, i) => shiftDay(TODAY, -i))).find(s => sessionSets(s.id).length),
k = "n4-k-work";
if (!s && !showSamples)
return smallCard(k, opensPage("n4workouts"), "Last workout", "Newest", emptyNote("Your first workout shows up here"));
const nm = s ? sessionName(s) : "Push A",
m = s ? sessionMinutes(s, sessionSets(s.id)) : 58,
d = s ? whenText(s.d) : "Yesterday";
return (
'<a class="n4-card n4-mini n4-ins ' +
k +
'" ' +
(s ? 'data-a="n7last" data-id="' + esc(s.id) + '"' : "") +
'><b class="n4-ct">Last workout</b>' +
CARD_ARROW +
'<span class="n4-cs n7-nm">' +
esc(nm) +
"</span>" +
'<b class="n4-big n4-cc">' +
shortHoursMinutes(m || 0) +
'</b><span class="n6-ft">' +
d +
"</span></a>"
);
},
time() {
const k = "n4-k-work",
f = d => sessionsOn([d]).reduce((a, s) => a + sessionMinutes(s, sessionSets(s.id)), 0),
sum = thisWeekDays().reduce((a, d) => a + (d > TODAY ? 0 : f(d)), 0),
smp = !sum && showSamples;
return smallCard(
k,
opensPage("n4workouts"),
"Workout time",
"This week",
bigNumber(sum || smp ? shortHoursMinutes(smp ? 195 : sum) : "0<small>min</small>"),
weekBars((d, i) => (smp ? SAMPLE_ROWS.wt[i] : f(d)))
);
},
wdays() {
const m = weightByDay(),
w0 = thisWeekDays()[0],
D = [...Array(28)].map((_, i) => shiftDay(w0, i - 21)),
past = D.filter(d => d <= TODAY),
got = past.filter(d => m[d] != null).length,
smp = !got && showSamples,
on = d => (smp ? ![3, 11, 12].includes(D.indexOf(d)) : m[d] != null);
return smallCard(
"n4-k-weigh",
opensPage("n4weighin"),
"Weigh-in days",
"Last 4 weeks",
bigNumber(smp ? past.filter(on).length : got, "<q>of " + past.length + "</q>"),
'<div class="n7-dy">' +
D.map(d => '<i class="' + (d > TODAY ? "f" : on(d) ? "y" : d === TODAY ? "t" : "") + '"></i>').join("") +
"</div>"
);
},
records(c) {
const R = newestRecords().slice(0, 3),
k = "n4-k-rec",
list = cardLook("records", c) === "list",
a = 'data-a="n6recs"';
if (!R.length && !showSamples)
return smallCard(k, opensPage("n4workouts"), "PRs", "Newest", emptyNote("Your first record shows up here"));
if (list)
return smallCard(
k,
a,
"PRs",
"Newest",
cardRows(
R.length
? R.map(r => [esc(r.n), fmtNumber(r.kg) + "<small>kg</small>"])
: SAMPLE_ROWS.pr.map(x => [x[0], fmtNumber(x[1]) + "<small>kg</small>"]),
"l3"
)
);
const r = R[0];
let pv = 0;
if (r)
(setsByExercise[r.n] || []).forEach(([d, s]) => {
if (d < r.d)
s.split(",").forEach(x => {
pv = Math.max(pv, +x.split("x")[0]);
});
});
return smallCard(
k,
a,
"PRs",
r ? whenText(r.d) : "Today",
bigNumber(r ? fmtNumber(r.kg) : "42.5", "kg"),
PLATE_ICON +
'<div class="n7-pt"><b>' +
(r ? (pv && r.kg > pv ? "+" + fmtNumber(r.kg - pv) + " kg" : "First one") : "+2.5 kg") +
"</b><span>" +
esc(r ? r.n : "Romanian deadlift") +
"</span></div>"
);
},
sizes(c) {
const M = c.meas.slice(0, 4),
k = "n4-k-body",
smp = { waist: 30.7, chest: 39.5, arms: 14.2, shoulders: 47, thighs: 22.4, calves: 14.6 };
if (!M.length) return smallCard(k, opensPage("n4body"), "Body size", "Latest", emptyNote("Add a body part in Body details"));
return smallCard(
k,
opensPage("n4body"),
"Body size",
"Latest",
cardRows(
M.map(m => [
esc(m.n),
(m.v ? (+m.v).toFixed(1) : showSamples ? (smp[m.id] || 31).toFixed(1) : "--") + '<small class="lo">' + c.body.unit + "</small>",
]),
M.length > 3 ? "l4" : ""
)
);
},
stepgoal() {
const st = (dayRecords[TODAY] || {}).st || 0,
has = Object.keys(dayRecords).some(d => dayRecords[d].st > 0),
k = "n4-k-steps",
a = opensPage("n4steps"),
G = 8000;
if (!has && !showSamples) return smallCard(k, a, "Step goal", "Today", emptyNote("Shows up here once your steps are linked"));
const v = has ? st : 6240,
f = Math.min(1, v / G),
L = 2 * Math.PI * 42;
return smallCard(
k,
a,
"Step goal",
"Today",
"",
'<div class="n7-rg"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" class="t"/>' +
(f > 0.01 ? '<circle cx="50" cy="50" r="42" class="v" stroke-dasharray="' + (L * f).toFixed(1) + " " + L.toFixed(1) + '"/>' : "") +
"</svg><p><b>" +
settingNumber(v) +
"</b><span>of " +
settingNumber(G) +
"</span></p></div>"
);
},
dist() {
const di = d => (dayRecords[d] || {}).di || 0,
has = Object.keys(dayRecords).some(d => dayRecords[d].st > 0),
k = "n4-k-steps",
a = opensPage("n4steps");
if (!has && !showSamples) return smallCard(k, a, "Distance", "This week", emptyNote("Shows up here once your steps are linked"));
const wk = thisWeekDays(),
V = [...Array(7)].map((_, i) => (has ? di(shiftDay(TODAY, i - 6)) : [5.4, 3.8, 5.9, 5, 4.5, 5.1, 4.6][i]));
return smallCard(
k,
a,
"Distance",
"This week",
bigNumber(has ? wk.reduce((s, d) => s + (d > TODAY ? 0 : di(d)), 0).toFixed(1) : "34.3", "km"),
miniLine(V)
);
},
bedtime() {
const k = "n4-k-sleep",
a = opensPage("n4sleep");
if (!showSamples) return smallCard(k, a, "Bedtime", "Last night", emptyNote("Shows up here once your band is linked"));
const lo = 22,
hi = 32.2;
return smallCard(
k,
a,
"Bedtime",
"Last night",
'<b class="n4-big n4-cc">11:06<small>pm</small></b>',
'<div class="n7-bd">' +
SAMPLE_ROWS.bed
.map((b, i, _, ti = thisWeekDays().indexOf(TODAY)) =>
i > ti
? ""
: '<i style="top:' +
(((b[0] - lo) / (hi - lo)) * 100).toFixed(1) +
"%;height:" +
(((24 + b[1] - b[0]) / (hi - lo)) * 100).toFixed(1) +
'%"' +
(i === ti ? ' class="on"' : "") +
"></i>"
)
.map(x => "<span>" + x + "</span>")
.join("") +
'</div><div class="n4-wk n7-wx"><div class="n4-wx">' +
weekLetters()
.split("")
.map((l, i) => {
const ti = thisWeekDays().indexOf(TODAY);
return '<span class="' + (i === ti ? "n4-on" : i > ti ? "n4-ft" : "") + '">' + l + "</span>";
})
.join("") +
"</div></div>"
);
},
stages() {
const k = "n4-k-sleep",
a = opensPage("n4sleep");
if (!showSamples) return smallCard(k, a, "Sleep stages", "Last night", emptyNote("Shows up here once your band is linked"));
return smallCard(
k,
a,
"Sleep stages",
"Last night",
"",
'<div class="n7-sg">' +
SAMPLE_ROWS.st
.map(
(x, i) =>
"<span><i>" +
x[0] +
"</i><b>" +
Math.floor(x[1] / 60) +
"h " +
(x[1] % 60) +
'm</b><em style="width:' +
(x[2] * 160).toFixed(0) +
"%;opacity:" +
[1, 0.68, 0.42][i] +
'"></em></span>'
)
.join("") +
"</div>"
);
},
};
ACT.n6next = () => {
const q = nextWorkout();
if (q) openPage({ kind: "preview", dayKey: q.dk, tone: "l" });
};
let forcedLook = null; // draws cards in these looks instead of his own (the + list)
const cardLook = (id, c) => (forcedLook || c.look || {})[id] || "";
const shortHoursMinutes = m =>
(m >= 60 ? Math.floor(m / 60) + "<small>h</small> " : "") + Math.round(m % 60) + "<small>" + (m >= 60 ? "m" : "min") + "</small>";
const whenText = d =>
d === TODAY
? "Today"
: d === shiftDay(TODAY, -1)
? "Yesterday"
: d > shiftDay(TODAY, -7)
? WEEKDAY_NAMES[dateOf(d).getDay()]
: dateText(d);
const cardRows = (L, k) =>
'<div class="n7-rw' + (k ? " " + k : "") + '">' + L.map(x => "<span><i>" + x[0] + "</i><b>" + x[1] + "</b></span>").join("") + "</div>";
const FLAME_ICON =
'<svg class="n7-fl" viewBox="0 0 64 80"><defs><linearGradient id="n7f1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="color-mix(in oklab,var(--c) 70%,#fff)"/><stop offset=".45" stop-color="var(--c)"/><stop offset="1" stop-color="color-mix(in oklab,var(--c) 74%,#000)"/></linearGradient><linearGradient id="n7f2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE3B8"/><stop offset="1" stop-color="#FFB05A"/></linearGradient></defs>' +
'<path fill="url(#n7f1)" d="M34 1.5C36 15 51 23 56.5 41C62 61.5 50.5 78.5 32 78.5C13.5 78.5 2.5 64 6.5 45.5C8.8 35 15 30 18 20.5C21.5 26 22.5 31 24.5 34.5C31.5 27 35 14 34 1.5Z"/><path fill="url(#n7f2)" d="M33.5 41C35.5 49 45 53 45 63C45 71.5 39 76 32 76C24.5 76 18.5 70.5 19.5 62C20.3 55.5 25 52.5 27 47C29 49.5 29.3 51.5 30.6 53.6C33 50 34.2 45.5 33.5 41Z"/></svg>';
const PLATE_ICON =
'<svg class="n7-pl" viewBox="0 0 120 120"><defs><linearGradient id="n7p1" x1=".15" y1="0" x2=".85" y2="1"><stop offset="0" stop-color="color-mix(in oklab,var(--c) 70%,#fff)"/><stop offset=".5" stop-color="var(--c)"/><stop offset="1" stop-color="color-mix(in oklab,var(--c) 52%,#000)"/></linearGradient><linearGradient id="n7p2" x1=".85" y1="1" x2=".15" y2="0"><stop offset="0" stop-color="color-mix(in oklab,var(--c) 66%,#1c1408)"/><stop offset="1" stop-color="color-mix(in oklab,var(--c) 40%,#1c1408)"/></linearGradient></defs>' +
'<circle cx="60" cy="60" r="59" fill="url(#n7p1)"/><circle cx="60" cy="60" r="49.5" fill="url(#n7p2)"/>' +
[0, 1, 2]
.map(
i =>
'<path transform="rotate(' +
(i * 120 - 90) +
' 60 60)" d="M82.5 47.5A8 8 0 0 1 95 43.6A39 39 0 0 1 95 76.4A8 8 0 0 1 82.5 72.5A26 26 0 0 0 82.5 47.5Z" fill="#1F1F21"/>'
)
.join("") +
'<circle cx="60" cy="60" r="19.5" fill="url(#n7p1)"/><circle cx="60" cy="60" r="9.5" fill="#1F1F21"/></svg>';
function tapeSvg(v, unit) {
const per = unit === "cm" ? 11 : 28,
sub = unit === "cm" ? 2 : 4,
W = 170,
a = Math.floor(v - W / 2 / per) - 1,
b = Math.ceil(v + W / 2 / per) + 1;
let s = "";
for (let i = a * sub; i <= b * sub; i++) {
const q = i / sub,
x = W / 2 + (q - v) * per,
whole = i % sub === 0,
half = i % sub === sub / 2,
big = whole && (unit !== "cm" || q % 5 === 0);
if (x < -6 || x > W + 6) continue;
s +=
'<path d="M' +
x.toFixed(1) +
" 0v" +
(big ? 19 : whole || half ? 13 : 8.5) +
'" stroke-width="' +
(big ? 1.7 : 1.2) +
'"/>' +
(big ? '<text x="' + x.toFixed(1) + '" y="34">' + q + "</text>" : "");
}
return '<div class="n7-tp"><svg viewBox="0 0 170 44"><g stroke="currentColor">' + s + "</g></svg><i></i></div>";
}
const SAMPLE_ROWS = {
wt: [0, 66, 0, 58, 71, 0, 0],
pr: [
["Romanian deadlift", 42.5],
["Lat pulldown", 47.5],
["Chest press", 52.5],
],
st: [
["Deep", 72, 0.18],
["REM", 98, 0.24],
["Light", 252, 0.58],
],
bed: [
[23.4, 6.7],
[23.9, 6.6],
[22.9, 7.1],
[24.3, 6.9],
[23.2, 6.6],
[23.6, 7.4],
[23.1, 6.8],
],
};
ACT.n7last = el => openPage({ kind: "wlog", id: el.dataset.id, tone: "l" });
const ORANGE = ["var(--orange)", "var(--orange)", "var(--orange-track)"];
const WORK = ["var(--work)", "var(--work)", "var(--work-track)"];
const AQUA = ["#5DE0E6", "#00BFCE", "#00474D"];
const kindOfDayKey = dk =>
(dk || "").startsWith("chest") ? "chest" : (dk || "").startsWith("back") ? "back" : (dk || "").startsWith("legs") ? "legs" : null;
function colorTheDay() {
const p = PAGE || {},
s = p.kind === "wsum" ? S.sessions[p.id] : p.kind === "preview" ? null : activeSession(),
card = !s && !PAGE && $("#w7wal .w7-open");
const kind = s
? s.items.length || s.dayKey
? exerciseKind(s, 0)
: ""
: p.kind === "preview"
? pictureKindOf(p.dayKey)
: card
? (card.className.match(/w7-(back|chest|legs)/) || [])[1]
: document.body.dataset.work;
if ((kind || "") !== (document.body.dataset.work || "")) document.body.dataset.work = kind || "";
}
const PAGE_COLORS = { s: ["#D08FE6", "#C06ADA", "#3E1D49"], m: ["#F28AB2", "#EA5E96", "#4B1A2F"] };
const toneForExercise = el => toneOf(PAGE) || toneFromProfile || el.dataset.k || null;
const TONES = {
w: ORANGE,
l: ORANGE,
d: WORK,
s: ["#A98BFF", "#8F6BFF", "#2C2446"],
x: ["#35D0E6", "#1FB9D0", "#0F3A41"],
m: ["#FF6482", "#F4456A", "#4A1D28"],
k: ["#FF6482", "#F4456A", "#4A1D28"],
p: ["#E6C594", "#D2AC72", "#3F3525"],
b: ["#C9CED9", "#9BA3B3", "#2B2E36"],
};
Object.assign(PAGE_COLORS, TONES);
AQUA.splice(0, 3, ...TONES.x);
function toneOf(P) {
if (!P) return null;
if (P.tone) return P.tone;
const k = String(P.kind || "");
if (k === "n4sets") return "s";
if (k === "n4ex") return "x";
if (k === "n4workouts") return "l";
if (k === "n4score") return "w";
if (k === "n4mon") return P.w ? "l" : "s";
if (/^n4m_/.test(k)) return "m";
if (/^n4(scale|wgrp)/.test(k)) return "k";
if (k === "n4weighin") return "b";
const m = /^n4h_.+__([wldsxmkpb])$/.exec(k);
return m ? m[1] : null;
}
function toneWhenOpening(p) {
if (!p.tone && /^(wlog|preview|n4mon|n4wgrp|n4weighin|n4scale|n4body)$/.test(p.kind)) {
const t = PAGE ? toneOf(PAGE) : toneFromProfile;
if (t && (p.kind !== "n4weighin" || t === "k") && (p.kind !== "n4scale" || t === "b")) p.tone = t;
}
toneFromProfile = null;
}
function colorPage(k, h) {
const tone = (PAGE || {}).tone;
if (k === "n4weighin") return reddenWeighIn(h);
if (k === "n4body" && tone === "m") return h.replace('class="n4 n4-spg"', 'class="n4 n4-spg" style="--c-nav:var(--c-body)"');
if (/^n4(scale|wgrp)$/.test(k) && tone === "b")
return h.replace(/class="([^"]*n4-k-scale[^"]*)"/g, 'class="$1" style="--c:var(--c-weigh)"'); // Scale weight opened inside Weigh-in stays silver
return h;
}
function colorSheet(html) {
if (typeof html !== "string" || !PAGE || !(isRedWeighIn() || PAGE.tone === "m")) return html;
return reddenWeighIn(html).replace(
'class="n4 n4-shc"',
'class="n4 n4-shc" style="--c-nav:var(--c-' + (isRedWeighIn() ? "scale" : "body") + ')"'
);
}
let toneFromProfile = null; // a row on the Profile sheet says which colour its page gets
const withProfileTone = (tone, open) => {
toneFromProfile = tone;
try {
open();
} finally {
toneFromProfile = null;
}
};
const dyeCard = (h, P) => {
const t = P && TONES[P.tone];
return t ? h.replace(/--d1:[^;"]+;--d2:[^;"]+/, "--d1:" + t[0] + ";--d2:" + t[1]).replace(/--d3:[^;"]+/, "--d3:" + t[2]) : h;
};
const isRedWeighIn = () => {
const k = (PAGE || {}).kind;
return toneOf(PAGE) === "k" && /^n4(scale|wgrp|weighin)$/.test(k);
};
const reddenWeighIn = h => (isRedWeighIn() ? h.replace(/class="([^"]*n4-k-weigh[^"]*)"/g, 'class="$1" style="--c:var(--c-scale)"') : h);
ACT.n6recs = () => openProfile(["rec"]); // PRs opens the list of records, so the card's record is its first row
function ringDial(size, w, f, kcls, arrow, still) {
const m = size / 2,
r = (size - w) / 2,
c = 2 * Math.PI * r;
f = Math.max(0, Math.min(1, f || 0));
const half = ((w / 2 / r) * 180) / Math.PI,
L = Math.max(0.01, c * f - w),
off = c - L,
rot = Math.max(half, f * 360 - half);
let s =
'<svg class="dsv ' +
kcls +
'"' +
(still ? "" : ' data-f="' + f.toFixed(5) + '" data-off="' + off.toFixed(3) + '" data-rot="' + rot.toFixed(3) + '"') +
' width="' +
size +
'" height="' +
size +
'" viewBox="0 0 ' +
size +
" " +
size +
'">' +
'<circle cx="' +
m +
'" cy="' +
m +
'" r="' +
r.toFixed(2) +
'" fill="none" stroke="var(--trk)" stroke-width="' +
w +
'"/>';
if (f >= 0.999)
s +=
'<circle class="arc" cx="' + m + '" cy="' + m + '" r="' + r.toFixed(2) + '" fill="none" stroke="var(--c)" stroke-width="' + w + '"/>';
else if (f > 0)
s +=
'<circle class="arc" cx="' +
m +
'" cy="' +
m +
'" r="' +
r.toFixed(2) +
'" fill="none" stroke="var(--c)" stroke-width="' +
w +
'" stroke-linecap="round" stroke-dasharray="' +
c.toFixed(3) +
'" stroke-dashoffset="' +
(still ? off : c).toFixed(3) +
'" transform="rotate(' +
(-90 + half).toFixed(4) +
" " +
m +
" " +
m +
')"' +
(still ? "" : ' style="transition:stroke-dashoffset .9s cubic-bezier(.25,.46,.2,1)"') +
"/>";
if (arrow && f > 0.004)
s +=
'<g class="dbg" style="transform-origin:' +
m +
"px " +
m +
"px;" +
(still ? "transform:rotate(" + rot + "deg)" : "transition:transform .9s cubic-bezier(.25,.46,.2,1)") +
'"><g transform="translate(' +
m +
" " +
(m - r).toFixed(2) +
") scale(" +
(w / 19).toFixed(3) +
')"><g' +
(still ? "" : ' class="n4-pop"') +
'><path d="M-4.4 0h7.6M0.2 -3.4L3.6 0L0.2 3.4" fill="none" stroke="#000" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/></g></g></g>';
return s + "</svg>";
}
function seededRandom(seed) {
let a = seed >>> 0;
return () => {
a = (a + 0x6d2b79f5) >>> 0;
let t = a;
t = Math.imul(t ^ (t >>> 15), t | 1);
t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
}
function caloriesOfDay(rec, iso) {
const gd = n4ghDay(iso),
real = gd && (gd.h || gd.k != null || gd.kt != null);
if (!DEMO && !real) {
rec.k = 0;
rec.kt = 0;
return Array(96).fill(0);
} // calories only come from a Fitbit
if (rec._kb && iso !== TODAY && !gd) return rec._kb;
const R = seededRandom(+iso.replace(/-/g, "") * 7 + 3),
work = !!(rec.s || rec.h),
w = [];
const walkL = R() < 0.75,
walkE = R() < 0.8,
busy = 0.6 + R() * 0.9;
for (let q = 0; q < 96; q++) {
const h = q / 4;
let x = 0;
if (h < 6 || h >= 22.5) x = R() < 0.08 ? 0.15 : 0;
else if (work && h >= 7 && h < 8.1) x = 7 + R() * 6;
else if (work && ((h >= 6.6 && h < 7) || (h >= 8.1 && h < 8.5))) x = 2 + R() * 2.5;
else if (walkL && h >= 12.5 && h < 13.25) x = 3 + R() * 3;
else if (walkE && h >= 17.5 && h < 18.5) x = 3.5 + R() * 3.5;
else x = R() < 0.55 ? R() * 1.6 * busy : 0.2;
w.push(x);
}
const sum = w.reduce((a, b) => a + b, 0),
act = (work ? 560 : 300) + Math.round(R() * (work ? 520 : 380)) + (R() < 0.12 ? 320 : 0);
const bars = w.map(x => (x / sum) * act),
bmr = 1640 + Math.round(R() * 170);
let k = act,
kt = bmr + act;
if (iso === TODAY) {
const t = new Date(),
q = Math.min(96, Math.floor((t.getHours() * 60 + t.getMinutes()) / 15));
for (let i = q; i < 96; i++) bars[i] = 0;
k = Math.round(bars.reduce((a, b) => a + b, 0));
kt = Math.round((bmr * q) / 96) + k;
}
if (real) {
let b = bars;
if (gd.h) b = [...Array(96)].map((_, q) => (gd.h[q >> 2] || 0) / 4);
else if (gd.k != null) {
const s0 = bars.reduce((a, x) => a + x, 0) || 1;
b = bars.map(x => (x / s0) * gd.k);
}
const ka = gd.k != null ? gd.k : b.reduce((a, x) => a + x, 0);
rec.k = Math.round(gd.kt != null ? Math.min(ka, gd.kt) : ka);
rec.kt = Math.round(gd.kt != null ? gd.kt : kt - k + ka);
rec._gh = 1;
return b;
}
rec.k = Math.round(k);
rec.kt = Math.round(kt);
return (rec._kb = bars);
}
function moveGraph(rec, iso) {
const v = caloriesOfDay(rec, iso),
mx = Math.max(...v, 1),
pk = v.indexOf(Math.max(...v)),
isT = iso === TODAY;
const t = new Date(),
nowQ = isT ? Math.min(96, Math.floor((t.getHours() * 60 + t.getMinutes()) / 15)) : 96;
const rest = Math.max(0, rec.kt - rec.k),
work = !!(rec.s || rec.h);
const nh = Math.ceil(nowQ / 4),
hv = [...Array(24)].map((_, hr) => {
let k = 0;
for (let q = hr * 4; q < Math.min(hr * 4 + 4, nowQ); q++) k += v[q];
return k;
});
const pkv = Math.max(...hv, 1) * 1.04,
step = [25, 50, 100, 150, 200, 250, 500, 1000].find(x => pkv <= x * 4) || Math.ceil(pkv / 4000) * 1000,
top = step * Math.max(2, Math.ceil(pkv / step));
let g = '<div class="n4-ch n4-kch"><div class="n4-pl n4-mbars" data-d="' + iso + '" data-n="' + nh + '">';
Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step).forEach(t => {
g += '<span class="n4-hl' + (t ? "" : " n4-z") + '" style="bottom:' + (t / top) * 100 + '%"><b>' + t + "</b></span>";
}); // numbers only
[0, 25, 50, 75, 100].forEach(x => {
g += '<span class="n4-vl" style="left:' + x + '%"></span>';
}); // Nit's drawing
g +=
'<div class="n4-bars">' +
hv
.map((k, hr) =>
hr >= nh
? ""
: '<i data-h="' +
hr +
'" style="left:' +
(hr / 24) * 100 +
"%;width:" +
100 / 24 +
'%">' +
(k ? '<em style="height:' + Math.max(1.5, (k / top) * 100).toFixed(1) + '%"></em>' : "") +
"</i>"
)
.join("") +
"</div>";
g +=
'</div><div class="n4-xl">' +
["12 AM", "6 AM", "12 PM", "6 PM"].map((t, i) => '<span style="left:' + i * 25 + '%">' + t + "</span>").join("") +
"</div></div>";
const sub = fmtNumber(rec.k) + " active, " + fmtNumber(rest) + " resting" + (isT ? " so far" : "");
return (
'<span class="n4-bl">Calories</span><b class="n4-bn n4-cc n4-kbig" data-v="' +
fmtNumber(rec.kt) +
'">' +
fmtNumber(rec.kt) +
"<i>KCAL</i></b>" +
'<span class="n4-ksub" data-v="' +
sub +
'">' +
sub +
"</span>" +
g
);
}
let pickedHour = null,
hourScrub = null;
const hourName = h => (h % 12 || 12) + (h < 12 ? " AM" : " PM");
function showHour(box, hr) {
const card = box.closest(".n4-kopen") || box.parentElement.parentElement,
big = card.querySelector(".n4-kbig"),
sub = card.querySelector(".n4-ksub");
pickedHour = hr;
box.classList.toggle("n4-scrub", hr != null);
box.querySelectorAll("i[data-h]").forEach(i => i.classList.toggle("n4-hon", hr != null && +i.dataset.h === hr));
if (hr == null) {
big.innerHTML = big.dataset.v + "<i>KCAL</i>";
sub.textContent = sub.dataset.v;
return;
}
const iso = box.dataset.d,
v = caloriesOfDay(dayRecords[iso], iso),
t = new Date(),
nq = iso === TODAY ? Math.min(96, Math.floor((t.getHours() * 60 + t.getMinutes()) / 15)) : 96;
let k = 0;
for (let q = hr * 4; q < Math.min(hr * 4 + 4, nq); q++) k += v[q];
big.innerHTML = fmtNumber(Math.round(k)) + "<i>KCAL</i>";
sub.textContent = hourName(hr) + " to " + hourName((hr + 1) % 24);
}
function hourAt(box, x) {
const r = box.getBoundingClientRect(),
nh = +box.dataset.n;
return Math.max(0, Math.min(nh - 1, Math.floor(((x - r.left) / r.width) * 24)));
}
document.addEventListener("pointerdown", e => {
const box = e.target.closest && e.target.closest(".n4-mbars");
if (!box) return;
hourScrub = { box, x: e.clientX, y: e.clientY, was: pickedHour, h: hourAt(box, e.clientX), moved: false };
showHour(box, hourScrub.h);
haptic();
});
document.addEventListener("pointermove", e => {
if (!hourScrub) return;
if (Math.abs(e.clientX - hourScrub.x) > 6) hourScrub.moved = true;
const h = hourAt(hourScrub.box, e.clientX);
if (h !== pickedHour) {
showHour(hourScrub.box, h);
if (navigator.vibrate) navigator.vibrate(3);
}
});
const endHourScrub = () => {
if (!hourScrub) return;
const d = hourScrub;
hourScrub = null;
if (!d.moved && d.was === d.h) showHour(d.box, null);
};
document.addEventListener("pointerup", endHourScrub);
document.addEventListener("pointercancel", endHourScrub);
function scoreWeekStrip(iso) {
const m0 = weekStartOf(iso);
let h = "";
for (let i = 0; i < 7; i++) {
const d = shiftDay(m0, i),
rec = dayRecords[d],
fu = d > TODAY;
h +=
'<button class="n4-swd' +
(d === iso ? " n4-on" : "") +
(d === TODAY ? " n4-td" : "") +
(fu || !rec ? " n4-fu" : "") +
'"' +
(fu || !rec ? "" : ' data-a="n4day" data-d="' + d + '"') +
"><b>" +
weekLetters()[i] +
"</b>" +
ringDial(40, 8, rec && !fu ? rec.f : 0, "n4-k-score" + (isPausedDay(d) ? " n7-gr" : "")) +
"</button>";
}
return h;
}
function ordinal(n) {
const s = ["th", "st", "nd", "rd"],
v = n % 100;
return n + (s[(v - 20) % 10] || s[v] || s[0]);
}
function dayWord(iso) {
return iso === TODAY
? "Today"
: iso === shiftDay(TODAY, -1)
? "Yesterday"
: dateOf(iso).getDate() + " " + MONTHS[dateOf(iso).getMonth()].slice(0, 3);
}
function dayTitle(iso) {
const d = dateOf(iso);
return (
(iso === TODAY ? "Today " : WEEKDAY_NAMES[d.getDay()] + " ") +
d.getDate() +
" " +
MONTHS[d.getMonth()].slice(0, 3) +
" " +
d.getFullYear()
);
}
const DAY_FIGURES = { c: "chest", b: "back", l: "legs" }; // the kind of a workout day and its two pictures
function scorePageHtml(iso) {
const rec = dayRecords[iso] || dayRecords[TODAY];
caloriesOfDay(rec, iso); // sets rec.k and rec.kt for this day before they are shown
const pl = !rec.s && rec.pl; // not trained yet, show the plan with 0 bars
const body = pl
? '<div class="n4-bodyday n4-plan' +
(pl.t === "l" ? " n4-legs" : "") +
'"><img decoding="async" src="pictures/workouts-small/figure-' +
DAY_FIGURES[pl.t] +
'-front.webp" alt=""><img decoding="async" src="pictures/workouts-small/figure-' +
DAY_FIGURES[pl.t] +
'-back.webp" alt=""></div>'
: rec.t
? '<div class="n4-bodyday' +
(rec.t === "l" ? " n4-legs" : "") +
'"><img decoding="async" src="pictures/workouts-small/figure-' +
DAY_FIGURES[rec.t] +
'-front.webp" alt=""><img decoding="async" src="pictures/workouts-small/figure-' +
DAY_FIGURES[rec.t] +
'-back.webp" alt=""></div>'
: '<div class="n4-rest">' + (iso === TODAY ? "No workout yet" : "Rest day") + "</div>";
const mx = Math.max(5, ...rec.x);
const exd = pl
? '<div class="n4-eb n4-eb0" style="grid-template-columns:repeat(' +
pl.x +
',1fr)">' +
"<i><em></em></i>".repeat(pl.x) +
"</div>" +
dateAxis(pl.x)
: rec.x.length
? '<div class="n4-eb" style="grid-template-columns:repeat(' +
rec.x.length +
',1fr)">' +
rec.x.map(v => '<i><em style="height:' + ((v / mx) * 100).toFixed(1) + '%"></em></i>').join("") +
"</div>" +
dateAxis(rec.x.length)
: '<div class="n4-rest">' + (iso === TODAY ? "No workout yet" : "Rest day") + "</div>";
const off = isPausedDay(iso),
card = (k, title, val, inner) =>
'<a class="n4-card n4-mini n4-k-' +
k +
'" data-a="n4go" data-k="n4' +
k +
'"><b class="n4-ct">' +
title +
"</b>" +
CARD_ARROW +
'<span class="n4-cs">' +
dayWord(iso) +
'</span><b class="n4-big n4-cc">' +
val +
"</b>" +
inner +
"</a>";
const line = (title, val, unit) =>
'<span class="n4-bl">' + title + '</span><b class="n4-bn n4-q">' + val + (unit ? "<i>" + unit + "</i>" : "") + "</b>";
return (
'<div class="n4-snav">' +
backButton +
'<div class="n4-tt">' +
dayTitle(iso) +
'</div><div class="n4-caps"><i data-a="n4cal" aria-label="Calendar">' +
SCORE_ICONS.cal +
'</i><i data-a="n4share" aria-label="Share">' +
SCORE_ICONS.share +
"</i></div></div>" +
'<div class="n4-swk n4-k-score">' +
scoreWeekStrip(iso) +
'</div><div id="n4day" class="n4-dayb"><div class="n4-sbig">' +
(off ? grayRing(256, 50) : ringDial(256, 50, rec.f, "n4-k-score", true)) +
"</div>" +
'<div class="n4-two n4-scw2 n4-k-score"><div><span class="n4-bl">Training score</span><b class="n4-bn n4-cc">' +
(off ? "Paused" : Math.round(rec.f * 100) + "/100") +
"</b></div></div>" +
'<div class="n4-sg"><div class="n4-g2">' +
card("sets", "Sets", rec.s, body) +
card("ex", "Exercises", rec.x.length, exd) +
"</div></div>" +
'<div class="n4-blk n4-kopen n4-k-move">' +
moveGraph(rec, iso) +
"</div>" +
'<div class="n4-two"><div class="n4-k-steps">' +
line("Steps", fmtNumber(rec.st)) +
'</div><div class="n4-k-dist">' +
line("Distance", (+rec.di).toFixed(2), "KM") +
"</div></div>" +
'<div class="n4-two n4-one n4-k-elev"><div>' +
line("Elevation gain", rec.el, "M") +
'</div></div><div style="height:40px"></div></div>'
);
}
const SCORE_ICONS = {
cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/><path d="M7.5 13h1M11.5 13h1M15.5 13h1M7.5 16.5h1M11.5 16.5h1" stroke-width="2"/></svg>',
share:
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3"/><path d="M8 7l4-4 4 4"/><path d="M6 11H5.5A1.5 1.5 0 0 0 4 12.5v7A1.5 1.5 0 0 0 5.5 21h13a1.5 1.5 0 0 0 1.5-1.5v-7a1.5 1.5 0 0 0-1.5-1.5H18"/></svg>',
};
function goToDay(iso, dir) {
if (!PAGE || PAGE.kind !== "n4score" || !dayRecords[iso] || iso > TODAY) return;
const cur = PAGE.day || TODAY;
if (iso === cur) return;
PAGE.day = iso;
haptic();
renderPage();
const b = $("#n4day");
if (b) b.classList.add(dir == null ? (iso < cur ? "n4-inl" : "n4-inr") : dir < 0 ? "n4-inl" : "n4-inr");
}
ACT.n4day = el => goToDay(el.dataset.d);
let daySwipeX = 0,
daySwipeY = 0;
document.addEventListener(
"touchstart",
e => {
if (!PAGE || PAGE.kind !== "n4score" || !e.touches[0] || $("#n4cal") || e.touches[0].clientX < 22) return;
daySwipeX = e.touches[0].clientX;
daySwipeY = e.touches[0].clientY;
},
{ passive: true }
);
document.addEventListener(
"touchend",
e => {
if (!PAGE || PAGE.kind !== "n4score" || !daySwipeX || !e.changedTouches[0]) return;
const dx = e.changedTouches[0].clientX - daySwipeX,
dy = e.changedTouches[0].clientY - daySwipeY;
daySwipeX = 0;
if (Math.abs(dx) < 56 || Math.abs(dy) > Math.abs(dx) * 0.7) return;
const cur = PAGE.day || TODAY;
goToDay(shiftDay(cur, dx > 0 ? -1 : 1), dx > 0 ? -1 : 1);
},
{ passive: true }
);
let backSwipeX = null,
backSwipeY = 0,
backSwipeDx = 0,
backSwipeStart = 0,
backSwiping = false;
document.addEventListener(
"touchstart",
e => {
backSwipeX = null;
backSwiping = false;
const t = e.touches[0];
if (
!t ||
e.touches.length > 1 ||
!PAGE ||
!PAGE.kind ||
!(PAGE.kind.startsWith("n4") || PAGE.kind === "wlog") ||
PAGE.kind === "n4score" ||
(t.clientX >= EDGE && swipesDays()) || // there a swipe turns the day (health/drawing.js)
$("#n4cal") ||
(e.target.closest && e.target.closest(".n4-seg,.n4-gl,.h-gl,.h-turn,.n4-wrl,#n4wks"))
)
return;
backSwipeX = t.clientX;
backSwipeY = t.clientY;
backSwipeDx = 0;
backSwipeStart = Date.now();
},
{ passive: true }
);
document.addEventListener(
"touchmove",
e => {
if (backSwipeX == null || !e.touches[0]) return;
const dx = e.touches[0].clientX - backSwipeX,
dy = e.touches[0].clientY - backSwipeY,
pg = $("#page");
if (!backSwiping) {
if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
backSwipeX = null;
return;
} // scrolling
if (dx > 10 && dx > Math.abs(dy) * 1.2) {
backSwiping = true;
pg.style.transition = "none";
} else return;
}
e.preventDefault();
backSwipeDx = Math.max(0, dx);
pg.style.transform = "translateX(" + backSwipeDx + "px)";
},
{ passive: false }
);
document.addEventListener("touchend", () => {
if (backSwipeX == null) return;
backSwipeX = null;
if (!backSwiping) return;
backSwiping = false;
const pg = $("#page"),
w = pg.clientWidth || 390,
fast = backSwipeDx > 50 && Date.now() - backSwipeStart < 260;
pg.style.transition = "transform .28s cubic-bezier(.25,1,.5,1)";
if (backSwipeDx > w * 0.3 || fast) {
pg.style.transform = "translateX(" + w + "px)";
setTimeout(() => {
pg.style.transition = "none";
pg.style.transform = "";
ACT.pageBack();
setTimeout(() => {
pg.style.transition = "";
}, 30);
}, 240);
} else {
pg.style.transform = "";
setTimeout(() => {
pg.style.transition = "";
}, 300);
}
});
document.addEventListener("touchcancel", () => {
if (backSwiping) {
const pg = $("#page");
pg.style.transition = "";
pg.style.transform = "";
}
backSwipeX = null;
backSwiping = false;
});
function calendarRing(f) {
const D = 38.8,
w = 8.3,
m = D / 2,
r = (D - w) / 2,
c = 2 * Math.PI * r;
f = Math.max(0, Math.min(1, f || 0));
const ring = '" cx="' + m + '" cy="' + m + '" r="' + r + '" fill="none" stroke-width="' + w + '"';
let s = '<svg class="n4-crg n4-k-score" viewBox="0 0 ' + D + " " + D + '"><circle class="t' + ring + "/>";
if (f >= 0.999) s += '<circle class="a' + ring + "/>";
else if (f > 0) {
s +=
'<circle class="a' +
ring +
' stroke-linecap="round" stroke-dasharray="' +
(c * f).toFixed(2) +
" " +
c.toFixed(2) +
'" transform="rotate(-90 ' +
m +
" " +
m +
')"/>';
if (c * (1 - f) < w) {
const at = (l, cl) => {
const a = l / r - Math.PI / 2;
return (
'<circle class="' +
cl +
'" cx="' +
(m + r * Math.cos(a)).toFixed(2) +
'" cy="' +
(m + r * Math.sin(a)).toFixed(2) +
'" r="' +
w / 2 +
'"/>'
);
};
s += at(c * f + 0.9, "s") + at(c * f, "e");
}
}
return s + "</svg>";
}
function scoreCalendarHtml() {
const first = Object.keys(dayRecords).sort()[0],
cur = (PAGE && PAGE.day) || TODAY;
let d = dateOf(first.slice(0, 8) + "01"),
end = dateOf(TODAY);
end = new Date(end.getFullYear(), end.getMonth() + 2, 0); // through next month
let h = "";
while (d <= end) {
const y = d.getFullYear(),
mo = d.getMonth(),
n = new Date(y, mo + 1, 0).getDate(),
lead = (new Date(y, mo, 1).getDay() + 7 - weekStartDay()) % 7;
h +=
'<section class="n4-cm" data-t="' +
MONTHS[mo] +
" " +
y +
'"><div class="n4-cmh"><span style="grid-column:' +
(lead + 1) +
'">' +
MONTHS[mo].slice(0, 3) +
'</span></div><div class="n4-cg">';
for (let i = 0; i < lead; i++) h += "<i></i>";
for (let k = 1; k <= n; k++) {
const iso = isoOf(new Date(y, mo, k)),
rec = dayRecords[iso],
fu = iso > TODAY;
h +=
'<button class="n4-cd' +
(fu ? " n4-fu" : "") +
(iso === TODAY ? " n4-td" : "") +
(iso === cur ? " n4-cur" : "") +
'"' +
(rec && !fu ? ' data-a="n4calday" data-d="' + iso + '"' : "") +
"><b>" +
k +
"</b>" +
(isPausedDay(iso) ? calendarRing(0).replace("n4-k-score", "n4-k-score n7-gr") : calendarRing(rec && !fu ? rec.f : 0)) +
"</button>";
}
h += "</div></section>";
d = new Date(y, mo + 1, 1);
}
return (
'<div class="n4 n4-calov n4-rcal" id="n4cal"><div class="n4-calsh"><div class="n4-calhd"><button class="n4-circ n4-calx" data-a="n4calx" aria-label="Close">' +
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h2 id="n4calt"></h2></div>' +
'<div class="n4-calwk">' +
weekLetters()
.split("")
.map(l => "<span>" + l + "</span>")
.join("") +
'</div><div class="n4-calsc" id="n4calsc">' +
h +
"</div></div></div>"
);
}
function updateCalendarTitle() {
const sc = $("#n4calsc"),
t = $("#n4calt");
if (!sc || !t) return;
const top = sc.getBoundingClientRect().top + sc.clientHeight * 0.3;
let name = "";
sc.querySelectorAll(".n4-cm").forEach(s => {
if (s.getBoundingClientRect().top <= top) name = s.dataset.t;
});
if (!name) name = sc.querySelector(".n4-cm").dataset.t;
if (t.textContent !== name) t.textContent = name;
}
ACT.n4cal = () => {
if ($("#n4cal")) return;
haptic();
document.body.insertAdjacentHTML("beforeend", scoreCalendarHtml());
const ov = $("#n4cal"),
sc = $("#n4calsc"),
cur = (PAGE && PAGE.day) || TODAY;
const el = sc.querySelector(".n4-cur") || sc.querySelector(".n4-td");
if (el) {
const mo = el.closest(".n4-cm"),
pv = mo.previousElementSibling,
at = q => q.getBoundingClientRect().top - sc.getBoundingClientRect().top;
sc.scrollTop = Math.max(0, pv ? at(pv.querySelector(".n4-cg").lastElementChild) : at(mo));
}
updateCalendarTitle();
sc.addEventListener("scroll", updateCalendarTitle, { passive: true });
requestAnimationFrame(() => requestAnimationFrame(() => ov.classList.add("n4-open")));
};
ACT.n4calx = () => {
const ov = $("#n4cal");
if (!ov) return;
ov.classList.remove("n4-open");
setTimeout(() => ov.remove(), 380);
};
ACT.n4calday = el => {
const d = el.dataset.d;
ACT.n4calx();
if (PAGE && PAGE.kind === "n4score") goToDay(d);
};
const pickCalendarDay = ACT.n4calday;
ACT.n4calday = el => {
if (PAGE && PAGE.kind === "n4score") return pickCalendarDay(el);
const d = el.dataset.d;
ACT.n4calx();
openPage({ kind: "n4score", day: d });
};
ACT.n4share = () => {
const c = homeSettings(),
H = exerciseHistory(),
t =
c.prof.name +
" on NitFit: " +
plural(finSessions().length, "workout") +
", " +
plural(H.sets, "set") +
", " +
plural(H.streak, "week") +
" in a row.";
if (navigator.share) navigator.share({ title: c.prof.name, text: t }).catch(() => {});
else if (navigator.clipboard)
navigator.clipboard.writeText(t).then(
() => toast("Copied to share"),
() => toast(t)
);
};
function fillHealthPage(key, of, fmt, what, how) {
const P = HOME_PAGES[key],
R = {},
T = TODAY,
has = Object.keys(dayRecords).some(d => d <= T && of(d) > 0),
mean = ds => {
const v = ds
.filter(d => d <= T)
.map(of)
.filter(x => x > 0);
return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
};
[0, 1].forEach(mon => {
const B = rangeBuckets(mon),
sfx = mon ? "_m" : "",
n = d => DAYS_SHORT[dateOf(d).getDay()] + " " + dateOf(d).getDate() + " " + MONTHS_SHORT[dateOf(d).getMonth()];
const mk = (bars, bw, vl, xl, tips, ds) => {
const mx = key === "n4sleep" ? 10 : niceMax(Math.max(1000, ...bars) * 1.12),
v = mean(ds);
return {
kind: "bars",
label: "Daily average",
value: v ? fmt(v) : "--",
unit: v ? undefined : "",
fv: fmt,
bars,
max: mx,
ticks: [0, mx / 2, mx],
bw,
vl,
xl,
tips,
empty: has ? undefined : "",
};
};
const mo = B.month;
R["W" + sfx] = mk(
B.week.map(d => (d > T ? 0 : of(d))),
0.7,
[...Array(8)].map((_, i) => i / 7),
B.week.map((d, i) => ({ x: i / 7, t: DAYS_SHORT[dateOf(d).getDay()], on: d === T })),
B.week.map(n),
B.week
);
R["M" + sfx] = mk(mo.map(of), 0.66, fiveColumns(mo).vl, fiveColumns(mo).xl, mo.map(n), mo);
const G = B.six;
R["6M" + sfx] = Object.assign(
mk(
G.g.map(mean),
0.66,
G.vl,
G.xl,
G.g.map(q => "Week of " + dateOf(q[0]).getDate() + " " + MONTHS_SHORT[dateOf(q[0]).getMonth()]),
G.g.flat()
),
{ xs: G.xs }
);
if (!mon) {
const all = Object.keys(dayRecords),
md = m => all.filter(d => d.slice(0, 7) === m);
R.Y = mk(
B.yr.map(m => mean(md(m))),
0.62,
[...Array(13)].map((_, i) => i / 12),
B.yr.map((m, i) => ({ x: i / 12, t: MONTHS[i][0] })),
B.yr.map((m, i) => MONTHS[i].slice(0, 3) + " " + m.slice(0, 4)),
B.yr.flatMap(md)
);
}
});
P.i.ranges = R;
P.i.below = { all: has ? "" : '<div class="n6-hw"><b>' + what + "</b><p>" + how + "</p></div>" };
}
const LINK_ARROW =
'<svg class="n4-rch" viewBox="0 0 8 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 1.5l5 5-5 5"/></svg>';
function weightByDay() {
const m = Object.assign({}, demoWeights);
try {
Object.keys(S.weights || {}).forEach(k => {
const w = S.weights[k];
if (w && +w.kg && !w.demo) m[k] = Math.round(+w.kg * 10) / 10;
});
} catch (e) {}
return m;
}
const firstWeighInMonth = () => Object.keys(weightByDay()).sort()[0] || TODAY;
function weighInBefore(m, iso) {
if (!m.__k) Object.defineProperty(m, "__k", { value: Object.keys(m).sort() });
const k = m.__k;
let lo = 0,
hi = k.length - 1,
b = null;
while (lo <= hi) {
const mid = (lo + hi) >> 1;
if (k[mid] < iso) {
b = k[mid];
lo = mid + 1;
} else hi = mid - 1;
}
return b;
}
function weighInState(m, iso) {
if (iso > TODAY) return "fu";
if (m[iso] == null) return iso === TODAY ? "td" : "miss";
const p = weighInBefore(m, iso);
return p && m[iso] < m[p] ? "dn" : "up";
}
const RULER_STEP = 9; // ruler: points for every 0.1 kg
let ruler = null; // the ruler on screen: { lo, hi, auto, raf, t }
let rulerSheet = null; // the ruler sheet's own state while it is open: { wsel, wv }
const weighInView = () => rulerSheet || PAGE || {};
const weighInEl = q => {
const r = $(rulerSheet ? "#sheet" : "#page");
return r && r.querySelector(q);
};
const weighInOpen = () => !!rulerSheet || !!(PAGE && PAGE.kind === "n4weighin");
const weighInDay = () => weighInView().wsel || TODAY;
const nearestWeight = (m, d) => {
const p = weighInBefore(m, d);
return p ? m[p] : m.__k[0] ? m[m.__k[0]] : null;
}; // the last weight before that day
function weighInInfo() {
const m = weightByDay(),
d = weighInDay(),
x = dateOf(d),
log = m[d] != null,
set = weighInView().wv != null,
near = nearestWeight(m, d);
const v = set ? weighInView().wv : log ? m[d] : near,
pk = weighInBefore(m, d),
df = pk && v != null ? Math.round((v - m[pk]) * 10) / 10 : null,
when = pk === shiftDay(d, -1) ? (d === TODAY ? "yesterday" : "the day before") : "last time";
const lab =
d === TODAY
? "Today"
: d === shiftDay(TODAY, -1)
? "Yesterday"
: WEEKDAY_NAMES[x.getDay()].slice(0, 3) +
" " +
x.getDate() +
" " +
MONTHS[x.getMonth()].slice(0, 3) +
(x.getFullYear() !== dateOf(TODAY).getFullYear() ? " " + x.getFullYear() : "");
const mv =
df == null
? v == null
? "Slide to your weight"
: "Your first weigh-in"
: !set && !log && d !== TODAY
? "No weigh-in"
: df > 0
? "Up " + df.toFixed(1) + " kg from " + when
: df < 0
? "Down " + (-df).toFixed(1) + " kg from " + when
: "Same as " + when;
return { d, v, lab, log, mv, dim: !set && !log && d !== TODAY, save: set || !log };
}
const weighInNumberHtml = I =>
"<span>" +
I.lab +
(I.lab === "Today" && !isRedWeighIn() ? '<i class="n6-wl">' + weatherLabel() + "</i>" : "") +
'</span><button class="n4-wn' +
(I.dim ? " n4-no" : "") +
'" data-a="n4wtype" aria-label="Type the weight"><b>' +
(I.v == null ? "--" : I.v.toFixed(1)) +
"</b><small>kg</small></button><em>" +
I.mv +
"</em>";
const weighInButtonHtml = I =>
I.save
? '<button class="n4-wbtn n4-go" data-a="n4wsave"' + (I.v == null ? " disabled" : "") + ">Save</button>"
: '<button class="n4-wbtn" disabled>Saved</button>';
function rulerHtml() {
const m = weightByDay(),
w = Object.values(m),
lo = Math.max(35, Math.floor(w.length ? Math.min(...w) : 60) - 15),
hi = Math.min(150, Math.ceil(w.length ? Math.max(...w) : 60) + 15);
ruler = { lo, hi, auto: false, raf: 0, t: 0 };
let l = "";
for (let k = lo; k <= hi; k++) l += '<b style="left:' + (k - lo) * 10 * RULER_STEP + 'px">' + k + "</b>";
return (
'<div class="n4-wrl"><div class="n4-wrs" data-w="rs"><div class="n4-wrt" style="width:' +
(hi - lo) * 10 * RULER_STEP +
'px">' +
l +
"</div></div><i></i></div>"
);
}
const weekIndexOf = d => Math.floor(daysBetween(d, TODAY) / 7); // 0 = the last 7 days, 1 = the 7 days before them
const weekDaysBack = k => {
const end = shiftDay(TODAY, -7 * k);
return [...Array(7)].map((_, i) => shiftDay(end, i - 6));
};
const weighInWeekCount = () => weekIndexOf(firstWeighInMonth()) + 1;
const shownWeek = () => (PAGE.wk != null ? PAGE.wk : weekIndexOf(weighInDay()));
function weightLevel(m, k) {
const has = weekDaysBack(k)
.map(d => m[d])
.filter(v => v != null);
if (!has.length) {
const v = nearestWeight(m, weekDaysBack(k)[0]);
has.push(v == null ? 60 : v);
}
const a = Math.min(...has),
b = Math.max(...has),
half = Math.max(0.6, (b - a) / 2),
mid = (a + b) / 2;
return v => Math.max(14, Math.min(100, 58 + ((v - mid) / half) * 40)).toFixed(1) + "%";
}
function weighInWeekHtml(k) {
const m = weightByDay(),
sel = weighInDay(),
H = weightLevel(m, k);
return weekDaysBack(k)
.map(d => {
const x = dateOf(d),
on = d === sel,
v = on && weighInView().wv != null ? weighInView().wv : m[d],
prop = on && (weighInView().wv != null || v == null),
w = v != null ? v : prop ? nearestWeight(m, d) : null;
return (
'<button class="n4-wkd' +
(on ? " n4-on" : "") +
(m[d] != null ? " n4-has" : "") +
(d === TODAY ? " n4-td" : "") +
'" data-a="n4wsel" data-d="' +
d +
'" aria-label="' +
x.getDate() +
" " +
MONTHS[x.getMonth()] +
(m[d] != null ? ", " + m[d].toFixed(1) + " kg" : ", no weigh-in") +
'"><i>' +
(w != null ? '<u class="' + (prop ? "n4-pr" : "") + '" style="height:' + H(w) + '"><b>' + w.toFixed(1) + "</b></u>" : "") +
"</i><span>" +
DAYS_SHORT[x.getDay()] +
"</span><em>" +
x.getDate() +
"</em></button>"
);
})
.join("");
}
function weighInWeekHead() {
const m = weightByDay(),
k = shownWeek(),
ds = weekDaysBack(k),
has = ds.map(d => m[d]).filter(v => v != null),
a = dateOf(ds[0]),
b = dateOf(ds[6]),
M = x => MONTHS[x.getMonth()].slice(0, 3);
return (
'<b class="n4-ct">' +
(k
? a.getDate() +
(a.getMonth() !== b.getMonth() ? " " + M(a) : "") +
" to " +
b.getDate() +
" " +
M(b) +
(b.getFullYear() !== dateOf(TODAY).getFullYear() ? " " + b.getFullYear() : "")
: "Last 7 days") +
'</b><span class="n4-cs">Average</span><b class="n4-big">' +
(has.length ? (has.reduce((x, y) => x + y, 0) / has.length).toFixed(1) : "--") +
"<small>kg</small></b>"
);
}
function fillWeighInWeeks(all) {
const st = $("#n4wks");
if (!st) return;
const n = st.children.length,
k = shownWeek();
[...st.children].forEach((s, i) => {
const w = n - 1 - i,
near = Math.abs(w - k) < 3;
if (near && (all || !s.firstChild)) s.innerHTML = weighInWeekHtml(w);
else if (!near && s.firstChild) s.textContent = "";
});
}
function weighInMonthHtml() {
const m = weightByDay(),
sel = weighInDay(),
k = shownWeek(),
mon = (weekIndexOf(sel) === k ? sel : weekDaysBack(k)[6]).slice(0, 7),
n = new Date(+mon.slice(0, 4), +mon.slice(5), 0).getDate();
let got = 0,
past = 0,
h = "";
for (let i = 1; i <= n; i++) {
const d = mon + "-" + String(i).padStart(2, "0"),
fu = d > TODAY,
y = m[d] != null && !fu;
if (!fu) past++;
if (y) got++;
h +=
'<circle class="' +
(y ? "n4-y" : fu ? "n4-fu" : "n4-no") +
'" cx="' +
(((i - 1) % 8) / 0.07).toFixed(2) +
'%" cy="' +
(6.5 + ((i - 1) >> 3) * 17) +
'" r="5.9"/>' +
(d === TODAY
? '<circle class="n4-td" cx="' +
(((i - 1) % 8) / 0.07).toFixed(2) +
'%" cy="' +
(6.5 + ((i - 1) >> 3) * 17) +
'" r="' +
(y ? 7.7 : 5.9) +
'"/>'
: "");
}
return (
'<a class="n4-card n4-wca" data-a="n4wcal">' +
GO_ARROW +
'<b class="n4-ct">' +
MONTHS[+mon.slice(5) - 1] +
'</b><span class="n4-cs">Days weighed</span><b class="n4-big">' +
got +
"<small>of " +
past +
'</small></b><svg class="n4-wmo" aria-hidden="true">' +
h +
"</svg></a>"
);
}
const GO_ARROW =
'<span class="n4-chev"><svg viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.6 1.8L6.8 5L3.6 8.2"/></svg></span>';
function scaleLinkCard() {
const m = weightByDay(),
P = [],
ds = [...Array(30)].map((_, i) => shiftDay(TODAY, i - 29)),
v = ds.map(d => m[d]).filter(x => x != null);
if (v.length > 1) {
const a = Math.min(...v),
b = Math.max(...v),
q = Math.max(0.6, b - a);
ds.forEach((d, i) => {
if (m[d] != null) P.push([(i / 29) * 130, 41 - ((m[d] - (a + b - q) / 2) / q) * 38]);
});
const l = P[P.length - 1];
if (l[0] < 129) P.push([130, l[1]]);
}
const y = Object.keys(m)
.filter(d => d <= TODAY)
.sort()
.pop();
return (
'<a class="n4-card n4-wca n4-k-scale" data-a="n4go" data-k="n4scale">' +
GO_ARROW +
'<b class="n4-ct">Scale weight</b><span class="n4-cs">' +
(y === TODAY || !y
? "Today"
: y === shiftDay(TODAY, -1)
? "Yesterday"
: dateOf(y).getDate() + " " + MONTHS[dateOf(y).getMonth()].slice(0, 3)) +
'</span><b class="n4-big">' +
(y ? m[y].toFixed(1) : "--") +
"<small>kg</small></b>" +
'<svg class="n4-wsv" viewBox="0 0 130 44" preserveAspectRatio="none">' +
(P.length ? '<path d="' + smoothPath(P) + '" vector-effect="non-scaling-stroke"/>' : "") +
'</svg><div class="n4-wmx"><span>' +
dateOf(ds[0]).getDate() +
" " +
MONTHS[dateOf(ds[0]).getMonth()].slice(0, 3) +
"</span><span>Today</span></div></a>"
);
}
const rulerBlockHtml = (I, sky, ask) =>
(sky || "") +
'<div class="n4-wih' +
(sky ? " n6-wh" : "") +
'" data-w="ih">' +
weighInNumberHtml(I) +
"</div>" +
rulerHtml() +
'<div data-w="ib">' +
weighInButtonHtml(I) +
"</div>" +
(ask || "");
function weighInPageBody() {
const sky = isRedWeighIn() ? "" : '<div class="n6-hr">' + skyHtml("page", weighedInToday(), { hz: 376, up: 128 }) + "</div>";
setTimeout(refreshWeather, 900);
return (
rulerBlockHtml(weighInInfo(), sky, sky && weatherAskButton()) +
'<div class="n4-card n4-wwk"><div class="n4-wkh" id="n4wkh">' +
weighInWeekHead() +
'</div><div class="n4-wks" id="n4wks">' +
"<section></section>".repeat(weighInWeekCount()) +
'</div></div><div class="n4-wtw"><div id="n4wmo">' +
weighInMonthHtml() +
"</div>" +
scaleLinkCard() +
"</div>"
);
}
function moveRulerTo(v, now) {
const sc = weighInEl("[data-w=rs]"),
R = ruler;
if (!sc || !R) return;
cancelAnimationFrame(R.raf);
clearTimeout(R.t);
R.auto = true;
const to = Math.round(((v == null ? 60 : v) - R.lo) * 10) * RULER_STEP,
done = () => {
sc.scrollLeft = to;
R.t = setTimeout(() => {
R.auto = false;
}, 90);
};
if (now || matchMedia("(prefers-reduced-motion: reduce)").matches) return done();
let x = sc.scrollLeft,
t0 = 0;
const step = t => {
const dt = t0 ? Math.min(48, t - t0) : 16;
t0 = t;
x += (to - x) * (1 - Math.exp(-dt / 85));
if (Math.abs(to - x) < 0.6) return done();
sc.scrollLeft = x;
R.raf = requestAnimationFrame(step);
};
R.raf = requestAnimationFrame(step);
}
function updateWeighInTop() {
const I = weighInInfo(),
h = weighInEl("[data-w=ih]"),
b = weighInEl("[data-w=ib]"),
sky = $("#page .n6-spage"),
n = weighInButtonHtml(I);
if (h) h.innerHTML = weighInNumberHtml(I);
if (b && b._h !== n) {
b.innerHTML = n;
b._h = n;
}
if (sky) sky.classList.toggle("n6-on", weighedInToday());
return I;
}
function onRulerScroll() {
const sc = weighInEl("[data-w=rs]"),
R = ruler;
if (!sc || !R || R.auto || !weighInOpen()) return;
const v = Math.round((R.lo + Math.max(0, Math.min((R.hi - R.lo) * 10, Math.round(sc.scrollLeft / RULER_STEP))) / 10) * 10) / 10,
I = weighInInfo();
if (v !== (I.v == null ? 60 : I.v)) {
weighInView().wv = v;
updateWeighInTop();
if (!rulerSheet) showLiveWeight(v);
}
clearTimeout(R.t);
R.t = setTimeout(() => {
if (!R.down && !R.auto) moveRulerTo(v);
}, 160); // at rest: settle exactly on a line
}
function showLiveWeight(v) {
const d = weighInDay(),
i = $('#n4wks [data-d="' + d + '"] i');
if (!i) return;
let u = i.firstChild;
if (!u) {
i.innerHTML = "<u><b></b></u>";
u = i.firstChild;
}
u.className = "n4-pr";
u.style.height = weightLevel(weightByDay(), weekIndexOf(d))(v);
u.firstChild.textContent = v.toFixed(1);
}
function mountWeighIn() {
const sc = weighInEl("[data-w=rs]");
if (!sc) return;
moveRulerTo(weighInInfo().v, true);
sc.addEventListener("scroll", onRulerScroll, { passive: true });
const dn = () => {
const R = ruler;
if (!R) return;
R.down = true;
cancelAnimationFrame(R.raf);
clearTimeout(R.t);
R.auto = false;
},
up = () => {
if (ruler) {
ruler.down = false;
onRulerScroll();
}
};
sc.addEventListener("touchstart", dn, { passive: true });
sc.addEventListener("touchend", up, { passive: true });
sc.addEventListener("touchcancel", up, { passive: true });
sc.addEventListener("pointerdown", e => {
if (e.pointerType !== "mouse") return;
dn();
const x0 = e.clientX,
s0 = sc.scrollLeft;
const mv = q => {
sc.scrollLeft = s0 - (q.clientX - x0);
},
en = () => {
removeEventListener("pointermove", mv);
removeEventListener("pointerup", en);
up();
};
addEventListener("pointermove", mv);
addEventListener("pointerup", en);
});
if (rulerSheet) return;
const st = $("#n4wks");
PAGE.wk = shownWeek();
fillWeighInWeeks(true);
st.scrollLeft = (st.children.length - 1 - PAGE.wk) * st.clientWidth;
st.addEventListener(
"scroll",
() => {
const w = st.clientWidth;
if (!w || !PAGE || PAGE.kind !== "n4weighin") return;
const k = Math.max(0, st.children.length - 1 - Math.round(st.scrollLeft / w));
if (k === PAGE.wk) return;
PAGE.wk = k;
fillWeighInWeeks();
$("#n4wkh").innerHTML = weighInWeekHead();
$("#n4wmo").innerHTML = weighInMonthHtml();
},
{ passive: true }
);
}
function redrawWeighIn() {
const box = $("#n4wi");
if (!box) return;
box.innerHTML = weighInPageBody();
mountWeighIn();
}
function pickWeighInDay(d) {
if (!PAGE || PAGE.kind !== "n4weighin" || !d || d > TODAY) return;
if (d === weighInDay() && PAGE.wv == null) return;
PAGE.wsel = d;
PAGE.wv = null;
moveRulerTo(updateWeighInTop().v);
fillWeighInWeeks(true);
$("#n4wmo").innerHTML = weighInMonthHtml();
const st = $("#n4wks"),
k = weekIndexOf(d);
if (st && k !== PAGE.wk)
st.scrollTo({ left: (st.children.length - 1 - k) * st.clientWidth, behavior: Math.abs(k - PAGE.wk) < 3 ? "smooth" : "auto" });
}
ACT.n4wsel = el => {
haptic();
pickWeighInDay(el.dataset.d);
};
ACT.n4wtype = () => {
const d = weighInDay();
rulerSheet = null;
haptic();
ACT.weightSheet({ dataset: { d } });
}; // tap the number itself: type it, or delete that day
ACT.n4wsave = () => {
const I = weighInInfo(),
q = rulerSheet;
if (I.v == null) return;
addEvent("weight.logged", { kg: I.v }, I.d);
haptic();
if (q) {
closeSheet();
toast("Saved");
render();
if (PAGE) renderPage(true);
return;
}
PAGE.wv = null;
PAGE.wk = weekIndexOf(I.d);
toast("Saved");
render();
redrawWeighIn();
};
ACT.n4wlog = () => {
haptic();
rulerSheet = { wsel: TODAY, wv: null };
openSheet(
"Morning weigh-in",
"",
'<div class="n4 n4-shc"><div class="n4-k-weigh n4-wsh">' + rulerBlockHtml(weighInInfo()) + "</div></div>",
{ ios: true, name: "n4wlog" }
);
mountWeighIn();
};
function weighInCalendarHtml() {
const m = weightByDay(),
first = firstWeighInMonth(),
cur = (PAGE && PAGE.wsel) || TODAY;
let d = dateOf(first.slice(0, 8) + "01");
const end = dateOf(TODAY);
let h = "";
while (d.getFullYear() < end.getFullYear() || (d.getFullYear() === end.getFullYear() && d.getMonth() <= end.getMonth())) {
const y = d.getFullYear(),
mo = d.getMonth(),
n = new Date(y, mo + 1, 0).getDate(),
lead = (new Date(y, mo, 1).getDay() + 7 - weekStartDay()) % 7;
h +=
'<section class="n4-cm" data-t="' +
MONTHS[mo] +
" " +
y +
'"><div class="n4-cmh"><span style="grid-column:' +
(lead + 1) +
'">' +
MONTHS[mo].slice(0, 3) +
'</span></div><div class="n4-cg">';
for (let i = 0; i < lead; i++) h += "<i></i>";
for (let k = 1; k <= n; k++) {
const iso = isoOf(new Date(y, mo, k)),
st = weighInState(m, iso);
h +=
'<button class="n4-wcd' +
(m[iso] != null ? " n4-has" : "") +
(st === "fu" ? " n4-fu" : "") +
([0, 6].includes(dateOf(iso).getDay()) ? " n4-we" : "") +
(iso === TODAY ? " n4-td" : "") +
(iso === cur ? " n4-on" : "") +
'"' +
(st === "fu" ? "" : ' data-a="n4wcalday" data-d="' + iso + '"') +
"><b>" +
k +
"</b>" +
(m[iso] != null ? "<small>" + m[iso].toFixed(1) + "</small>" : "") +
"</button>";
}
h += "</div></section>";
d = new Date(y, mo + 1, 1);
}
return reddenWeighIn(
'<div class="n4 n4-calov" id="n4cal"><div class="n4-calsh n4-k-weigh"><div class="n4-calhd"><button class="n4-circ n4-calx" data-a="n4calx" aria-label="Close">' +
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h2 id="n4calt"></h2></div>' +
'<div class="n4-calwk">' +
weekLetters()
.split("")
.map(l => "<span>" + l + "</span>")
.join("") +
'</div><div class="n4-calsc" id="n4calsc">' +
h +
"</div></div></div>"
);
}
ACT.n4wcal = () => {
if ($("#n4cal")) return;
haptic();
document.body.insertAdjacentHTML("beforeend", weighInCalendarHtml());
const ov = $("#n4cal"),
sc = $("#n4calsc"),
el = sc.querySelector(".n4-on") || sc.lastElementChild;
if (el) sc.scrollTop = Math.max(0, el.offsetTop - sc.clientHeight * 0.45);
updateCalendarTitle();
sc.addEventListener("scroll", updateCalendarTitle, { passive: true });
requestAnimationFrame(() => requestAnimationFrame(() => ov.classList.add("n4-open")));
};
ACT.n4wcalday = el => {
const d = el.dataset.d;
ACT.n4calx();
if (PAGE && PAGE.kind === "n4weighin") ACT.n4wsel({ dataset: { d } });
};
function saveWeight(v) {
const kg = numIn(v);
if (kg == null) return;
if (kg < 35 || kg > 150) return toast("Type it in kg");
addEvent("weight.logged", { kg: Math.round(kg * 10) / 10 });
haptic();
toast("Weight saved");
closeSheet();
render();
if (PAGE && PAGE.kind === "n4weighin") redrawWeighIn();
}
let testTime = null; // tests set a time here
const ZONE_PLACES = {
"Asia/Kathmandu": [27.7, 85.3],
"Asia/Katmandu": [27.7, 85.3],
"Australia/Sydney": [-33.9, 151.2],
"Australia/Melbourne": [-37.8, 145],
"Australia/Brisbane": [-27.5, 153],
"Australia/Perth": [-32, 115.9],
"Australia/Adelaide": [-34.9, 138.6],
"Australia/Hobart": [-42.9, 147.3],
"Australia/Darwin": [-12.5, 130.8],
"Pacific/Auckland": [-36.8, 174.8],
"Asia/Kolkata": [23, 80],
"Asia/Calcutta": [23, 80],
"Asia/Dubai": [25.2, 55.3],
"Asia/Qatar": [25.3, 51.5],
"Asia/Singapore": [1.4, 103.8],
"Asia/Bangkok": [13.8, 100.5],
"Asia/Kuala_Lumpur": [3.1, 101.7],
"Asia/Hong_Kong": [22.3, 114.2],
"Asia/Tokyo": [35.7, 139.7],
"Asia/Seoul": [37.6, 127],
"Asia/Shanghai": [31.2, 121.5],
"Europe/London": [51.5, -0.1],
"America/New_York": [40.7, -74],
"America/Chicago": [41.9, -87.6],
"America/Denver": [39.7, -105],
"America/Los_Angeles": [34.1, -118.2],
"America/Toronto": [43.7, -79.4],
};
let roughPlace = null;
function placeOnEarth(t) {
const z = Intl.DateTimeFormat().resolvedOptions().timeZone || "",
y = new Date(t).getFullYear();
if (roughPlace && roughPlace.z === z) return roughPlace;
if (weatherOn()) return (roughPlace = { z, lat: weather.lat, lon: weather.lon }); // he shares his place (home/weather.js)
const p = ZONE_PLACES[z],
off = -Math.max(new Date(y, 0, 1).getTimezoneOffset(), new Date(y, 6, 1).getTimezoneOffset()) / 60;
return (roughPlace = p
? { z, lat: p[0], lon: p[1] }
: {
z,
lat:
{ Europe: 48, America: 35, Australia: -33, Pacific: -18, Africa: 5, Asia: 25, Atlantic: 35, Indian: -10 }[z.split("/")[0]] || 25,
lon: off * 15,
});
}
function moonPhase(t) {
const T = (t / 864e5 + 2440587.5 + 8e-4 - 2451545) / 36525,
R = Math.PI / 180,
S = x => Math.sin(x * R);
const D = 297.8501921 + 445267.1114034 * T - 0.0018819 * T * T,
M = 357.5291092 + 35999.0502909 * T,
m = 134.9633964 + 477198.8675055 * T + 0.0087414 * T * T,
F = 93.272095 + 483202.0175233 * T,
E = 1 - 0.002516 * T;
const moon =
6.288774 * S(m) +
1.274027 * S(2 * D - m) +
0.658314 * S(2 * D) +
0.213618 * S(2 * m) -
0.185116 * E * S(M) -
0.114332 * S(2 * F) +
0.058793 * S(2 * D - 2 * m) +
0.057066 * E * S(2 * D - M - m) +
0.053322 * S(2 * D + m) +
0.045758 * E * S(2 * D - M) -
0.040923 * E * S(M - m) -
0.03472 * S(D) -
0.030383 * E * S(M + m) +
0.015327 * S(2 * D - 2 * F) -
0.012528 * S(m + 2 * F) +
0.01098 * S(m - 2 * F) +
0.010675 * S(4 * D - m) +
0.010034 * S(3 * m) +
0.008548 * S(4 * D - 2 * m);
const sun = (1.914602 - 0.004817 * T) * S(M) + 0.019993 * S(2 * M) + 0.000289 * S(3 * M);
return ((((D + moon - sun - 0.0057) / 360) % 1) + 1) % 1;
}
function sunNow(t) {
t = t || testTime || Date.now();
const P = placeOnEarth(t),
R = Math.PI / 180,
d = new Date(t),
day = (t - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5,
B = (2 * Math.PI * (day - 81)) / 364;
const dec = 23.44 * Math.sin((2 * Math.PI * (284 + day)) / 365) * R,
eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B),
la = P.lat * R;
let h = (((t % 864e5) / 6e4 + 4 * P.lon + eot) / 4 - 180) % 360;
if (h < -180) h += 360;
if (h > 180) h -= 360;
const W = weatherOn() && weather.w;
let fix = null;
if (W && W.rise && W.set > W.rise) {
const dd = Math.round((t - (W.rise + W.set) / 2) / 864e5) * 864e5;
fix = [W.rise + dd, W.set + dd];
}
const sa = h => Math.asin(Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(h * R)) / R;
const h0 =
Math.acos(Math.max(-1, Math.min(1, (Math.sin(-0.833 * R) - Math.sin(la) * Math.sin(dec)) / (Math.cos(la) * Math.cos(dec))))) / R;
if (fix) {
const v = (((t - fix[0]) / (fix[1] - fix[0])) * 2 - 1) * h0;
if (Math.abs(v - h) < 12) h = v;
}
const hn = h > 0 ? h : h + 360;
return {
alt: sa(h),
top: Math.max(8, sa(0)),
f: (h + h0) / (2 * h0 || 1),
n: Math.max(0, Math.min(1, (hn - h0) / (360 - 2 * h0 || 1))),
pm: h > 0,
moon: moonPhase(t),
south: P.lat < 0,
};
}
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k)),
clamp = v => Math.max(0, Math.min(1, v)),
rgbText = (c, a) => "rgba(" + c.join() + "," + (+a).toFixed(3) + ")";
function skyVars(g, s) {
const low = clamp(1 - s.alt / 24),
tw = clamp(1 + s.alt / 9),
nt = clamp((-s.alt - 3) / 6),
warm = Math.pow(low, 1.25),
up = Math.sin((Math.max(0, s.alt) * Math.PI) / 180) / Math.sin((s.top * Math.PI) / 180);
const at = (f, h) => {
f = Math.max(-0.02, Math.min(1.02, f));
if (!g.arch) return g.x0 + (g.x1 - g.x0) * f;
const L = f < 0.5,
a = L ? g.x0 : g.x1,
b = L ? g.s0 : g.s1,
y = g.hz - (g.hz - g.up) * clamp(h);
if (y > g.yb) {
const k = clamp(h / 0.34);
return a + (b - a) * k * (2 - k);
}
return 50 + (b - 50) * Math.sqrt(Math.max(0, 1 - Math.pow((g.yb - y) / (g.yb - g.up), 2)));
};
const r = g.r1 + (g.r0 - g.r1) * Math.pow(low, 1.5),
x = at(s.f, up),
y = s.alt >= 0 ? g.hz - (g.hz - g.up) * up : g.hz + clamp(-s.alt / 5) * (r + 6);
const A = mix([255, 250, 243], s.pm ? [255, 196, 146] : [255, 222, 196], warm),
Z = mix([255, 234, 216], s.pm ? [255, 112, 66] : [255, 162, 118], warm),
G = mix([255, 206, 170], s.pm ? [255, 104, 52] : [255, 150, 100], warm);
const nh = Math.sin(Math.PI * clamp(s.n)),
nx = at(s.n, nh),
ny = g.hz - (g.hz - g.up) * nh;
return {
"--x": x.toFixed(2) + "%",
"--y": y.toFixed(1) + "px",
"--r": r.toFixed(1) + "px",
"--a": rgbText(A, 1),
"--z": rgbText(Z, 1),
"--g1": rgbText(G, (0.3 + 0.34 * warm) * tw),
"--g2": rgbText(G, (0.055 + 0.15 * warm) * tw),
"--gr": (g.gl * (1 - 0.12 * warm)).toFixed(0) + "px",
"--sk": rgbText(mix([255, 222, 196], G, warm), 0.075 * tw * (1 - warm * 0.4)),
"--po": rgbText(mix(mix([255, 226, 204], G, warm), [186, 196, 222], nt), (0.1 + 0.16 * warm) * tw + 0.05 * nt),
"--px": (x * (1 - nt) + nx * nt).toFixed(1) + "%",
"--so": s.alt > -5 ? 1 : 0,
"--nt": nt.toFixed(2),
"--ca": rgbText(mix(mix([214, 211, 208], s.pm ? [255, 172, 124] : [255, 200, 164], warm * tw), [112, 115, 130], nt), 1),
"--cb": rgbText(mix(mix([112, 110, 112], s.pm ? [92, 50, 46] : [108, 78, 70], warm * tw), [46, 48, 58], nt), 1),
"--mx": nx.toFixed(2) + "%",
"--my": ny.toFixed(1) + "px",
};
}
const SKY_COLORS = {
card: { hz: 160, up: 114, x0: 20, x1: 80, r1: 10.5, r0: 16, gl: 84, m: 7.5 },
page: { hz: 0, up: 0, x0: 14, x1: 86, s0: 7.7, s1: 92.3, yb: 158, r1: 16, r0: 28, gl: 200, m: 13, arch: 1 },
};
const skyStyle = v =>
Object.keys(v)
.map(k => k + ":" + v[k])
.join(";");
function moonSvg(r, p, south) {
const wax = p < 0.5,
k = Math.cos(2 * Math.PI * p);
if (k > 0.985) return ""; // new moon: nothing to see but stars
const rx = Math.abs(k) * r,
s1 = wax ? 1 : 0,
s2 = k > 0 === wax ? 0 : 1,
id = "n6m" + r * 10;
const lit =
"M" + r + " 0A" + r + " " + r + " 0 0 " + s1 + " " + r + " " + 2 * r + "A" + rx.toFixed(2) + " " + r + " 0 0 " + s2 + " " + r + " 0Z",
im = '<image href="pictures/weather/moon.webp" width="' + 2 * r + '" height="' + 2 * r + '"';
return (
'<svg class="n6-mo" viewBox="0 0 ' +
2 * r +
" " +
2 * r +
'" style="--tl:' +
(south ? 162 : -18) +
'deg"><defs><clipPath id="' +
id +
'c"><circle cx="' +
r +
'" cy="' +
r +
'" r="' +
r +
'"/></clipPath><filter id="' +
id +
'f" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="' +
r * 0.05 +
'"/></filter>' +
'<mask id="' +
id +
'm"><path d="' +
lit +
'" fill="#fff" stroke="#fff" stroke-width="' +
r * 0.03 +
'" filter="url(#' +
id +
'f)"/></mask></defs>' +
'<g clip-path="url(#' +
id +
'c)"><g class="l" mask="url(#' +
id +
'm)">' +
im +
'/><rect width="' +
2 * r +
'" height="' +
2 * r +
'" fill="#FFFAF0" opacity="' +
(0.5 * Math.pow((1 + k) / 2, 1.5)).toFixed(2) +
'"/></g></g></svg>'
); // a thin moon is brighter to the eye
}
const STARS_HTML = {
card: [
[74, 30, 1.5],
[91, 45, 1],
[83, 59, 1],
[9, 76, 1],
[62, 84, 1],
[93, 80, 1.5],
[33, 91, 1],
],
page: [
[9, 38, 1.5],
[21, 47, 1],
[92, 36, 1],
[84, 45, 1.5],
[6, 66, 1],
[16, 80, 1.5],
[94, 71, 1],
[83, 84, 1],
[60, 31, 1],
[30, 34, 1],
],
}; // never behind the words
function moonHalo(s, r) {
const f = (1 - Math.cos(2 * Math.PI * s.moon)) / 2,
d = (s.moon < 0.5 ? 1 : -1) * r * 0.8 * (1 - f),
a = ((s.south ? 162 : -18) * Math.PI) / 180;
return (
(f < 0.02 ? 0 : 0.2 + 0.8 * f).toFixed(2) + ";--ex:" + (d * Math.cos(a)).toFixed(1) + "px;--ey:" + (d * Math.sin(a)).toFixed(1) + "px"
);
}
function skyHtml(kind, on, g) {
const G = Object.assign({}, SKY_COLORS[kind], g),
s = sunNow(),
w = kind === "card" ? null : weatherNow();
setTimeout(() => {
pauseHiddenSky();
checkSkySpeed();
}, 60);
return (
'<div class="n6-sky n6-s' +
kind +
(on ? " n6-on" : "") +
weatherClasses(w) +
"\" data-g='" +
JSON.stringify(G) +
"' style=\"" +
skyStyle(skyVars(G, s)) +
";--h:" +
G.hz +
'px"><div class="n6-air"><u></u><b>' +
STARS_HTML[kind].map(q => '<i style="left:' + q[0] + "%;top:" + q[1] + "%;width:" + q[2] + "px;height:" + q[2] + 'px"></i>').join("") +
'</b><i class="n6-ml" style="--lt:' +
moonHalo(s, G.m) +
'"></i><i class="n6-gr"></i><div class="n6-lo"><i class="n6-sun"></i>' +
moonSvg(G.m, s.moon, s.south) +
'</div><div class="n6-wx">' +
weatherLayers(w) +
"</div></div></div>"
);
}
function updateSky() {
if (document.hidden) return;
const L = document.querySelectorAll(".n6-sky:not(.n6-fix)");
if (!L.length) return;
const s = sunNow();
L.forEach(e => {
const v = skyVars(JSON.parse(e.dataset.g), s);
for (const k in v) e.style.setProperty(k, v[k]);
});
}
setInterval(() => {
updateSky();
if (document.querySelector(".n6-spage")) {
refreshWeather();
if (weatherOn()) showWeather();
}
}, 60000);
document.addEventListener("visibilitychange", updateSky);
addEventListener("pageshow", updateSky);
const weighedInToday = () =>
weightByDay()[weighInDay()] != null && (weighInView().wv == null || weighInView().wv === weightByDay()[weighInDay()]);
const WEATHER_KEY = "nitfit:sky",
timeZoneName = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "";
let weather = null,
testWeather = null,
weatherBusy = 0; // testWeather: tests set a sky here, like { k: "rain", q: .7 }
try {
weather = JSON.parse(localStorage.getItem(WEATHER_KEY) || "null");
} catch (_) {}
const weatherOn = () => !!(weather && weather.on && weather.lat != null && weather.z === timeZoneName()); // another time zone = another place: he is asked again
function saveWeather() {
try {
localStorage.setItem(WEATHER_KEY, JSON.stringify(weather || {}));
} catch (_) {}
}
function skyOfCode(c, cl) {
const R = (n, q) => ({ k: "rain", q, n });
if (c >= 95) return { k: "storm", q: 1, n: "Thunder" };
if (c === 45 || c === 48) return { k: "fog", q: 1, n: "Fog" };
if ((c >= 71 && c <= 77) || c === 85 || c === 86) return { k: "snow", q: c === 75 || c === 86 ? 1 : c === 73 ? 0.75 : 0.5, n: "Snow" };
if (c >= 51 && c <= 57) return R("Drizzle", 0.35);
if ((c >= 61 && c <= 67) || (c >= 80 && c <= 82))
return c === 65 || c === 67 || c === 82 ? R("Heavy rain", 1) : c === 63 || c === 81 ? R("Rain", 0.75) : R("Light rain", 0.5);
if (c === 3 || cl >= 80) return { k: "cloud", q: 1, n: "Cloudy" };
if (c === 2 || cl >= 35) return { k: "part", q: 1, n: "Partly cloudy" };
return { k: "clear", q: 0, n: "Clear" };
}
function weatherNow() {
if (testWeather) return testWeather;
if (!weatherOn() || !weather.w) return null;
const a = Date.now() - weather.w.at;
return a >= -6e4 && a < 2 * 36e5 ? skyOfCode(weather.w.c, weather.w.n) : null;
}
async function refreshWeather(now) {
if (!weatherOn() || weatherBusy || document.hidden) return;
const t = Date.now();
if (!now && (t - ((weather.w || {}).at || 0) < 30 * 6e4 || t - (weather.tr || 0) < 10 * 6e4)) return;
weatherBusy = 1;
weather.tr = t;
const ac = new AbortController(),
to = setTimeout(() => ac.abort(), 8000);
try {
const r = await fetch(
"https://api.open-meteo.com/v1/forecast?latitude=" +
weather.lat +
"&longitude=" +
weather.lon +
"&current=weather_code,cloud_cover,is_day&daily=sunrise,sunset&timeformat=unixtime&timezone=auto&forecast_days=1",
{ signal: ac.signal, credentials: "omit", referrerPolicy: "no-referrer", cache: "no-store" }
);
const j = r.ok ? await r.json() : null,
c = j && j.current,
d = j && j.daily;
if (c && Number.isFinite(c.weather_code) && weatherOn()) {
weather.w = {
at: t,
c: c.weather_code,
n: +c.cloud_cover || 0,
rise: d && d.sunrise ? d.sunrise[0] * 1000 : 0,
set: d && d.sunset ? d.sunset[0] * 1000 : 0,
};
saveWeather();
showWeather();
}
} catch (_) {
} finally {
clearTimeout(to);
weatherBusy = 0;
}
}
function weatherLayers(w) {
if (!w || w.k === "clear") return "";
const alt = sunNow().alt,
day = alt > -9,
nt = alt < -3,
k = w.k,
q = ' style="opacity:' + (0.25 + 0.75 * w.q).toFixed(2) + '"';
const sky =
(day ? '<div class="vl"><i></i>' + (/rain|storm|snow/.test(k) ? "" : "<i></i>") + '</div><i class="gw"></i>' : "") +
(nt && k !== "fog"
? '<div class="nc">' +
(k !== "part" ? '<i class="ov"></i>' : "") +
(k === "part" || k === "cloud" ? '<i class="c1"></i><i class="c2"></i>' : "") +
"</div>"
: "");
const rain = '<span class="rn"' + q + "><i></i>" + (w.q > 0.4 ? "<i></i>" : "") + "</span>";
return (
(k === "storm" ? '<i class="fl"></i>' : "") +
sky +
(k === "fog"
? '<i class="fg"></i><i class="fg b"></i>'
: k === "snow"
? '<span class="sn"' + q + "><i></i><i></i></span>"
: k === "rain" || k === "storm"
? rain
: "")
);
}
const weatherClasses = w => (w && w.k !== "clear" ? " n6w n6w-" + w.k : "");
function showWeather() {
const w = weatherNow();
document.querySelectorAll(".n6-spage").forEach(e => {
e.className = e.className.replace(/ n6w(-\w+)?(?= |$)/g, "") + weatherClasses(w);
const x = e.querySelector(".n6-wx"),
h = weatherLayers(w);
if (x && x.innerHTML !== h) x.innerHTML = h;
});
updateSky();
const l = $("#page .n6-wl"),
t = weatherLabel();
if (l && l.textContent !== t) l.textContent = t;
updateWeatherRow();
}
const weatherLabel = () => {
const w = weatherNow();
return w ? " · " + w.n : "";
};
let skyObserver = null;
function pauseHiddenSky() {
if (!skyObserver && "IntersectionObserver" in window)
skyObserver = new IntersectionObserver(L =>
L.forEach(x => {
x.target.__off = !x.isIntersecting;
isSkyIdle(x.target);
})
);
document.querySelectorAll(".n6-sky").forEach(e => {
if (!e.__io && skyObserver) {
e.__io = 1;
skyObserver.observe(e);
}
isSkyIdle(e);
});
}
const isSkyIdle = e => e.classList.toggle("n6-idle", !!e.__off || (!!PAGE && !e.closest("#page")));
const WEATHER_ICON =
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5.6V3.8M6.6 7.8L5.3 6.5M17.4 7.8l1.3-1.3M8.3 11.2a3.9 3.9 0 0 1 7.5-.9"/><path d="M7.6 19.5h8.9a3.4 3.4 0 0 0 .4-6.8 4.9 4.9 0 0 0-9.4-.7 3.8 3.8 0 0 0 .1 7.5z"/></svg>';
function updateWeatherRow() {
const e = $("#page .n6-wask");
if (e) {
const show = !weatherOn() && !(weather && weather.no) && "geolocation" in navigator;
e.hidden = !show;
}
}
const weatherAskButton = () =>
'<button class="n6-wask" data-a="n6wgo"' +
(weatherOn() || (weather && weather.no) || !("geolocation" in navigator) ? " hidden" : "") +
">" +
WEATHER_ICON +
"Show the real weather</button>";
let askingWeather = 0;
function startWeather() {
if (askingWeather || !("geolocation" in navigator)) return;
askingWeather = 1;
navigator.geolocation.getCurrentPosition(
p => {
askingWeather = 0;
const r = v => Math.round(v * 10) / 10;
weather = { on: 1, lat: r(p.coords.latitude), lon: r(p.coords.longitude), z: timeZoneName() };
roughPlace = null;
saveWeather();
haptic();
showWeather();
drawWeatherToggle();
refreshWeather(true);
},
() => {
askingWeather = 0;
weather = { on: 0, no: 1 };
saveWeather();
drawWeatherToggle();
const e = $("#page .n6-wask");
if (e) {
e.textContent = "No location, so the sky follows the clock";
e.disabled = true;
setTimeout(updateWeatherRow, 4000);
}
},
{ enableHighAccuracy: false, maximumAge: 36e5, timeout: 20000 }
);
}
ACT.n6wgo = () => {
haptic();
startWeather();
};
ACT.n6wtog = () => {
haptic();
if (weatherOn()) {
weather = { on: 0, no: 1 };
roughPlace = null;
saveWeather();
showWeather();
drawWeatherToggle();
} else startWeather();
};
function drawWeatherToggle() {
const b = $('#page [data-a="n6wtog"]');
if (b) b.classList.toggle("n4-on", weatherOn());
}
document.addEventListener("visibilitychange", () => {
if (!document.hidden) setTimeout(refreshWeather, 600);
});
let lightSky = 0,
skyCheck = 0;
function checkSkySpeed() {
if (lightSky || skyCheck || !$("#page .n6w-rain,#page .n6w-snow,#page .n6w-storm") || document.hidden) return;
skyCheck = 1;
setTimeout(() => {
let l = 0,
n = 0,
late = 0,
t0 = performance.now();
const k = t => {
if (l) {
n++;
if (t - l > 26) late++;
}
l = t;
if (performance.now() - t0 < 900) return requestAnimationFrame(k);
skyCheck = 0;
if (n > 8 && !document.hidden && late / n > 0.2) {
lightSky = 1;
document.documentElement.classList.add("n6lite");
let to = 0;
document.addEventListener(
"scroll",
() => {
const e = $("#page .n6-sky");
if (!e) return;
e.classList.add("n6-hold");
clearTimeout(to);
to = setTimeout(() => e.classList.remove("n6-hold"), 140);
},
{ capture: true, passive: true }
);
}
};
requestAnimationFrame(k);
}, 1000);
}
const WIDE_CARDS = { score: 180, scale: 370 };
function packCards(ids, W) {
const hw = (W - 10) / 2,
rows = [],
out = {};
ids.forEach(id => {
const h = WIDE_CARDS[id];
if (h) {
rows.push({ a: 1, b: 1, h, ids: [[id, 0, W]] });
return;
}
let r = rows.find(q => !q.a || !q.b);
if (!r) rows.push((r = { a: 0, b: 0, h: 180, ids: [] }));
if (!r.a) {
r.a = 1;
r.ids.push([id, 0, hw]);
} else {
r.b = 1;
r.ids.push([id, hw + 10, hw]);
}
});
let y = 0;
rows.forEach(r => {
r.ids.forEach(([id, x, w]) => {
out[id] = { x, y, w, h: r.h };
});
y += r.h + 10;
});
out.H = Math.max(0, y - 10);
return out;
}
const isFixedCard = id => FIXED_CARDS.includes(id);
const wantsNoMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const asPicture = h => h.replace(/<label class="hp"[^>]*><input[^>]*><\/label>/g, "").replace(/ data-(a|k|x|c|i)="[^"]*"/g, ""); // a picture of a card: nothing in it can be tapped
function cardName(id, c) {
c = c || homeSettings();
if (id.startsWith("m-")) return MUSCLE_NAMES[id.slice(2)];
if (id.startsWith("b-")) return (c.meas.find(m => "b-" + m.id === id) || {}).n || "Card";
return (
{
score: "Training score",
work: "Workouts",
ex: "Exercises",
sets: "Sets",
weighin: "Weigh-in",
scale: "Scale weight",
steps: "Steps",
sleep: "Sleep",
records: "PRs",
next: "Next up",
streak: "Streak",
strength: "Strength",
goal: "Goal weight",
last: "Last workout",
time: "Workout time",
wdays: "Weigh-in days",
sizes: "Body size",
stepgoal: "Step goal",
dist: "Distance",
bedtime: "Bedtime",
stages: "Sleep stages",
}[id] || "Card"
);
}
let showSamples = false,
drawingPictures = false; // showSamples: with example numbers where he has none. drawingPictures: a picture of a card, nothing moves in it
function cardPictures(ids, smp) {
const out = {},
box = document.createElement("div");
syncDayRecords();
drawingPictures = true;
showSamples = !!smp;
try {
box.innerHTML = cardsHtml(ids, homeSettings());
} finally {
drawingPictures = showSamples = false;
}
box.querySelectorAll("[data-cid]").forEach(e => {
const id = e.dataset.cid;
if (smp) addSample(id, e);
out[id] = asPicture(e.outerHTML);
});
return out;
}
function addSample(id, e) {
const big = e.querySelector(".n4-big"),
m = weightByDay();
if (id === "sets" && big && big.textContent === "0") {
e.querySelector(".n4-dcb").innerHTML =
'<span class="n4-cs">This week</span>' + bigNumber(62) + weekBars((d, i) => [0, 18, 16, 0, 17, 11, 0][i]);
e.dataset.smp = 1;
}
if (id === "weighin" && !Object.keys(m).length) e.dataset.smp = 1;
if (id === "scale" && Object.keys(m).length < 2) {
const P = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => [4 + i * 34.4, [150, 138, 142, 120, 108, 112, 90, 74, 70, 48][i]]);
e.querySelector(".n4-scg").insertAdjacentHTML(
"afterbegin",
'<path d="' + smoothPath(P) + '" fill="none" stroke="var(--c)" stroke-width="2.3" stroke-linecap="round"/>'
);
e.dataset.smp = 1;
}
}
const homeCardPicture = id => {
const e = [...document.querySelectorAll("#main .n4-dg > [data-cid]")].find(x => x.dataset.cid === id);
if (!e) return null;
const k = e.cloneNode(true);
k.style.visibility = "";
k.classList.remove("n4-press", "n6-new");
return asPicture(k.outerHTML);
};
const editIcon = d =>
'<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="' +
d +
'"/></svg>';
const EDIT_ICONS = {
plus: editIcon("M22 13.6v16.8M13.6 22h16.8"),
x: editIcon("M14.2 14.2l15.6 15.6M29.8 14.2L14.2 29.8"),
back: editIcon("M25.2 13.6L16.8 22l8.4 8.4"),
tick: editIcon("M13.7 23.4L19.7 30.7L30.1 14.4"),
pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M6.8 17.2L15.3 8.7"/><path d="M17.5 6.5l.02-.02" stroke-width="2.7"/></svg>',
min: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><circle cx="12" cy="12" r="8.2"/><path d="M8.2 12h7.6"/></svg>',
add: '<svg viewBox="0 0 20 20"><path fill="currentColor" fill-rule="evenodd" d="M10 1a9 9 0 1 1 0 18a9 9 0 0 1 0-18zM10 5.3a.95.95 0 0 0-.95.95v2.8h-2.8a.95.95 0 0 0 0 1.9h2.8v2.8a.95.95 0 0 0 1.9 0v-2.8h2.8a.95.95 0 0 0 0-1.9h-2.8v-2.8a.95.95 0 0 0-.95-.95z"/></svg>',
};
const CARD_KINDS = [
["sets", "Sets", () => "See how many sets and exercises you did this week, day by day.", () => ["sets", "ex"]],
[
"work",
"Workouts",
() => "See this week's workouts and time, your last workout, or your streak.",
() => ["work", "last", "time", "streak"],
],
[
"wt",
"Weight",
() => "See today's weight, your last 30 days as one line, or how often you weighed in.",
() => ["weighin", "scale", "wdays"],
],
[
"mus",
"Muscles",
() => "Count your sets of the week for one muscle, and see it on your body.",
() => Object.keys(MUSCLE_NAMES).map(k => "m-" + k),
],
[
"str",
"Strength",
() => "See your newest personal record, or follow your best on one lift.",
() =>
["records", "records:list"].concat(
bestLifts()
.slice(0, 8)
.map(x => "strength:" + x),
bestLifts().length ? [] : ["strength"]
),
],
[
"body",
"Body Size",
() => "Keep an eye on the parts of your body you measure with a tape.",
c =>
c.meas
.map(m => "b-" + m.id)
.concat(
c.meas.length ? ["sizes"] : [],
c.meas.map(m => "b-" + m.id + ":tape")
),
],
["steps", "Steps", () => "A quick glance at your steps. It fills in once NitFit can read them.", () => ["steps", "stepgoal", "dist"]],
[
"sleep",
"Sleep",
() => "See how long you slept last night. It fills in once your band is linked.",
() => ["sleep", "bedtime", "stages"],
],
];
const baseCard = v => v.split(":")[0],
lookOf = v => v.split(":")[1] || "",
looksOf = b => b === "records" || b.startsWith("b-");
const cardsNow = () => (editing ? editing.ids : homeSettings().dash);
function isOnHome(v, c) {
const b = baseCard(v);
if (!cardsNow().includes(b)) return false;
return b === "strength" ? !v.includes(":") || liftPoints(c) === v.slice(9) : !looksOf(b) || ((c.look || {})[b] || "") === lookOf(v);
}
function versionPictures(vs, smp) {
const c = homeSettings(),
out = {},
box = [];
vs.forEach(v => {
const b = baseCard(v);
if (b === "strength" || looksOf(b)) {
showSamples = !!smp;
forcedLook = { [b]: b === "strength" ? "" : lookOf(v) };
try {
out[v] = asPicture(
cardHtml(b, b === "strength" && v.includes(":") ? Object.assign({}, c, { lift: v.slice(9) }) : c).replace(
/^(\s*<a\b)/,
'$1 data-cid="' + b + '"'
)
);
} finally {
showSamples = false;
forcedLook = null;
}
} else box.push(b);
});
return box.length ? Object.assign(cardPictures(box, smp), out) : out;
}
const muscleChange = (id, on) => {
if (!id.startsWith("m-")) return {};
const k = id.slice(2),
m = homeSettings().mus.filter(x => x !== k);
return { mus: on ? m.concat(k) : m };
}; // Settings, Muscles, follows the cards
const HOME_BOARD = {
tab: "dashboard",
grid: "#main .n4-dg",
held: "#main .n4-dg > [data-cid]",
pull: 13,
idOf: el => el.dataset.cid,
width: grid => grid.clientWidth,
ids: () => homeSettings().dash.slice(),
fixed: isFixedCard,
last: () => false,
wide: id => WIDE_CARDS[id],
name: id => cardName(id),
pack: packCards,
pictures(need) {
const home = {};
need.forEach(id => (home[id] = homeCardPicture(id)));
const miss = need.filter(id => !home[id]);
return Object.assign(home, miss.length ? cardPictures(miss) : {});
},
save: (ids, more) => saveHomeSettings(Object.assign({ dash: ids }, more || {})),
hide: id => muscleChange(id, false),
add: () => openCardSheet(),
tap: id => openCardSheet(id),
menu: [
["e6hc", "Edit"],
["e6hr", "Hide", 1],
],
ready() {
setTimeout(function pic() {
if (!editing || cardSheet) return;
if (editing.drag) return void setTimeout(pic, 700);
mountCardSheet();
}, 650);
},
};
let editing = null; // open: { B the board, ids, el, drag, W, gone: taken off this time }
function openEditMode(B = HOME_BOARD) {
if (editing) return true;
const main = $("#main"),
dg = $(B.grid);
if (!dg || PAGE) return false;
closeSheet();
const top = dg.getBoundingClientRect().top - main.getBoundingClientRect().top + main.scrollTop,
root = document.createElement("div");
root.id = "e6";
root.className = "n4";
root.innerHTML =
'<div class="e6-s"><div style="height:' +
top +
'px"></div><div class="n4-dg e6-g"></div></div><div class="e6-b"><button class="e6-gl" data-a="e6add" aria-label="Add a card">' +
EDIT_ICONS.plus +
'</button><button class="e6-gl e6-ok" data-a="e6done" aria-label="Done">' +
EDIT_ICONS.tick +
"</button></div>";
let dn = null,
lt = null;
root.addEventListener(
"touchstart",
e => {
if (editing) editing.tt = Date.now();
const x = e.touches.length === 1 && e.target.closest(".e6-x"),
p = e.touches[0];
dn = x ? { id: x.dataset.id, x: p.clientX, y: p.clientY } : null;
if (dn && lt && Date.now() - lt.t < 450 && Math.hypot(dn.x - lt.x, dn.y - lt.y) < 24) dn.id = null;
},
{ passive: true }
);
root.addEventListener(
"touchend",
e => {
if (editing) editing.tt = Date.now();
const d = dn,
p = e.changedTouches[0];
dn = null;
if (!d) return;
if (!d.id || Math.hypot(p.clientX - d.x, p.clientY - d.y) > 14) return;
lt = { x: d.x, y: d.y, t: Date.now() };
ACT.e6rm({ dataset: { id: d.id } });
},
{ passive: false }
);
document.body.appendChild(root);
editing = { B, ids: B.ids(), el: {}, drag: null, root, s: $(".e6-s", root), g: $(".e6-g", root), W: B.width(dg), gone: [] };
fillEditGrid();
editing.s.scrollTop = main.scrollTop;
void root.offsetHeight;
root.classList.add("on");
document.body.classList.add("e6on");
setTimeout(() => {
if (editing && editing.root === root) document.body.classList.add("e6over");
}, 260); // Home is not drawn under edit mode
B.ready();
return true;
}
function fillEditGrid() {
const B = editing.B,
need = editing.ids.filter(id => !editing.el[id]),
got = B.pictures(need);
Object.keys(editing.el).forEach(id => {
if (!editing.ids.includes(id)) {
const o = editing.el[id];
delete editing.el[id];
o.classList.add("bye");
setTimeout(() => o.classList.add("gone"), 120);
setTimeout(() => o.remove(), 260);
}
});
need.forEach(id => {
const o = document.createElement("div"),
fx = B.fixed(id);
o.className = "e6-c " + (fx ? "fx" : "mv") + (B.wide(id) ? " wd" : "");
o.dataset.id = id;
if (!fx && B.tap) o.dataset.a = "e6tap";
const d = Math.random();
o.innerHTML =
'<div class="e6-in" style="animation-delay:-' +
(d * 0.25).toFixed(3) +
"s,-" +
((d * 0.7) % 0.3).toFixed(3) +
's">' +
(got[id] || "") +
(fx ? "" : '<button class="e6-x" data-a="e6rm" data-id="' + id + '" aria-label="Hide ' + esc(B.name(id)) + '"></button>') +
"</div>";
editing.g.appendChild(o);
editing.el[id] = o;
if (B.placed) B.placed(o);
});
placeEditCards(need);
}
function placeEditCards(now) {
const L = editing.B.pack(editing.ids, editing.W);
editing.L = L;
editing.g.style.height = L.H + "px";
editing.ids.forEach(id => {
const o = editing.el[id],
p = L[id];
if (!o || !p) return;
o.style.width = p.w + "px";
o.style.height = p.h + "px";
if (editing.drag && editing.drag.id === id) return;
if (now && now.includes(id)) {
o.style.transition = "none";
o.style.transform = "translate3d(" + p.x + "px," + p.y + "px,0)";
void o.offsetWidth;
o.style.transition = "";
} else o.style.transform = "translate3d(" + p.x + "px," + p.y + "px,0)";
});
}
function saveEditOrder(more) {
editing.B.save(editing.ids.slice(), more);
}
function grabCard(id, x, y) {
const o = editing && editing.el[id];
if (!o || editing.B.fixed(id) || editing.drag) return;
const p = editing.L[id],
g = editing.g.getBoundingClientRect();
editing.drag = {
id,
dx: Math.max(0, Math.min(p.w, x - g.left - p.x)),
dy: Math.max(0, Math.min(p.h, y - g.top - p.y)),
x,
y,
from: editing.ids.join(),
raf: 0,
last: null,
};
o.classList.add("on");
editing.root.classList.add("drag");
haptic();
dragTick();
}
function dragTick() {
const D = editing && editing.drag;
if (!D) return;
const s = editing.s,
o = editing.el[D.id],
sr = s.getBoundingClientRect(),
t0 = sr.top + 128,
b0 = sr.top + s.clientHeight - 104; // near the top or the bottom the page rolls along
const v = D.y < t0 ? -Math.min(1, (t0 - D.y) / 90) : D.y > b0 ? Math.min(1, (D.y - b0) / 80) : 0;
if (v) s.scrollTop += v * editing.B.pull;
const g = editing.g.getBoundingClientRect(),
px = D.x - g.left,
py = D.y - g.top;
o.style.transform = "translate3d(" + (px - D.dx) + "px," + (py - D.dy) + "px,0)";
const L = editing.L,
own = L[D.id],
over = p => px >= p.x && px <= p.x + p.w && py >= p.y && py <= p.y + p.h,
end = editing.ids.length - 1 - (editing.B.last(editing.ids[editing.ids.length - 1]) ? 1 : 0), // a card that is always last stays last
hit =
editing.ids.find(q => q !== D.id && !editing.B.fixed(q) && over(L[q])) ||
(py > L[editing.ids[end]].y + L[editing.ids[end]].h + 6 ? "end" : null);
if (over(own)) D.last = null;
else if (hit && hit !== D.last) {
D.last = hit;
const to = hit === "end" ? end : editing.ids.indexOf(hit),
was = editing.ids.join();
editing.ids = editing.ids.filter(q => q !== D.id);
editing.ids.splice(to, 0, D.id);
if (editing.ids.join() !== was) {
placeEditCards();
if (navigator.vibrate) navigator.vibrate(4);
}
}
D.raf = requestAnimationFrame(dragTick);
}
function dropCard() {
const D = editing && editing.drag;
if (!D) return;
cancelAnimationFrame(D.raf);
editing.drag = null;
const o = editing.el[D.id];
o.classList.remove("on");
o.classList.add("land");
setTimeout(() => o.classList.remove("land"), 400);
editing.root.classList.remove("drag");
placeEditCards();
if (editing.ids.join() !== D.from) saveEditOrder();
haptic();
}
ACT.n4edit = () => {
if (profileViews) closeProfile();
profileToReturnTo = null;
if (PAGE || TAB !== "dashboard") {
PAGE = null;
pageStack = [];
TAB = "dashboard";
render();
setTimeout(openEditMode, 330);
} else openEditMode();
haptic();
};
function redrawHomeStill(f) {
const h = document.documentElement,
was = h.classList.contains("n4calm");
h.classList.add("n4calm");
try {
f();
} finally {
if (!was) h.classList.remove("n4calm");
}
const m = $("#main");
if (m && m.getAnimations)
m.getAnimations({ subtree: true }).forEach(a => {
try {
const t = a.effect.getComputedTiming();
if (t.iterations !== Infinity) a.finish();
} catch (e) {}
});
}
ACT.e6done = () => {
if (!editing) return;
dropCard();
if (cardSheet) unmountCardSheet();
const R = editing.root,
y = editing.s.scrollTop;
editing = null;
haptic();
redrawHomeStill(render);
$("#main").scrollTop = y;
document.body.classList.remove("e6on", "e6over");
R.classList.remove("on");
R.classList.add("out");
setTimeout(() => R.remove(), 300);
};
ACT.e6add = () => {
if (!editing || editing.drag) return;
haptic();
editing.B.add();
};
ACT.e6tap = el => {
if (!editing || editing.drag || cardSheet || Date.now() - (editing.rm || 0) < 750) return; // while the cards are still closing up, a quick next tap is meant for a minus, not for the card under it
haptic();
editing.B.tap(el.dataset.id);
};
ACT.e6rm = el => {
if (!editing || editing.drag || (el.nodeType && Date.now() - (editing.tt || 0) < 900)) return;
const id = el.dataset.id; // a finger is handled in openEditMode, this click is only for a mouse
if (!editing.ids.includes(id)) return;
haptic();
editing.rm = Date.now();
editing.ids = editing.ids.filter(x => x !== id);
editing.gone.push(id);
saveEditOrder(editing.B.hide(id));
fillEditGrid();
};
function changeHomeCards(f, fade) {
const R = {},
all = () => [...document.querySelectorAll("#main .n4-dg > [data-cid]")];
all().forEach(e => {
R[e.dataset.cid] = e.getBoundingClientRect();
});
f();
render();
if (wantsNoMotion()) return;
all().forEach(e => {
const a = R[e.dataset.cid],
b = e.getBoundingClientRect();
if (!e.animate) return;
if (!a || e.dataset.cid === fade) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: "ease-out" });
else if (Math.abs(a.left - b.left) + Math.abs(a.top - b.top) > 1)
e.animate([{ transform: "translate(" + (a.left - b.left) + "px," + (a.top - b.top) + "px)" }, { transform: "none" }], {
duration: 420,
easing: "cubic-bezier(.32,.72,0,1)",
});
});
}
let holdMenu = null; // { id, card, root, live, x, y }: live = the finger that opened it is still down
const boardOf = card => (card.dataset.hp ? HEALTH_BOARD : HOME_BOARD);
function openHoldMenu(card, x, y) {
const B = boardOf(card),
id = B.idOf(card),
fx = B.fixed(id),
r = card.getBoundingClientRect(),
w = card.offsetWidth,
h = card.offsetHeight,
vh = innerHeight,
W = Math.min(innerWidth, 600),
L0 = (innerWidth - W) / 2,
sat = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--sat")) || 47;
const mw = 248,
mh = 104,
cx = r.left + r.width / 2,
cy = r.top + r.height / 2,
g = Math.min(1.145, (W - 33) / w, (vh - sat - mh - 60) / h),
gw = w * g,
gh = h * g,
M = 16.5;
haptic();
if (navigator.vibrate) navigator.vibrate(12);
const tx = Math.max(L0 + M, Math.min(L0 + W - M - gw, cx - gw / 2)) + gw / 2 - cx,
ty = Math.max(sat + 8, Math.min(vh - 30 - mh - 16 - gh, cy - gh / 2)) + gh / 2 - cy;
const left = cx + tx - gw / 2,
bot = cy + ty + gh / 2,
right = cx > innerWidth / 2 + 20 && w < W * 0.7,
root = document.createElement("div"),
mi = (a, ic, t, red) => '<button data-a="' + a + '"' + (red ? ' class="red"' : "") + ">" + ic + "<span>" + t + "</span></button>";
root.id = "e6h";
const k = card.cloneNode(true);
k.classList.remove("n4-press", "n6-new");
k.style.cssText = "";
root.innerHTML =
'<div class="e6-dm" data-a="e6hx"></div><div class="n4 n4-shc e6-hc" style="left:' +
(cx - w / 2) +
"px;top:" +
(cy - h / 2) +
"px;width:" +
w +
"px;height:" +
h +
"px;--dx:" +
tx +
"px;--dy:" +
ty +
"px;--g:" +
g.toFixed(4) +
'"><div class="n4-dg e6-one">' +
(B === HOME_BOARD ? asPicture(k.outerHTML) : cardCopy(k.innerHTML)) +
"</div></div>" +
'<div class="e6-mn" style="left:' +
(w > W * 0.7 ? left + 55 : right ? left + gw - mw : left) +
"px;top:" +
(bot + 16) +
"px;width:" +
mw +
"px;transform-origin:" +
(right ? "70%" : "30%") +
' -8px">' +
'<i class="e6-hl"></i>' +
(fx
? (currentPause() ? mi("n7resume", PAUSE_ICONS.play, "Resume Score") : mi("e6hp", PAUSE_ICONS.pause, "Pause Score")) +
mi("e6hg", PAUSE_ICONS.goal, "Change Goal")
: B.menu.map(m => mi(m[0], m[0] === "e6hr" ? EDIT_ICONS.min : EDIT_ICONS.pen, m[1], m[2])).join("")) +
"</div>";
document.body.appendChild(root);
card.style.visibility = "hidden";
holdMenu = { B, id, card, root, live: true, x, y };
pickBySliding($(".e6-mn", root));
void root.offsetHeight;
root.classList.add("on");
if (!fx && B === HOME_BOARD)
setTimeout(() => {
if (holdMenu && holdMenu.root === root) mountCardSheet();
}, 460);
}
function closeHoldMenu(then, fast, cardBack = 200) {
const h = holdMenu;
if (!h) {
if (then) then();
return;
}
holdMenu = null;
if (!cardSheet)
setTimeout(() => {
if (!cardSheet && !editing && !holdMenu) unmountCardSheet();
}, 300);
h.root.classList.remove("on");
const showCard = () => (h.card.style.visibility = "");
const end = () => {
h.root.remove();
if (fast || cardBack <= 200) showCard();
if (then) then();
};
if (cardBack > 200) setTimeout(showCard, cardBack);
if (fast) end();
else setTimeout(end, 200);
}
ACT.e6hx = () => closeHoldMenu();
ACT.e6hc = () => {
const id = holdMenu && holdMenu.id;
if (!id) return;
haptic();
openCardSheet(id);
closeHoldMenu(null, false, holdMenu.card.getBoundingClientRect().top > 130 ? 620 : 200); // higher up, the sheet isn't there in time to cover the gap
}; // the list starts at once, while the menu is still going away
function pickBySliding(mn) {
const hl = $(".e6-hl", mn),
B = $$("button", mn);
let from = null,
at = -1;
mn._at = y => {
const r = mn.getBoundingClientRect(),
i = y < r.top + 4 || y > r.bottom - 4 ? -1 : y < r.top + r.height / 2 ? 0 : 1;
if (i === at) return;
const was = at;
at = i;
if (i < 0) {
hl.classList.remove("on");
return;
}
if (was < 0) {
hl.style.transition = "opacity .12s";
}
hl.style.transform = "translateY(" + i * 42 + "px)";
void hl.offsetWidth;
hl.style.transition = "";
hl.classList.add("on");
if (navigator.vibrate) navigator.vibrate(3);
};
mn._go = () => {
const b = B[at];
at = -1;
hl.classList.remove("on");
if (b) b.click();
};
mn.addEventListener(
"touchstart",
e => {
from = e.touches[0].clientY;
mn._at(from);
},
{ passive: true }
);
mn.addEventListener(
"touchmove",
e => {
const y = e.touches[0].clientY;
if (from != null && Math.abs(y - from) > 6) mn._sl = 1;
mn._at(y);
if (e.cancelable) e.preventDefault();
},
{ passive: false }
);
mn.addEventListener("touchend", e => {
if (mn._sl) {
mn._sl = 0;
if (e.cancelable) e.preventDefault();
mn._go();
} else {
at = -1;
}
}); // a plain tap stays a real tap
}
ACT.e6hr = () => {
const id = holdMenu && holdMenu.id;
if (!id) return;
haptic();
if (holdMenu.B !== HOME_BOARD) return closeHoldMenu(() => hideHealthCard(id), true);
closeHoldMenu(
() =>
changeHomeCards(() => saveHomeSettings(Object.assign({ dash: homeSettings().dash.filter(x => x !== id) }, muscleChange(id, false)))),
true
);
};
(function e6touch() {
let t = null,
x0 = 0,
y0 = 0,
el = null,
eat = 0,
last = 0;
const off = () => {
clearTimeout(t);
t = null;
if (el) el.classList.remove("n4-press");
el = null;
};
const down = (T, x, y) => {
off();
if (!T.closest) return;
x0 = x;
y0 = y;
if (editing) {
const c = T.closest("#e6 .e6-c.mv");
if (!c || cardSheet || T.closest(".e6-x") || editing.drag) return;
t = setTimeout(() => {
t = null;
grabCard(c.dataset.id, x, y);
}, 260);
return;
}
let c = T.closest(HOME_BOARD.held) || T.closest(HEALTH_BOARD.held);
if (c && c.dataset.hp && (HEALTH_BOARD.fixed(c.dataset.hp) || daySlide)) c = null; // the circles and his band have no menu
if (!c || holdMenu || cardSheet || PAGE || openSheetName || profileViews || $("#n4cal")) return;
el = c;
c.classList.add("n4-press");
t = setTimeout(() => {
t = null;
const k = el;
off();
if (k && k.isConnected) openHoldMenu(k, x, y);
}, 450);
};
const move = (x, y, e) => {
if (editing && editing.drag) {
editing.drag.x = x;
editing.drag.y = y;
if (e && e.cancelable) e.preventDefault();
return;
}
if (holdMenu && holdMenu.live) {
if (e && e.cancelable) e.preventDefault();
const h = holdMenu,
mn = $(".e6-mn", h.root);
if (h.B.fixed(h.id) && (h.sl || y - h.y > 14)) {
h.sl = 1;
mn._at(y);
return;
}
if (Math.hypot(x - h.x, y - h.y) > 14) {
h.live = false;
eat = Date.now();
closeHoldMenu(null, true);
if (openEditMode(h.B) && !h.B.fixed(h.id)) grabCard(h.id, x, y);
}
return;
} // hold and pull: straight into edit mode
if ((t || el) && Math.hypot(x - x0, y - y0) > 9) off();
};
const up = () => {
off();
if (editing && editing.drag) {
eat = Date.now();
dropCard();
}
if (holdMenu && holdMenu.live) {
holdMenu.live = false;
eat = Date.now();
if (holdMenu.sl) $(".e6-mn", holdMenu.root)._go();
}
};
document.addEventListener(
"touchstart",
e => {
last = Date.now();
if (e.touches.length > 1) {
up();
return;
}
down(e.target, e.touches[0].clientX, e.touches[0].clientY);
},
{ passive: true }
);
document.addEventListener(
"touchmove",
e => {
last = Date.now();
move(e.touches[0].clientX, e.touches[0].clientY, e);
},
{ passive: false }
);
["touchend", "touchcancel"].forEach(k =>
document.addEventListener(k, () => {
last = Date.now();
up();
})
);
document.addEventListener("mousedown", e => {
if (e.button === 0 && Date.now() - last > 900) down(e.target, e.clientX, e.clientY);
});
document.addEventListener("mousemove", e => {
if (Date.now() - last > 900) move(e.clientX, e.clientY, e);
});
document.addEventListener("mouseup", () => {
if (Date.now() - last > 900) up();
});
document.addEventListener(
"click",
e => {
if (Date.now() - eat < 450 && e.target.closest && e.target.closest("#main,#e6 .e6-g,#e6h .e6-dm")) {
e.stopPropagation();
e.preventDefault();
}
},
true
);
document.addEventListener("contextmenu", e => {
if (e.target.closest && e.target.closest("#main .n4-dg > [data-cid],#main .h-tab > [data-hp],#e6,#e6h,#e6a")) e.preventDefault();
});
const away = () => {
off();
if (editing && editing.drag) dropCard();
if (holdMenu) closeHoldMenu(null, true);
};
document.addEventListener("visibilitychange", () => {
if (document.hidden) away();
});
addEventListener("pagehide", away);
addEventListener("resize", () => {
if (!editing) return;
const w = $(editing.B.grid);
if (w && w.clientWidth) {
editing.W = editing.B.width(w);
placeEditCards(editing.ids);
}
});
})();
let cardSheet = null; // cardSheet: { root, rep, kind, vs, i }
const kindRow = (h, wd, st) =>
'<div class="n4-dg e6-one' + (wd ? " wd" : "") + '"' + (st ? ' style="' + st + '"' : "") + ">" + h + "</div>";
let cardPictureCache = null;
function cachedPictures(K) {
const c = homeSettings();
let n = 0;
for (const e of EV) if (e.type !== "settings.upserted") n++;
const key = n + "|" + TODAY + "|" + JSON.stringify([c.meas, c.body, c.wkStart, S.settings.demo]);
if (!cardPictureCache || cardPictureCache.key !== key) cardPictureCache = { key, k: {} };
return cardPictureCache.k[K[0]] || (cardPictureCache.k[K[0]] = versionPictures(K[3](c), true));
}
function warmCardPictures() {
clearTimeout(warmCardPictures.t);
warmCardPictures.t = setTimeout(function go() {
if (
document.hidden ||
PAGE ||
TAB !== "dashboard" ||
holdMenu ||
cardSheet ||
(editing && editing.drag) ||
Date.now() - (warmCardPictures.at || 0) < 700
) {
warmCardPictures.t = setTimeout(go, 900);
return;
}
const K = CARD_KINDS.find(k => k[3](homeSettings()).length && !(cardPictureCache && cardPictureCache.k[k[0]]));
if (!K) {
warmCardSheet();
return;
}
cachedPictures(K);
warmCardPictures.t = setTimeout(go, 160);
}, 1200);
}
document.addEventListener(
"touchstart",
() => {
warmCardPictures.at = Date.now();
},
{ passive: true, capture: true }
);
function carouselPose(d, n, big) {
const a = Math.abs(d),
sg = d < 0 ? -1 : 1,
X = big ? 107 : 62,
k = n > 3 ? Math.max(0, Math.min(1, (a - 1) / (n / 2 - 1))) : Math.max(0, (a - 1) / 0.5);
let x, s, r;
if (n === 2) {
const f = a * Math.PI;
x = (big ? 42 : 35) * (1 - Math.cos(f)) + sg * (big ? 74 : 50) * Math.sin(f) - (big ? 0 : 30);
s = 0.85 + 0.15 * Math.cos(f);
r = Math.sin(f);
} else if (a <= 1) {
x = sg * X * (1.7 * a - 0.7 * a * a);
s = 1 - 0.29 * Math.pow(a, 1.3);
r = Math.sin(a * 1.9);
} // next to each other when they change places, never through each other
else {
x = sg * X * Math.cos((Math.min(1, k) * Math.PI) / 2);
s = 0.71 - 0.1 * Math.min(1, k);
r = 0.946 * (1 - Math.min(1, k));
}
const dim = a <= 1 ? 0.58 * a : 0.58 + 0.2 * Math.min(1, a - 1),
op = n > 3 ? Math.max(0, Math.min(1, 2.3 - a)) : 1;
return {
t: "translate3d(" + x.toFixed(1) + "px,0,0) rotateY(" + (sg * 20 * r).toFixed(1) + "deg) scale(" + s.toFixed(4) + ")",
z: 200 - Math.round(a * 20),
dim: dim.toFixed(3),
op: op.toFixed(2),
};
}
const carouselDistance = (i, pos, n) => {
let d = (i - pos) % n;
if (d > n / 2) d -= n;
if (d <= -n / 2) d += n;
return d;
};
const carouselHtml = (vs, P, big, at) =>
'<div class="e7-c' +
(big ? " lg" : "") +
'" data-at="' +
at +
'">' +
vs
.map((v, i) => {
const q = carouselPose(carouselDistance(i, at, vs.length), vs.length, big);
return (
'<div class="e7-i" style="transform:' +
q.t +
";z-index:" +
q.z +
";opacity:" +
q.op +
(q.op <= 0 ? ";visibility:hidden" : "") +
'">' +
kindRow(P[v] || "", WIDE_CARDS[baseCard(v)]) +
'<u style="opacity:' +
q.dim +
'"></u></div>'
);
})
.join("") +
"</div>";
function layCarousel(C) {
const n = C.it.length;
C.it.forEach((e, i) => {
const q = carouselPose(carouselDistance(i, C.pos, n), n, C.big),
st = e.style;
if (q.op <= 0) {
if (st.visibility !== "hidden") st.visibility = "hidden";
return;
}
st.visibility = "";
st.transform = q.t;
st.zIndex = q.z;
st.opacity = q.op;
e.lastChild.style.opacity = q.dim;
});
const f = ((Math.round(C.pos) % n) + n) % n;
if (f !== C.at) {
C.at = f;
C.el.dataset.at = f;
if (C.on) C.on(f);
if (navigator.vibrate) navigator.vibrate(3);
}
}
function spinCarousel(el, on) {
if (el._c) return el._c;
const C = (el._c = { el, it: [...el.children], big: el.classList.contains("lg"), pos: +el.dataset.at, at: +el.dataset.at, on, raf: 0 }),
W = C.big ? 140 : 86;
if (C.it.length < 2) return C;
const host = el.closest(".e6-st") || el; // in the list the whole row takes the finger, also through the label of app/sound-and-haptics.js
let id = null,
x0 = 0,
y0 = 0,
p0 = 0,
lx = 0,
lt = 0,
v = 0,
go = false;
C.to = (T, v0) => {
cancelAnimationFrame(C.raf);
if (wantsNoMotion()) {
C.pos = T;
layCarousel(C);
return;
}
const A = C.pos - T,
w = 18,
B = (v0 || 0) + w * A,
s = performance.now(); // Apple's spring: quick, no bounce
const f = now => {
const t = Math.max(0, now - s) / 1000,
y = (A + B * t) * Math.exp(-w * t);
if (t > 0.2 && Math.abs(y) < 0.003) {
C.pos = T;
layCarousel(C);
return;
}
C.pos = T + y;
layCarousel(C);
C.raf = requestAnimationFrame(f);
};
C.raf = requestAnimationFrame(f);
};
host.addEventListener("pointerdown", e => {
if (!e.isPrimary || e.button > 0 || (C.big && e.clientX < 28)) return;
id = e.pointerId;
x0 = lx = e.clientX;
y0 = e.clientY;
lt = e.timeStamp;
v = 0;
go = false;
if (C.raf) {
cancelAnimationFrame(C.raf);
C.raf = 0;
if (Math.abs(C.pos - Math.round(C.pos)) > 0.06) go = true;
}
p0 = C.pos;
});
host.addEventListener("pointermove", e => {
if (e.pointerId !== id) return;
const dx = e.clientX - x0;
if (!go) {
if (Math.abs(dx) < 6 || Math.abs(e.clientY - y0) > Math.abs(dx)) return;
go = true;
x0 = e.clientX;
}
try {
if (!host.hasPointerCapture(id)) host.setPointerCapture(id);
} catch (_) {}
const dt = Math.max(1, e.timeStamp - lt);
v = 0.6 * v + 0.4 * ((-(e.clientX - lx) / W / dt) * 1000);
lx = e.clientX;
lt = e.timeStamp;
C.pos = p0 - (e.clientX - x0) / W;
cancelAnimationFrame(C.raf);
C.raf = requestAnimationFrame(() => {
C.raf = 0;
layCarousel(C);
});
});
const up = e => {
if (e.pointerId !== id) return;
id = null;
if (!go) {
if (C.pos !== Math.round(C.pos)) C.to(Math.round(C.pos));
return;
}
if (e.timeStamp - lt > 90) v = 0;
el._eat = Date.now();
let T = Math.round(C.pos + Math.max(-0.45, Math.min(0.45, v * 0.05)));
if (T === Math.round(p0) && Math.abs(v) > 1.2) T += Math.sign(v);
else if (Math.abs(v) > 9) T += Math.sign(v) * Math.min(4, Math.floor(Math.abs(v) / 9));
C.to(T, v);
}; // a swipe is one card, only a really fast one goes further
host.addEventListener("pointerup", up);
host.addEventListener("pointercancel", up);
host.addEventListener(
"click",
e => {
if (Date.now() - (el._eat || 0) < 350) {
e.stopPropagation();
e.preventDefault();
return;
}
if (C.big) {
const k = C.it.indexOf(e.target.closest(".e7-i"));
if (k >= 0 && k !== C.at) C.to(Math.round(C.pos) + Math.round(carouselDistance(k, Math.round(C.pos), C.it.length)));
}
},
true
);
return C;
}
document.addEventListener(
"pointerdown",
e => {
const st = e.target.closest && e.target.closest(".e6-st"),
c = st && st.querySelector(".e7-c");
if (c && !c._c) spinCarousel(c);
},
true
); // the first touch makes a circle ready, then the row gets this same touch
function warmCardSheet() {
if (cardPictureCache && cardPictureCache.v) return cardPictureCache.v;
const c = homeSettings(),
v = document.createElement("div");
v.className = "e6-v";
cachedPictures(CARD_KINDS[0]);
v.innerHTML =
"<h1>Add a Card to<br>Your Dashboard</h1>" +
CARD_KINDS.map(k => [k, k[3](c)])
.filter(x => x[1].length)
.map(
([k, vs]) =>
'<div class="e6-st" role="button" data-a="e6af" data-k="' +
k[0] +
'">' +
carouselHtml(vs, cachedPictures(k), false, 0) +
"<p>" +
k[2]() +
"</p></div>"
)
.join("<hr>");
return (cardPictureCache.v = v);
}
const readyPictures = v =>
[...new Set(v.innerHTML.match(/pictures\/[^"')&]+/g))].map(u => {
const i = new Image();
i.src = u;
if (i.decode) i.decode().catch(() => {});
return i;
});
let readyCardSheet = null;
function mountCardSheet() {
if (readyCardSheet && readyCardSheet.v === (cardPictureCache && cardPictureCache.v) && readyCardSheet.root.isConnected)
return readyCardSheet.root;
unmountCardSheet();
const root = document.createElement("div");
root.id = "e6a";
root.innerHTML =
'<div class="e6-dm" data-a="e6ax"></div><div class="n4 e6-p lst">' +
'<div class="e6-nv"><b>Add a Card to Your Dashboard</b></div><button class="e6-gl e6-cl" data-a="e6ax" aria-label="Close">' +
EDIT_ICONS.x +
"</button></div>";
const p = $(".e6-p", root),
v = warmCardSheet();
p.insertBefore(v, p.firstChild);
v.style.transform = v.style.transition = "";
v.onscroll = () => p.classList.toggle("sc", v.scrollTop > 60);
document.body.appendChild(root);
v.scrollTop = 0;
bindCardSheetTouch(p);
$$(".e6-st", v).forEach((e, i) => e.classList.toggle("e6-lat", i > 2));
readyCardSheet = { root, v, pictures: readyPictures(v) };
return root;
}
function unmountCardSheet() {
if (readyCardSheet) {
readyCardSheet.root.remove();
readyCardSheet = null;
}
}
function openCardSheet(id) {
if (cardSheet) return;
const root = mountCardSheet();
readyCardSheet = null;
cardSheet = { root, rep: id || null };
void root.offsetHeight;
requestAnimationFrame(() =>
requestAnimationFrame(() => {
if (cardSheet && cardSheet.root === root) {
root.classList.add("on");
document.body.classList.add("e6dim");
setTimeout(() => finishCardSheet(root), 560);
}
})
); // drawn first, then it moves: no dropped frame at the start
}
function finishCardSheet(root) {
if (!cardSheet || cardSheet.root !== root) return;
const next = $(".e6-lat", root);
if (!next) return coverHome(true);
next.classList.remove("e6-lat");
requestAnimationFrame(() => finishCardSheet(root));
}
function coverHome(on) {
if (!on) {
$$(".e6-hid").forEach(e => e.classList.remove("e6-hid"));
return;
}
const top = $(".e6-p", cardSheet.root).getBoundingClientRect().top + 44;
$$(editing ? "#e6 .e6-c,#tabs" : "#main .n4-dg > [data-cid],#tabs")
.filter(e => e.getBoundingClientRect().top > top)
.forEach(e => e.classList.add("e6-hid"));
}
function closeCardSheet(then) {
const a = cardSheet;
if (!a) return;
coverHome(false);
cardSheet = null;
a.root.classList.remove("on");
document.body.classList.remove("e6dim");
const p = $(".e6-p", a.root);
p.style.transition = "";
p.style.transform = "";
setTimeout(() => a.root.remove(), 520);
if (then) setTimeout(then, 90);
}
function openCardKind(K, front) {
const c = homeSettings(),
vs = K[3](c),
at = front || 0,
d = document.createElement("div");
d.className = "e6-d";
d.innerHTML =
'<div class="e6-dt"><b>' +
K[1] +
"</b><p>" +
K[2]() +
'</p></div><div class="e6-sw">' +
carouselHtml(vs, cachedPictures(K), true, at) +
'</div><div class="e6-pa">Previously Added</div><div class="e6-ds">' +
(vs.length > 1 ? vs.map(() => "<i></i>").join("") : "") +
'</div><button class="e6-go" data-a="e6put"></button>';
Object.assign(cardSheet, { kind: K, vs, i: at, d });
cardSheet.root.querySelector(".e6-p").insertBefore(d, cardSheet.root.querySelector(".e6-cl"));
syncAddButton();
spinCarousel($(".e7-c", d), i => {
if (cardSheet && cardSheet.d === d) {
cardSheet.i = i;
syncAddButton();
}
});
}
function whatHappensToCard() {
const c = homeSettings(),
v = cardSheet.vs[cardSheet.i];
return isOnHome(v, c) ? "on" : cardSheet.rep || cardsNow().includes(baseCard(v)) ? "swap" : "add";
} // Strength is one card: another lift swaps the lift on it
function syncAddButton() {
const w = whatHappensToCard(),
b = $(".e6-go", cardSheet.d);
cardSheet.d.classList.toggle("was", w === "on");
$$(".e6-ds i", cardSheet.d).forEach((x, i) => x.classList.toggle("on", i === cardSheet.i));
b.disabled = w === "on";
b.innerHTML = w === "swap" ? "Swap Current Card" : EDIT_ICONS.add + "Add Card";
}
ACT.e6ax = () => {
if (!cardSheet) return;
haptic();
closeCardSheet();
};
ACT.e6af = el => {
if (!cardSheet || cardSheet.d) return;
haptic();
const K = CARD_KINDS.find(k => k[0] === el.dataset.k),
p = $(".e6-p", cardSheet.root);
openCardKind(K, (el.nodeType && +($(".e7-c", el) || { dataset: {} }).dataset.at) || 0);
setSheetButton("back");
void p.offsetHeight;
p.classList.add("in");
};
ACT.e6ab = () => {
if (!cardSheet || !cardSheet.d || cardSheet.ps) return;
haptic();
backToCardList();
};
function backToCardList() {
const p = $(".e6-p", cardSheet.root),
d = cardSheet.d;
cardSheet.d = null;
p.classList.remove("in");
[p, d, $(".e6-v", p), $(".e6-nv", p)].forEach(x => {
x.style.transition = "";
x.style.transform = "";
});
setSheetButton("x");
setTimeout(() => d.remove(), 520);
}
function setSheetButton(k) {
const b = $(".e6-cl", cardSheet.root);
b.dataset.a = k === "x" ? "e6ax" : "e6ab";
b.setAttribute("aria-label", k === "x" ? "Close" : "Back");
b.innerHTML = EDIT_ICONS[k];
const s = b.firstChild;
if (s.animate && !wantsNoMotion())
s.animate(
[
{ opacity: 0, filter: "blur(5px)", transform: "scale(.7)" },
{ opacity: 1, filter: "blur(0)", transform: "none" },
],
{ duration: 260, easing: "ease-out" }
);
}
function bindCardSheetTouch(p) {
let tg = null,
m = null,
x0 = 0,
y0 = 0,
d = 0,
lt = 0,
ld = 0,
sp = 0;
const wide = () => p.clientWidth;
p.addEventListener(
"touchstart",
e => {
m = e.touches.length === 1 && cardSheet ? "?" : null;
tg = e.target;
x0 = e.touches[0].clientX;
y0 = e.touches[0].clientY;
d = sp = ld = 0;
lt = e.timeStamp;
},
{ passive: true }
);
p.addEventListener(
"touchmove",
e => {
if (!m || m === "no" || !cardSheet) return;
const dx = e.touches[0].clientX - x0,
dy = e.touches[0].clientY - y0;
if (m === "?") {
if (Math.hypot(dx, dy) < 2) return;
const v = $(".e6-v", p);
m =
cardSheet.d && !cardSheet.ps && x0 < 28 && dx > Math.abs(dy)
? "back"
: tg && tg.closest && tg.closest(".n7-wl")
? "no"
: dy > Math.abs(dx) && (cardSheet.d || !v || v.scrollTop <= 0)
? "pull"
: "no";
if (m === "no") return;
if (m === "back")
[cardSheet.d, $(".e6-v", p), $(".e6-nv", p)].forEach(q => {
q.style.transition = "none";
});
else {
coverHome(false);
p.style.transition = "none";
}
}
if (e.cancelable) e.preventDefault();
d = Math.max(0, m === "back" ? dx : dy);
sp = (d - ld) / Math.max(1, e.timeStamp - lt);
ld = d;
lt = e.timeStamp;
if (m === "pull") p.style.transform = "translateY(" + d + "px)";
else {
cardSheet.d.style.transform = "translateX(" + d + "px)";
const q = "translateX(" + -0.3 * (wide() - d) + "px)";
$(".e6-v", p).style.transform = q;
}
},
{ passive: false }
);
const up = () => {
const k = m;
m = null;
if (!cardSheet || (k !== "back" && k !== "pull")) return;
if (k === "pull") {
if (d > p.clientHeight * 0.3 || (sp > 0.5 && d > 24)) closeCardSheet();
else {
p.style.transition = "";
p.style.transform = "";
const a = cardSheet;
setTimeout(() => {
if (cardSheet === a && !m) coverHome(true);
}, 560);
}
} else if (d > wide() * 0.4 || sp > 0.5) backToCardList();
else
[cardSheet.d, $(".e6-v", p), $(".e6-nv", p)].forEach(q => {
q.style.transition = "";
q.style.transform = "";
});
};
p.addEventListener("touchend", up);
p.addEventListener("touchcancel", up);
}
ACT.e6put = el => {
if (!cardSheet || !cardSheet.d || el.disabled) return;
const w = whatHappensToCard();
if (w === "on") return;
const v = cardSheet.vs[cardSheet.i],
id = baseCard(v),
rep = cardSheet.rep,
c = homeSettings(),
more = muscleChange(id, true);
let dash = cardsNow().slice();
haptic();
if (id === "strength" && v.includes(":")) more.lift = v.slice(9);
if (looksOf(id)) more.look = Object.assign({}, c.look, { [id]: lookOf(v) });
if (rep && rep !== id && dash.includes(rep)) {
dash = dash.filter(x => x !== id).map(x => (x === rep ? id : x));
if (rep.startsWith("m-")) more.mus = (more.mus || c.mus).filter(x => x !== rep.slice(2));
} // it stands where the held card stood, never twice
else if (!dash.includes(id)) dash.push(id);
const old = w === "swap" ? rep || id : null;
closeCardSheet(() => {
if (editing) {
const o = old && editing.el[old];
if (o) {
delete editing.el[old];
o.classList.add("bye");
setTimeout(() => o.classList.add("gone"), 120);
setTimeout(() => o.remove(), 260);
}
editing.ids = dash;
saveHomeSettings(Object.assign({ dash }, more));
if (id === "strength" || looksOf(id)) {
const h = [...document.querySelectorAll("#main .n4-dg > [data-cid]")].find(x => x.dataset.cid === id);
if (h) h.remove();
}
fillEditGrid();
const n = editing.el[id];
if (n && n.animate && !wantsNoMotion()) n.firstChild.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: "ease-out" });
} else changeHomeCards(() => saveHomeSettings(Object.assign({ dash }, more)), id);
});
};
const pauses = () => {
const p = (S.settings.n4 || {}).pause;
return Array.isArray(p) ? p.filter(x => x && typeof x.a === "string" && typeof x.b === "string" && x.a <= x.b) : [];
};
const currentPause = () => pauses().find(x => x.a <= TODAY && x.b >= TODAY) || null; // the pause that runs today
const isPausedDay = d => pauses().some(x => x.a <= d && x.b >= d) && !((dayRecords[d] || {}).s > 0); // a day that counts for nothing
const weekHasPause = s => pauses().some(x => x.a <= shiftDay(s, 6) && x.b >= s); // a week with a paused day in it
const dayAfterPause = p => shiftDay(p.b, 1); // the day it goes on again
const dayMonthText = d => {
const x = dateOf(d);
return x.getDate() + " " + MONTHS[x.getMonth()];
};
const grayRing = (size, w) =>
'<svg class="dsv n4-k-score n7-gr" width="' +
size +
'" height="' +
size +
'" viewBox="0 0 ' +
size +
" " +
size +
'"><circle cx="' +
size / 2 +
'" cy="' +
size / 2 +
'" r="' +
(size - w) / 2 +
'" fill="none" stroke="var(--c)" stroke-width="' +
w +
'"/></svg>';
function savePauses(list) {
saveHomeSettings({ pause: list.slice(-24) });
weekStatsCache = null;
}
const PAUSE_ICONS = {
pause:
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="12" cy="12" r="8.2"/><path d="M10 8.9v6.2M14 8.9v6.2" stroke-width="1.7"/></svg>',
play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><circle cx="12" cy="12" r="8.2"/><path d="M10.4 8.9l4.8 3.1-4.8 3.1z" fill="currentColor" stroke-width="1"/></svg>',
goal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="8" stroke-width="2.2" stroke-dasharray="9.2 3.37" transform="rotate(-68 12 12)"/><path d="M8.3 12h2.6M13.2 12h2.6M14.5 10.7v2.6" stroke-width="1.3"/></svg>',
};
function smallSheet(html, cls) {
if (cardSheet) return null;
const root = document.createElement("div");
root.id = "e6a";
root.className = "e7-ps";
cardSheet = { root, rep: "score", ps: 1 };
root.innerHTML =
'<div class="e6-dm" data-a="e6ax"></div><div class="n4 e6-p ' +
(cls || "") +
'"><div class="e6-d">' +
html +
'</div><button class="e6-gl e6-cl" data-a="e6ax" aria-label="Close">' +
EDIT_ICONS.x +
"</button></div>";
document.body.appendChild(root);
cardSheet.d = $(".e6-d", root);
bindCardSheetTouch($(".e6-p", root));
void root.offsetHeight;
requestAnimationFrame(() =>
requestAnimationFrame(() => {
if (cardSheet && cardSheet.root === root) {
root.classList.add("on");
document.body.classList.add("e6dim");
}
})
);
return root;
}
const pauseDateText = (t, p) => '<div class="e6-dt"><b>' + t + "</b><p>" + p + "</p></div>";
function openPauseSheet() {
const T = TODAY;
let wk = shiftDay(weekStartOf(T), 7);
if (wk === shiftDay(T, 1)) wk = shiftDay(wk, 7);
let mo = dateOf(T);
mo = isoOf(new Date(mo.getFullYear(), mo.getMonth() + 1, 1));
if (mo === shiftDay(T, 1)) {
const x = dateOf(mo);
mo = isoOf(new Date(x.getFullYear(), x.getMonth() + 1, 1));
}
const b = (t, d) => '<button class="n7-b" data-a="n7pz" data-d="' + d + '">' + t + "</button>",
next = dateOf(wk) - dateOf(T) > 7.5 * 864e5 ? "next " : "";
smallSheet(
pauseDateText("Pause Training Score", "Rest without losing anything. Your streak stays, and paused days don't count.") +
'<div class="n7-big">' +
ringDial(209, 42, 1, "n4-k-score", true, true) +
'</div><div class="n7-bs">' +
b("For Today", T) +
b("Until " + next + WEEKDAY_NAMES[dateOf(wk).getDay()], shiftDay(wk, -1)) +
b("Until " + MONTHS[dateOf(mo).getMonth()], shiftDay(mo, -1)) +
'<button class="n7-b" data-a="n7cust">Custom</button></div>'
);
setTimeout(() => {
const g = cardSheet && cardSheet.ps && $(".n7-big", cardSheet.root);
if (g) g.classList.add("off");
}, 260); // the ring goes gray while the sheet comes up
}
function pauseUntil(last) {
const L = pauses().filter(x => x.b < TODAY || x.a > TODAY);
closeCardSheet(() => {
savePauses(L.concat({ a: TODAY, b: last }));
redrawScoreCard();
});
}
function redrawScoreCard() {
redrawHomeStill(render);
const e = $('#main .n4-dg > [data-cid="score"] .n4-rw');
if (e && e.animate && !wantsNoMotion()) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, easing: "ease-out" });
}
ACT.n7pz = el => {
haptic();
pauseUntil(el.dataset.d);
};
ACT.n7resume = () => {
const y = shiftDay(TODAY, -1);
haptic();
closeHoldMenu(() => {
savePauses(
pauses()
.map(x => (x.a <= TODAY && x.b >= TODAY ? { a: x.a, b: y } : x))
.filter(x => x.a <= x.b)
);
redrawScoreCard();
});
};
let pauseWheel = 1;
ACT.n7cust = () => {
if (!cardSheet || cardSheet.cu) return;
haptic();
const p = $(".e6-p", cardSheet.root),
v = document.createElement("div");
v.className = "e7-cu";
pauseWheel = 1;
v.innerHTML =
'<b class="n7-ct">Custom Duration</b><button class="e6-gl n7-bk" data-a="n7cb" aria-label="Back">' +
EDIT_ICONS.back +
'</button><button class="e6-gl n7-ok" data-a="n7cok" aria-label="Done">' +
EDIT_ICONS.tick +
'</button><div class="n7-wl"><i></i><div class="n7-ws"><u></u>' +
[...Array(90)].map((_, i) => "<span>" + plural(i + 1, "day") + "</span>").join("") +
'<u></u></div></div><p class="n7-w1"></p><p class="n7-w2">You can pause for up to 90 days and resume at any time.</p>';
p.appendChild(v);
cardSheet.cu = v;
const s = $(".n7-ws", v),
sp = $$("span", s);
const draw = () => {
const y = s.scrollTop,
m = Math.round(y / 30);
for (let i = Math.max(0, m - 7); i <= Math.min(89, m + 7); i++) {
const o = i * 30 - y,
f = Math.max(-1.55, Math.min(1.55, o / 92)),
e = sp[i];
e.style.transform = "translateY(" + (92 * Math.sin(f) - o).toFixed(1) + "px) rotateX(" + (-f * 57.3).toFixed(1) + "deg)";
e.style.opacity = Math.max(0, Math.abs(o) < 15 ? 1 : 0.62 * Math.cos(f) + 0.02).toFixed(2);
}
const n = Math.max(1, Math.min(90, m + 1));
if (n !== pauseWheel || !$(".n7-w1", v).textContent) {
pauseWheel = n;
$(".n7-w1", v).textContent = "Your score will be paused starting today and will resume on " + dayMonthText(shiftDay(TODAY, n)) + ".";
if (navigator.vibrate) navigator.vibrate(3);
}
};
s.addEventListener("scroll", draw, { passive: true });
s.addEventListener("click", e => {
const i = sp.indexOf(e.target);
if (i >= 0) s.scrollTo({ top: i * 30, behavior: wantsNoMotion() ? "auto" : "smooth" });
});
draw();
void v.offsetHeight;
cardSheet.root.classList.add("cu");
};
ACT.n7cb = () => {
if (!cardSheet || !cardSheet.cu) return;
haptic();
const v = cardSheet.cu;
cardSheet.cu = null;
cardSheet.root.classList.remove("cu");
setTimeout(() => v.remove(), 520);
};
ACT.n7cok = () => {
if (!cardSheet || !cardSheet.cu) return;
haptic();
pauseUntil(shiftDay(TODAY, pauseWheel - 1));
};
let goalDraft = 6;
function openGoalSheet() {
goalDraft = homeSettings().goal;
smallSheet(
pauseDateText("Weekly Goal", "How many days you want to train each week.") +
'<div class="n7-go"><button class="n7-pm" data-a="n7gs" data-v="-1" aria-label="Less"><svg viewBox="0 0 44 44"><path d="M13.5 22h17"/></svg></button><p><b></b><span>days a week</span></p><button class="n7-pm" data-a="n7gs" data-v="1" aria-label="More"><svg viewBox="0 0 44 44"><path d="M13.5 22h17M22 13.5v17"/></svg></button></div><button class="e6-go" data-a="n7gok">Change Goal</button>',
"e7-gl"
);
drawGoal();
}
function drawGoal() {
if (!cardSheet) return;
const r = cardSheet.root;
$(".n7-go b", r).textContent = goalDraft;
$$(".n7-pm", r).forEach(b => {
b.disabled = b.dataset.v < 0 ? goalDraft <= 3 : goalDraft >= 7;
});
$(".e6-go", r).disabled = goalDraft === homeSettings().goal;
}
ACT.n7gs = el => {
const v = Math.max(3, Math.min(7, goalDraft + +el.dataset.v));
if (v === goalDraft) return;
goalDraft = v;
haptic();
drawGoal();
};
ACT.n7gok = () => {
haptic();
const g = goalDraft;
closeCardSheet(() => {
saveHomeSettings({ goal: g });
});
};
ACT.e6hp = () => {
haptic();
closeHoldMenu(openPauseSheet);
};
ACT.e6hg = () => {
haptic();
closeHoldMenu(openGoalSheet);
};
const CHECK_ICON =
'<svg class="n4-chk" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
let profileViews = null; // the views on the sheet, top one last: ["root", "rec"]; null = closed
let profileToReturnTo = null; // a page was opened from the sheet: Back opens the sheet again on these views
const EMAIL_KEY = "nitfit:email";
const savedEmail = () => {
try {
return localStorage.getItem(EMAIL_KEY) || "";
} catch (_) {
return "";
}
};
function avatarHtml(size) {
const c = homeSettings(),
av = S.settings.avatar,
ini = (c.prof.name.trim().slice(0, 2) || "N").toUpperCase(); // "NI", as before
return (
'<span class="n4-pav" style="width:' +
size +
"px;height:" +
size +
"px;font-size:" +
Math.round(size * 0.4) +
'px">' +
(av ? '<img src="' + av + '" alt="">' : esc(ini)) +
"</span>"
);
}
const avatarFace = () => avatarHtml(44).replace(/^<span class="n4-pav"[^>]*>|<\/span>$/g, ""); // the same without its round frame
const dateText = d => {
const x = dateOf(d);
return (
x.getDate() + " " + MONTHS[x.getMonth()].slice(0, 3) + (x.getFullYear() !== dateOf(TODAY).getFullYear() ? " " + x.getFullYear() : "")
);
};
const weekOf = k => {
const a = shiftDay(weekStartOf(TODAY), -7 * k);
return [...Array(7)].map((_, i) => shiftDay(a, i));
}; // 0 = this week, 1 = last week
const finishedWorkouts = ses => ses.filter(s => sessionSets(s.id).length);
const opensProfileView = (t, val, v) => settingsRow(t, val, "n4psGo", { attr: ' data-v="' + v + '"' }),
opensFromProfile = (t, val, k, r) => settingsRow(t, val, "n4psPage", { attr: ' data-k="' + k + '"' + (r ? ' data-r="' + r + '"' : "") });
function milestones() {
const S0 = finSessions(),
H = exerciseHistory(),
W = Object.keys(weightByDay())
.filter(d => d <= TODAY)
.sort();
const at = (steps, list) => {
const got = steps.filter(n => list.length >= n).map(n => [n, list[n - 1]]),
nx = steps.find(n => list.length < n);
return { got, nx, left: nx ? nx - list.length : 0 };
};
const sets = [];
H.days.forEach(d => {
for (let i = 0; i < H.day[d]; i++) sets.push(d);
});
let run = [],
best = [];
if (H.days.length)
for (let w = weekStartOf(H.days[0]); w <= TODAY; w = shiftDay(w, 7)) {
const e = shiftDay(w, 6),
l = H.days.filter(d => d >= w && d <= e);
if (l.length) {
run.push(l[0]);
if (run.length > best.length) best = run.slice();
} else run = [];
}
return [
[
"Workouts",
"workouts",
at(
[1, 10, 25, 50, 100, 150, 200, 250, 300, 400, 500, 750, 1000],
S0.map(s => s.d)
),
],
["Sets", "sets", at([100, 500, 1000, 2500, 5000, 7500, 10000, 15000, 20000], sets)],
["Weeks in a row with a workout", "weeks", at([4, 8, 12, 26, 39, 52, 78, 104], best)],
["Weigh-ins", "weigh-ins", at([10, 50, 100, 200, 300, 365, 500, 730], W)],
];
}
const PROFILE_VIEWS = {
root: [
"Account",
() => {
const c = homeSettings(),
H = exerciseHistory(),
ses = finSessions(),
m = weightByDay(),
lw = Object.keys(m)
.filter(d => d <= TODAY)
.sort()
.pop(),
wk = new Set(finishedWorkouts(sessionsOn(weekOf(0))).map(s => s.d)).size,
since = H.days[0],
got = milestones().reduce((a, x) => a + x[2].got.length, 0);
const sub =
savedEmail() || (since ? "Lifting since " + MONTHS[+since.slice(5, 7) - 1] + " " + since.slice(0, 4) : "Tap to add your details");
return (
'<div class="n4-sgp"><button class="n4-pame" data-a="n4psGo" data-v="me">' +
avatarHtml(56) +
'<span class="n4-st">' +
esc(c.prof.name) +
"<small>" +
esc(sub) +
"</small></span>" +
LINK_ARROW +
"</button></div>" +
settingsGroup(opensFromProfile("Settings", "", "n4set")) +
settingsGroup(
opensFromProfile("Workouts", settingNumber(ses.length), "n4workouts", "Y") +
opensFromProfile("Sets", settingNumber(H.sets), "n4sets", "Y") +
opensProfileView("Personal records", settingNumber(newestRecords().length), "rec") +
opensProfileView("Milestones", settingNumber(got), "mile"),
"All time"
) +
settingsGroup(
opensFromProfile("Weekly goal", wk + " of " + plural(c.goal, "day"), "n4goal") +
opensProfileView("Last week", plural(finishedWorkouts(sessionsOn(weekOf(1))).length, "workout"), "week") +
opensFromProfile(
"Goal weight",
c.body.wg ? (lw ? m[lw].toFixed(1) + " of " : "") + fmtNumber(c.body.wg) + " kg" : "Add",
"n4body"
)
) +
settingsGroup(
settingsRow("Share my training", "", "n4share", { blue: true }) +
settingsRow("Save a backup file", "", "exportFile", { blue: true })
)
);
},
],
me: [
"Your details",
() => {
const p = homeSettings().prof;
const f = (l, k, v, more) =>
'<label class="n4-sr n4-pfl"><span>' + l + '</span><input data-pf="' + k + '" value="' + esc(v) + '" ' + more + "></label>";
return (
'<button class="n4-paph" data-a="pickAvatar">' +
avatarHtml(104) +
"<span>" +
(S.settings.avatar ? "Change photo" : "Add a photo") +
"</span></button>" +
settingsGroup(
f("Name", "name", p.name, 'placeholder="Your name" autocomplete="off" maxlength="40"') +
f("Goal", "goal", p.goal, 'placeholder="What you train for" autocomplete="off" maxlength="60"')
) +
settingsGroup(
f(
"Email",
"mail",
savedEmail(),
'type="email" inputmode="email" placeholder="Add" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="80"'
),
"",
"Shown under your name. It stays on this iPhone and is never in a backup."
)
);
},
],
rec: [
"Personal records",
() => {
const R = newestRecords();
return R.length
? '<p class="n4-sgh">Newest first</p><div class="n4-sgp">' +
R.map(x =>
settingsRow(esc(x.n), fmtNumber(x.kg) + " kg", "n4psRec", { attr: ' data-x="' + esc(x.n) + '"', sub: dateText(x.d) })
).join("") +
'</div><p class="n4-sgf">The heaviest weight you have lifted on each exercise, and the day you first did it.</p>'
: '<p class="n4-pno">Your heaviest lift on every exercise shows up here.</p>';
},
],
mile: [
"Milestones",
() =>
milestones()
.map(([t, u, x]) =>
settingsGroup(
(x.nx
? settingsRow(x.nx === 1 ? "First workout" : settingNumber(x.nx) + " " + u, settingNumber(x.left) + " to go", null)
: "") +
x.got
.slice(-4)
.reverse()
.map(g => settingsRow(g[0] === 1 ? "First workout" : settingNumber(g[0]) + " " + u, dateText(g[1]), null))
.join(""),
t
)
)
.join(""),
],
week: [
"Last week",
() => {
const ds = weekOf(1),
pv = weekOf(2),
ses = finishedWorkouts(sessionsOn(ds)),
x = sumSessions(ses),
y = sumSessions(finishedWorkouts(sessionsOn(pv))),
m = weightByDay(),
w = meanWeight(m, ds),
w0 = meanWeight(m, pv),
df = w != null && w0 != null ? Math.round((w - w0) * 10) / 10 : null;
const nr = newestRecords().filter(r => ds.includes(r.d)),
hm = v => (v >= 60 ? Math.floor(v / 60) + " h" + (v % 60 ? " " + (v % 60) + " min" : "") : v + " min"),
ch = (a, b, u) =>
a === b ? "Same as the week before" : Math.abs(a - b) + " " + (u || "") + (a > b ? "more" : "less") + " than the week before";
let h =
'<p class="n4-sgh">' +
daySpan(ds) +
'</p><div class="n4-sgp">' +
settingsRow("Workouts", settingNumber(ses.length), null, { sub: ch(ses.length, finishedWorkouts(sessionsOn(pv)).length) }) +
settingsRow("Sets", settingNumber(x.sets), null, { sub: ch(x.sets, y.sets) }) +
settingsRow("Time trained", hm(Math.round(ses.reduce((a, s) => a + sessionMinutes(s, sessionSets(s.id)), 0))), null) +
settingsRow(
"Average weight",
w == null ? "--" : w.toFixed(1) + " kg",
null,
df == null
? {}
: { sub: df > 0 ? "Up " + df.toFixed(1) + " kg" : df < 0 ? "Down " + (-df).toFixed(1) + " kg" : "Same as the week before" }
) +
"</div>";
if (nr.length)
h +=
'<p class="n4-sgh">New records</p><div class="n4-sgp">' +
nr.map(r => settingsRow(esc(r.n), fmtNumber(r.kg) + " kg", "n4psRec", { attr: ' data-x="' + esc(r.n) + '"' })).join("") +
"</div>";
if (ses.length)
h +=
'<p class="n4-sgh">Workouts</p><div class="n4-sgp">' +
ses
.slice()
.reverse()
.map(s =>
settingsRow(WEEKDAY_NAMES[dateOf(s.d).getDay()], plural(sessionSets(s.id).filter(z => !z.w).length, "set"), "n4psSes", {
attr: ' data-id="' + esc(s.id) + '"',
sub: esc(s.name || ""),
})
)
.join("") +
"</div>";
return h;
},
],
};
function drawProfile(dir) {
const root = $("#n4ps");
if (!root || !profileViews) return;
const v = profileViews[profileViews.length - 1],
inn = $(".n4-psin", root),
P = PROFILE_VIEWS[v];
$(".n4-psh", root).innerHTML =
profileViews.length > 1
? '<button class="n4-circ" data-a="n4psBack" aria-label="Back">' + BACK_ICON + "</button><b>" + P[0] + "</b><span></span>"
: '<button class="n4-circ" data-a="n4psClose" aria-label="Close">' +
sampleExerciseMuscles +
"</button><b>" +
P[0] +
"</b><span></span>";
inn.innerHTML = '<div class="n4-psv" data-v="' + v + '">' + P[1]() + "</div>";
inn.scrollTop = 0;
if (dir && inn.firstChild.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches)
[inn.firstChild, $(".n4-psh b", root)].forEach((e, i) =>
e.animate(
[
{ transform: "translateX(" + dir * (i ? 40 : 90) + "px)", opacity: 0 },
{ transform: "none", opacity: 1 },
],
{ duration: 380, easing: "cubic-bezier(.32,.72,0,1)" }
)
);
}
function openProfile(views) {
let root = $("#n4ps");
if (!root) {
root = document.createElement("div");
root.id = "n4ps";
root.innerHTML =
'<div class="n4-psscrim" data-a="n4psClose"></div><div class="n4 n4-pssheet"><div class="n4-psh"></div><div class="n4-psin"></div></div>';
document.body.appendChild(root);
bindProfileDrag(root);
void root.offsetHeight;
}
profileViews = Array.isArray(views) ? views : ["root"];
profileToReturnTo = null;
drawProfile(0);
const sh = $(".n4-pssheet", root);
sh.style.transition = "";
sh.style.transform = "translateY(0)";
root.classList.add("on");
haptic();
}
function closeProfile() {
const root = $("#n4ps");
if (!root || !profileViews) return;
keepTypedProfile();
const sh = $(".n4-pssheet", root);
sh.style.transition = "";
sh.style.transform = "translateY(110%)";
root.classList.remove("on");
profileViews = null;
}
function keepTypedProfile() {
const f = [...document.querySelectorAll("#n4ps [data-pf]")];
if (!f.length) return;
const v = {};
f.forEach(i => {
v[i.dataset.pf] = i.value.trim();
});
try {
v.mail ? localStorage.setItem(EMAIL_KEY, v.mail) : localStorage.removeItem(EMAIL_KEY);
} catch (_) {}
const p = homeSettings().prof,
name = v.name || p.name;
if (name !== p.name || v.goal !== p.goal) {
saveHomeSettings({ prof: Object.assign({}, p, { name, goal: v.goal }) });
if (!PAGE) render();
}
}
document.addEventListener("change", e => {
if (e.target.matches && e.target.matches("#n4ps [data-pf]")) keepTypedProfile();
});
document.addEventListener("keydown", e => {
if (e.key === "Enter" && e.target.matches && e.target.matches("#n4ps [data-pf]")) e.target.blur();
});
function bindProfileDrag(root) {
const sh = $(".n4-pssheet", root),
inn = $(".n4-psin", sh);
let y0 = null,
x0 = 0,
dy = 0,
head = false,
t0 = 0,
go = false;
sh.addEventListener(
"touchstart",
e => {
head = !!e.target.closest(".n4-psh");
if (e.target.closest("input") || (!head && inn.scrollTop > 0)) {
y0 = null;
return;
}
y0 = e.touches[0].clientY;
x0 = e.touches[0].clientX;
dy = 0;
t0 = Date.now();
go = false;
},
{ passive: true }
);
sh.addEventListener(
"touchmove",
e => {
if (y0 == null) return;
dy = e.touches[0].clientY - y0;
if (!go) {
if ((dy < -3 && !head) || Math.abs(e.touches[0].clientX - x0) > Math.abs(dy) + 4) {
y0 = null;
return;
}
if (dy < 6) return;
go = true;
}
sh.style.transition = "none";
sh.style.transform = "translateY(" + Math.max(0, dy) + "px)";
if (e.cancelable) e.preventDefault();
},
{ passive: false }
);
const up = () => {
if (y0 == null) return;
y0 = null;
if (!go) return;
sh.style.transition = "";
if (dy > 130 || (dy / Math.max(1, Date.now() - t0) > 0.8 && dy > 30)) closeProfile();
else sh.style.transform = "translateY(0)";
};
sh.addEventListener("touchend", up);
sh.addEventListener("touchcancel", up);
}
ACT.n4acct = () => openProfile();
ACT.n4psClose = () => closeProfile();
ACT.n4psGo = el => {
if (!profileViews) return;
haptic();
profileViews.push(el.dataset.v);
drawProfile(1);
};
ACT.n4psBack = () => {
if (!profileViews || profileViews.length < 2) return closeProfile();
haptic();
keepTypedProfile();
profileViews.pop();
drawProfile(-1);
};
const leaveProfile = f => {
const v = profileViews;
haptic();
closeProfile();
f();
profileToReturnTo = PAGE ? v : null;
}; // open a page from the sheet
ACT.n4psPage = el =>
leaveProfile(() => {
const k = el.dataset.k;
if (el.dataset.r && HOME_PAGES[k]) {
const st = graphState(k);
st.r = el.dataset.r;
st.pick = null;
}
openPage({ kind: k });
});
ACT.n4psRec = el => withProfileTone("p", () => leaveProfile(() => ACT.n4exd(el)));
ACT.n4psSes = el => withProfileTone("l", () => leaveProfile(() => ACT.wlogOpen(el)));
ACT.n4set = () => leaveProfile(() => openPage({ kind: "n4set" }));
ACT.pickAvatar = () => {
let f = $("#n4avIn");
if (!f) {
f = document.createElement("input");
f.type = "file";
f.accept = "image/*";
f.id = "n4avIn";
f.style.cssText = "position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0";
document.body.appendChild(f);
f.addEventListener("change", () => {
const file = f.files && f.files[0];
f.value = "";
if (!file) return;
const u = URL.createObjectURL(file),
im = new Image();
im.onload = () => {
const c = document.createElement("canvas"),
N = 320,
k = Math.min(im.width, im.height);
c.width = c.height = N;
c.getContext("2d").drawImage(im, (im.width - k) / 2, (im.height - k) / 2, k, k, 0, 0, N, N);
URL.revokeObjectURL(u);
addEvent("settings.upserted", { avatar: c.toDataURL("image/jpeg", 0.85) });
haptic();
keepTypedProfile();
render();
drawProfile(0); // the Dashboard picture and the profile
toast("Photo updated");
};
im.onerror = () => {
URL.revokeObjectURL(u);
toast("That picture could not be opened");
};
im.src = u;
});
}
f.click();
};
const warmedPictures = {};
function warmPicture(u) {
if (warmedPictures[u]) return;
const im = (warmedPictures[u] = new Image());
im.src = u;
if (im.decode) im.decode().catch(() => {});
}
setTimeout(() => {
try {
["pictures/cards/lats-large.webp", "pictures/cards/sidedelts-large.webp"].forEach(warmPicture);
[
...new Set(
Object.values(S.sets)
.slice(-1200)
.map(x => x.exId)
),
]
.slice(0, 90)
.forEach(id => warmPicture(exThumbSrc(id)));
} catch (e) {
console.error(e);
}
}, 1800);
function openPickSheet(t, sub, html, opts) {
openSheet(t, sub, '<div class="n4 n4-shc">' + html + "</div>", opts);
}
function settingsPage(k, title, body, right) {
return '<div class="n4 n4-spg" data-n4="' + k + '">' + pageNav(title, right) + body + '<div style="height:50px"></div></div>';
}
const settingsRow = (t, val, act, opt) => {
opt = opt || {};
return (
"<" +
(act ? 'button data-a="' + act + '"' + (opt.attr || "") : "div") +
' class="n4-sr' +
(opt.blue ? " n4-blue" : "") +
'"><span class="n4-st">' +
t +
(opt.sub ? "<small>" + opt.sub + "</small>" : "") +
"</span>" +
(val != null && val !== "" ? '<em class="' + (opt.valBlue ? "n4-vb" : "") + '">' + val + "</em>" : "") +
(opt.right || (act && !opt.blue ? LINK_ARROW : "")) +
"</" +
(act ? "button" : "div") +
">"
);
};
const settingsGroup = (rows, head, foot) =>
(head ? '<p class="n4-sgh">' + head + "</p>" : "") +
'<div class="n4-sgp">' +
rows +
"</div>" +
(foot ? '<p class="n4-sgf">' + foot + "</p>" : "");
const toggleHtml = (on, act, k) =>
'<button class="n4-tg' + (on ? " n4-on" : "") + '" data-a="' + act + '" data-k="' + k + '" aria-label="Switch"></button>';
PAGE_VIEWS.n4set = () => {
const c = homeSettings(),
n = c.notif,
st = syncStatus();
let b = settingsGroup(
settingsRow("Notifications", n.all ? "On" : "Off", "n4go", { attr: ' data-k="n4notif"', valBlue: true }) +
settingsRow("Customize Dashboard", "", "n4edit")
);
b += settingsGroup(
settingsRow("Body details", c.body.h + " cm", "n4go", { attr: ' data-k="n4body"' }) +
settingsRow(
"Muscles",
c.mus
.map(k => MUSCLE_NAMES[k])
.slice(0, 2)
.join(", ") + (c.mus.length > 2 ? " +" + (c.mus.length - 2) : ""),
"n4go",
{ attr: ' data-k="n4mus"' }
) +
settingsRow("Weekly goal", c.goal + " days", "n4go", { attr: ' data-k="n4goal"' }) +
settingsRow("Training split", c.split + " days", "n4go", { attr: ' data-k="n4split"' }) +
settingsRow("Rest timer", c.rest + " min", "n4go", { attr: ' data-k="n4rest"' })
);
b += settingsGroup(
settingsRow("Workout logging", "", "n4go", { attr: ' data-k="n4wlog"' }) +
settingsRow("Units", "kg and " + (c.body.unit === "cm" ? "cm" : "inches"), "n4units") +
settingsRow("Week starts on", c.wkStart === "mon" ? "Monday" : "Sunday", "n4wkst")
);
const tg = (k, l, sub) => settingsRow(l, "", null, { sub, right: toggleHtml(c.app[k], "n4apptog", k) });
b += settingsGroup(
settingsRow("Open on", START_TABS.find(x => x[0] === c.app.start)[1], "n4start") +
tg("ask", "Morning weigh-in", "The ruler comes up by itself before noon until today's weight is in") +
tg("recap", "Weekly recap", "Last week in numbers, the first time you open NitFit in a new week"),
"When NitFit opens"
);
b += settingsGroup(
tg("calm", "Less motion", "Pages, graphs and rings are just there, with no moving in") +
settingsRow("Real weather", "", null, {
sub: "Clouds, rain and snow on Weigh-in. It asks for your location once, only to about 10 km, and keeps it on this phone",
right: '<button class="n4-tg' + (weatherOn() ? " n4-on" : "") + '" data-a="n6wtog" aria-label="Switch"></button>',
}),
"Look",
"Weather data by Open-Meteo.com, CC BY 4.0"
);
b += settingsGroup(
settingsRow("Apple Health", c.conn.apple ? "Connected" : "", "n4conn", {
attr: ' data-k="apple"',
right: c.conn.apple ? LINK_ARROW : '<span class="n4-cbtn">Connect</span>',
}) +
(fitbit().on ? settingsRow("Fitbit", "Connected", "n4conn", { attr: ' data-k="fitbit"' }) : ""),
"Connections",
"Tap Connect and NitFit starts reading your steps, sleep and heart rate."
);
b += settingsGroup(
settingsRow("Back up my data", "", "backup", { blue: true, sub: esc(st.t || "") }) +
settingsRow("Save a backup file", "", "exportFile", { blue: true }) +
settingsRow("Load a backup file", "", "importFile", { blue: true }) +
settingsRow("Export to a spreadsheet", "", "n4csv", { blue: true }) +
settingsRow("Storage", "", "n4go", { attr: ' data-k="n4sto"' }) +
settingsRow("Delete account", "", "n4del", { blue: true }),
"Your data"
);
b += settingsGroup(
settingsRow("Check for a new version", APP_VERSION, "n4upd", { blue: true }) +
settingsRow("Send feedback", "", "n4go", { blue: true, attr: ' data-k="n4fb"' })
);
b += settingsFooter();
return settingsPage("n4set", "Settings", b);
};
const START_TABS = [
["dashboard", "Home"],
["workout", "Workout"],
["levels", "Health"],
];
ACT.n4start = () => {
const cur = homeSettings().app.start;
openPickSheet(
"Open NitFit on",
"",
'<div class="n4-pk1">' +
START_TABS.map(
x =>
'<button class="n4-sr" data-a="n4startset" data-v="' +
x[0] +
'"><span class="n4-st">' +
x[1] +
"</span>" +
(cur === x[0] ? CHECK_ICON : "") +
"</button>"
).join("") +
"</div>"
);
};
ACT.n4startset = el => {
const c = homeSettings();
saveHomeSettings({ app: Object.assign(c.app, { start: el.dataset.v }) });
haptic();
closeSheet();
renderPage(true);
};
ACT.n4apptog = el => {
const c = homeSettings(),
k = el.dataset.k;
c.app[k] = !c.app[k];
saveHomeSettings({ app: c.app });
applyLessMotion();
haptic();
renderPage(true);
};
{
const mm = window.matchMedia.bind(window);
window.matchMedia = q => {
const r = mm(q);
return /prefers-reduced-motion: *reduce/.test(q) && document.documentElement.classList.contains("n4calm")
? { matches: true, media: q, addEventListener() {}, removeEventListener() {} }
: r;
};
}
function applyLessMotion() {
document.documentElement.classList.toggle("n4calm", !!homeSettings().app.calm);
}
document.addEventListener("visibilitychange", () => {
if (document.visibilityState === "visible") setTimeout(greetOnOpen, 700);
});
ACT.n4csv = () =>
openPickSheet(
"Export to a spreadsheet",
"",
'<div class="n4-pk1">' +
[
["sets", "Workouts", plural(exerciseHistory().sets, "set")],
["kg", "Weigh-ins", plural(Object.keys(weightByDay()).length, "day")],
]
.map(
x =>
'<button class="n4-sr" data-a="n4csvgo" data-v="' +
x[0] +
'"><span class="n4-st">' +
x[1] +
"</span><em>" +
x[2] +
"</em></button>"
)
.join("") +
'</div><p class="hint" style="margin-top:12px">Makes a file that opens in Numbers, Excel or Google Sheets.</p>'
);
function csvText(k) {
const q = v => {
v = v == null ? "" : String(v);
if (/^[=+@]/.test(v)) v = "'" + v;
return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
},
L = [];
if (k === "kg") {
const m = weightByDay();
L.push(["Date", "Weight (kg)"]);
Object.keys(m)
.sort()
.forEach(d => L.push([d, m[d]]));
} else {
L.push(["Date", "Workout", "Exercise", "Set", "Weight (kg)", "Reps", "Partial reps", "Reps left"]);
finSessions().forEach(s => {
const no = {};
sessionSets(s.id)
.filter(x => !x.w)
.forEach(x => {
no[x.exId] = (no[x.exId] || 0) + 1;
L.push([s.d, s.full || s.name || "", exerciseName(x.exId), no[x.exId], x.kg || 0, x.reps, x.p || 0, x.rir == null ? "" : x.rir]);
});
});
}
return "\ufeff" + L.map(r => r.map(q).join(",")).join("\r\n") + "\r\n";
}
ACT.n4csvgo = async el => {
const k = el.dataset.v,
name = "nitfit-" + (k === "kg" ? "weigh-ins" : "workouts") + "-" + today() + ".csv",
f = new File([csvText(k)], name, { type: "text/csv" });
haptic();
try {
if (navigator.canShare && navigator.canShare({ files: [f] })) {
await navigator.share({ files: [f] });
return closeSheet();
}
} catch (e) {
if (e && e.name === "AbortError") return;
}
const a = document.createElement("a");
a.href = URL.createObjectURL(f);
a.download = name;
document.body.appendChild(a);
a.click();
a.remove();
setTimeout(() => URL.revokeObjectURL(a.href), 20000);
closeSheet();
};
let storageInfo = null;
PAGE_VIEWS.n4sto = () => {
const st = syncStatus(),
o = storageInfo || {},
days = Object.keys(weightByDay()).length,
first = exerciseHistory().days[0];
if (!storageInfo) readStorageInfo();
return settingsPage(
"n4sto",
"Storage",
settingsGroup(
settingsRow("Workouts", settingNumber(finSessions().length), null) +
settingsRow("Sets", settingNumber(exerciseHistory().sets), null) +
settingsRow("Weigh-ins", settingNumber(days), null) +
(first ? settingsRow("First workout", dateText(first), null) : ""),
"Saved on this iPhone"
) +
settingsGroup(
settingsRow("Space used", o.mb == null ? "" : o.mb < 0.1 ? "Under 0.1 MB" : o.mb.toFixed(1) + " MB", null) +
settingsRow("Kept when space runs low", o.keep == null ? "" : o.keep ? "Yes" : "No", null) +
(o.keep === false ? settingsRow("Ask iPhone to keep it", "", "n4stokeep", { blue: true }) : ""),
"",
"NitFit lives on this iPhone. Deleting the app from your Home Screen deletes this log too, so save a backup first."
) +
settingsGroup(settingsRow("Backup", esc(st.t || ""), null) + settingsRow("Save a backup file", "", "exportFile", { blue: true }))
);
};
async function readStorageInfo() {
const o = {};
try {
const e = await navigator.storage.estimate();
o.mb = (e.usage || 0) / 1048576;
} catch (_) {}
try {
o.keep = await navigator.storage.persisted();
} catch (_) {}
storageInfo = o;
if (PAGE && PAGE.kind === "n4sto") renderPage(true);
}
ACT.n4stokeep = async () => {
let y = false;
try {
y = await navigator.storage.persist();
} catch (_) {}
haptic();
toast(y ? "Your log is kept" : "iPhone said no for now. Keep a backup file");
storageInfo = null;
if (PAGE && PAGE.kind === "n4sto") renderPage(true);
};
ACT.n4upd = async el => {
const em = el && el.querySelector("em"),
say = t => {
if (em) em.textContent = t;
};
haptic();
say("Checking");
try {
if ("serviceWorker" in navigator) {
const r = await navigator.serviceWorker.getRegistration();
if (r) r.update().catch(() => {});
}
const t = await (await fetch("index.html?nfcheck=" + Date.now(), { cache: "no-store" })).text(),
m = /app\.([0-9a-f]{10})\.js/.exec(t),
cur = [...document.scripts].map(s => /app\.([0-9a-f]{10})\.js/.exec(s.src)).find(Boolean);
if (!m || !cur) throw 0;
if (m[1] === cur[1]) {
say("Up to date");
return toast("You have the newest NitFit");
}
if (activeSession()) {
say("New version");
return toast("A new version is ready. Finish your workout first");
}
say("Updating");
setTimeout(() => location.reload(), 500);
} catch (_) {
say(APP_VERSION);
toast("Could not check. Are you online?");
}
};
const SOCIAL_LINKS = [
[
"linkedin",
"LinkedIn",
"https://linkedin.com/in/nitpaudel",
'<rect width="24" height="24" rx="5" fill="#0A66C2"/><path fill="#fff" d="M6.2 9.4h2.6V18H6.2zM7.5 5.3a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zM10.4 9.4h2.5v1.2h.04c.35-.66 1.2-1.36 2.47-1.36 2.64 0 3.13 1.74 3.13 4V18h-2.6v-4.2c0-1 0-2.28-1.39-2.28-1.39 0-1.6 1.09-1.6 2.2V18h-2.6z"/>',
],
[
"x",
"X",
"https://x.com/nitpaudel",
'<rect width="24" height="24" rx="5" fill="#000"/><path fill="#fff" d="M15.9 5.5h2.2l-4.8 5.5 5.6 7.5h-4.4l-3.5-4.5-4 4.5H4.8l5.1-5.9L4.5 5.5h4.5l3.1 4.1zm-.8 11.7h1.2L8.9 6.7H7.6z"/>',
],
[
"instagram",
"Instagram",
"https://instagram.com/nitpaudel",
'<defs><radialGradient id="n4ig" cx="30%" cy="107%" r="150%"><stop offset="0" stop-color="#fdf497"/><stop offset=".05" stop-color="#fdf497"/><stop offset=".45" stop-color="#fd5949"/><stop offset=".6" stop-color="#d6249f"/><stop offset=".9" stop-color="#285AEB"/></radialGradient></defs><rect width="24" height="24" rx="6" fill="url(#n4ig)"/><rect x="5.2" y="5.2" width="13.6" height="13.6" rx="4.2" fill="none" stroke="#fff" stroke-width="1.7"/><circle cx="12" cy="12" r="3.3" fill="none" stroke="#fff" stroke-width="1.7"/><circle cx="16.2" cy="7.8" r="1" fill="#fff"/>',
],
];
function settingsFooter() {
return (
'<div class="n4-foot"><div class="n4-soc">' +
SOCIAL_LINKS.map(
x => '<button data-a="n4link" data-u="' + x[2] + '" aria-label="' + x[1] + '"><svg viewBox="0 0 24 24">' + x[3] + "</svg></button>"
).join("") +
'</div><p>Built by Nit Paudel</p><p class="n4-copy">Version ' +
APP_VERSION +
'</p><p class="n4-copy">© ' +
new Date().getFullYear() +
" NitFit. All rights reserved.</p></div>"
);
}
ACT.n4link = el => {
haptic();
window.open(el.dataset.u, "_blank", "noopener");
};
ACT.n4wkst = () => {
const cur = homeSettings().wkStart;
openPickSheet(
"Week starts on",
"",
'<div class="n4-pk1">' +
[
["sun", "Sunday"],
["mon", "Monday"],
]
.map(
x =>
'<button class="n4-sr" data-a="n4wkset" data-v="' +
x[0] +
'"><span class="n4-st">' +
x[1] +
"</span>" +
(cur === x[0] ? CHECK_ICON : "") +
"</button>"
)
.join("") +
'</div><p class="hint" style="margin-top:12px">Every week on your Dashboard, graphs and calendars starts on this day.</p>'
);
};
ACT.n4wkset = el => {
saveHomeSettings({ wkStart: el.dataset.v });
exerciseHistoryCache = null;
haptic();
closeSheet();
renderPage(true);
};
PAGE_VIEWS.n4fb = () => {
const c = homeSettings(),
kinds = ["A problem", "An idea", "How it looks"],
k = (PAGE && PAGE.fbk) || kinds[0];
let h =
'<p class="n4-sgh">What is it about?</p><div class="n4-fbk">' +
kinds.map(x => '<button class="' + (x === k ? "n4-on" : "") + '" data-a="n4fbk" data-v="' + x + '">' + x + "</button>").join("") +
"</div>";
h +=
'<p class="n4-sgh">Tell me more</p><div class="n4-sgp n4-fbbox"><textarea id="n4fbt" rows="6" placeholder="What happened, or what would make NitFit better?">' +
esc((PAGE && PAGE.fbt) || "") +
"</textarea></div>";
h += '<p class="n4-sgf">Tap Send, then pick where it goes, like Messages or Mail. A copy stays here under Sent before.</p>';
h += '<div class="n4-fbgo"><button class="n4-edsave" data-a="n4fbsend">Send feedback</button></div>';
if (c.fb.length)
h += settingsGroup(
c.fb
.slice()
.reverse()
.slice(0, 10)
.map(
f =>
'<div class="n4-sr n4-fbr"><span class="n4-st">' + esc(f.t) + "<small>" + esc(f.k) + ", " + esc(f.d) + "</small></span></div>"
)
.join(""),
"Sent before"
);
return settingsPage("n4fb", "Send feedback", h);
};
ACT.n4fbk = el => {
if (PAGE) {
PAGE.fbk = el.dataset.v;
const t = $("#n4fbt");
PAGE.fbt = t ? t.value : "";
}
haptic();
renderPage(true);
};
ACT.n4fbsend = () => {
const t = ($("#n4fbt").value || "").trim();
if (!t) return toast("Write a few words first");
const k = (PAGE && PAGE.fbk) || "A problem",
d = new Date(),
when = d.getDate() + " " + MONTHS[d.getMonth()].slice(0, 3) + ", " + d.toTimeString().slice(0, 5);
const c = homeSettings();
c.fb.push({ k, t, d: when, v: APP_VERSION });
saveHomeSettings({ fb: c.fb });
haptic();
const msg = "NitFit feedback (" + k + ")\n\n" + t + "\n\nSent from NitFit";
if (PAGE) PAGE.fbt = "";
if (navigator.share)
navigator
.share({ title: "NitFit feedback", text: msg })
.catch(() => {})
.then(() => {
toast("Feedback saved");
renderPage(true);
});
else {
toast("Feedback saved");
renderPage(true);
}
};
ACT.n4units = () => {
const u = homeSettings().body.unit;
openPickSheet(
"Units",
"",
'<div class="n4-pk1">' +
[
["in", "Inches"],
["cm", "Centimetres"],
]
.map(
x =>
'<button class="n4-sr" data-a="n4unit" data-v="' +
x[0] +
'"><span class="n4-st">Body measurements in ' +
x[1].toLowerCase() +
"</span>" +
(u === x[0] ? CHECK_ICON : "") +
"</button>"
)
.join("") +
'</div><p class="hint" style="margin-top:12px">Weight is always kilograms. Weights move in 2.5 kg steps.</p>'
);
};
ACT.n4unit = el => {
const c = homeSettings(),
to = el.dataset.v;
if (c.body.unit === to) return closeSheet();
const f = to === "cm" ? 2.54 : 1 / 2.54;
saveHomeSettings({
body: Object.assign(c.body, { unit: to }),
meas: c.meas.map(m => Object.assign(m, { v: m.v ? Math.round(m.v * f * 10) / 10 : m.v })),
});
haptic();
closeSheet();
renderPage(true);
};
PAGE_VIEWS.n4notif = () => {
const n = homeSettings().notif,
t = (k, l) => settingsRow(l, "", null, { right: toggleHtml(n[k], "n4nt", k) });
let b = settingsGroup(t("all", "Allow notifications"));
if (n.all) {
b += settingsGroup(
t("wo", "Workout reminder") +
(n.wo ? settingsRow("Time", n.woT, "n4ntime", { attr: ' data-k="woT"' }) + settingsRow("Days", n.woD, "n4ndays") : ""),
"Training",
"A nudge on training days if you haven't started a workout by then."
);
b += settingsGroup(
t("wi", "Morning weigh-in") + (n.wi ? settingsRow("Time", n.wiT, "n4ntime", { attr: ' data-k="wiT"' }) : ""),
"Body"
);
b += settingsGroup(t("rest", "Rest timer done") + t("pb", "New personal best"), "During a workout");
b += settingsGroup(
t("wk", "Weekly recap") + (n.wk ? settingsRow("Sent on", n.wkT, null) : ""),
"Recaps",
"The weekly recap sums up your sets, workouts and weigh-ins."
);
}
return settingsPage("n4notif", "Notifications", b);
};
ACT.n4nt = el => {
const c = homeSettings();
c.notif[el.dataset.k] = !c.notif[el.dataset.k];
saveHomeSettings({ notif: c.notif });
haptic();
renderPage(true);
};
ACT.n4ntime = el => {
const k = el.dataset.k,
cur = homeSettings().notif[k],
opts =
k === "wiT"
? ["6:00 AM", "6:30 AM", "7:00 AM", "7:30 AM", "8:00 AM"]
: ["5:30 AM", "6:00 AM", "6:30 AM", "7:00 AM", "5:00 PM", "6:00 PM"];
openPickSheet(
"Time",
"",
'<div class="n4-pk1">' +
opts
.map(
o =>
'<button class="n4-sr" data-a="n4ntset" data-k="' +
k +
'" data-v="' +
o +
'"><span class="n4-st">' +
o +
"</span>" +
(o === cur ? CHECK_ICON : "") +
"</button>"
)
.join("") +
"</div>"
);
};
ACT.n4ntset = el => {
const c = homeSettings();
c.notif[el.dataset.k] = el.dataset.v;
saveHomeSettings({ notif: c.notif });
haptic();
closeSheet();
renderPage(true);
};
ACT.n4ndays = () => {
const cur = homeSettings().notif.woD;
openPickSheet(
"Days",
"",
'<div class="n4-pk1">' +
["Every day", "Mon to Sat", "Mon to Fri", "Training days only"]
.map(
o =>
'<button class="n4-sr" data-a="n4ntset" data-k="woD" data-v="' +
o +
'"><span class="n4-st">' +
o +
"</span>" +
(o === cur ? CHECK_ICON : "") +
"</button>"
)
.join("") +
"</div>"
);
};
ACT.n4conn = el => {
const k = el.dataset.k,
name = (CONNECTIONS.find(x => x[0] === k) || [k, k])[1],
c = homeSettings();
if (k === "fitbit") return openPage({ kind: "n4fit" }); // real Fitbit Air sync
if (!c.conn[k]) {
c.conn[k] = true;
saveHomeSettings({ conn: c.conn });
haptic();
toast(name + " connected");
renderPage(true);
return;
}
openPickSheet(
name,
"",
'<div class="n4-pk1"><div class="n4-sr"><span class="n4-st">Status</span><em>Connected</em></div><div class="n4-sr"><span class="n4-st">Reads</span><em>Steps, sleep, heart rate</em></div></div>' +
'<button class="big soft" style="margin-top:14px" data-a="n4disc" data-k="' +
k +
'">Disconnect</button>'
);
};
ACT.n4disc = el => {
const c = homeSettings();
delete c.conn[el.dataset.k];
saveHomeSettings({ conn: c.conn });
haptic();
closeSheet();
renderPage(true);
};
ACT.n4del = () =>
openPickSheet(
"Delete account",
"",
'<p class="hint">This would remove every workout, weigh-in and setting from this iPhone and from your backup. It can\'t be undone.</p>' +
'<p class="hint" style="margin-top:10px">While NitFit is being tested, delete is switched off so your data stays safe.</p><button class="big soft" style="margin-top:14px" data-a="closeSheet">OK</button>'
);
function choicePage(k, title, key, list, unit, foot) {
const cur = homeSettings()[key];
return settingsPage(
k,
title,
settingsGroup(
list
.map(
v =>
'<button class="n4-sr" data-a="n4pickv" data-key="' +
key +
'" data-v="' +
v +
'"><span class="n4-st">' +
v +
" " +
unit +
"</span>" +
(v === cur ? CHECK_ICON : "") +
"</button>"
)
.join(""),
"",
foot
)
);
}
PAGE_VIEWS.n4goal = () =>
choicePage("n4goal", "Weekly goal", "goal", [3, 4, 5, 6, 7], "days", "How many days you want to train each week.");
PAGE_VIEWS.n4split = () =>
choicePage("n4split", "Training split", "split", [3, 4, 5, 6], "days a week", "Push, pull and legs, repeated over your training days.");
PAGE_VIEWS.n4rest = () => choicePage("n4rest", "Rest timer", "rest", [1, 1.5, 2, 2.5, 3], "min", "Starts by itself when you finish a set.");
ACT.n4pickv = el => {
saveHomeSettings({ [el.dataset.key]: +el.dataset.v });
haptic();
renderPage(true);
};
PAGE_VIEWS.n4mus = () => {
const c = homeSettings();
return settingsPage(
"n4mus",
"Muscles you track",
settingsGroup(
Object.keys(MUSCLE_NAMES)
.map(
k =>
'<button class="n4-sr n4-thr" data-a="n4mtog" data-k="' +
k +
'"><img src="pictures/cards/' +
k +
'.webp" alt=""><span class="n4-st">' +
MUSCLE_NAMES[k] +
"</span>" +
(c.mus.includes(k) ? CHECK_ICON : "") +
"</button>"
)
.join(""),
"",
"Each muscle you track gets a card on your Dashboard with its sets this week."
)
);
};
function toggleMuscle(k) {
const c = homeSettings(),
on = c.mus.includes(k),
id = "m-" + k;
c.mus = on ? c.mus.filter(x => x !== k) : c.mus.concat(k);
if (on) c.dash = c.dash.filter(x => x !== id);
else if (!c.dash.includes(id)) {
const j = c.dash.lastIndexOf(c.dash.filter(x => x.startsWith("m-")).pop());
c.dash.splice(j >= 0 ? j + 1 : c.dash.length, 0, id);
}
saveHomeSettings({ mus: c.mus, dash: c.dash });
}
ACT.n4mtog = el => {
toggleMuscle(el.dataset.k);
haptic();
renderPage(true);
};
PAGE_VIEWS.n4wlog = () => {
const row = r =>
settingsRow(r[1], "", "setTog", {
attr: ' data-k="' + r[0] + '" data-def="' + (r[4] ? 1 : 0) + '"',
sub: r[2],
right: '<span class="n4-tg' + (setOn(r[0], r[4]) ? " n4-on" : "") + '"></span>',
});
const gen = WORKOUT_SETTINGS.slice(
1,
WORKOUT_SETTINGS.findIndex(r => r.length === 1 && r[0] === "Display")
),
disp = WORKOUT_SETTINGS.slice(WORKOUT_SETTINGS.findIndex(r => r.length === 1 && r[0] === "Display") + 1);
const vol = S.settings.vol == null ? 0.6 : S.settings.vol,
lv = [
["0", "Off"],
["0.35", "Soft"],
["0.6", "Normal"],
["1", "Loud"],
],
i = Math.max(
0,
lv.findIndex(x => Math.abs(vol - +x[0]) < 0.01)
);
let h = settingsGroup(gen.map(row).join(""), "During a set", "These change how sets fill in and move while you train.");
h += settingsGroup(disp.map(row).join(""), "Screen");
h +=
'<p class="n4-sgh">Rest chime</p><div class="n4-wseg"><i style="transform:translateX(' +
i * 100 +
'%)"></i>' +
lv
.map((x, k) => '<button data-a="setVol" data-v="' + x[0] + '" class="' + (k === i ? "n4-on" : "") + '">' + x[1] + "</button>")
.join("") +
"</div>" +
'<p class="n4-sgf">Plays when the rest timer ends.</p>';
return settingsPage("n4wlog", "Workout logging", h);
};
const WORKOUT_SETTINGS = [
["General"],
["restOn", "Rest Timer", "Counts down after every set", "watch", true],
["smart", "Smart Progression", "Changes the next sets when one was too easy or too hard", "wand", true],
["warmAuto", "Warm-Up", "Show warm-up sets on every exercise", "fire", false],
["propagate", "Propagate Changes", "A weight you type fills the sets below it", "ss", true],
["rirTrack", "RIR Tracking", "Fill reps in reserve from your plan", "target", true],
["ssScroll", "Superset Auto-Scroll", "Jump between superset exercises after each set", "swap", true],
["autoNext", "Exercise Auto-Next", "Move on when every set of an exercise is done", "next", true],
["Display"],
["keepAlive", "Keep Alive", "Keep the screen on during a workout", "sun", true],
["showClock", "Workout Timer", "Show the time since you started", "clock", true],
];
ACT.setTog = el => {
const k = el.dataset.k,
cur = setOn(k, el.dataset.def === "1");
addEvent("settings.upserted", { [k]: !cur });
haptic();
if (k === "keepAlive" && cur) wakeOff();
renderPage(true);
};
ACT.setVol = el => {
addEvent("settings.upserted", { vol: +el.dataset.v });
if (+el.dataset.v) beep();
renderPage(true);
};
function askMuscles() {
const c = homeSettings();
let seen = false;
try {
seen = localStorage.getItem("nitfit:musAsked") === "1";
} catch (_) {}
if (c.musAsked || seen || openSheetName || PAGE) return;
try {
localStorage.setItem("nitfit:musAsked", "1");
} catch (_) {}
saveHomeSettings({ musAsked: true });
openPickSheet(
"Which muscles do you want to track?",
"Each one gets a card with its sets this week. You can change this any time in Settings.",
'<div class="n4-mgrid">' +
Object.keys(MUSCLE_NAMES)
.map(
k =>
'<button class="n4-mgc' +
(c.mus.includes(k) ? " n4-on" : "") +
'" data-a="n4mgt" data-k="' +
k +
'"><img src="pictures/cards/' +
k +
'.webp" alt=""><span>' +
MUSCLE_NAMES[k] +
"</span>" +
CHECK_ICON +
"</button>"
)
.join("") +
'</div><button class="big" style="margin-top:16px" data-a="n4mgdone">Done</button>',
{ tall: true, name: "n4mus" }
);
}
ACT.n4mgt = el => el.classList.toggle("n4-on");
ACT.n4mgdone = () => {
const pick = $$("#sheet .n4-mgc.n4-on").map(b => b.dataset.k),
c = homeSettings();
const ids = pick.map(k => "m-" + k),
keep = c.dash.filter(x => !x.startsWith("m-") || ids.includes(x)),
add = ids.filter(x => !keep.includes(x));
const at = keep.reduce((j, x, i) => (x.startsWith("m-") ? i : j), keep.indexOf("weighin"));
keep.splice(at + 1, 0, ...add);
saveHomeSettings({ mus: pick, dash: keep, musAsked: true });
haptic();
closeSheet();
render();
};
setTimeout(() => {
try {
if (TAB === "dashboard") askMuscles();
} catch (_) {}
}, 1600);
PAGE_VIEWS.n4body = () => {
const c = homeSettings(),
b = c.body,
u = b.unit;
let h = settingsGroup(
settingsRow("Height", b.h ? b.h + " cm" : "Add", "n4bset", { attr: ' data-k="h"' }) +
settingsRow("Birthday", b.bd || "Add", "n4bset", { attr: ' data-k="bd"' }) +
settingsRow("Sex", b.sex || "Add", "n4bset", { attr: ' data-k="sex"' })
);
h += settingsGroup(
settingsRow("Starting weight", goalStartWeight(c) ? fmtNumber(goalStartWeight(c)) + " kg" : "Add", "n4bset", { attr: ' data-k="w0"' }) +
settingsRow("Goal weight", b.wg ? b.wg + " kg" : "Add", "n4bset", { attr: ' data-k="wg"' }),
"Weight",
"Your latest weight comes from your last weigh-in."
);
h += settingsGroup(
c.meas
.map(m => settingsRow(esc(m.n), m.v ? (+m.v).toFixed(1) + " " + u : "Add", "n4mset", { attr: ' data-id="' + m.id + '"' }))
.join("") + settingsRow("Add a measurement", "", "n4madd", { blue: true }),
"Measurements",
"These stay on your iPhone. Each one can be a card on your Dashboard."
);
return settingsPage("n4body", "Body details", h);
};
ACT.n4bset = el => {
const k = el.dataset.k,
b = homeSettings().body,
L = { h: ["Height", "cm"], w0: ["Starting weight", "kg"], wg: ["Goal weight", "kg"] };
if (k === "sex")
return openPickSheet(
"Sex",
"",
'<div class="n4-pk1">' +
["Male", "Female", "Prefer not to say"]
.map(
o =>
'<button class="n4-sr" data-a="n4bpick" data-k="sex" data-v="' +
o +
'"><span class="n4-st">' +
o +
"</span>" +
(b.sex === o ? CHECK_ICON : "") +
"</button>"
)
.join("") +
"</div>"
);
if (k === "bd")
return openPickSheet(
"Birthday",
"",
'<div class="n4-ed"><label>Birthday<input id="n4bv" type="date" value="' +
esc(b.bdIso || "") +
'"></label><button class="n4-edsave" data-a="n4bsave" data-k="bd">Save</button></div>'
);
openPickSheet(
L[k][0],
"",
'<div class="n4-ed"><label>' +
L[k][0] +
" (" +
L[k][1] +
')<input id="n4bv" inputmode="decimal" value="' +
((k === "w0" ? goalStartWeight(homeSettings()) : b[k]) || "") +
'"></label><button class="n4-edsave" data-a="n4bsave" data-k="' +
k +
'">Save</button></div>'
);
setTimeout(() => {
const i = $("#n4bv");
if (i) i.focus();
}, 350);
};
ACT.n4bpick = el => {
const c = homeSettings();
c.body[el.dataset.k] = el.dataset.v;
saveHomeSettings({ body: c.body });
haptic();
closeSheet();
renderPage(true);
};
ACT.n4bsave = el => {
const k = el.dataset.k,
v = $("#n4bv").value.trim(),
c = homeSettings();
if (k === "bd") {
if (!v) return closeSheet();
const p = v.split("-");
c.body.bdIso = v;
c.body.bd = +p[2] + " " + MONTHS[+p[1] - 1].slice(0, 3) + " " + p[0];
} else {
const x = parseFloat(v.replace(",", "."));
if (!(x > 0)) return toast("Type a number");
c.body[k] = Math.round(x * 10) / 10;
if (k === "w0") c.body.w0t = 1;
}
saveHomeSettings({ body: c.body });
haptic();
closeSheet();
renderPage(true);
};
ACT.n4mset = el => {
const c = homeSettings(),
m = c.meas.find(x => x.id === el.dataset.id);
if (!m) return;
openPickSheet(
m.n,
"",
'<div class="n4-ed"><label>' +
esc(m.n) +
" (" +
c.body.unit +
')<input id="n4mv" inputmode="decimal" value="' +
(m.v || "") +
'"></label><button class="n4-edsave" data-a="n4msave" data-id="' +
m.id +
'">Save</button>' +
'<button class="n4-edrm" data-a="n4mrm" data-id="' +
m.id +
'">Remove ' +
esc(m.n) +
"</button></div>"
);
setTimeout(() => {
const i = $("#n4mv");
if (i) i.focus();
}, 350);
};
ACT.n4msave = el => {
const c = homeSettings(),
m = c.meas.find(x => x.id === el.dataset.id),
x = parseFloat($("#n4mv").value.replace(",", "."));
if (!m) return;
if (!(x > 0)) return toast("Type a number");
m.v = Math.round(x * 10) / 10;
saveHomeSettings({ meas: c.meas });
haptic();
closeSheet();
renderPage(true);
};
ACT.n4mrm = el => {
const c = homeSettings(),
id = el.dataset.id;
saveHomeSettings({ meas: c.meas.filter(x => x.id !== id), dash: c.dash.filter(x => x !== "b-" + id) });
haptic();
closeSheet();
renderPage(true);
};
ACT.n4madd = () => {
openPickSheet(
"Add a measurement",
"",
'<div class="n4-ed"><label>Name<input id="n4mn" placeholder="For example Hips, Forearm, Neck"></label><p class="n4-edh">Body part for its picture</p><div class="n4-parts">' +
Object.keys(BODY_PARTS)
.map(
(p, i) =>
'<button class="n4-part' +
(i ? "" : " n4-on") +
'" data-a="n4mpart" data-p="' +
p +
'"><img src="' +
cardPicture(p) +
'" alt=""><span>' +
BODY_PARTS[p] +
"</span></button>"
)
.join("") +
'</div><button class="n4-edsave" data-a="n4maddsave">Add</button></div>'
);
};
ACT.n4mpart = el => {
$$("#sheet .n4-part").forEach(b => b.classList.toggle("n4-on", b === el));
const n = $("#n4mn");
if (n && !n.value) n.placeholder = BODY_PARTS[el.dataset.p];
};
ACT.n4maddsave = () => {
const on = $("#sheet .n4-part.n4-on"),
p = on ? on.dataset.p : "waist",
n = $("#n4mn").value.trim() || BODY_PARTS[p],
c = homeSettings();
c.meas.push({ id: "x" + Date.now().toString(36), n, p, v: 0 });
saveHomeSettings({ meas: c.meas });
haptic();
closeSheet();
renderPage(true);
toast(n + " added");
};
const ddmmyyyy = d => d.slice(8) + "/" + d.slice(5, 7) + "/" + d.slice(0, 4);
function entrySheet(d, kind) {
kind = kind || "scale";
entryDay = d;
entryKind = kind;
const w = S.weights[d],
wa = S.waists[d],
fut = d > today();
padValues.eW = w ? String(weightUnit === "lb" ? Math.round(w.kg * 2.2046226 * 10) / 10 : w.kg) : "";
padValues.eBf = w && w.bf != null ? String(w.bf) : "";
padValues.eWa = wa ? String(wa.inch) : "";
const title =
'<label class="dpick">' + ddmmyyyy(d) + " " + ICON.chevSmallDown + '<input type="date" id="entryDate" value="' + d + '"></label>';
const has = kind === "waist" ? wa : w;
const right = has ? '<button class="ib plain" data-a="entryDel" aria-label="Delete">' + ICON.trash + "</button>" : "";
const body = fut
? '<p class="hint" style="margin-top:6px">This day has not happened yet. Pick today or an earlier day.</p>'
: kind === "waist"
? '<div class="ef one"><div><label>Waist</label>' +
numberField("eWa", padValues.eWa, "in", "Waist", "0.25") +
'</div></div><button class="big" style="margin-top:14px" data-a="entrySave">Save</button>'
: "" +
'<div class="ef one"><div><label>Weight</label>' +
numberField("eW", padValues.eW, weightUnit, "Weight", "0.1") +
'</div></div><button class="big" style="margin-top:14px" data-a="entrySave">Save</button>';
openSheet("", kind === "waist" ? "Waist" : "Scale Weight", body, { titleHtml: title, right, name: "entry" });
if (!fut && !has)
setTimeout(() => {
const f = $('[data-k="' + (kind === "waist" ? "eWa" : "eW") + '"]');
if (f) ACT.gpOpen(f);
}, 380);
}
let entryKind = "scale";
let weightUnit = (() => {
try {
return localStorage.getItem("nitfit:wunit") || "kg";
} catch (_) {
return "kg";
}
})();
ACT.weightSheet = el => entrySheet((el && el.dataset && el.dataset.d) || today(), "scale");
ACT.entrySave = () => {
closeNumberPad();
const d = entryDay,
raw = numIn(padValues.eW),
kg = raw == null ? null : weightUnit === "lb" ? raw / 2.2046226 : raw,
bf = null,
inch = numIn(padValues.eWa);
if (entryKind === "waist") {
if (inch == null) return toast("Type your waist");
if (inch < 20 || inch > 50) return toast("Waist should be in inches");
addEvent("waist.logged", { inch: Math.round(inch * 4) / 4 }, d);
} else {
if (kg == null) return toast("Type your weight");
if (kg < 35 || kg > 150) return toast("Weight should be in kg");
if (bf != null && (bf < 3 || bf > 40)) return toast("Body fat should be a %");
addEvent(
"weight.logged",
bf == null ? { kg: Math.round(kg * 10) / 10 } : { kg: Math.round(kg * 10) / 10, bf: Math.round(bf * 10) / 10 },
d
);
}
haptic();
closeSheet();
toast("Saved");
render();
if (PAGE) renderPage(true);
};
ACT.entryDel = el => {
if (el.dataset.sure !== "1") {
el.dataset.sure = "1";
el.classList.add("warn");
toast("Tap the bin again to delete");
return;
}
const d = entryDay,
x = entryKind === "waist" ? S.waists[d] : S.weights[d];
if (x) addEvent("entity.deleted", { ref: x.id });
if (x && entryKind !== "waist")
EV.filter(e => e.type === "weight.logged" && e.d === d && e.id !== x.id).forEach(e => addEvent("entity.deleted", { ref: e.id })); // a weight that was edited is really gone, the older number no longer comes back
rebuild();
closeSheet();
toast("Deleted");
render();
if (PAGE) renderPage(true);
};
const MEASURES = [
["armR", "Arm, relaxed"],
["armF", "Arm, flexed"],
["calf", "Calf"],
["neck", "Neck"],
["thigh", "Thigh"],
["chest", "Chest"],
];
ACT.saveMeas = () => {
closeNumberPad();
const p = {};
MEASURES.forEach(([k]) => {
const v = numIn(padValues["m:" + k]);
if (v != null) p[k] = v;
});
if (!Object.keys(p).length) return toast("Type at least one");
addEvent("measure.logged", p);
closeSheet();
toast("Saved");
render();
};
const FITBIT_KEY = "nitfit:gh",
FITBIT_DATA_KEY = "nitfit:ghd";
const FITBIT_SCOPES = [
"openid",
"email",
"https://www.googleapis.com/auth/googlehealth.activity_and_fitness.readonly",
"https://www.googleapis.com/auth/googlehealth.sleep.readonly",
];
const HEALTH_API = "https://health.googleapis.com/v4/users/me/dataTypes/";
const fitbitRedirect = () => location.origin + location.pathname.replace(/index\.html$/, "");
function fitbit() {
try {
return JSON.parse(localStorage.getItem(FITBIT_KEY) || "{}");
} catch (_) {
return {};
}
}
function saveFitbit(p) {
const g = Object.assign(fitbit(), p);
try {
localStorage.setItem(FITBIT_KEY, JSON.stringify(g));
} catch (_) {}
return g;
}
function fitbitData() {
try {
return JSON.parse(localStorage.getItem(FITBIT_DATA_KEY) || "{}");
} catch (_) {
return {};
}
}
function fitbitSignedIn() {
const g = fitbit();
return !!(g.tok && g.exp > Date.now());
}
function n4ghDay(iso) {
const d = fitbitData().days;
return d && d[iso];
}
function fitbitSignIn(silent) {
const g = fitbit();
if (!g.cid) return;
const st = Math.random().toString(36).slice(2) + Date.now().toString(36);
saveFitbit({ state: st, silent: !!silent, tried: Date.now() });
const q = new URLSearchParams({
client_id: g.cid,
redirect_uri: fitbitRedirect(),
response_type: "token",
scope: FITBIT_SCOPES.join(" "),
state: st,
include_granted_scopes: "false",
});
if (silent) {
q.set("prompt", "none");
if (g.email) q.set("login_hint", g.email);
}
location.assign("https://accounts.google.com/o/oauth2/v2/auth?" + q.toString());
}
(function n4ghReturn() {
const h = location.hash || "";
if (!/(access_token|error)=/.test(h)) return;
const p = new URLSearchParams(h.slice(1)),
g = fitbit();
try {
history.replaceState(null, "", location.pathname + location.search);
} catch (_) {}
if (!g.state || p.get("state") !== g.state) return; // not ours
saveFitbit({ state: null });
if (p.get("error")) {
saveFitbit({ need: true, err: g.silent ? "" : p.get("error") });
if (!g.silent) setTimeout(() => toast("Fitbit sign-in was not finished"), 900);
return;
}
saveFitbit({
tok: p.get("access_token"),
exp: Date.now() + (+p.get("expires_in") || 3600) * 1000 - 60000,
need: false,
err: "",
on: true,
});
setTimeout(() => {
if (!g.silent) {
toast("Fitbit connected");
openPage({ kind: "n4fit" });
}
syncFitbit(true);
}, 700);
})();
async function fitbitFetch(path, body, method) {
const g = fitbit(),
r = await fetch((path.startsWith("http") ? "" : HEALTH_API) + path, {
method: method || (body ? "POST" : "GET"),
headers: Object.assign({ Authorization: "Bearer " + g.tok }, body ? { "Content-Type": "application/json" } : {}),
body: body ? JSON.stringify(body) : undefined,
});
if (r.status === 401) {
saveFitbit({ tok: null, exp: 0 });
throw new Error("signin");
}
if (!r.ok) throw new Error("http " + r.status + " " + (await r.text()).slice(0, 160));
return r.json();
}
const googleDate = iso => {
const p = iso.split("-").map(Number);
return { date: { year: p[0], month: p[1], day: p[2] }, time: { hours: 0, minutes: 0, seconds: 0, nanos: 0 } };
};
const isoOfGoogleDate = c =>
c && c.date ? c.date.year + "-" + String(c.date.month).padStart(2, "0") + "-" + String(c.date.day).padStart(2, "0") : "";
let fitbitBusy = false;
async function syncFitbit(force) {
const g = fitbit();
if (!g.on || fitbitBusy) return;
if (!fitbitSignedIn()) return;
const d0 = fitbitData();
if (!force && d0.at && Date.now() - d0.at < 10 * 60000) return;
fitbitBusy = true;
try {
if (!g.email) {
try {
const u = await fitbitFetch("https://openidconnect.googleapis.com/v1/userinfo");
if (u.email) saveFitbit({ email: u.email });
} catch (_) {}
}
const RT = TODAY,
end = shiftDay(RT, 1),
start = shiftDay(RT, -13),
days = {};
const day = iso => days[iso] || (days[iso] = {});
for (const [type, key, f] of [
["total-calories", "totalCalories", "kt"],
["active-energy-burned", "activeEnergyBurned", "k"],
]) {
try {
const r = await fitbitFetch(type + "/dataPoints:dailyRollUp", {
range: { start: googleDate(start), end: googleDate(end) },
windowSizeDays: 1,
pageSize: 14,
});
(r.rollupDataPoints || []).forEach(x => {
const iso = isoOfGoogleDate(x.civilStartTime);
if (iso && x[key] && x[key].kcalSum != null) day(iso)[f] = Math.round(x[key].kcalSum);
});
} catch (e) {
if (e.message === "signin") throw e;
}
}
try {
const s = new Date(dateOf(shiftDay(RT, -2))),
e = new Date(dateOf(end));
const r = await fitbitFetch("active-energy-burned/dataPoints:rollUp", {
range: { startTime: s.toISOString(), endTime: e.toISOString() },
windowSize: "3600s",
pageSize: 100,
});
(r.rollupDataPoints || []).forEach(x => {
if (!x.startTime || !x.activeEnergyBurned) return;
const t = new Date(x.startTime),
iso = isoOf(t);
const dd = day(iso);
(dd.h || (dd.h = Array(24).fill(0)))[t.getHours()] += x.activeEnergyBurned.kcalSum || 0;
});
} catch (e) {
if (e.message === "signin") throw e;
}
try {
const flt = 'sleep.interval.civil_end_time >= "' + start + '" AND sleep.interval.civil_end_time < "' + end + '"';
const r = await fitbitFetch("sleep/dataPoints?pageSize=25&filter=" + encodeURIComponent(flt));
(r.dataPoints || []).forEach(x => {
const s = x.sleep;
if (!s || !s.interval || !s.summary) return;
const iso = isoOfGoogleDate(s.interval.civilEndTime) || (s.interval.endTime ? isoOf(new Date(s.interval.endTime)) : "");
if (iso) day(iso).sl = (day(iso).sl || 0) + (+s.summary.minutesAsleep || 0);
});
} catch (e) {
if (e.message === "signin") throw e;
}
const keep = Object.assign({}, d0.days || {}, days);
localStorage.setItem(FITBIT_DATA_KEY, JSON.stringify({ at: Date.now(), days: keep }));
Object.keys(days).forEach(iso => {
if (dayRecords[iso]) delete dayRecords[iso]._kb;
});
saveFitbit({ err: "" });
if (PAGE && (PAGE.kind === "n4fit" || PAGE.kind === "n4score")) renderPage(true);
else if (!PAGE) render();
} catch (e) {
saveFitbit({ err: e.message === "signin" ? "" : String(e.message || e).slice(0, 120), need: e.message === "signin" });
if (PAGE && PAGE.kind === "n4fit") renderPage(true);
} finally {
fitbitBusy = false;
}
}
setTimeout(() => {
const g = fitbit();
if (!g.on || !g.cid) return;
if (fitbitSignedIn()) return syncFitbit();
const busy = activeSession();
if (!busy && !PAGE && (!g.tried || Date.now() - g.tried > 3 * 3600000)) fitbitSignIn(true);
}, 2500);
document.addEventListener("visibilitychange", () => {
if (document.visibilityState === "visible" && fitbit().on && fitbitSignedIn()) syncFitbit();
});
const agoText = t => {
const m = Math.round((Date.now() - t) / 60000);
return m < 1 ? "just now" : m < 60 ? m + " min ago" : Math.round(m / 60) + " h ago";
};
PAGE_VIEWS.n4fit = () => {
const g = fitbit(),
d = fitbitData(),
on = !!g.on,
ok = fitbitSignedIn();
const status = !g.cid
? "Not set up yet"
: !on
? "Not connected"
: g.need || !ok
? "Signed out, tap Sign in again"
: "Connected" + (g.email ? " as " + esc(g.email) : "");
let h =
'<div class="n4-fbhd"><div class="n4-fblogo"><svg viewBox="0 0 24 24"><g fill="#00B0B9">' +
[
[12, 3],
[12, 7.5],
[12, 12],
[12, 16.5],
[12, 21],
[16.5, 7.5],
[16.5, 12],
[16.5, 16.5],
[21, 12],
[7.5, 7.5],
[7.5, 12],
[7.5, 16.5],
[3, 12],
]
.map(
(p, i) => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (i < 5 ? 1.7 : i < 8 ? 1.5 : i < 9 ? 1.3 : i < 12 ? 1.2 : 1) + '"/>'
)
.join("") +
"</g></svg></div>" +
'<b>Fitbit Air</b><span class="' +
(on && ok && !g.need ? "n4-ok" : "") +
'">' +
status +
"</span>" +
(on && d.at ? "<small>Last synced " + agoText(d.at) + "</small>" : "") +
"</div>";
if (!g.cid) {
h +=
'<p class="n4-sgh">Set up once</p><div class="n4-sgp n4-fbsteps">' +
[
"On a computer, open console.cloud.google.com and sign in with the Google account your Fitbit Air uses.",
"Make a new project called NitFit.",
"In the search bar, find Google Health API and tap Enable.",
"Go to Google Auth Platform. Set it up as External, add your own email as a test user.",
"Under Data Access, add the Google Health API scopes for activity and fitness, and sleep (both read only).",
"Under Clients, make a new client of type Web application. Add the two addresses below.",
"Copy the Client ID and paste it here.",
]
.map((t, i) => '<div class="n4-fbstep"><i>' + (i + 1) + "</i><span>" + t + "</span></div>")
.join("") +
"</div>";
h +=
'<p class="n4-sgh">Addresses to add in Google Cloud</p><div class="n4-sgp n4-fbaddr">' +
settingsRow("Authorized JavaScript origin", "", "n4copy", {
sub: esc(location.origin),
attr: ' data-v="' + esc(location.origin) + '"',
right: '<span class="n4-cbtn">Copy</span>',
}) +
settingsRow("Authorized redirect URI", "", "n4copy", {
sub: esc(fitbitRedirect()),
attr: ' data-v="' + esc(fitbitRedirect()) + '"',
right: '<span class="n4-cbtn">Copy</span>',
}) +
"</div>";
h +=
'<p class="n4-sgh">Client ID</p><div class="n4-sgp n4-fbbox"><textarea id="n4ghcid" class="n4-cid" rows="3" placeholder="Paste the Client ID, it ends in .apps.googleusercontent.com" autocapitalize="none" autocorrect="off" spellcheck="false"></textarea></div>' +
'<p class="n4-sgf">The Client ID is not a password. NitFit keeps it on this phone only.</p><div class="n4-fbgo"><button class="n4-edsave" data-a="n4ghSaveCid">Save Client ID</button></div>';
} else {
if (!on || g.need || !ok)
h +=
'<div class="n4-fbgo"><button class="n4-edsave" data-a="n4ghConnect">' +
(on ? "Sign in again" : "Connect Fitbit") +
'</button></div><p class="n4-sgf">You sign in on Google\'s own page. NitFit never sees your password.</p>';
else
h +=
'<div class="n4-fbgo"><button class="n4-edsave" data-a="n4ghSyncNow">' +
(fitbitBusy ? "Syncing..." : "Sync now") +
"</button></div>";
if (g.err) h += '<p class="n4-sgf n4-warn">Last try did not work: ' + esc(g.err) + "</p>";
const days = Object.keys(d.days || {})
.sort()
.reverse()
.slice(0, 7);
if (on && days.length)
h += settingsGroup(
days
.map(iso => {
const x = d.days[iso],
t = dateOf(iso);
return settingsRow(
WEEKDAY_NAMES[t.getDay()].slice(0, 3) + " " + t.getDate() + " " + MONTHS[t.getMonth()].slice(0, 3),
x.kt != null ? settingNumber(x.kt) + " kcal" : "--",
null,
{ sub: x.sl ? Math.floor(x.sl / 60) + "h " + (x.sl % 60) + "m sleep" : "" }
);
})
.join(""),
"From your Fitbit Air"
);
h += settingsGroup(
settingsRow("Calories", "Training page", null) + settingsRow("Sleep", "Sleep card", null),
"What NitFit reads",
"NitFit only reads. It never changes anything in your Fitbit or Google account."
);
h += settingsGroup(
settingsRow("Change Client ID", "", "n4ghReset", { blue: true }) +
(on ? settingsRow("Disconnect Fitbit", "", "n4ghOff", { blue: true }) : "")
);
}
return settingsPage("n4fit", "Fitbit Air", h);
};
ACT.n4copy = el => {
const v = el.dataset.v;
if (navigator.clipboard)
navigator.clipboard.writeText(v).then(
() => toast("Copied"),
() => toast(v)
);
else toast(v);
haptic();
};
ACT.n4ghSaveCid = () => {
const v = ($("#n4ghcid").value || "").trim();
if (!/^[\w-]+\.apps\.googleusercontent\.com$/.test(v)) return toast("That doesn't look like a Client ID");
saveFitbit({ cid: v });
haptic();
renderPage(true);
};
ACT.n4ghConnect = () => {
haptic();
fitbitSignIn(false);
};
ACT.n4ghSyncNow = () => {
haptic();
syncFitbit(true);
renderPage(true);
};
ACT.n4ghReset = () => {
localStorage.removeItem(FITBIT_KEY);
haptic();
renderPage(true);
};
ACT.n4ghOff = () => {
const g = fitbit();
if (g.tok)
fetch("https://oauth2.googleapis.com/revoke?token=" + encodeURIComponent(g.tok), {
method: "POST",
headers: { "Content-Type": "application/x-www-form-urlencoded" },
}).catch(() => {});
saveFitbit({ tok: null, exp: 0, on: false, need: false, email: null });
localStorage.removeItem(FITBIT_DATA_KEY);
Object.values(dayRecords).forEach(r => {
delete r._kb;
});
haptic();
toast("Fitbit disconnected");
renderPage(true);
};
const dayKeyFor = d => DAYMAP[dow(d)];
const exFor = it => {
const e = getEx(it.ex);
return e ? Object.assign({}, e, it.r ? { r: it.r } : {}) : null;
};
const tagsOf = id =>
TAGS[id] ||
(S.exo[id] && S.exo[id].custom && S.exo[id].tags && S.exo[id].tags.length ? S.exo[id].tags : [(getEx(id) || {}).m || "Other"]);
function itemsForDay(dk, d) {
return planFor(dk).map(it => {
const n = setsFor(it, d);
return Object.assign({}, it, { n: d === today() ? brainSets(n, d) : n });
});
} // bad sleep, deload and comeback weeks change today's sets
function ssLabels(items) {
const out = [],
seen = {};
items.forEach(it => {
if (!it.ss) {
out.push("");
return;
}
seen[it.ss] = (seen[it.ss] || 0) + 1;
out.push(it.ss + seen[it.ss]);
});
return out;
}
function partnerIndex(items, i) {
const it = items[i];
if (!it || !it.ss) return -1;
for (let j = 0; j < items.length; j++) if (j !== i && items[j].ss === it.ss) return j;
return -1;
}
function lastFinishedBefore(d) {
const l = sessionsSorted().filter(s => s.endTs && s.d < d);
return l.length ? l[l.length - 1] : null;
}
const MUSCLES_WITH_PICTURE = [
"Abs",
"Adductors",
"Biceps",
"Calves",
"Chest",
"Forearms",
"Front Delts",
"Glutes",
"Hamstrings",
"Lats",
"Lower Back",
"Obliques",
"Quads",
"Rear Delts",
"Side Delts",
"Traps",
"Triceps",
"Upper Back",
];
const muscleThumbSrc = m =>
m === "Neck"
? "pictures/muscles-small/Neck.webp"
: MUSCLES_WITH_PICTURE.includes(m)
? "pictures/muscles-small/" + encodeURIComponent(m) + ".webp"
: MUSCLES_WITH_PICTURE.includes(MUSCLE_PICTURE_OF[m])
? "pictures/muscles-small/" + encodeURIComponent(MUSCLE_PICTURE_OF[m]) + ".webp"
: "pictures/muscles-small/No%20muscle.webp";
const MUSCLE_PICTURE_OF = {
"Upper Chest": "Chest",
"Mid Chest": "Chest",
"Lower Chest": "Chest",
"Upper Abs": "Abs",
"Lower Abs": "Abs",
Abductors: "Glutes",
"Outer Calf": "Calves",
"Inner Calf": "Calves",
};
const exThumbSrc = exId =>
exId === "neck_ext"
? "pictures/muscles-small/Neck%20back.webp"
: /^neck_/.test(exId)
? "pictures/muscles-small/Neck.webp"
: EXMAP[exId]
? "pictures/exercises-small/" + exId + ".webp"
: muscleThumbSrc(tagsOf(exId)[0]);
function thumbFor(exId) {
return '<img class="ti" loading="lazy" decoding="async" alt="" src="' + exThumbSrc(exId) + '">';
}
function muscleThumb(m) {
return '<img class="ti" loading="lazy" decoding="async" alt="" src="' + muscleThumbSrc(m) + '">';
}
function rirFor(ex, it, week, n) {
const d = rirTargets(ex, it, week, n);
if (it.rirs) for (let k = 0; k < n; k++) if (it.rirs[k] != null) d[k] = it.rirs[k];
return d;
}
const START_WEIGHTS = {
squat: 40,
smith_squat: 30,
leg_press: 60,
leg_press_high: 50,
bulgarian: 8,
leg_ext: 25,
leg_curl: 25,
rdl: 40,
good_morning: 20,
hip_thrust: 40,
abductor: 30,
calf_standing: 30,
calf_seated: 20,
lunge: 8,
neck_flex: 5,
neck_side: 2.5,
inc_smith_press: 30,
inc_db_press: 14,
flat_db_press: 16,
mach_inc_press: 30,
mach_inc_fly: 25,
cable_fly_low: 7.5,
pec_deck: 25,
flat_smith: 35,
preacher_curl: 8,
incline_curl: 7.5,
db_curl: 10,
rope_hammer: 15,
cable_curl: 15,
hammer_curl: 10,
tri_overhead: 15,
tri_pushdown: 20,
rope_pushdown: 17.5,
skullcrusher: 8,
reverse_curl: 6,
wrist_curl: 8,
pulldown: 40,
pulldown_close: 40,
rope_pullover: 15,
chest_sup_row: 14,
cable_row: 40,
db_row: 18,
straight_arm: 15,
y_raise: 2.5,
shrug: 16,
cable_ohp_1arm: 7.5,
bb_ohp: 25,
db_ohp: 12,
cable_lat_raise: 5,
db_lat_raise: 6,
rev_pec_deck: 20,
face_pull: 15,
cable_crunch: 25,
};
const targetsCache = {};
function rowsFor(sess, i) {
const it = sess.items[i],
ex0 = exFor(it);
if (!ex0) return null;
const key = sess.id + ":" + i + ":" + it.ex + ":" + it.n + ":" + (it.r || ex0.r).join("-");
const week = programWeek(sess.d),
day = brainDay(sess.d);
if (!targetsCache[key]) {
const rt0 = brainRir(rirFor(ex0, it, week, it.n), ex0, sess.d);
const prev = lastFinishedBefore(sess.d),
gap = prev ? daysBetween(prev.d, sess.d) : 0;
let b = brainTargetCtx(ex0, brainHist(it.ex, sess.id), { sets: it.n, gap, light: !!it.light, rirT: rt0, d: sess.d, day });
if (b.kg == null && ex0.eq !== "bw" && START_WEIGHTS[it.ex])
b = Object.assign({}, b, {
kg: START_WEIGHTS[it.ex],
guess: true,
reason:
(brainDayNote(sess.d) ? brainDayNote(sess.d) + " " : "") +
"First time on this one. Start at " +
fmtKg(START_WEIGHTS[it.ex]) +
" kg" +
(ex0.eq === "db" ? " in each hand" : "") +
" and stop with 2 to 3 reps left. If that is clearly too light or too heavy, type what you really used and the next sets fix themselves.",
});
targetsCache[key] = b;
}
const base = targetsCache[key],
ex = base.r ? Object.assign({}, ex0, { r: base.r }) : ex0; // a 4-week rep range after a plateau (T18)
const rirT = brainRir(rirFor(ex, it, week, it.n), ex, sess.d),
logged = loggedByIdx(sess, it.ex);
const live = liveRows(Object.assign({}, ex, { step: 0 }), base, logged, rirT); // weight changes inside a session come from the brain below, not the old fixed steps
if (!setOn("smart")) {
live.rows.forEach(r => {
if (!r.done) {
r.kg = base.kg;
r.adjusted = false;
}
});
live.events = [];
}
if (it.rr)
live.rows.forEach((r, k) => {
if (it.rr[k]) {
r.lo = it.rr[k][0];
r.hi = it.rr[k][1];
}
});
const done = Object.values(logged)
.filter(x => x.reps > 0)
.sort((a, b) => a.idx - b.idx),
ref = done[done.length - 1];
live.rows.forEach((r, k) => {
if (r.done) {
const st = logged[k];
if (st && st.tReps != null) {
r.reps = st.tReps;
if (st.tKg != null) r.kg = st.tKg;
}
return;
}
const D = typedSets[sess.id + ":" + i + ":" + k] || {},
typed = ex.eq === "bw" ? null : numIn(D.kg),
own = typed != null && typed > 0 && typed !== r.kg;
if (own) r.kg = typed;
let n = null;
if (ref) {
const extra = Math.floor(Math.max(0, k - ref.idx - 1) / 2),
refRir = ref.rir != null ? ref.rir : rirT[ref.idx] != null ? rirT[ref.idx] : 2;
if (ex.eq === "bw" || !r.kg || !ref.kg) n = ref.reps + (refRir - r.rir) - extra;
else {
const e = brainSetE1(Object.assign({}, ref, { rir: refRir }), null, ex);
n = e.e1 ? brainRepsAt(e.e1, r.kg, r.rir, ex) - extra : r.kg === ref.kg ? ref.reps - extra : null;
}
} else if (own && base.e1) n = brainRepsAt(base.e1, r.kg, r.rir, ex);
else if (r.reps != null) n = r.reps;
if (n == null) n = own ? null : Math.round((r.lo + r.hi) / 2);
if (n == null) {
r.reps = r.reps != null ? r.reps : r.lo;
return;
}
if (ref && ref.kg > 0 && ex.eq !== "bw" && !own && setOn("smart") && n > r.hi + 1) {
const e0 = brainSetE1(Object.assign({}, ref, { rir: ref.rir != null ? ref.rir : 2 }), null, ex),
e = e0.e1 || e0.show,
extra = Math.floor(Math.max(0, k - ref.idx - 1) / 2),
st = ex.step || 2.5;
let w = r.kg,
steps = 0;
if (e)
while (steps < 2 && brainRepsAt(e, Math.round((w + st) * 100) / 100, r.rir, ex) - extra >= r.lo) {
w = Math.round((w + st) * 100) / 100;
steps++;
}
if (w > r.kg) {
if (!live.events.some(x => x.up))
live.events.push({
k: ref.idx,
ts: ref.ts,
up: 1,
text: "Set " + (ref.idx + 1) + " was easier than planned, so the next sets go up to " + fmtKg(w) + " kg.",
from: r.kg,
to: w,
});
r.kg = w;
r.adjusted = true;
n = brainRepsAt(e, w, r.rir, ex) - extra;
}
}
if (ref && ref.kg > 0 && ex.eq !== "bw" && n < r.lo - 1 && (own || setOn("smart"))) {
const e0 = brainSetE1(Object.assign({}, ref, { rir: ref.rir != null ? ref.rir : 2 }), null, ex),
e = e0.e1 || e0.show,
extra = Math.floor(Math.max(0, k - ref.idx - 1) / 2),
st = ex.step || 2.5;
let w = r.kg;
if (e) while (w - st >= st && brainRepsAt(e, w, r.rir, ex) - extra < r.lo) w = Math.round((w - st) * 100) / 100;
const nw = e ? brainRepsAt(e, w, r.rir, ex) - extra : null;
if (own) {
if (w < r.kg && !live.events.some(x => x.own))
live.events.push({
k: ref.idx,
ts: ref.ts,
own: 1,
text:
"At " +
fmtKg(r.kg) +
" kg the next sets will be about " +
Math.max(1, n) +
" reps. To stay in " +
r.lo +
" to " +
r.hi +
", use " +
fmtKg(w) +
" kg.",
});
} else if (w < r.kg && nw != null) {
if (!live.events.some(x => x.drop))
live.events.push({
k: ref.idx,
ts: ref.ts,
drop: 1,
text:
"Set " +
(ref.idx + 1) +
" was harder than planned, so the next sets drop to " +
fmtKg(w) +
" kg to stay in " +
r.lo +
" to " +
r.hi +
" reps.",
from: r.kg,
to: w,
});
r.kg = w;
r.adjusted = true;
n = nw;
}
}
const topK = Math.max(r.hi, base.reps && base.reps[k] != null ? base.reps[k] : 0); // a big next jump lets reps go past the top (T12)
r.reps = own ? Math.max(1, Math.min(BRAIN.maxPredReps, n)) : Math.max(ref ? Math.min(r.lo, n) : r.lo, Math.min(topK, n)); // after a real set, show the honest number even if it is 1 under the range
if (own) r.own = 1;
});
if (sess.d === "2026-12-22")
live.rows.forEach(r => {
if (!r.done) {
r.kg = null;
r.reps = null;
}
});
return { ex, base, rirT, logged, rows: live.rows, events: live.events };
}
function loggedByIdx(sess, exId) {
const out = {};
sessionSets(sess.id)
.filter(x => x.exId === exId)
.forEach(x => {
out[x.idx] = x;
});
return out;
}
function warmLogged(sess, exId) {
const out = {};
sessionAllSets(sess.id)
.filter(x => x.exId === exId && x.w)
.forEach(x => {
out[x.idx] = x;
});
return out;
}
function finSessions() {
return sessionsSorted().filter(s => s.endTs && sessionSets(s.id).length);
}
function setsIn(from, to, filter) {
return Object.values(S.sets).filter(x => !x.w && x.d >= from && x.d <= to && (!filter || filter(x)));
}
const AWAY_AFTER = 45 * 60000;
function sesTime(s) {
const t = sessionAllSets(s.id)
.map(x => Date.parse(x.ts))
.filter(v => v > 0)
.sort((a, b) => a - b);
let ms = 0;
for (let i = 1; i < t.length; i++) if (t[i] - t[i - 1] <= AWAY_AFTER) ms += t[i] - t[i - 1];
if (t.length) ms = Math.max(60000, ms); // one set: a minute
const a = t.length ? new Date(t[0]).toISOString() : s.startTs;
return { ms, a, b: t.length ? new Date(t[t.length - 1]).toISOString() : a };
}
const sesMins = s => Math.max(1, Math.round(sesTime(s).ms / 60000));
ACT.pickDay = () =>
openSheet(
"Which workout?",
"",
DAY_KEYS.map(
k =>
'<button class="opt" data-a="preview" data-day="' +
k +
'"><div class="m"><b>' +
esc(DAYS[k].name) +
"</b><span>" +
esc(DAYS[k].sub) +
"</span></div>" +
ICON.chevRow +
"</button>"
).join("")
);
const EQ_NAME = {
bb: "Barbell",
bw: "Body weight",
cable: "Cable",
db: "Dumbbells",
machine: "Machine",
plate: "Plate-loaded machine",
smith: "Smith machine",
};
const SHORT_NAMES = [
[/\bone[- ]arm\b/i, "1-arm"],
[/\bsingle[- ]arm\b/i, "1-arm"],
[/\bsingle[- ]leg\b/i, "1-leg"],
[/\b(?:overhead|shoulder) press\b/i, "OHP"],
[/\bromanian deadlift\b/i, "RDL"],
[/\bbulgarian split squat\b/i, "BSS"],
[/\bdumbbell\b/i, "DB"],
[/\bbarbell\b/i, "BB"],
[/\bextension\b/i, "ext."],
[/\bchest-supported\b/i, "CS"],
[/\bstanding\s+/i, ""],
[/\bseated\s+/i, ""],
];
function shortName(n, max) {
n = String(n || "");
max = max || 18;
if (n.length <= max) return n;
for (const [re, to] of SHORT_NAMES) {
if (n.length <= max) break;
n = n
.replace(re, to)
.replace(/\s{2,}/g, " ")
.trim();
}
return n.charAt(0).toUpperCase() + n.slice(1);
}
const setText = (z, bw) => (bw ? (z.reps || 0) + "R" : fmtKg(z.kg || 0) + " kg × " + (z.reps || 0) + "R");
const exerciseKind = (s, i) => {
const dk = s.dayKey || "";
if (dk.startsWith("chest")) return "chest";
if (dk.startsWith("back")) return "back";
if (dk.startsWith("legs")) return "legs";
const it = s.items[Math.max(0, Math.min(s.items.length - 1, i))],
m = it ? tagsOf(it.ex)[0] : "Chest";
return ["Quads", "Hamstrings", "Glutes", "Calves", "Adductors", "Abductors"].includes(m)
? "legs"
: ["Chest", "Biceps", "Triceps", "Abs", "Obliques"].includes(m)
? "chest"
: "back";
};
const bodyMaskSrc = (v, m) => "pictures/body/mask-" + v + "-" + m.toLowerCase().replace(/ /g, "") + ".png"; // one mask per muscle and side
const BODY_VIEWS = {
front: [
"Chest",
"Traps",
"Front Delts",
"Side Delts",
"Biceps",
"Forearms",
"Neck",
"Abs",
"Obliques",
"Glutes",
"Quads",
"Adductors",
"Calves",
],
back: [
"Upper Back",
"Lats",
"Traps",
"Side Delts",
"Rear Delts",
"Triceps",
"Forearms",
"Neck",
"Lower Back",
"Glutes",
"Hamstrings",
"Adductors",
"Calves",
],
};
function weekStartDate(d) {
const mon = homeSettings().wkStart === "mon";
return addDays(d, -((dow(d) + (mon ? 6 : 0)) % 7));
}
function pictureKindOf(k) {
if (!k || !DAYS[k]) return "rest";
const c = DAYS[k].cool || "";
if (c === "back" || c === "chest" || c === "legs") return c;
const w = {};
planFor(k).forEach(it =>
tagsOf(it.ex).forEach((m, i) => {
w[m] = (w[m] || 0) + (it.sets || 3) * (i ? 0.5 : 1);
})
);
const sum = ms => ms.reduce((a, m) => a + (w[m] || 0), 0);
const L = sum(["Quads", "Hamstrings", "Glutes", "Adductors", "Calves"]),
B = sum(["Lats", "Upper Back", "Rear Delts", "Traps", "Lower Back"]),
C = sum(["Chest", "Biceps", "Triceps", "Front Delts"]);
return L >= B && L >= C ? "legs" : B >= C ? "back" : "chest";
}
function dayPictureName(k) {
const kind = pictureKindOf(k);
if (kind === "rest") return "rest";
let key = kind;
if (kind === "legs") {
const f = planFor(k)
.map(it => tagsOf(it.ex)[0])
.find(m => ["Quads", "Hamstrings", "Glutes"].includes(m));
key = k === "legsA" || k === "legsB" ? k : f === "Hamstrings" || f === "Glutes" ? "legsB" : "legsA";
}
const abs = planFor(k).some(it => ["Abs", "Obliques"].includes(tagsOf(it.ex)[0]));
return key + (abs && (key === "chest" || key === "legsA") ? "-abs" : "");
}
const dayPictureSrc = k => "pictures/workout-cards/" + dayPictureName(k) + ".webp";
const CALENDAR_ICON =
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.7" y="4.9" width="16.6" height="15.2" rx="3"/><path d="M3.7 9.6h16.6M8 3.2v3.2M16 3.2v3.2"/><g fill="currentColor" stroke="none"><circle cx="8.2" cy="13.2" r="1"/><circle cx="12" cy="13.2" r="1"/><circle cx="15.8" cy="13.2" r="1"/><circle cx="8.2" cy="16.6" r="1"/><circle cx="12" cy="16.6" r="1"/></g></svg>';
const ADD_ICON =
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 4.8v14.4M4.8 12h14.4"/></svg>';
const dayPictures = [];
let dayPicturesWarm = 0;
function warmDayPictures() {
if (dayPicturesWarm++) return;
["back", "chest", "chest-abs", "legsA", "legsA-abs", "legsB"].forEach(n => {
const im = new Image();
im.src = "pictures/workout-cards/" + n + ".webp";
dayPictures.push(im);
if (im.decode) im.decode().catch(() => {});
});
}
setTimeout(warmDayPictures, 900);
setTimeout(() => {
["front", "back"].forEach(v =>
["dark.webp", "lit.webp"]
.map(x => "pictures/body/" + v + "-" + x)
.concat(BODY_VIEWS[v].map(m => bodyMaskSrc(v, m)))
.forEach(u => {
const im = new Image();
im.src = u;
dayPictures.push(im);
})
);
}, 2500);
const OPEN_CARD_HEIGHT = 330,
CARD_PEEK = 54,
LAST_CARD_HEIGHT = 104,
CARD_GAP = 12;
let openDayCard = 0,
walletKey = "",
dayCardTimer = 0,
ignoreTapsUntil = 0,
walletFolded = false,
lastCardTap = { t: 0, i: -1 },
pendingCardTap = 0;
document.addEventListener(
"click",
e => {
const b = e.target.closest && e.target.closest('[data-a="tab"]');
if (b && b.dataset.tab !== "workout") {
walletFolded = false;
openDayCard = 0;
duskPlayed = false;
}
},
true
);
document.addEventListener(
"click",
e => {
if (ignoreTapsUntil && Date.now() - ignoreTapsUntil < 450) {
e.stopPropagation();
e.preventDefault();
}
},
true
);
function walletDays() {
const d = today(),
act = activeSession();
const s0 = d,
out = []; // today is always the first card and says Today, even after a workout today
const Q = brainQueue(d, 7); // a missed day moves the plan along (T38)
for (let i = 0; i < 7; i++) {
const x = addDays(s0, i),
k = Q ? Q[i] : dayKeyFor(x);
const when = x === d ? "Today" : x === addDays(d, 1) ? "Tomorrow" : WEEKDAYS[dow(x)];
if (i === 0 && act) {
const ak = act.dayKey && DAYS[act.dayKey] ? act.dayKey : null;
out.push({ x, k: ak, kind: ak ? pictureKindOf(ak) : "rest", when, title: act.name, eb: "In progress", live: 1 });
if (ak === k) continue;
} // a workout from another day in progress no longer hides today's card
out.push({ x, k, kind: pictureKindOf(k), when, title: k ? DAYS[k].name : "Rest day", eb: when });
}
return out;
}
let duskPlayed = false; // once per visit of the tab, not at every redraw
const REST_STARS = [
[31, 22, 1.5],
[46, 13, 1],
[57, 38, 1],
[66, 20, 1],
[40, 78, 1],
[58, 104, 1.5],
[50, 150, 1],
[93, 172, 1],
[68, 178, 1],
];
const restSkyHtml = () =>
'<div class="w7-stars">' +
REST_STARS.map(q => '<i style="left:' + q[0] + "%;top:" + q[1] + "px;width:" + q[2] + "px;height:" + q[2] + 'px"></i>').join("") +
'</div><div class="w7-night"><i class="w7-dawn"></i><i class="w7-sun"></i><div class="w7-moon n6-on">' +
moonSvg(28, 0.45, false) +
'</div><i class="w7-land"></i></div>';
function dayCardHtml(c, i) {
let btn;
const pl = '<i class="w7-pl">' + ICON.play + "</i>";
if (c.live) btn = '<button class="w7-go press" data-a="w7start" data-live="1">' + pl + "Resume</button>";
else if (c.k) btn = '<button class="w7-go press" data-a="w7start" data-day="' + c.k + '">' + pl + "Start</button>";
else
btn =
'<button class="w7-go w7-soft press" data-a="w7start" data-empty="1"><i class="w7-pl">' + ICON.plus + "</i>Empty workout</button>";
const art = c.k
? '<div class="w7-glow"></div><img class="w7-art' +
(dayPictureName(c.k).startsWith("legs") ? " w7-artl" : "") +
'" alt="" decoding="' +
(i === openDayCard ? "sync" : "async") +
'" src="' +
dayPictureSrc(c.k) +
'">'
: restSkyHtml();
return (
'<div class="w7-c w7-' +
c.kind +
'" data-i="' +
i +
'" data-a="w7tap"' +
(c.k ? ' data-day="' + c.k + '"' : "") +
' role="button" tabindex="0" aria-label="' +
esc(c.title + ", " + c.when) +
'">' +
art +
'<div class="w7-fade"></div>' +
'<div class="w7-top"><span class="w7-name">' +
esc(c.title) +
'</span><span class="w7-eb">' +
esc(c.eb) +
'</span><span class="w7-when">' +
esc(c.when) +
"</span></div>" +
(c.k ? "" : '<span class="w7-sub">Recovery is part of the plan</span>') +
'<b class="w7-t">' +
esc(c.title).replace(" + ", " +<br>") +
'</b><div class="w7-btns">' +
btn +
"</div></div>"
);
}
function workoutTabHtml() {
const days = walletDays(),
key = days[0].x + days.map(c => c.k || "r").join("");
if (key !== walletKey) {
walletKey = key;
openDayCard = 0;
}
let h =
'<div class="n4-dhead"><h1 class="n4-lt">Workout</h1><div class="w7-hb"><button class="w5-ib press" data-a="n4cal" aria-label="Calendar">' +
CALENDAR_ICON +
'</button><button class="w5-ib press" data-a="w7plus" aria-label="New">' +
ADD_ICON +
"</button></div></div>";
const pos = walletPositions(days.length);
const dusk = days[openDayCard].kind === "rest" && !walletFolded && !duskPlayed ? openDayCard : -1;
duskPlayed = true;
h +=
'<div class="w7-amb" id="w7amb">' +
["back", "chest", "legs", "rest"]
.map(k => '<i data-k="' + k + '" class="w7-' + k + (k === days[openDayCard].kind ? " on" : "") + '"></i>')
.join("") +
"</div>";
warmDayPictures();
h +=
'<div class="w7-wal" id="w7wal" style="height:' +
pos.h +
'px">' +
days
.map((c, i) =>
dayCardHtml(c, i).replace(
'class="w7-c ',
'style="transform:translateY(' +
pos.t[i] +
"px);height:" +
pos.hh[i] +
"px;z-index:" +
(i + 1) +
'" class="w7-c ' +
(i === openDayCard && !walletFolded ? "w7-open " : "") +
(i === dusk ? "w7-dusk " : "") +
(i === days.length - 1 ? "w7-last " : "")
)
)
.join("") +
"</div>";
return '<div class="n4 w7x">' + h + "</div>";
}
function walletPositions(n) {
const t = [],
hh = [];
let y = 0;
for (let i = 0; i < n; i++) {
t.push(y);
const open = i === openDayCard && !walletFolded;
hh.push(open ? OPEN_CARD_HEIGHT : i === n - 1 ? LAST_CARD_HEIGHT : Math.min(OPEN_CARD_HEIGHT, CARD_PEEK * (n - 1 - i) + 60));
y += open ? OPEN_CARD_HEIGHT + CARD_GAP : CARD_PEEK;
}
const last = n - 1;
return { t, hh, h: t[last] + hh[last] };
}
function layWallet() {
const w = document.getElementById("w7wal");
if (!w) return;
const cs = [...w.querySelectorAll(".w7-c")],
p = walletPositions(cs.length);
w.classList.add("w7-anim");
cs.forEach((c, i) => {
c.style.transform = "translateY(" + p.t[i] + "px)";
c.style.height = p.hh[i] + "px";
c.classList.toggle("w7-open", i === openDayCard && !walletFolded);
c.classList.toggle("w7-dusk", i === openDayCard && !walletFolded && c.classList.contains("w7-rest"));
});
w.classList.toggle("w7-folded", walletFolded);
w.style.height = p.h + "px";
const a = document.getElementById("w7amb");
if (a) {
const k = cs[openDayCard].className.match(/w7-(back|chest|legs|rest)/);
a.querySelectorAll("i").forEach(x => x.classList.toggle("on", x.dataset.k === (k ? k[1] : "rest")));
}
setTimeout(colorTheDay, 480);
const m = $("#main"),
r = w.getBoundingClientRect(),
top = r.top + p.t[openDayCard],
over = top + OPEN_CARD_HEIGHT - (innerHeight - 110);
if (m && !walletFolded && (top < 90 || over > 0)) m.scrollTo({ top: m.scrollTop + (top < 90 ? top - 100 : over), behavior: "smooth" });
}
ACT.w7tap = el => {
const i = +el.dataset.i,
now = Date.now();
if (now - lastCardTap.t < 380 && lastCardTap.i === i) {
clearTimeout(pendingCardTap);
lastCardTap = { t: 0, i: -1 };
ignoreTapsUntil = now;
if (!walletFolded) {
haptic();
walletFolded = true;
dayCardTimer = now;
layWallet();
}
return;
}
lastCardTap = { t: now, i };
if (walletFolded) {
haptic();
walletFolded = false;
openDayCard = i;
dayCardTimer = now;
layWallet();
return;
}
if (i === openDayCard && now - dayCardTimer < 420) return;
if (i === openDayCard) {
if (!el.dataset.day) return;
clearTimeout(pendingCardTap);
ignoreTapsUntil = now;
lastCardTap = { t: 0, i: -1 };
ACT.preview(el);
return;
}
haptic();
openDayCard = i;
dayCardTimer = now;
layWallet();
};
ACT.w7start = el => {
if (Date.now() - dayCardTimer < 420) return ACT.w7tap(el.closest(".w7-c")); // the second tap of a double tap
if (walletFolded) return;
dayCardTimer = ignoreTapsUntil = Date.now();
if (el.dataset.live) return ACT.resume();
if (el.dataset.empty) return ACT.emptyWorkout();
ACT.w5go(el);
};
const plusSheetRow = (icon, title, sub, act, extra) =>
'<button class="w7s-r press" data-a="' +
act +
'"' +
(extra || "") +
'><i class="w7s-i">' +
icon +
'</i><span class="w7s-m"><b>' +
title +
"</b>" +
(sub ? "<span>" + sub + "</span>" : "") +
"</span>" +
ICON.chevCard +
"</button>";
ACT.w7plus = () => {
const c = walletDays()[openDayCard],
dk = c && !c.live && c.k && DAYS[c.k] && !walletFolded ? c.k : null;
openSheet(
"New",
"",
'<div class="w7s-g">' +
plusSheetRow(ICON.dumbbell, "New workout", "Start empty", "emptyWorkout") +
(dk ? plusSheetRow(ICON.addExercise, "Add exercise", "Goes into " + esc(DAYS[dk].name), "addExDay", ' data-day="' + dk + '"') : "") +
plusSheetRow(ICON.list, "Exercises", "Everything you trained", "w7exlist") +
plusSheetRow(ICON.calendar, "Train another day", "Pick any day of your plan", "pickDay") +
"</div>",
{ ios: true }
);
};
ACT.w7exlist = () => {
closeSheet();
openPage({ kind: "n4ex" });
};
document.addEventListener("keydown", e => {
if ((e.key === "Enter" || e.key === " ") && e.target.classList && e.target.classList.contains("w7-c")) {
e.preventDefault();
ACT.w7tap(e.target);
}
});
ACT.w5go = el => {
if (activeSession()) return ACT.resume();
const dk = el.dataset.day;
if (!dk || !DAYS[dk]) return;
if (document.querySelector(".w8-cd")) return;
haptic();
try {
unlockAudio();
ensureAudio();
} catch (_) {}
const R = 112,
C = 2 * Math.PI * R,
GAP = 0,
LR = (C * (360 - GAP)) / 360;
const ringD = top => (top ? "M130 18A112 112 0 1 1 130 242A112 112 0 1 1 130 18" : "M130 242A112 112 0 1 1 130 18A112 112 0 1 1 130 242");
const ov = document.createElement("div");
ov.className = "w8-cd";
ov.innerHTML =
'<div class="w8-mid"><svg class="w8-ring" viewBox="0 0 260 260" aria-hidden="true">' +
'<circle class="w8-trk" cx="130" cy="130" r="' +
R +
'"/>' +
'<path class="w8-rdy" d="' +
ringD(false) +
'" stroke-dasharray="0 ' +
C.toFixed(1) +
'" transform="rotate(' +
GAP / 2 +
' 130 130)"/>' +
'<path class="w8-arc" d="' +
ringD(true) +
'" stroke-dasharray="' +
C.toFixed(1) +
" " +
C.toFixed(1) +
'"/></svg>' +
'<b class="w8-txt w8-ready">Ready</b><b class="w8-txt w8-num" aria-live="polite"></b></div>' +
'<div class="w8-name">' +
esc(DAYS[dk].name) +
"<span>First: warm-up, 4 moves</span></div>";
ov.addEventListener(
"click",
e => {
e.stopPropagation();
e.preventDefault();
},
true
);
ov.addEventListener(
"dblclick",
e => {
e.stopPropagation();
e.preventDefault();
},
true
);
document.body.appendChild(ov);
const rdy = ov.querySelector(".w8-rdy"),
arc = ov.querySelector(".w8-arc"),
num = ov.querySelector(".w8-num"),
rt = ov.querySelector(".w8-ready");
const T_READY = 1400,
T_CD = 3000,
t0 = performance.now();
let shown = 0,
done = false;
const FREEZE = /[?&]dev\b/.test(location.search) ? +(new URLSearchParams(location.search).get("cdt") || 0) : 0; // test only: hold one moment
const go = () => {
if (done) return;
done = true;
countdownTone(true);
ov.classList.add("w8-out");
setTimeout(() => ov.remove(), 380);
ACT.start({ dataset: { day: dk } });
};
const setNum = n => {
if (n === shown) return;
shown = n;
num.classList.remove("w8-in");
void num.offsetWidth;
num.textContent = String(n);
num.classList.add("w8-in");
haptic();
if (!FREEZE) countdownTone(false);
};
requestAnimationFrame(() => {
ov.classList.add("w8-on");
});
const frame = now => {
if (!ov.isConnected || done) return;
const t = FREEZE || now - t0;
if (t < T_READY) {
const p = Math.min(1, t / 520),
e = 1 - Math.pow(1 - p, 3); // the ring draws in, clockwise from the bottom
rdy.setAttribute("stroke-dasharray", (LR * e).toFixed(1) + " " + C.toFixed(1));
rdy.style.opacity = LR * e < 2 ? "0" : "";
rt.classList.toggle("w8-in", t > 240);
rt.classList.toggle("w8-gone", t > T_READY - 150);
} else {
ov.classList.add("w8-run");
const q = Math.min(1, (t - T_READY) / T_CD);
arc.setAttribute("stroke-dasharray", (C * (1 - q)).toFixed(1) + " " + C.toFixed(1)); // the ring runs down toward the top
arc.style.opacity = C * (1 - q) < 26 ? String(Math.max(0, (C * (1 - q)) / 26)) : ""; // no dot left on the ring at the end
if (q < 1) setNum(Math.max(1, 3 - Math.floor((t - T_READY) / 1000)));
if (q >= 1 && !FREEZE) return setTimeout(go, 120);
}
if (FREEZE) return;
requestAnimationFrame(frame);
};
requestAnimationFrame(frame);
};
ACT.resume = () => {
const m = $("#mini"),
from = !PAGE && !reducedMotion() ? rectOf(m) : null; // the workout grows out of the small bar
if (from) $("#page").classList.add("vup");
closeSheet();
closeDialog();
pageStack = [];
PAGE = { kind: "log" };
openExercise = null;
renderPage();
if (from && PAGE) growFromMini(from, m);
};
ACT.start = el => {
if (activeSession()) return ACT.resume();
const dk = el.dataset.day,
d = today();
addEvent("session.started", { v2: 1, dayKey: dk, name: dayFull(dk), items: itemsForDay(dk, d) });
haptic();
closeSheet();
pageStack = [];
PAGE = { kind: "log" };
openExercise = -1;
$("#page").scrollTop = 0;
renderPage();
};
ACT.emptyWorkout = () => {
if (activeSession()) return ACT.resume();
addEvent("session.started", { v2: 1, dayKey: null, name: "Empty Workout", items: [] });
closeSheet();
pageStack = [];
PAGE = { kind: "log" };
openExercise = 0;
renderPage();
ACT.addEx();
};
function dayPreviewHtml(dk) {
const d = today(),
items = itemsForDay(dk, d),
lab = ssLabels(items),
wk = programWeek(d),
kind = kindOfDayKey(dk) || "chest",
C = WORK;
const mus = {};
let sets = 0;
items.forEach(it => {
const m = tagsOf(it.ex)[0];
mus[m] = (mus[m] || 0) + it.n;
sets += it.n;
});
const mins = 10 + Math.round(items.reduce((a, it) => a + it.n * (((getEx(it.ex) || {}).rest || 90) + 45), 0) / 60) + 5;
const act = activeSession(),
mine = act && act.dayKey === dk,
art = dayPictureSrc(dk);
const wd = new Date().toLocaleDateString("en-US", { weekday: "long" });
let h = '<div class="dp" style="--d1:' + C[0] + ";--d2:" + C[1] + ";--d3:" + C[2] + '">';
h +=
'<div class="dp-nav"><button class="gl8 sm" data-a="pageBack" aria-label="Back">' +
ICON.back +
'</button><button class="gl8 sm" data-a="prevMenu" data-day="' +
dk +
'" aria-label="Options">' +
ICON.dots +
"</button></div>";
h +=
'<div class="dp-hd">' +
(art ? '<img class="dp-art' + (kind === "legs" ? " l" : "") + '" alt="" src="' + art + '" decoding="sync">' : "") +
'<span class="dp-ey">' +
(mine ? "In progress" : (brainQueue(d, 1)[0] === dk ? "Today, week " : "Week ") + wk) +
"</span><h1>" +
esc(DAYS[dk].name).replace(/ (\S+ \S)$/, ' <span class="nw">$1</span>') +
"</h1></div>";
h +=
'<div class="dp-grid"><div><span>Exercises</span><b>' +
items.length +
"</b></div><div><span>Sets</span><b>" +
sets +
"</b></div><div><span>Time</span><b>" +
mins +
"<small>MIN</small></b></div></div>";
const ms = Object.keys(mus).sort((a, b) => mus[b] - mus[a]);
h +=
'<div class="dp-mus">' +
ms.map(m => '<button class="dp-m" data-a="muscle" data-m="' + esc(m) + '"><b>' + esc(m) + "</b></button>").join("") +
"</div>";
h +=
'<div class="dp-eh"><h2>Today\'s plan</h2><button class="gl8 sm" data-a="addExDay" data-day="' +
dk +
'" aria-label="Add exercise">' +
ICON.plus +
"</button></div>";
h +=
'<div class="dp-list"><div class="dp-r ph"><span class="dp-n w">W</span><span class="dp-t"><b>Warm-up</b><span>4 moves</span></span><span class="dp-v">5 min</span></div>';
let n = 0;
items.forEach((it, i) => {
const ex = exFor(it);
if (!ex) return;
const r = it.rr && it.rr[0] ? it.rr[0] : ex.r,
rr = r[0] === r[1] ? String(r[0]) : r[0] + "-" + r[1];
const tag = lab[i] || String(++n);
if (lab[i]) n++;
const ssTop = lab[i] && /1$/.test(lab[i]),
ssEnd = lab[i] && !/1$/.test(lab[i]);
h +=
'<button class="dp-r' +
(ssTop ? " ss1" : ssEnd ? " ss2" : "") +
'" data-a="exOpts" data-i="' +
i +
'" data-day="' +
dk +
'"><span class="dp-n">' +
tag +
'</span><span class="dp-t"><b>' +
esc(shortName(ex.n, 30)) +
"</b><span>" +
esc(tagsOf(it.ex).slice(0, 2).join(", ")) +
"</span></span>" +
'<span class="dp-v">' +
it.n +
(it.n === 1 ? " set" : " sets") +
"</span></button>"; // sets only, no rep range
});
h += "</div>";
h +=
'<div class="dp-go">' +
(act
? mine
? '<button class="dp-btn" data-a="resume">Resume workout</button>'
: '<button class="dp-btn soft" data-a="resume">Resume ' + esc(act.name) + "</button>"
: '<button class="dp-btn" data-a="start" data-day="' + dk + '">Start workout</button>') +
"</div></div>";
return dyeCard(h, PAGE);
}
ACT.addExDay = el => {
pendingPick = { kind: "add", i: null, day: el.dataset.day };
openSheet("Add Exercise", "Adds it to " + DAYS[el.dataset.day].name, pickerHtml("picked"), {
tall: true,
ios: true,
right: NEW_EXERCISE_BUTTON,
});
};
ACT.prevMenu = el => {
const dk = el.dataset.day;
openSheet(
DAYS[dk].name,
DAYS[dk].sub || "",
(activeSession() ? "" : optRow(ICON.dumbbellLine, "Start workout", "", "start", ' data-day="' + dk + '"')) +
optRow(ICON.plus, "Add exercise", "Adds it to this workout from now on", "addExDay", ' data-day="' + dk + '"') +
(S.program[dk]
? optRow(ICON.rotate, "Reset to original plan", "Undo your swaps and changes", "resetDay", ' data-day="' + dk + '"', "red")
: "")
);
};
ACT.resetDay = el => {
if (el.dataset.sure !== "1") {
el.dataset.sure = "1";
$("b", el).textContent = "Tap again to reset";
return;
}
addEvent("program.upserted", { dayKey: el.dataset.day, reset: true });
closeSheet();
toast("Back to the original plan");
renderPage();
};
ACT.preview = el => {
if (!el.dataset.day) return;
openPage({ kind: "preview", dayKey: el.dataset.day });
};
const heroPicture = id => (FOCUS[id] ? "pictures/exercises/" + id + ".webp" : exThumbSrc(id));
const rirText = v => (v == null ? "" : v <= 0 ? "F" : v >= 6 ? "6+" : String(v));
const rirClass = v => (v == null ? "" : v <= 1 ? "rr" : v <= 4 ? "ry" : "rg");
function smallRing(sz, w, fr) {
const r = (sz - w) / 2,
L = 2 * Math.PI * r,
c = sz / 2;
return (
'<svg viewBox="0 0 ' +
sz +
" " +
sz +
'"><circle cx="' +
c +
'" cy="' +
c +
'" r="' +
r +
'" fill="none" stroke="' +
"var(--work-track)" +
'" stroke-width="' +
w +
'"/>' +
'<circle class="iw-arc" cx="' +
c +
'" cy="' +
c +
'" r="' +
r +
'" fill="none" stroke="' +
"var(--work)" +
'" stroke-width="' +
w +
'" stroke-linecap="round" stroke-dasharray="' +
L.toFixed(2) +
'" stroke-dashoffset="' +
(L * (1 - Math.max(0, Math.min(1, fr)))).toFixed(2) +
'" transform="rotate(-90 ' +
c +
" " +
c +
')"/></svg>'
);
}
function exerciseScore(s) {
const plan = s.items.reduce((a, it) => a + (it.n || 0), 0),
done = sessionSets(s.id).length;
return plan ? Math.min(1, done / plan) : 0;
}
let lastSetTap = { k: null, t: 0 },
flipDirection = 0;
function currentSet(s, i) {
const it = s.items[i],
R = rowsFor(s, i);
if (!R) return null;
for (let k = 0; k < R.rows.length; k++) {
const pl = plannedDrops[s.id + ":" + i + ":" + k];
if (R.logged[k] && pl && pl.length) return { k, d: loggedDrops(s, i, k).length };
}
for (let k = 0; k < R.rows.length; k++) if (!R.logged[k]) return { k, d: -1 };
return null;
}
function loggedDrops(s, i, k) {
const it = s.items[i],
w = warmLogged(s, it.ex),
out = [];
Object.keys(w).forEach(x => {
const n = +x;
if (n >= 100 && Math.floor((n - 100) / 10) === k) out.push(w[x]);
});
return out.sort((a, b) => a.idx - b.idx);
}
function bestMark(s, i, R) {
const h = brainHist(s.items[i].ex, s.id),
last = h[h.length - 1];
if (!last) return null; // real workouts only, like the brain
for (let k = 0; k < R.rows.length; k++) {
const r = R.rows[k],
p = last.sets[k];
if (!p || R.logged[k]) continue;
if (r.kg != null && p.kg != null && r.kg > p.kg)
return { k, f: "kg", why: "More weight than last time (" + fmtKg(p.kg) + " kg). This is the one that matters." };
if (r.reps != null && r.reps > p.reps && (r.kg == null || r.kg >= (p.kg || 0)))
return {
k,
f: "reps",
why: "Beat last time: " + p.reps + " reps" + (p.kg ? " at " + fmtKg(p.kg) + " kg" : "") + ". This is the one that matters.",
};
}
return null;
}
function exerciseHtml(s, i) {
const it = s.items[i],
R = rowsFor(s, i);
if (!R) return "";
planDropsFromBrain(s, i, R);
const ex = R.ex,
bw = ex.eq === "bw",
lab = ssLabels(s.items)[i],
rirOn = setOn("rirTrack"),
cur = currentSet(s, i),
ast = bestMark(s, i, R);
const wk = s.id + ":" + i,
warm = !!warmTicks[wk],
wsets = !bw && R.rows[0] && R.rows[0].kg ? warmupSets(ex, R.rows[0].kg) : [],
wl = warmLogged(s, it.ex);
const hasWarm = !!wsets.length && i < 3,
lt = lastWorkoutOf(it.ex),
best =
lt &&
heaviestSet(
lt.sets.map(z => ({ kg: z.kg || 0, reps: z.reps || 0 })),
bw
);
let h =
'<div class="iw-mc"><img src="' +
heroPicture(it.ex) +
'" alt="" loading="eager" decoding="sync" fetchpriority="high" onerror="this.onerror=null;this.src=\'' +
exThumbSrc(it.ex) +
'\'"><div class="tx"><button class="no" data-a="iwList">' +
(lab ? "<b>" + lab + "</b>Superset" : i + 1 + " of " + s.items.length) +
'</button><button class="nm" data-a="infoSheet" data-ex="' +
it.ex +
'" aria-label="Info: ' +
esc(ex.n) +
'"><h2>' +
esc(ex.n) +
"</h2></button>" +
(best
? '<span class="ps">Last time</span><b class="lt">' +
(bw ? "" : fmtKg(best.kg) + "<small>kg</small> × ") +
best.reps +
(bw ? "<small>reps</small>" : "") +
"</b>"
: '<span class="ps">First time</span><b class="lt">' + it.n + " set" + (it.n === 1 ? "" : "s") + "</b>") +
"</div></div>" +
chipRow(s, i, it);
h += '<section class="iw-page" aria-label="Sets"><div class="iw-list">';
if (hasWarm)
h +=
'<button class="iw-wu' +
(warm ? " on" : "") +
'" data-a="warm" data-i="' +
i +
'" aria-pressed="' +
warm +
'">' +
ICON.flame +
"Warm-up" +
ICON.chevRow +
"</button>";
if (warm)
wsets.forEach((w, k) => {
const st = wl[k];
h +=
'<div class="iw-row warm' +
(st ? " iwd" : "") +
(k ? " sep" : "") +
'"><span class="no">W</span><span class="fd ro"><span class="nv">' +
fmtKg(w[0]) +
'</span><small>kg</small></span><span class="x">×</span><span class="fd ro"><span class="nv">' +
w[1] +
"</span></span>" +
'<button class="ck" data-a="warmTick" data-i="' +
i +
'" data-k="' +
k +
'" data-kg="' +
w[0] +
'" data-r="' +
w[1] +
'"><span>' +
ICON.tick +
"</span></button></div>";
});
if (warm && wsets.length) h += '<div class="iw-wsep"><span>Work sets</span></div>';
R.rows.forEach((r, k) => {
const st = R.logged[k],
dk = s.id + ":" + i + ":" + k,
dr = typedSets[dk] || {},
pr = pendingRir[dk],
rirShow = st ? (st.rir != null ? st.rir : r.rir) : pr !== undefined ? pr : r.rir;
const isCur = cur && cur.k === k && cur.d < 0,
A = f => (ast && ast.k === k && ast.f === f ? '<i class="ast" data-a="iwWhy" data-w="' + esc(ast.why) + '">*</i>' : "");
const kgV = st ? fmtKg(st.kg) : dr.kg != null && dr.kg !== "" ? dr.kg : r.kg != null ? fmtKg(r.kg) : "",
kgPh = !(st || (dr.kg != null && dr.kg !== ""));
const rpV = st
? st.reps + (st.p ? "+" + st.p : "")
: dr.reps != null && dr.reps !== ""
? dr.reps + (dr.p ? "+" + dr.p : "")
: String(r.reps != null ? r.reps : r.lo),
rpPh = !(st || (dr.reps != null && dr.reps !== ""));
h +=
'<div class="tr iw-row' +
(st ? " iwd done" : "") +
(isCur ? " cur" : "") +
(k ? " sep" : "") +
'" data-i="' +
i +
'" data-k="' +
k +
'"><span class="no">' +
(k + 1) +
"</span>" +
(bw
? '<span class="fd ro"><span class="nv">BW</span></span>'
: '<button class="cellb fd' +
(kgPh ? " ph" : "") +
'" data-a="kpOpen" data-i="' +
i +
'" data-k="' +
k +
'" data-f="kg"><span class="nv">' +
esc(String(kgV)) +
A("kg") +
"</span><small>kg</small></button>") +
'<span class="x">×</span><button class="cellb fd' +
(rpPh ? " ph" : "") +
'" data-a="kpOpen" data-i="' +
i +
'" data-k="' +
k +
'" data-f="reps"><span class="nv">' +
esc(String(rpV)) +
A("reps") +
"</span>" +
(rirOn && rirShow != null ? '<span class="rir ' + rirClass(rirShow) + '">' + rirText(rirShow) + "</span>" : "") +
"</button>" +
'<button class="ck" data-a="tick" data-i="' +
i +
'" data-k="' +
k +
'" aria-label="' +
(st ? "Logged" : "Log set " + (k + 1)) +
'"><span>' +
ICON.tick +
"</span></button></div>";
{
const nt = st ? st.note : dr.note;
if (nt) h += '<div class="iw-note" data-a="kpOpen" data-i="' + i + '" data-k="' + k + '" data-f="reps">' + esc(nt) + "</div>";
}
const dl = loggedDrops(s, i, k),
pl = plannedDrops[dk] || [];
dl.concat(pl.map(x => Object.assign({ plan: 1 }, x))).forEach((x, d) => {
const done = !x.plan,
on = !done && st && d === dl.length,
key = "dr:" + dk + ":" + (d - dl.length);
const kv = done
? fmtKg(x.kg)
: padValues[key + ":kg"] != null && padValues[key + ":kg"] !== ""
? padValues[key + ":kg"]
: fmtKg(x.kg),
rv = done ? x.reps : padValues[key + ":r"] != null && padValues[key + ":r"] !== "" ? padValues[key + ":r"] : x.reps;
h +=
'<div class="iw-row drop' +
(done ? " iwd" : "") +
(on ? " cur" : "") +
'" data-i="' +
i +
'" data-k="' +
k +
'"><span class="lk"></span><span class="dk"></span>' +
(done
? '<span class="fd ro"><span class="nv">' +
kv +
'</span><small>kg</small></span><span class="x">×</span><span class="fd ro"><span class="nv">' +
rv +
'</span><span class="rir rr">F</span></span>'
: '<button class="gfield fd" data-a="gpOpen" data-k="' +
key +
':kg" data-unit="" data-label="Drop set kg" data-step="2.5" data-ph="' +
fmtKg(x.kg) +
'"><span class="gv nv">' +
esc(String(kv)) +
'</span><small>kg</small></button><span class="x">×</span>' +
'<button class="gfield fd" data-a="gpOpen" data-k="' +
key +
':r" data-int="1" data-unit="" data-label="Drop set reps" data-ph="' +
x.reps +
'"><span class="gv nv">' +
esc(String(rv)) +
'</span><span class="rir rr">F</span></button>') +
'<button class="ck" data-a="iwDropTick" data-i="' +
i +
'" data-k="' +
k +
'" data-d="' +
d +
'" aria-label="' +
(done ? "Logged drop set" : "Log drop set") +
'"><span>' +
ICON.tick +
"</span></button></div>";
});
});
h +=
'<div class="iw-foot"><button class="iw-add" data-a="addSet" data-i="' +
i +
'">' +
ICON.plus +
"Add set</button></div></div></section>" +
'<section class="iw-page" aria-label="Strength">' +
strengthHtml(s, it, ex) +
"</section>";
return h;
}
function bindExercisePage() {
document.body.classList.remove("iwhide");
flipDirection = 0;
swipeExercises();
bindStrengthGlide();
}
ACT.iwSkip = () => {
const s = activeSession();
if (!s) return;
closeSheet();
flipExercise(1);
};
(() => {
let last = 0;
document.addEventListener(
"scroll",
e => {
const p = e.target;
if (!p || p.id !== "page" || !PAGE || PAGE.kind !== "log") return;
const y = p.scrollTop,
end = p.scrollHeight - p.clientHeight - y < 6;
if (end || y < 30 || y < last - 6) document.body.classList.remove("iwhide");
else if (y > last + 6) document.body.classList.add("iwhide");
last = y;
},
true
);
})();
ACT.iwWhy = el => {
haptic();
toast(el.dataset.w);
};
const hundredthsClock = ms => {
const t = Math.max(0, ms),
cs = Math.floor(t / 10) % 100,
sec = Math.floor(t / 1000),
h = Math.floor(sec / 3600),
m = Math.floor(sec / 60) % 60;
return (h ? h + ":" + pad2(m) : pad2(m)) + ":" + pad2(sec % 60) + "." + pad2(cs);
};
function workoutHtml() {
const s = activeSession();
openExercise = pickOpenExercise(s);
preloadPictures(s);
const P = pauseOf(s),
sc = exerciseScore(s);
let h = '<div class="iw">';
h +=
'<div class="iw-top"><span class="iw-ring" role="img" aria-label="Training score today ' +
Math.round(sc * 100) +
'">' +
smallRing(44, 9.6, sc) +
"</span>" +
'<button class="iw-mn" data-a="iwMenu" aria-label="More">' +
ICON.menu +
"</button></div>";
const dir = flipDirection;
flipDirection = 0;
h += '<div class="iw-sw' + (dir ? " in" + (dir > 0 ? "r" : "l") : "") + '" id="iwsw">';
if (openExercise === s.items.length || openExercise === -1) h += phaseHtml(s, openExercise === -1 ? "w" : "c");
else h += exerciseHtml(s, openExercise);
h += "</div>";
const endP = openExercise >= s.items.length;
h +=
'<div class="iw-bar v8' +
(P.at ? " paused" : "") +
'" id="iwbar"><button class="iwb" data-a="iwPause" aria-label="' +
(P.at ? "Resume" : "Pause") +
'">' +
(P.at ? ICON.play : ICON.pause) +
"</button>" +
'<div class="tm"><span class="clk"><span id="iwclk">' +
hundredthsClock(elapsed(s)) +
"</span></span></div>" +
'<div class="rt"><button class="iwb sx" data-a="' +
(endP ? "finish" : "iwSkip") +
'" aria-label="' +
(endP ? "Finish workout" : "Skip exercise") +
'">' +
(endP ? ICON.flag : ICON.skip) +
"</button>" +
"</div></div>";
setTimeout(() => {
bindExercisePage();
}, 0);
return h + "</div>";
}
function swipeExercises() {
const w = $(".iw");
if (!w || w.dataset.sw) return;
w.dataset.sw = "1";
let x0 = null,
y0 = 0,
t0 = 0,
lx = 0,
lt = 0,
v = 0,
mv = false,
dead = false;
const sw = () => $("#iwsw"),
W = () => innerWidth;
const edge = dx => {
const s = activeSession();
if (!s) return false;
return (dx > 0 && openExercise <= -1) || (dx < 0 && openExercise >= s.items.length);
};
const put = dx => {
const el = sw();
if (!el) return;
const e = edge(dx) ? dx * 0.28 : dx;
el.style.transition = "none";
el.style.transform = "translate3d(" + e.toFixed(1) + "px,0,0)";
el.style.opacity = String(1 - Math.min(0.35, (Math.abs(e) / W()) * 0.6));
};
w.addEventListener(
"touchstart",
e => {
const t = e.target;
x0 = null;
mv = false;
dead = false;
if (e.touches.length > 1 || openSheetName || setPad || t.closest("#sch,.iw-bar,#iwfix,input,textarea")) return;
x0 = lx = e.touches[0].clientX;
y0 = e.touches[0].clientY;
t0 = lt = Date.now();
v = 0;
},
{ passive: true }
);
w.addEventListener(
"touchmove",
e => {
if (x0 == null || dead) return;
const x = e.touches[0].clientX,
dx = x - x0,
dy = e.touches[0].clientY - y0;
if (!mv) {
if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
dead = true;
return;
}
if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.15) mv = true;
else return;
}
e.preventDefault();
const now = Date.now();
v = (x - lx) / Math.max(1, now - lt);
lx = x;
lt = now;
put(dx);
},
{ passive: false }
);
const end = e => {
if (x0 == null) return;
const dx = (e.changedTouches && e.changedTouches[0] ? e.changedTouches[0].clientX : lx) - x0;
x0 = null;
if (!mv) return;
mv = false;
const el = sw(),
go = !edge(dx) && (Math.abs(dx) > W() * 0.22 || (Math.abs(dx) > 30 && Math.abs(v) > 0.45 && Math.sign(v) === Math.sign(dx)));
if (!el) return;
if (!go) {
el.style.transition = "transform .42s cubic-bezier(.32,.72,0,1),opacity .3s";
el.style.transform = "";
el.style.opacity = "";
return;
}
haptic();
el.style.transition = "transform .2s cubic-bezier(.4,0,1,1),opacity .2s";
el.style.transform = "translate3d(" + (dx < 0 ? -W() : W()) + "px,0,0)";
el.style.opacity = "0";
setTimeout(() => flipExercise(dx < 0 ? 1 : -1), 170);
};
w.addEventListener("touchend", end, { passive: true });
w.addEventListener("touchcancel", end, { passive: true });
}
function flipExercise(dir) {
const s = activeSession();
if (!s) return;
const n = Math.max(-1, Math.min(s.items.length, openExercise + dir));
const el = $("#iwsw");
if (n === openExercise) {
if (el) {
el.style.transition = "transform .35s cubic-bezier(.32,.72,0,1)";
el.style.transform = "";
el.style.opacity = "";
}
return;
}
resumeIfPaused(s);
flipDirection = dir;
$("#page").scrollTop = 0;
ACT.goEx({ dataset: { i: String(n) } });
flipDirection = 0;
}
function moveBarOutside() {
let f = document.getElementById("iwfix");
const pg = document.getElementById("page"),
w = PAGE && PAGE.kind === "log" && pg ? pg.querySelector(".iw") : null;
if (!w) {
if (f) f.remove();
document.body.classList.remove("iwhide");
return;
}
if (!f) {
f = document.createElement("div");
f.id = "iwfix";
document.body.appendChild(f);
}
const bar = pg.querySelector("#iwbar");
if (bar) f.replaceChildren(bar);
}
let preloadedFor = "";
const preloadedPictures = [];
function preloadPictures(s) {
if (!s || preloadedFor === s.id) return;
preloadedFor = s.id;
preloadedPictures.length = 0;
s.items.forEach(it => {
const im = new Image();
im.decoding = "async";
try {
im.fetchPriority = "high";
} catch (_) {}
im.src = heroPicture(it.ex);
preloadedPictures.push(im);
if (im.decode) im.decode().catch(() => {});
});
}
ACT.goEx = el => {
closeSetPad(true);
openExercise = +el.dataset.i;
haptic();
$("#page").scrollTop = 0;
renderPage();
};
const tallThumb = id => thumbFor(id);
const isTicked = r => !!r && (r.classList.contains("iwd") || r.classList.contains("done"));
document.addEventListener(
"click",
e => {
const b = e.target.closest(".ck[data-a]");
if (!b) return;
const was = isTicked(b.closest(".iw-row")),
sel =
'.ck[data-a="' +
b.dataset.a +
'"]' +
["i", "k", "d"]
.filter(x => b.dataset[x] != null)
.map(x => "[data-" + x + '="' + b.dataset[x] + '"]')
.join("");
requestAnimationFrame(() =>
requestAnimationFrame(() => {
const nb = document.querySelector(sel);
if (!nb) return;
const now = isTicked(nb.closest(".iw-row"));
if (now === was) return;
nb.classList.remove("pop", "unpop");
void nb.offsetWidth;
nb.classList.add(now ? "pop" : "unpop");
})
);
},
true
);
function popTick(b) {
if (!b) return;
b.classList.remove("pop");
void b.offsetWidth;
b.classList.add("pop");
}
function pickOpenExercise(s) {
if (openExercise != null && OPEN_EXERCISE_KEY != null && OPEN_EXERCISE_KEY !== s.id) openExercise = null;
if (openExercise == null)
try {
const v = localStorage.getItem(openExerciseFor(s));
if (v != null && +v >= -1 && +v <= s.items.length) openExercise = +v;
} catch (_) {}
let i = openExercise;
if (i == null || i < -1 || i > s.items.length) {
if (!sessionSets(s.id).length && !phaseIsDone(s, "w")) i = -1;
else {
i = s.items.findIndex((_, k) => !exDone(s, k));
if (i < 0) i = s.items.length;
}
}
OPEN_EXERCISE_KEY = s.id;
try {
if (localStorage.getItem(openExerciseFor(s)) !== String(i)) localStorage.setItem(openExerciseFor(s), String(i));
} catch (_) {}
return i;
}
ACT.iwGo = el => {
closeSheet();
resumeIfPaused(activeSession());
ACT.goEx(el);
};
function fixDone(s, pre, n) {
const done = S.fixDone[s.id] || [];
return Array.from({ length: n }, (_, i) => done.includes(pre + i));
}
function exDone(s, i) {
const it = s.items[i];
if (Object.keys(loggedByIdx(s, it.ex)).length < it.n) return false;
for (let k = 0; k < (it.n || 0); k++) {
const pl = plannedDrops[s.id + ":" + i + ":" + k];
if (pl && pl.length) return false;
}
return true;
}
ACT.tick = el => {
tickSet(el);
unlockAudio();
const b = document.querySelector('.iw-row.tr[data-i="' + el.dataset.i + '"][data-k="' + el.dataset.k + '"] .ck');
if (b && b.closest(".iw-row").classList.contains("done")) popTick(b);
};
function goNext(s, i, p) {
if (!setOn("autoNext") || !exDone(s, i) || (p >= 0 && !exDone(s, p))) return false;
const n = s.items.findIndex((_, j) => !exDone(s, j));
openExercise = n < 0 ? s.items.length : n;
toast(n < 0 ? "All exercises done. Cool down next." : "Next: " + (getEx(s.items[n].ex) || {}).n);
$("#page").scrollTop = 0;
renderPage();
return true;
}
function tickSet(el) {
const s = activeSession();
if (!s) return;
if (setPad) commitSetPad();
const i = +el.dataset.i,
k = +el.dataset.k,
it = s.items[i],
R = rowsFor(s, i),
ex = R.ex;
if (R.logged[k]) {
addEvent("entity.deleted", { ref: R.logged[k].id });
rebuild();
haptic();
renderPage(true);
return;
}
const r = R.rows[k],
D = typedSets[s.id + ":" + i + ":" + k] || {};
let kg = ex.eq === "bw" ? 0 : numIn(D.kg);
if (kg == null) kg = r.kg;
let reps = numIn(D.reps);
if (reps == null) reps = r.reps != null ? r.reps : r.lo;
const part = Math.max(0, Math.round(numIn(D.p) || 0));
if (ex.eq !== "bw" && kg == null) {
openSetPad(i, k, "kg");
return toast("Type the weight first");
}
if (reps == null || reps <= 0) {
openSetPad(i, k, "reps");
return toast("Type your reps");
}
const pk = s.id + ":" + i + ":" + k,
rir = !setOn("rirTrack") ? null : pendingRir[pk] !== undefined ? pendingRir[pk] : r.rir;
delete pendingRir[pk];
delete typedSets[pk];
addEvent("set.logged", {
sessionId: s.id,
exId: it.ex,
item: i,
idx: k,
kg,
reps: Math.round(reps),
p: part,
note: D.note || "",
rir,
tKg: r.kg,
tReps: r.reps,
tRir: r.rir,
q: "clean",
});
closeSetPad(true);
haptic();
for (let k2 = k + 1; k2 < it.n; k2++) {
const D2 = typedSets[s.id + ":" + i + ":" + k2];
if (D2 && D2.prop) {
delete D2.kg;
D2.prop = false;
}
}
const lab = ssLabels(s.items)[i],
p = partnerIndex(s.items, i);
if (setOn("ssScroll") && p >= 0 && lab.endsWith("1") && !exDone(s, p)) {
openExercise = p;
toast("Superset: now " + (getEx(s.items[p].ex) || {}).n);
renderPage();
return;
}
if (setOn("ssScroll") && p >= 0 && lab.endsWith("2") && !exDone(s, p)) {
openExercise = p;
renderPage();
return;
}
if (goNext(s, i, p)) return;
renderPage(true);
nextToast(s, i, k);
}
function nextToast(s, i, k) {
const R2 = rowsFor(s, i),
nx = R2.rows.find(r => !r.done),
ev = R2.events[R2.events.length - 1];
if (!nx) return;
const what = (nx.kg ? fmtKg(nx.kg) + " kg × " : "") + nx.reps + (nx.kg ? "" : " reps") + ", " + nx.rir + " left in the tank";
toast(ev && ev.k === k ? (ev.to > ev.from ? "Too easy. Next set: " : "Too hard. Next set: ") + what : "Next set: " + what);
}
document.addEventListener("change", e => {
const inp = e.target;
if (inp.id === "wIn") return saveWeight(inp.value);
if (inp.id === "entryDate") {
if (inp.value) entrySheet(inp.value, entryKind);
return;
}
if (inp.dataset && inp.dataset.hsel) {
const k = inp.dataset.hsel,
cur = (shownMonth[k] || today().slice(0, 7)).split("-");
if (inp.dataset.part === "m") cur[1] = pad2(+inp.value);
else cur[0] = inp.value;
shownMonth[k] = cur.join("-");
renderPage(true);
return;
}
});
document.addEventListener("keydown", e => {
if (e.key === "Enter" && e.target.tagName === "INPUT") e.target.blur();
});
ACT.q = el => {
addEvent("set.q", { ref: el.dataset.id, q: el.dataset.v });
haptic();
renderPage(true);
};
function editItems(fn) {
const s = activeSession(),
items = clone(s.items);
fn(items);
addEvent("session.edited", { sessionId: s.id, items });
}
ACT.addSet = el => {
const s = activeSession(),
i = +el.dataset.i;
if (s) {
const key = s.id + ":" + i + ":" + s.items[i].n;
delete plannedDrops[key];
delete pendingRir[key];
delete typedSets[key];
Object.keys(padValues).forEach(g => {
if (g.startsWith("dr:" + key + ":")) delete padValues[g];
});
}
editItems(items => {
items[i].n += 1;
});
renderPage(true);
};
const plannedDrops = {}; // planned drop sets not logged yet, by session:item:set
const dropsPlannedFor = {};
function planDropsFromBrain(s, i, R) {
const k = R.rows.length - 1,
key = s.id + ":" + i + ":" + k;
if (k < 0 || dropsPlannedFor[key]) return;
dropsPlannedFor[key] = 1;
if (!brainDropPlan(s).includes(i) || plannedDrops[key] || loggedDrops(s, i, k).length) return;
const r = R.rows[k],
st = ex => ex.step || 2.5,
kg = R.logged[k] ? R.logged[k].kg : r.kg;
if (!kg) return;
plannedDrops[key] = [{ kg: Math.max(st(R.ex), Math.round((kg * 0.8) / st(R.ex)) * st(R.ex)), reps: r.lo, auto: 1 }];
}
function resumeIfPaused(s) {
const P = pauseOf(s);
if (!P.at) return;
P.total = (P.total || 0) + Date.now() - P.at;
P.at = null;
try {
localStorage.setItem(pauseKey(s), JSON.stringify(P));
} catch (_) {}
}
function addDropSet(s, i, k) {
const it = s.items[i],
R = rowsFor(s, i),
ex = R.ex,
key = s.id + ":" + i + ":" + k,
pl = (plannedDrops[key] = plannedDrops[key] || []),
dl = loggedDrops(s, i, k);
const st = R.logged[k],
D = typedSets[key] || {},
prev = pl.length
? pl[pl.length - 1]
: dl.length
? dl[dl.length - 1]
: { kg: st ? st.kg : numIn(D.kg) != null ? numIn(D.kg) : R.rows[k].kg, reps: st ? st.reps : R.rows[k].reps };
if (!prev.kg) return toast("Type the weight first");
if (pl.length + dl.length >= BRAIN_DROPS_MAX) return; // up to 3 drops after a set
const step = ex.step || 2.5;
pl.push({ kg: Math.max(step, Math.round((prev.kg * 0.8) / step) * step), reps: prev.reps || R.rows[k].lo });
haptic();
renderPage(true);
toast("Drop set added. Go straight away.");
}
ACT.iwDropTick = el => {
const s = activeSession();
if (!s) return;
if (numberPad) closeNumberPad();
const i = +el.dataset.i,
k = +el.dataset.k,
d = +el.dataset.d,
it = s.items[i],
dk = s.id + ":" + i + ":" + k,
dl = loggedDrops(s, i, k);
if (d < dl.length) {
addEvent("entity.deleted", { ref: dl[d].id });
rebuild();
haptic();
renderPage(true);
return;
}
const R = rowsFor(s, i);
if (!R.logged[k]) return toast("Log set " + (k + 1) + " first, then the drop");
const pl = plannedDrops[dk] || [],
j = d - dl.length,
x = pl[j];
if (!x) return;
const key = "dr:" + dk + ":" + j,
kg = numIn(padValues[key + ":kg"]) != null ? numIn(padValues[key + ":kg"]) : x.kg,
reps = numIn(padValues[key + ":r"]) != null ? Math.round(numIn(padValues[key + ":r"])) : x.reps;
if (!reps) return toast("Type your reps");
addEvent("set.logged", { sessionId: s.id, exId: it.ex, idx: 100 + k * 10 + dl.length, kg, reps, rir: 0, w: true, note: "drop" });
pl.splice(j, 1);
delete padValues[key + ":kg"];
delete padValues[key + ":r"];
pl.forEach((p, q) => {
const a = "dr:" + dk + ":" + (q + j + 1),
b = "dr:" + dk + ":" + (q + j);
["kg", "r"].forEach(f => {
if (padValues[a + ":" + f] != null) {
padValues[b + ":" + f] = padValues[a + ":" + f];
delete padValues[a + ":" + f];
}
});
});
rebuild();
haptic();
renderPage(true);
goNext(s, i, partnerIndex(s.items, i));
};
document.addEventListener(
"click",
e => {
if (!PAGE || PAGE.kind !== "log") return;
const row = e.target.closest(".iw-row.tr, .iw-row.drop");
if (!row || e.target.closest(".ck,.ast")) {
lastSetTap = { k: null, t: 0 };
return;
} // double tap a drop set too = one more drop
const key = row.dataset.i + ":" + row.dataset.k,
now = Date.now();
if (lastSetTap.k === key && now - lastSetTap.t < 330) {
e.stopPropagation();
e.preventDefault();
lastSetTap = { k: null, t: 0 };
if (setPad) closeSetPad(true);
if (numberPad) closeNumberPad();
addDropSet(activeSession(), +row.dataset.i, +row.dataset.k);
return;
}
lastSetTap = { k: key, t: now };
},
true
);
function askDeleteSet(i, k) {
const s = activeSession();
if (!s) return;
openSheet(
"",
"",
'<div class="iw-sheet iw8"><button class="iw-sb red" data-a="iwDelSet" data-i="' +
i +
'" data-k="' +
k +
'">' +
ICON.trash +
"Delete Set " +
(k + 1) +
'</button><button class="iw-sb" data-a="closeSheet" style="margin-top:10px">Cancel</button></div>',
{ ios: true, name: "iwdel" }
);
}
function shiftDropsUp(s, i, k) {
const it = s.items[i],
pre = s.id + ":" + i + ":";
for (let q = k; q < it.n + 1; q++) {
const a = pre + q,
b = pre + (q + 1);
if (plannedDrops[b]) plannedDrops[a] = plannedDrops[b];
else delete plannedDrops[a];
if (pendingRir[b] !== undefined) pendingRir[a] = pendingRir[b];
else delete pendingRir[a];
Object.keys(padValues).forEach(g => {
if (g.indexOf("dr:" + a + ":") === 0) delete padValues[g];
});
Object.keys(padValues).forEach(g => {
if (g.indexOf("dr:" + b + ":") === 0) {
padValues["dr:" + a + ":" + g.slice(("dr:" + b + ":").length)] = padValues[g];
delete padValues[g];
}
});
}
const w = warmLogged(s, it.ex);
Object.keys(w)
.map(Number)
.filter(n => n >= 100)
.sort((x, y) => x - y)
.forEach(n => {
const sk = Math.floor((n - 100) / 10),
x = w[n];
if (sk < k) return;
addEvent("entity.deleted", { ref: x.id });
if (sk === k) return;
const e = {
sessionId: s.id,
exId: it.ex,
idx: n - 10,
kg: x.kg,
reps: x.reps,
rir: x.rir != null ? x.rir : 0,
w: true,
note: x.note || "drop",
};
addEvent("set.logged", e);
});
}
(() => {
let t = null,
x0 = 0,
y0 = 0,
eat = false;
const stop = () => {
if (t) {
clearTimeout(t);
t = null;
}
};
document.addEventListener(
"pointerdown",
e => {
if (!PAGE || PAGE.kind !== "log") return;
const row = e.target.closest(".iw-row.tr");
if (!row || e.target.closest(".ck")) return;
x0 = e.clientX;
y0 = e.clientY;
stop();
t = setTimeout(() => {
t = null;
eat = true;
haptic();
row.classList.add("held");
if (setPad) closeSetPad(true);
askDeleteSet(+row.dataset.i, +row.dataset.k);
setTimeout(() => row.classList.remove("held"), 400);
}, 480);
},
true
);
document.addEventListener(
"pointermove",
e => {
if (t && (Math.abs(e.clientX - x0) > 10 || Math.abs(e.clientY - y0) > 10)) stop();
},
true
);
["pointerup", "pointercancel", "scroll"].forEach(ev => document.addEventListener(ev, stop, true));
document.addEventListener(
"click",
e => {
if (eat) {
eat = false;
e.stopPropagation();
e.preventDefault();
}
},
true
);
document.addEventListener(
"contextmenu",
e => {
if (PAGE && PAGE.kind === "log" && e.target.closest(".iw-row")) e.preventDefault();
},
true
);
})();
ACT.iwDelSet = el => {
const s = activeSession();
if (!s) return;
closeSheet();
const i = +el.dataset.i,
k = +el.dataset.k,
it = s.items[i],
L = loggedByIdx(s, it.ex);
if (L[k]) addEvent("entity.deleted", { ref: L[k].id });
shiftDropsUp(s, i, k);
Object.keys(L)
.map(Number)
.filter(n => n > k && n < 100)
.sort((a, b) => a - b)
.forEach(n => {
const x = L[n];
addEvent("entity.deleted", { ref: x.id });
const e = { sessionId: s.id, exId: it.ex, idx: n - 1, kg: x.kg, reps: x.reps };
["rir", "p", "note", "q"].forEach(f => {
if (x[f] != null) e[f] = x[f];
});
addEvent("set.logged", e);
});
for (let q = k; q < it.n; q++) {
const a = s.id + ":" + i + ":" + q,
b = s.id + ":" + i + ":" + (q + 1);
if (typedSets[b]) typedSets[a] = typedSets[b];
else delete typedSets[a];
}
rebuild();
if (it.n > 1)
editItems(items => {
items[i].n -= 1;
});
haptic();
renderPage(true);
toast("Set deleted");
};
(() => {
let t = null,
x0 = 0,
y0 = 0,
eat = false;
const stop = () => {
if (t) {
clearTimeout(t);
t = null;
}
};
document.addEventListener(
"pointerdown",
e => {
if (!PAGE || PAGE.kind !== "log") return;
const row = e.target.closest(".iw-row.drop");
if (!row || e.target.closest(".ck")) return;
const ck = row.querySelector(".ck");
if (!ck) return;
x0 = e.clientX;
y0 = e.clientY;
stop();
t = setTimeout(() => {
t = null;
eat = true;
haptic();
row.classList.add("held");
if (numberPad) closeNumberPad();
if (setPad) closeSetPad(true);
const s = activeSession();
if (s)
openSheet(
"",
"",
'<div class="iw-sheet iw8"><button class="iw-sb red" data-a="iwDelDrop" data-i="' +
ck.dataset.i +
'" data-k="' +
ck.dataset.k +
'" data-d="' +
ck.dataset.d +
'">' +
ICON.trash +
'Delete Drop Set</button><button class="iw-sb" data-a="closeSheet" style="margin-top:10px">Cancel</button></div>',
{ ios: true, name: "iwdel" }
);
setTimeout(() => row.classList.remove("held"), 400);
}, 480);
},
true
);
document.addEventListener(
"pointermove",
e => {
if (t && (Math.abs(e.clientX - x0) > 10 || Math.abs(e.clientY - y0) > 10)) stop();
},
true
);
["pointerup", "pointercancel", "scroll"].forEach(ev => document.addEventListener(ev, stop, true));
document.addEventListener(
"click",
e => {
if (eat) {
eat = false;
e.stopPropagation();
e.preventDefault();
}
},
true
);
})();
ACT.iwDelDrop = el => {
const s = activeSession();
if (!s) return;
closeSheet();
const i = +el.dataset.i,
k = +el.dataset.k,
d = +el.dataset.d,
it = s.items[i],
dk = s.id + ":" + i + ":" + k,
dl = loggedDrops(s, i, k),
pl = plannedDrops[dk] || [];
if (d < dl.length) {
dl.forEach((x, q) => {
if (q < d) return;
addEvent("entity.deleted", { ref: x.id });
if (q > d)
addEvent("set.logged", {
sessionId: s.id,
exId: it.ex,
idx: 100 + k * 10 + q - 1,
kg: x.kg,
reps: x.reps,
rir: x.rir != null ? x.rir : 0,
w: true,
note: x.note || "drop",
});
});
} else {
const j = d - dl.length;
if (j < pl.length) pl.splice(j, 1);
for (let q = j; q <= pl.length; q++) {
const a = "dr:" + dk + ":" + q,
b = "dr:" + dk + ":" + (q + 1);
["kg", "r"].forEach(f => {
if (padValues[b + ":" + f] != null) padValues[a + ":" + f] = padValues[b + ":" + f];
else delete padValues[a + ":" + f];
});
}
}
rebuild();
haptic();
renderPage(true);
toast("Drop set deleted");
};
ACT.targetsSheet = el => {
const c = pickContext(el),
items = c.day ? planFor(c.day) : activeSession().items,
it = items[c.i],
ex = exFor(it);
const n = c.day ? setsFor(it, today()) : it.n,
rt = rirFor(ex, it, programWeek(today()), n);
targetsDraft = {
c,
ex,
rows: Array.from({ length: n }, (_, k) => ({
lo: it.rr && it.rr[k] ? it.rr[k][0] : ex.r[0],
hi: it.rr && it.rr[k] ? it.rr[k][1] : ex.r[1],
rir: rt[k],
})),
rest: it.rest || ex.rest,
restOn: !!it.rest,
def: rt,
};
drawTargets();
};
function drawTargets(err) {
const T = targetsDraft;
let h =
'<div class="tgh"><span>Set</span><span>Rep Range</span><span>RIR</span></div>' +
T.rows
.map(
(r, k) =>
'<div class="tgr"><button class="sb" data-a="tDel" data-k="' +
k +
'" aria-label="Remove set">' +
(k + 1) +
'</button><button class="tin gfield' +
(r.hi < r.lo ? " bad" : "") +
'" data-a="gpOpen" data-k="t:' +
k +
':lo" data-int="1" data-label="Set ' +
(k + 1) +
' reps min">' +
r.lo +
'</button><button class="tin gfield' +
(r.hi < r.lo ? " bad" : "") +
'" data-a="gpOpen" data-k="t:' +
k +
':hi" data-int="1" data-label="Set ' +
(k + 1) +
' reps max">' +
r.hi +
'</button><button class="rir r' +
Math.min(6, r.rir) +
'" data-a="tRir" data-k="' +
k +
'">' +
r.rir +
"</button></div>"
)
.join("");
if (err) h += '<p class="err">' + err + "</p>";
h +=
'<button class="addset" data-a="tAdd">' +
ICON.plus +
'</button><p class="hint">Tap a set number to remove that set. Tap a RIR badge to change it.</p>';
h +=
'<div class="trest"><div class="m"><b>Set Rest Timers</b><span>Use your own rest for this exercise</span></div><button class="sw' +
(T.restOn ? " on" : "") +
'" data-a="tRestOn"><i></i></button></div>';
if (T.restOn)
h +=
'<div class="tg"><button data-a="tRest" data-v="-15">− 15 s</button><button class="on" style="pointer-events:none">' +
Math.floor(T.rest / 60) +
":" +
pad2(T.rest % 60) +
'</button><button data-a="tRest" data-v="15">+ 15 s</button></div>';
h += '<button class="xf-save" data-a="tSave">Save</button>';
openSheet("Targets", T.ex.n, h, { name: "targets", keep: true });
}
ACT.tRir = el => {
const r = targetsDraft.rows[+el.dataset.k];
r.rir = (r.rir + 1) % 5;
haptic();
drawTargets();
};
ACT.tAdd = () => {
const l = targetsDraft.rows[targetsDraft.rows.length - 1] || { lo: targetsDraft.ex.r[0], hi: targetsDraft.ex.r[1], rir: 2 };
targetsDraft.rows.push(Object.assign({}, l));
drawTargets();
};
ACT.tDel = el => {
if (targetsDraft.rows.length < 2) return toast("Keep at least one set");
targetsDraft.rows.splice(+el.dataset.k, 1);
drawTargets();
};
ACT.tRestOn = () => {
targetsDraft.restOn = !targetsDraft.restOn;
drawTargets();
};
ACT.tRest = el => {
targetsDraft.rest = Math.max(15, targetsDraft.rest + +el.dataset.v);
drawTargets();
};
ACT.tSave = () => {
closeNumberPad();
const T = targetsDraft,
c = T.c;
if (T.rows.some(r => r.hi < r.lo || r.lo < 1)) return drawTargets("Reps max must be the same as or higher than reps min.");
const n = T.rows.length,
same = T.rows.every(r => r.lo === T.rows[0].lo && r.hi === T.rows[0].hi);
const upd = {
r: [T.rows[0].lo, T.rows[0].hi],
rr: same ? null : T.rows.map(r => [r.lo, r.hi]),
rirs: T.rows.map((r, k) => (r.rir === T.def[k] ? null : r.rir)),
rest: T.restOn ? T.rest : null,
};
if (!upd.rirs.some(x => x != null)) upd.rirs = null;
if (c.day) {
const items = clone(planFor(c.day));
Object.assign(items[c.i], upd, { sets: n, fixed: true });
addEvent("program.upserted", { dayKey: c.day, items });
toast("Plan updated");
} else {
editItems(items => {
Object.assign(items[c.i], upd, { n });
});
toast("Targets saved");
}
closeSheet();
haptic();
renderPage(true);
};
function applyEditTo(items, P) {
if (P.kind === "swap") items[P.i] = Object.assign({}, items[P.i], { ex: P.ex, r: null });
if (P.kind === "add") items.push({ ex: P.ex, sets: 3, n: 3 });
if (P.kind === "dup") items.splice(P.i + 1, 0, Object.assign({}, items[P.i], { ss: null }));
if (P.kind === "remove") items.splice(P.i, 1);
if (P.kind === "ss") {
const old = items[P.i].ss;
if (old)
items.forEach(x => {
if (x.ss === old) x.ss = null;
});
if (P.j >= 0) {
const used = new Set(items.map(x => x.ss).filter(Boolean));
const L = "ABCDEFGH".split("").find(c => !used.has(c));
if (items[P.j].ss) {
const o2 = items[P.j].ss;
items.forEach(x => {
if (x.ss === o2) x.ss = null;
});
}
items[P.i].ss = L;
items[P.j].ss = L;
}
}
if (P.kind === "ssadd" && items[P.i] && P.ex) {
const a = items[P.i],
old = a.ss;
if (old)
items.forEach(x => {
if (x.ss === old) x.ss = null;
});
const used = new Set(items.map(x => x.ss).filter(Boolean)),
L = "ABCDEFGH".split("").find(c => !used.has(c)) || "A";
const nw = { ex: P.ex, sets: a.sets || a.n || 3, ss: L };
if (a.n != null) nw.n = a.n;
a.ss = L;
items.splice(P.i + 1, 0, nw);
}
return items;
}
function applyEditOrAsk() {
const P = pendingPick;
if (P.day) {
const items = applyEditTo(clone(planFor(P.day)), P).map(x => {
const o = Object.assign({}, x);
delete o.n;
return o;
});
addEvent("program.upserted", { dayKey: P.day, items });
closeSheet();
toast("Plan updated");
renderPage(true);
return;
}
const s = activeSession();
if (P.kind === "add" || !s.dayKey) return ACT.applyEdit({ dataset: { scope: "today" } });
openSheet(
P.kind === "swap" ? "Swap" : P.kind === "remove" ? "Remove" : P.kind === "dup" ? "Duplicate" : "Superset",
"Where should this change go?",
'<button class="opt" data-a="applyEdit" data-scope="today"><div class="m"><b>Just this workout</b><span>Next ' +
esc(s.name) +
" goes back to the plan</span></div></button>" +
'<button class="opt" data-a="applyEdit" data-scope="always"><div class="m"><b>Every ' +
esc(s.name) +
"</b><span>Changes your plan from now</span></div></button>"
);
}
ACT.applyEdit = el => {
const s = activeSession(),
P = pendingPick;
if (!s || !P) return;
editItems(items => applyEditTo(items, P));
if (el.dataset.scope === "always" && s.dayKey)
addEvent("program.upserted", {
dayKey: s.dayKey,
items: activeSession().items.map(x => {
const o = Object.assign({}, x);
o.sets = o.sets || o.n;
delete o.n;
return o;
}),
});
if (P.kind === "add") openExercise = activeSession().items.length - 1;
if (P.kind === "remove" && openExercise >= activeSession().items.length) openExercise = activeSession().items.length;
pendingPick = null;
closeSheet();
haptic();
renderPage();
toast(el.dataset.scope === "always" ? "Plan updated" : "Changed for this workout");
};
const optRow = (icon, title, sub, act, extra, cls) =>
'<button class="opt' +
(cls ? " o-" + cls : "") +
'" data-a="' +
act +
'"' +
(extra || "") +
'><span class="oi">' +
icon +
'</span><div class="m"><b>' +
title +
"</b>" +
(sub ? "<span>" + sub + "</span>" : "") +
"</div>" +
(cls === "chev" ? ICON.chevRow : "") +
"</button>";
const fmtRest = sec => (sec >= 60 ? Math.floor(sec / 60) + " min" + (sec % 60 ? " " + (sec % 60) + " s" : "") : sec + " s");
const NEW_EXERCISE_BUTTON =
'<button class="ib xp-new" data-a="newExForm" aria-label="New exercise"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M12 5.5v13M5.5 12h13"/></svg></button>';
const MUSCLES_OF_PART = {
"Upper body": [
"Chest",
"Upper Back",
"Lats",
"Traps",
"Front Delts",
"Side Delts",
"Rear Delts",
"Biceps",
"Triceps",
"Forearms",
"Neck",
],
"Lower body": ["Quads", "Hamstrings", "Glutes", "Adductors", "Calves", "Lower Back"],
Core: ["Abs", "Obliques", "Lower Back"],
};
const EQUIPMENT = [
["machine", "Machine"],
["cable", "Cable"],
["db", "Dumbbell"],
["bb", "Barbell"],
["smith", "Smith"],
["bw", "Body"],
];
let newExercise = null;
function newExerciseChips(list, on, act) {
return list
.map(m => '<button class="xf-c' + (on(m) ? " on" : "") + '" data-a="' + act + '" data-v="' + esc(m) + '">' + esc(m) + "</button>")
.join("");
}
function newExerciseForm() {
const parts = Object.keys(MUSCLES_OF_PART),
others = ALL_MUSCLES.filter(m => m !== newExercise.main);
return (
'<div class="xf">' +
'<div class="xf-g"><input id="xfName" class="xf-in" placeholder="Exercise name" autocomplete="off" autocorrect="off" maxlength="48" value="' +
esc(newExercise.n) +
'"></div>' +
'<div class="xf-l">Body part</div><div class="xf-seg">' +
parts
.map(p => '<button class="' + (newExercise.part === p ? "on" : "") + '" data-a="xfPart" data-v="' + p + '">' + p + "</button>")
.join("") +
"</div>" +
'<div class="xf-l">Main muscle</div><div class="xf-cs">' +
newExerciseChips(MUSCLES_OF_PART[newExercise.part], m => m === newExercise.main, "xfMain") +
"</div>" +
'<div class="xf-l">Also works <span>optional</span></div><div class="xf-cs">' +
newExerciseChips(others, m => newExercise.also.includes(m), "xfAlso") +
"</div>" +
'<div class="xf-l">Equipment</div><div class="xf-seg xf-seg6">' +
EQUIPMENT.map(
q => '<button class="' + (newExercise.eq === q[0] ? "on" : "") + '" data-a="xfEq" data-v="' + q[0] + '">' + q[1] + "</button>"
).join("") +
"</div>" +
'<button class="xf-save press" data-a="xfSave"' +
(newExercise.n.trim() && newExercise.main ? "" : " disabled") +
">Save and add</button></div>"
);
}
function drawNewExercise(keep) {
const t = $("#sheet .sbody"),
y = t ? t.scrollTop : 0;
openSheet("New Exercise", "", newExerciseForm(), { tall: true, ios: true, keep: true });
if (keep) $("#sheet .sbody").scrollTop = y;
}
ACT.newExForm = () => {
const q = ($("#exSearch") || {}).value || "";
newExercise = {
n: q.trim() ? q.trim().charAt(0).toUpperCase() + q.trim().slice(1) : "",
part: "Upper body",
main: null,
also: [],
eq: "machine",
back: pendingPick,
};
drawNewExercise();
setTimeout(() => {
const i = $("#xfName");
if (i && !newExercise.n) i.focus();
}, 380);
};
document.addEventListener("input", e => {
if (e.target.id === "xfName" && newExercise) {
newExercise.n = e.target.value;
const b = $("#sheet .xf-save");
if (b) b.disabled = !(newExercise.n.trim() && newExercise.main);
}
});
const redrawNewExercise = () => {
const i = $("#xfName");
if (i) newExercise.n = i.value;
drawNewExercise(true);
};
ACT.xfPart = el => {
newExercise.part = el.dataset.v;
if (!MUSCLES_OF_PART[newExercise.part].includes(newExercise.main)) newExercise.main = null;
haptic();
redrawNewExercise();
};
ACT.xfMain = el => {
newExercise.main = el.dataset.v;
newExercise.also = newExercise.also.filter(m => m !== newExercise.main);
haptic();
redrawNewExercise();
};
ACT.xfAlso = el => {
const v = el.dataset.v;
newExercise.also = newExercise.also.includes(v) ? newExercise.also.filter(m => m !== v) : newExercise.also.concat(v);
haptic();
redrawNewExercise();
};
ACT.xfEq = el => {
newExercise.eq = el.dataset.v;
haptic();
redrawNewExercise();
};
ACT.xfSave = () => {
const i = $("#xfName");
if (i) newExercise.n = i.value;
const n = newExercise.n.trim().replace(/\s+/g, " ");
if (!n || !newExercise.main) return;
const same = allExercises().find(e => e.n.toLowerCase() === n.toLowerCase());
if (same) {
toast("You already have " + same.n);
return;
}
const id =
"my_" +
n
.toLowerCase()
.replace(/[^a-z0-9]+/g, "_")
.replace(/^_|_$/g, "")
.slice(0, 24) +
"_" +
Date.now().toString(36);
const big = newExercise.also.length > 0;
addEvent("exercise.upserted", {
exId: id,
custom: true,
n,
m: newExercise.main,
tags: [newExercise.main].concat(newExercise.also),
eq: newExercise.eq,
kind: big ? "c" : "i",
r: big ? [8, 12] : [10, 15],
rest: big ? 120 : 75,
cue: "",
});
haptic();
pendingPick = newExercise.back;
newExercise = null;
if (pendingPick) {
pendingPick.ex = id;
applyEditOrAsk();
} else {
closeSheet();
toast(n + " saved");
}
};
ACT.exOpts = el => {
const i = +el.dataset.i,
inLog = !el.dataset.day,
dk = el.dataset.day || (activeSession() || {}).dayKey;
const items = inLog ? activeSession().items : planFor(dk),
it = items[i],
ex = getEx(it.ex),
p = partnerIndex(items, i);
const ctx = ' data-i="' + i + '"' + (inLog ? "" : ' data-day="' + dk + '"'),
n = inLog ? it.n : setsFor(it, today());
openSheet(
"Exercise Options",
ex.n,
'<button class="opt" data-a="infoSheet" data-ex="' +
it.ex +
'"><span class="oi">' +
ICON.bars +
'</span><div class="m"><b>Info</b><span>Learn about the exercise</span></div>' +
ICON.chevRow +
"</button>" +
'<div class="opt"><span class="oi">' +
ICON.targetFilled +
'</span><div class="m"><b>Targets</b><span>' +
n +
" set" +
(n === 1 ? "" : "s") +
'</span></div><button class="pill-btn" data-a="targetsSheet"' +
ctx +
">Edit</button></div>" +
'<button class="opt" data-a="ssPick"' +
ctx +
'><span class="oi">' +
ICON.superset +
'</span><div class="m"><b>Superset</b><span>' +
(p >= 0 ? "With " + esc((getEx(items[p].ex) || {}).n) : "Manage superset settings") +
"</span></div>" +
ICON.chevRow +
"</button>" +
'<button class="opt" data-a="swapEx"' +
ctx +
'><span class="oi">' +
ICON.swap +
'</span><div class="m"><b>Swap</b><span>Replace with an alternate</span></div>' +
ICON.chevRow +
"</button>" +
'<button class="opt" data-a="dupEx"' +
ctx +
'><span class="oi">' +
ICON.duplicate +
'</span><div class="m"><b>Duplicate Exercise</b></div></button>' +
'<button class="opt red" data-a="removeEx"' +
ctx +
'><span class="oi">' +
ICON.removeRed +
'</span><div class="m"><b>Remove from workout</b></div></button>'
);
};
let pendingPick = null;
function pickerHtml(act, prefer) {
const by = {};
allExercises().forEach(e => {
const m = tagsOf(e.id)[0];
(by[m] = by[m] || []).push(e);
});
const order = ALL_MUSCLES.filter(m => by[m]).concat(Object.keys(by).filter(m => !ALL_MUSCLES.includes(m)));
if (prefer) order.sort((a, b) => (b === prefer) - (a === prefer));
const glass =
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.2"/><path d="M15.2 15.2L19.5 19.5"/></svg>';
return (
'<div class="xp"><label class="xp-f">' +
glass +
'<input id="exSearch" type="search" placeholder="Search" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Search exercises"></label>' +
order
.map(
m =>
'<div class="xp-h" data-m>' +
esc(m) +
'</div><div class="xp-g" data-g>' +
by[m]
.map(
e =>
'<button class="opt xp-r" data-a="' +
act +
'" data-ex="' +
e.id +
'" data-name="' +
esc((e.n + " " + tagsOf(e.id).join(" ")).toLowerCase()) +
'"><span class="xp-t">' +
thumbFor(e.id) +
'</span><span class="xp-m"><b>' +
esc(e.n) +
"</b><span>" +
esc(tagsOf(e.id).join(", ")) +
"</span></span></button>"
)
.join("") +
"</div>"
)
.join("") +
'<p class="xp-none" hidden>No exercise with that name yet. Tap + at the top to make it.</p></div>'
);
}
document.addEventListener("input", e => {
const tr = e.target.closest && e.target.closest(".tr:not(.done)");
if (tr && e.target.dataset.f && activeSession()) {
const sid = activeSession().id,
f = e.target.dataset.f,
k = sid + ":" + tr.dataset.i + ":" + tr.dataset.k,
D = (typedSets[k] = typedSets[k] || {});
D[f] = e.target.value;
if (f === "kg") D.prop = false;
if (f === "kg" && setOn("propagate")) {
let nx = tr.nextElementSibling;
while (nx) {
if (nx.classList.contains("tr") && !nx.classList.contains("done") && !nx.classList.contains("warm")) {
const inp = $('input[data-f="kg"]', nx),
k2 = sid + ":" + nx.dataset.i + ":" + nx.dataset.k;
if (inp) {
inp.value = e.target.value;
const D2 = (typedSets[k2] = typedSets[k2] || {});
D2.kg = e.target.value;
D2.prop = true;
}
}
nx = nx.nextElementSibling;
}
}
return;
}
if (e.target.dataset.tk != null && targetsDraft) {
const r = targetsDraft.rows[+e.target.dataset.tk];
if (r) r[e.target.dataset.tf] = Math.max(0, Math.round(numIn(e.target.value) || 0));
return;
}
if (e.target.id !== "exSearch") return;
const q = e.target.value.trim().toLowerCase();
let all = false;
$$("#sheet [data-g]").forEach(g => {
let any = false;
$$(".opt", g).forEach(r => {
const on = !q || r.dataset.name.includes(q);
r.hidden = !on;
any = any || on;
});
g.hidden = !any;
all = all || any;
const l = g.previousElementSibling;
if (l) l.hidden = !any;
});
const nn = $("#sheet .xp-none");
if (nn) nn.hidden = all;
});
const pickContext = el => ({ i: el.dataset.i != null ? +el.dataset.i : null, day: el.dataset.day || null });
ACT.swapEx = el => {
const c = pickContext(el),
items = c.day ? planFor(c.day) : activeSession().items;
pendingPick = Object.assign({ kind: "swap" }, c);
openSheet("Swap", "Replace " + (getEx(items[c.i].ex) || {}).n, pickerHtml("picked", tagsOf(items[c.i].ex)[0]), {
tall: true,
ios: true,
right: NEW_EXERCISE_BUTTON,
});
};
ACT.addEx = () => {
pendingPick = { kind: "add", i: null, day: null };
openSheet("Add Exercise", "", pickerHtml("picked"), { tall: true, ios: true, right: NEW_EXERCISE_BUTTON });
};
ACT.dupEx = el => {
pendingPick = Object.assign({ kind: "dup" }, pickContext(el));
applyEditOrAsk();
};
ACT.removeEx = el => {
pendingPick = Object.assign({ kind: "remove" }, pickContext(el));
applyEditOrAsk();
};
ACT.picked = el => {
pendingPick.ex = el.dataset.ex;
applyEditOrAsk();
};
ACT.ssWith = el => {
pendingPick.j = +el.dataset.j;
applyEditOrAsk();
};
ACT.ssAddEx = () => {
if (!pendingPick) return;
haptic();
openSheet("Add to Superset", "", pickerHtml("ssPicked"), { tall: true, ios: true, name: "ssadd" });
};
ACT.ssPicked = el => {
if (!pendingPick) return;
pendingPick.kind = "ssadd";
pendingPick.ex = el.dataset.ex;
applyEditOrAsk();
};
ACT.ssPick = el => {
const c = pickContext(el),
items = c.day ? planFor(c.day) : activeSession().items;
pendingPick = Object.assign({ kind: "ss" }, c);
const row = (it, j) =>
'<button class="opt ss19" data-a="ssWith" data-j="' +
j +
'"><div class="thumb" style="width:40px;height:40px">' +
thumbFor(it.ex) +
'</div><div class="m"><b>' +
esc(shortName((getEx(it.ex) || {}).n || "", 30)) +
"</b></div></button>";
openSheet(
"Superset",
shortName((getEx(items[c.i].ex) || {}).n || "", 30),
'<div class="ss19-l">' +
items.map((it, j) => (j === c.i ? "" : row(it, j))).join("") +
'<button class="opt ss19 add" data-a="ssAddEx"><span class="ss19-p">' +
ICON.plus +
'</span><div class="m"><b>Another exercise</b></div></button>' +
(items[c.i].ss
? '<button class="opt ss19 red" data-a="ssWith" data-j="-1"><span class="ss19-p">' +
ICON.removeRed +
'</span><div class="m"><b>Remove from superset</b></div></button>'
: "") +
"</div>",
{ name: "sspick" }
);
};
const PHASES = {
w: {
title: "Warm-up",
eyebrow: "Before you lift",
sub: "4 moves, about 5 min",
pre: "w",
list: {
chest: [
["Arm circles", "30 sec each way"],
["Band pull-aparts", "15 reps"],
["Scap push-ups", "10 reps"],
["Push-ups", "10 easy reps"],
],
back: [
["Arm circles", "30 sec each way"],
["Cat-cow", "8 slow reps"],
["Band pull-aparts", "15 reps"],
["Dead hang", "20 sec"],
],
legs: [
["Bodyweight squats", "15 reps"],
["Leg swings", "10 each side"],
["Hip circles", "10 each way"],
["Walking lunges", "8 each side"],
],
chestB: [
["Wrist circles", "20 sec each way"],
["Band dislocates", "10 slow reps"],
["Shoulder external rotation", "12 each side"],
["Incline push-ups", "10 easy reps"],
],
backB: [
["Torso twists", "10 each side"],
["Scap pull-ups", "8 reps"],
["Light face pulls", "15 reps"],
["Light lat pulldown", "12 reps"],
],
legsB: [
["Ankle rocks", "10 each side"],
["Glute bridges", "12 reps"],
["Cossack squats", "6 each side"],
["World's greatest stretch", "5 each side"],
],
},
},
c: {
title: "Cool-down",
eyebrow: "After you lift",
sub: "4 moves, about 5 min",
pre: "c",
list: {
chest: [
["Doorway chest stretch", "45 sec each side"],
["Overhead triceps stretch", "30 sec each side"],
["Cross-body shoulder stretch", "30 sec each side"],
["Child's pose", "45 sec"],
],
back: [
["Lat stretch", "45 sec each side"],
["Cross-body shoulder stretch", "30 sec each side"],
["Biceps wall stretch", "30 sec each side"],
["Child's pose", "45 sec"],
],
legs: [
["Hip flexor stretch", "45 sec each side"],
["Hamstring stretch", "45 sec each side"],
["Quad stretch", "30 sec each side"],
["Child's pose", "45 sec"],
],
chestB: [
["Wall pec stretch", "45 sec each side"],
["Biceps wall stretch", "30 sec each side"],
["Wrist flexor stretch", "30 sec each side"],
["Overhead triceps stretch", "30 sec each side"],
],
backB: [
["Puppy pose", "45 sec"],
["Upper back hug", "30 sec"],
["Overhead side bend", "30 sec each side"],
["Neck side stretch", "30 sec each side"],
],
legsB: [
["Pigeon stretch", "45 sec each side"],
["Adductor side lunge", "30 sec each side"],
["Calf wall stretch", "30 sec each side"],
["Seated glute stretch", "45 sec each side"],
],
},
},
};
const phaseMoves = (s, w) => {
const k = exerciseKind(s, w === "w" ? 0 : s.items.length - 1);
return (/B$/.test(s.dayKey || "") && PHASES[w].list[k + "B"]) || PHASES[w].list[k] || PHASES[w].list.legs;
};
const phaseIsDone = (s, w) => {
const L = phaseMoves(s, w);
return fixDone(s, w, L.length).every(Boolean);
};
let gradientCount = 0;
const moveFigure = n => figureSvg(FIGURE_OF_MOVE[n]);
const HEAD_MOVES = {
w: {
chest: "Push-ups",
chestB: "Band dislocates",
back: "Dead hang",
backB: "Light lat pulldown",
legs: "Walking lunges",
legsB: "World's greatest stretch",
},
c: {
chest: "Doorway chest stretch",
chestB: "Wall pec stretch",
back: "Lat stretch",
backB: "Puppy pose",
legs: "Hamstring stretch",
legsB: "Pigeon stretch",
},
};
const phaseHeadKey = (s, w) => {
const k = exerciseKind(s, w === "w" ? 0 : s.items.length - 1);
return k + (/B$/.test(s.dayKey || "") ? "B" : "");
};
const headFigure = (w, s) => {
s = s || activeSession();
const k = s ? phaseHeadKey(s, w) : "chest";
return figureSvg(FIGURE_OF_MOVE[HEAD_MOVES[w][k] || HEAD_MOVES[w][k.replace(/B$/, "")]]);
};
const coolDownFigure = s => headFigure("c", s);
const warmUpFigure = s => headFigure("w", s);
function phaseHtml(s, w) {
const P = PHASES[w],
L = phaseMoves(s, w),
done = fixDone(s, w, L.length),
n = done.filter(Boolean).length,
cool = w === "c";
let h =
'<div class="iw-mc iw-ph' +
(cool ? " cool" : "") +
'"><div class="phic">' +
(cool ? coolDownFigure(s) : warmUpFigure(s)) +
'</div><div class="tx">' +
'<button class="no" data-a="iwList">' +
P.eyebrow +
"</button><h2>" +
P.title +
'</h2><span class="ps">' +
(n ? n + " of " + L.length + " done" : P.sub) +
"</span></div></div>";
h += '<section class="iw-page"><div class="iw-list">';
L.forEach((m, k) => {
const f = moveFigure(m[0]);
h +=
'<div class="iw-row ph' +
(f ? " fig" : "") +
(done[k] ? " iwd done" : "") +
(k ? " sep" : "") +
'">' +
(f ? '<span class="pf">' + f + "</span>" : '<span class="no">' + (k + 1) + "</span>") +
'<span class="m"><b>' +
esc(m[0]) +
"</b><span>" +
esc(m[1]) +
'</span></span><button class="ck" data-a="fix" data-k="' +
w +
k +
'" aria-label="' +
(done[k] ? "Done" : "Mark done") +
'"><span>' +
ICON.tick +
"</span></button></div>";
});
h += "</div></section>";
return h;
}
ACT.fix = el => {
const s = activeSession();
if (!s) return;
const done = (S.fixDone[s.id] || []).slice(),
k = el.dataset.k,
i = done.indexOf(k);
if (i >= 0) done.splice(i, 1);
else done.push(k);
addEvent("fix.done", { sessionId: s.id, done });
haptic();
renderPage(true);
const b = document.querySelector('.iw-row.ph .ck[data-k="' + k + '"]');
if (b && b.closest(".iw-row").classList.contains("done")) popTick(b);
if (k[0] === "w" && openExercise === -1 && phaseIsDone(s, "w"))
setTimeout(() => {
if (openExercise === -1 && PAGE && PAGE.kind === "log") flipExercise(1);
}, 650);
if (k[0] === "c" && openExercise === s.items.length && phaseIsDone(s, "c"))
setTimeout(() => {
const t = activeSession();
if (!t || t.id !== s.id || openExercise !== t.items.length || !phaseIsDone(t, "c") || openSheetName || !PAGE || PAGE.kind !== "log")
return;
toast("Cool-down done. Workout finished.");
ACT.finish();
}, 2600);
};
ACT.warm = el => {
const s = activeSession(),
k = s.id + ":" + el.dataset.i;
warmTicks[k] = !warmTicks[k];
renderPage(true);
};
ACT.warmTick = el => {
const s = activeSession(),
i = +el.dataset.i,
k = +el.dataset.k,
it = s.items[i],
st = warmLogged(s, it.ex)[k];
if (st) addEvent("entity.deleted", { ref: st.id });
else addEvent("set.logged", { sessionId: s.id, exId: it.ex, idx: k, kg: +el.dataset.kg, reps: +el.dataset.r, w: true });
rebuild();
haptic();
renderPage(true);
};
function chipRow(s, i, it) {
const nk = s.id + ":" + i + ":",
R = rowsFor(s, i),
has = R && R.rows.some((r, k) => (R.logged[k] && R.logged[k].note) || (typedSets[nk + k] && typedSets[nk + k].note)),
chip = (act, icon, word, on) =>
'<button class="press' + (on ? " has" : "") + '" data-a="' + act + '" data-i="' + i + '">' + icon + word + "</button>";
return (
'<div class="iw-chips8">' +
chip("iwHist", ICON.history, "History") +
chip("iwNoteSet", ICON.note, "Notes", has) +
chip("swapEx", ICON.swap, "Swap") +
"</div>"
);
}
const sentencesOf = t => (t.match(/[^.!?]+[.!?]+(\s+|$)/g) || [t]).map(x => x.trim());
ACT.infoSheet = el => {
if (el.dataset.ex) infoExercise = el.dataset.ex;
infoTab = el.dataset.tab === "Details" ? "Details" : "How to";
const id = infoExercise,
e = getEx(id) || { n: id, r: [8, 12], rest: 90 },
T = HOWTO[id],
now = activeSession(),
plan = now && now.items.find(it => it.ex === id && it.tip), // what his plan says about it today
list = (tag, L) => "<" + tag + ' class="if-l">' + L.map(x => "<li>" + esc(x) + "</li>").join("") + "</" + tag + ">";
let h =
'<div class="iw-seg if-t">' +
["How to", "Details"]
.map(t => '<button class="' + (t === infoTab ? "on" : "") + '" data-a="infoSheet" data-tab="' + t + '">' + t + "</button>")
.join("") +
"</div>";
if (infoTab === "How to") {
h +=
'<div class="if-pic"><span><b>' +
e.r[0] +
" to " +
e.r[1] +
"</b>" +
(e.t ? "Seconds" : "Reps") +
(e.each ? "<br>each side" : "") +
'</span><img alt="" src="' +
heroPicture(id) +
'" onerror="this.onerror=null;this.src=\'' +
exThumbSrc(id) +
"'\"><span><b>" +
fmtRest(e.rest || 90) +
"</b>Rest</span></div>";
if (plan) h += '<h4 class="if-h">Today</h4><p class="if-p">' + esc(plan.tip) + "</p>";
h += '<h4 class="if-h">Steps</h4>';
if (T) h += list("ol", sentencesOf(T.how)) + '<h4 class="if-h">Do it better</h4>' + list("ul", sentencesOf(T.tips));
else
h += list(
"ol",
sentencesOf(e.cue || "Move slowly and with control through the full range. Stop the set when your form starts to slip.")
);
} else {
const row = (a, b) => '<div class="if-r"><span>' + a + "</span><b>" + b + "</b></div>";
h +=
'<div class="if-g">' +
tagsOf(id)
.map(
(m, k) =>
'<button class="if-r m" data-a="muscle" data-m="' +
esc(m) +
'"><i class="thumb">' +
muscleThumb(m) +
"</i><span>" +
esc(m) +
"</span><b" +
(k ? "" : ' class="on"') +
">" +
(k ? "Helps" : "Main muscle") +
"</b></button>"
)
.join("") +
'</div><div class="if-g">' +
row("Type", e.kind === "c" ? "Big lift, many muscles" : e.kind === "core" ? "Core" : "Single muscle") +
row("Equipment", EQ_NAME[e.eq] || e.eq || "None") +
row("Sides", e.each ? "One at a time" : "Both at once") +
row("You log", e.t ? "Time" : e.eq === "bw" ? "Reps" : "Weight and reps") +
row("Weight steps", e.eq === "bw" ? "Body weight only" : fmtKg(e.step || 2.5) + " kg") +
"</div>";
}
openSheet(e.n, "", h, { tall: true, ios: true, name: "info" });
};
ACT.iwNoteSet = el => {
const s = activeSession();
if (!s) return;
const i = +el.dataset.i,
R = rowsFor(s, i);
if (!R) return;
const c = currentSet(s, i);
let k = c ? c.k : -1;
if (k < 0)
for (let q = R.rows.length - 1; q >= 0; q--)
if (R.logged[q]) {
k = q;
break;
}
if (k < 0) k = 0;
if (setPad) closeSetPad(true);
setPad = { i, k, f: "reps", buf: "", typed: false };
ACT.kpNote();
};
ACT.noteSave = () => {
const t = $("#noteIn"),
v = ((t && t.value) || "").trim();
if (!noteKey) return closeSheet();
if (noteKey.ref) addEvent("set.note", { ref: noteKey.ref, note: v });
else (typedSets[noteKey.key] = typedSets[noteKey.key] || {}).note = v;
noteKey = null;
if (t) t.blur();
haptic();
closeSheet();
renderPage(true);
};
ACT.kpNote = () => {
if (!setPad) return;
commitSetPad();
const c = setPadContext(),
key = setPadKey(),
cur = c.st ? c.st.note || "" : (typedSets[key] || {}).note || "";
noteKey = { key, ref: c.st ? c.st.id : null, i: setPad.i, k: setPad.k };
const now = new Date(),
dt =
now.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) +
" at " +
now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
closeSetPad(true);
openSheet(
"",
"",
'<div class="nt15 nt19"><div class="nt19-bar"><button class="nt19-bk" data-a="closeSheet" aria-label="Back">' +
ICON.back +
"</button>" +
'<span class="nt20-sp"></span><button class="nt20-b off" data-a="ntUndo" aria-label="Undo">' +
ICON.undo +
"</button>" +
'<button class="nt19-ok" data-a="noteSave" aria-label="Save"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 12.5l4.2 4.2 8.8-9.4"/></svg></button></div>' +
'<p class="nt15-dt">' +
dt +
'</p><h3 class="nt15-h">' +
esc(shortName(c.ex.n, 22)) +
", set " +
(noteKey.k + 1) +
'</h3><textarea id="noteIn" class="nt15-tx" rows="7" placeholder="How did it feel?">' +
esc(cur) +
'</textarea><div class="nt-w">' +
["Easy", "Just right", "Hard", "Pain"].map(w => '<button class="press" data-a="noteWord">' + w + "</button>").join("") +
"</div></div>",
{ name: "note", ios: true, tall: true }
);
const t = $("#noteIn"),
undo = $("#sheet .nt20-b");
noteUndo = [];
try {
t.focus({ preventScroll: true });
const n = t.value.length;
t.setSelectionRange(n, n);
} catch (_) {}
let last = t.value,
tm = 0;
t.addEventListener("input", () => {
const at = Date.now();
if (at - tm > 700 && noteUndo[noteUndo.length - 1] !== last) {
noteUndo.push(last);
if (noteUndo.length > 60) noteUndo.shift();
}
tm = at;
last = t.value;
undo.classList.toggle("off", !noteUndo.length);
});
t.__nt20 = v => {
last = v;
undo.classList.toggle("off", !noteUndo.length);
};
};
ACT.noteWord = el => {
const t = $("#noteIn");
if (!t) return;
const v = t.value.trimEnd();
t.value = v ? v + (/[.,!?]$/.test(v) ? " " : ", ") + el.textContent.toLowerCase() : el.textContent;
t.dispatchEvent(new Event("input"));
haptic();
};
let noteUndo = [];
ACT.ntUndo = () => {
const t = $("#noteIn");
if (!t || !noteUndo.length) return;
const v = noteUndo.pop();
t.value = v;
if (t.__nt20) t.__nt20(v);
haptic();
try {
t.focus({ preventScroll: true });
} catch (_) {}
};
const lastWorkoutOf = exId =>
workoutsOfExercise(exId)
.filter(x => !x.today)
.pop() || null; // the workout before today
function dateTile(d) {
const t = noonOf(d);
return '<span class="dt-t"><i>' + WEEKDAY_NAMES[t.getDay()].slice(0, 3).toUpperCase() + "</i><b>" + t.getDate() + "</b></span>";
}
function shortAgoText(d) {
const n = Math.round((noonOf(isoDate(new Date())) - noonOf(d)) / 864e5);
return n <= 0
? "Today"
: n === 1
? "Yesterday"
: n < 7
? n + "d ago"
: n < 30
? Math.floor(n / 7) + "w ago"
: n < 365
? Math.floor(n / 30) + "mo ago"
: Math.floor(n / 365) + "y ago";
}
ACT.iwList = () => {
const s = activeSession();
if (!s) return;
const lab = ssLabels(s.items),
fixAll = fixDone(s, "f", BACK_FIX.length).every(Boolean);
const row = (i, img, name, sub, on, done) =>
'<button class="iw-lr' +
(on ? " on" : "") +
'" data-a="iwGo" data-i="' +
i +
'">' +
img +
'<span class="m"><b>' +
esc(name) +
"</b><span>" +
sub +
"</span></span>" +
(done ? '<span class="okc">' + ICON.tick + "</span>" : "") +
"</button>";
let h = row(-1, '<span class="iw-lt w">' + warmUpFigure() + "</span>", "Warm-up", PHASES.w.sub, openExercise === -1, phaseIsDone(s, "w"));
s.items.forEach((it, i) => {
const n = Object.keys(loggedByIdx(s, it.ex)).length;
h += row(
i,
'<img class="iw-lt" alt="" src="' + heroPicture(it.ex) + '">',
(getEx(it.ex) || {}).n || it.ex,
(lab[i] ? lab[i] + " · " : "") + n + " of " + it.n + " sets",
openExercise === i,
exDone(s, i)
);
});
h += row(
s.items.length,
'<span class="iw-lt w">' + coolDownFigure() + "</span>",
"Cool-down",
PHASES.c.sub,
openExercise === s.items.length,
phaseIsDone(s, "c")
);
openSheet(
"Exercises",
s.name || "",
'<div class="iw-sheet">' +
h +
'<button class="iw-sb" data-a="addEx" style="margin-top:10px">' +
ICON.plus +
"Add Exercise</button></div>",
{ ios: true, tall: true, name: "iwlist" }
);
};
const niceNumber = v => Math.round(v).toLocaleString("en-US");
let strengthGraph = null;
document.addEventListener("keydown", e => {
if (e.key === "Escape" && PAGE && PAGE.kind === "log" && !openSheetName && !setPad && !numberPad) ACT.minimize();
});
const strengthBox = () => {
const W = Math.max(240, Math.min(innerWidth, 500) - 64);
return { W, H: 172, T: 14, Bm: 132, Lx: 2, Rx: W - 2 };
};
let strengthAverageOn = false;
function strengthHtml(s, it, ex) {
let H = histFor(it.ex, s.id);
const bw = ex.eq === "bw";
const from = new Date();
from.setDate(from.getDate() - 92);
const f = isoDate(from),
T0 = isoDate(new Date());
H = oneRowPerDay(H.filter(x => x.d <= T0));
const recent = H.filter(x => x.d >= f);
H = recent.length >= 2 ? recent : H.slice(-12);
if (H.length < 2) {
const one = H[0] || { d: T0, sets: [{ kg: 0, reps: 0, rir: null }] };
H = [one, one];
}
const B = H.map(x =>
heaviestSet(
x.sets.map(z => ({ kg: z.kg || 0, reps: z.reps || 0 })),
bw
)
), // the heaviest set he really did
V = B.map(b => (bw ? b.reps : b.kg)),
U = bw ? "reps" : "kg",
DT = H.map(x => noonOf(x.d).toLocaleDateString("en-US", { month: "short", day: "numeric" })),
AV = smoothAverage(V),
mean = V.reduce((a, b) => a + b) / V.length,
f1 = v => (bw ? String(Math.round(v)) : fmtNumber(v)) + "<small>" + U + "</small>";
strengthGraph = { V, AV, DT, B, bw, f: f1, top: Math.max(...V), mean };
return (
'<div class="iw-card iw-str' +
(V.every(v => !v) ? " st0" : "") +
(strengthAverageOn ? " av" : "") +
'"><div class="st-hd"><div class="st-ht"><b>Strength</b><span id="stday" aria-live="polite">Last 3 months</span></div>' +
'<div class="st-n"><b id="stavg">' +
f1(mean) +
'</b><span>Average</span></div><div class="st-n"><b id="stval">' +
f1(strengthGraph.top) +
'</b><span id="stlab">' +
(bw ? "Most reps" : "Heaviest") +
'</span></div></div><div class="sch" id="sch">' +
strengthChart(V, DT, AV) +
'</div></div><button class="st-av" data-a="iwStrAv" aria-pressed="' +
strengthAverageOn +
'">Average</button>'
);
}
function strengthScale(V, AV) {
const { T, Bm, Lx, Rx } = strengthBox(),
n = V.length,
all = V.concat(AV),
lo = Math.min(...all),
hi = Math.max(...all),
pad = Math.max(1, (hi - lo) * 0.5),
mn = lo - pad,
mx = hi;
return { n, X: k => Lx + (k * (Rx - Lx)) / Math.max(1, n - 1), Y: v => T + (1 - (v - mn) / (mx - mn || 1)) * (Bm - T) };
}
function strengthChart(V, DT, AV) {
const { W, H, Bm, Lx, Rx } = strengthBox(),
{ n, X, Y } = strengthScale(V, AV),
d = smoothPath(V.map((v, k) => [X(k), Y(v)])),
da = smoothPath(AV.map((v, k) => [X(k), Y(v)]));
const lab = [];
[
[0, "start"],
[n - 1, "end"],
[n >= 5 ? Math.round((n - 1) / 2) : -1, "middle"],
].forEach(([k, anc]) => {
if (k >= 0 && !lab.some(l => DT[l.k] === DT[k] || Math.abs(X(l.k) - X(k)) < 70)) lab.push({ k, anc });
});
const id = "sfv" + ++gradientCount,
line = (x, a, b, c) => '<path class="' + c + '" d="M' + x.toFixed(1) + " " + a + "V" + b + '"/>';
let ticks = "";
const step = (Rx - Lx) / 14;
for (let q = 0; q <= 14; q++) {
const x = Lx + q * step;
if (!lab.some(l => Math.abs(X(l.k) - x) < 5)) ticks += line(x, Bm + 9, Bm + 12, "stt");
}
lab.forEach(l => {
const x = l.anc === "start" ? 0 : l.anc === "end" ? W : X(l.k);
ticks +=
line(X(l.k), Bm + 6, Bm + 14, "stt on") +
'<text x="' +
x.toFixed(1) +
'" y="' +
(Bm + 32) +
'" class="sct" text-anchor="' +
l.anc +
'">' +
DT[l.k] +
"</text>";
});
return (
'<svg width="' +
W +
'" height="' +
H +
'" viewBox="0 0 ' +
W +
" " +
H +
'"><defs><linearGradient id="' +
id +
'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="sg1"/><stop offset="1" class="sg2"/></linearGradient></defs>' +
'<path class="sar" d="' +
d +
"L" +
X(n - 1).toFixed(1) +
" " +
Bm +
"L" +
Lx +
" " +
Bm +
'Z" fill="url(#' +
id +
')"/><path class="sln" d="' +
d +
'"/><path class="sav" pathLength="1" d="' +
da +
'"/><g class="scrub">' +
line(0, 0, Bm, "sl") +
'<circle class="sp" r="5"/></g>' +
ticks +
"</svg>"
);
}
function bindStrengthGlide() {
const box = document.getElementById("sch");
if (!box || box._sb || !strengthGraph) return;
box._sb = 1;
const D = strengthGraph,
{ n, X, Y } = strengthScale(D.V, D.AV),
{ Lx, Rx } = strengthBox(),
svg = box.querySelector("svg"),
mark = svg.querySelector(".scrub"),
dot = svg.querySelector(".sp"),
day = $("#stday"),
val = $("#stval"),
lab = $("#stlab"),
avg = $("#stavg"),
word = lab.textContent;
let on = false,
last = -1;
const show = e => {
const k = Math.max(
0,
Math.min(n - 1, Math.round((e.clientX - svg.getBoundingClientRect().left - Lx) / ((Rx - Lx) / Math.max(1, n - 1))))
);
if (k === last) return;
if (last >= 0) haptic();
last = k;
mark.style.opacity = "1";
mark.style.transform = "translateX(" + X(k).toFixed(1) + "px)";
dot.setAttribute("cy", Y(D.V[k]).toFixed(1));
day.textContent = D.DT[k];
val.innerHTML = D.f(D.V[k]);
lab.textContent = D.bw ? word : D.B[k].reps + " reps";
if (strengthAverageOn) avg.innerHTML = D.f(D.AV[k]);
};
const done = () => {
on = false;
last = -1;
mark.style.opacity = "0";
day.textContent = "Last 3 months";
val.innerHTML = D.f(D.top);
lab.textContent = word;
avg.innerHTML = D.f(D.mean);
};
box.addEventListener("pointerdown", e => {
on = true;
show(e);
});
box.addEventListener("pointermove", e => {
if (on || e.pointerType === "mouse") show(e);
});
["pointerup", "pointercancel", "pointerleave"].forEach(ev => box.addEventListener(ev, done));
}
ACT.iwStrAv = el => {
strengthAverageOn = !strengthAverageOn;
el.setAttribute("aria-pressed", strengthAverageOn);
el.previousElementSibling.classList.toggle("av", strengthAverageOn);
haptic();
};
const smoothAverage = V =>
V.map((v, k) => {
const w = V.slice(Math.max(0, k - 1), k + 2);
return w.reduce((a, b) => a + b) / w.length;
});
const isoDate = dt => dt.getFullYear() + "-" + pad2(dt.getMonth() + 1) + "-" + pad2(dt.getDate());
const noonOf = d => new Date(d + "T12:00:00");
function workoutsOfExercise(exId) {
const s = activeSession(),
H = histFor(exId, s ? s.id : undefined).map(x => ({ d: x.d, sets: x.sets }));
if (s) {
const now = sessionSets(s.id).filter(x => x.exId === exId);
if (now.length) H.push({ d: s.d || isoDate(new Date()), sets: now, today: 1 });
}
return H;
}
function oneRowPerDay(H) {
const out = [];
H.forEach(x => {
const l = out[out.length - 1];
if (l && l.d === x.d) {
l.sets = l.sets.concat(x.sets);
l.n++;
if (x.today) l.today = x.today;
} else out.push(Object.assign({}, x, { n: 1 }));
});
return out;
}
const heaviestSet = (L, bw) => L.reduce((b, z) => ((bw ? z.reps >= b.reps : z.kg > b.kg || (z.kg === b.kg && z.reps >= b.reps)) ? z : b));
const hasNoWeights = (ex, H) => (ex || {}).eq === "bw" || !H.some(x => x.sets.some(z => z.kg > 0));
function buildExercisePage(key) {
const m = key.match(/^n4h_(.+)__(\w+)$/);
if (!m) return;
const exId = m[1],
k = m[2] === "t" ? null : m[2],
RK = ["D", "W", "M", "6M", "Y"];
const ex = getEx(exId) || { n: exId },
C = k ? PAGE_COLORS[k] || AQUA : AQUA,
T = isoDate(new Date());
const H = oneRowPerDay(workoutsOfExercise(exId))
.map(x => ({ d: x.d, n: x.n, sets: x.sets.map(z => ({ kg: z.kg || 0, reps: z.reps || 0 })) }))
.filter(x => x.d <= T && x.sets.length),
bw = hasNoWeights(ex, H),
unit = bw ? "reps" : "kg",
X = { bw, t: bw ? "Most reps" : "Heaviest" };
const page = pageShell(esc(shortName(ex.n, 22)), "n4-hx3" + (k === "p" ? " n4-k-rec" : ""), "", "", "--c:" + C[0] + ";--c2:" + C[1]);
const put = (R, below) => {
HOME_PAGES[key] = { h: page, i: { unit, ranges: R, avgRanges: ["M", "6M", "Y"], below, def: "M", rk: RK } };
};
const none = t => ({
ex: Object.assign({ sets: [], days: [] }, X),
kind: "bars",
line: true,
label: X.t,
value: "0",
bars: [0],
max: 10,
ticks: [0, 5, 10],
bw: 0.6,
empty: t,
});
if (!H.length) {
const e = none("No workouts yet");
return put({ D: e, W: e, M: e, "6M": e, Y: e }, {});
}
const best = x => heaviestSet(x.sets, bw),
val = z => (bw ? z.reps : z.kg),
day1 = d => {
const t = noonOf(d);
return (
WEEKDAY_NAMES[t.getDay()].slice(0, 3) +
" " +
t.getDate() +
" " +
MONTHS[t.getMonth()].slice(0, 3) +
(t.getFullYear() !== new Date().getFullYear() ? " " + t.getFullYear() : "")
);
};
const last = H[H.length - 1],
cnt = x => x.sets.length + (x.sets.length === 1 ? " set" : " sets");
const rows = list => {
const L = list.slice().reverse().slice(0, 14),
n = {};
L.forEach(x => {
const q = x.d.slice(0, 7);
n[q] = (n[q] || 0) + x.n;
});
let out = "",
mon = "";
L.forEach(x => {
const q = x.d.slice(0, 7),
t = noonOf(x.d);
if (q !== mon) {
if (mon) out += "</div>";
out +=
'<h3 class="dc-mh"><b>' +
MONTHS[t.getMonth()] +
(t.getFullYear() !== new Date().getFullYear() ? " " + t.getFullYear() : "") +
"</b><span>" +
n[q] +
(n[q] === 1 ? " workout" : " workouts") +
'</span></h3><div class="dc-l">';
mon = q;
}
out +=
'<div class="dc-c">' +
dateTile(x.d) +
'<div class="dc-m"><b>' +
setText(best(x), bw) +
"<span> · " +
cnt(x) +
'</span></b></div><i class="dc-a">' +
shortAgoText(x.d) +
"</i></div>";
});
return out + (mon ? "</div>" : "");
};
const below = L =>
'<h2 class="n4-sh">Workouts</h2>' +
(L.length ? rows(L) : '<p class="hx3-no">No workouts in this time.</p>') +
'<div style="height:calc(var(--sab) + 30px)"></div>';
const st = bw ? 1 : 2.5,
nice = (lo, hi) => {
const pad = Math.max(st, (hi - lo) * 0.3);
let a = Math.floor((lo - pad) / st) * st,
b = Math.ceil((hi + pad) / st) * st;
if (a < 0) a = 0;
if (b - a < 2 * st) b = a + 2 * st;
if (((b - a) / st) % 2) b += st;
return [a, b];
};
const line = (L, at, o) => {
if (!L.length) return Object.assign(none("No workouts in this time"), o);
const B = L.map(best),
V = B.map(val),
av = smoothAverage(V),
[lo, hi] = nice(Math.min(...V), Math.max(...V));
return Object.assign(
{
kind: "bars",
line: true,
nodots: true,
label: X.t,
value: fmtNumber(Math.max(...V)),
bars: V,
xs: L.map(x => at(x.d)),
av,
mean: V.reduce((a, b) => a + b, 0) / V.length,
min: lo,
max: hi,
ticks: [lo, (lo + hi) / 2, hi],
bw: 0.6,
tips: L.map(x => day1(x.d)),
ex: Object.assign({ sets: B }, X),
avg: L.length > 1 ? { v: 0, label: "Average", text: "" } : undefined,
},
o
);
};
const R = {},
bl = {},
add = (r, L, at, o) => {
R[r] = line(L, at, o);
bl[r] = below(L);
};
{
const L = last.sets,
V = L.map(val),
n = L.length,
[lo, hi] = nice(Math.min(...V.filter(Boolean).concat(Math.max(...V))), Math.max(...V));
R.D = {
kind: "bars",
line: true,
nodots: true,
label: X.t,
value: fmtNumber(Math.max(...V)),
bars: V,
min: lo,
max: hi,
ticks: [lo, (lo + hi) / 2, hi],
bw: 0.6,
vl: [],
tips: L.map((z, i) => "Set " + (i + 1)),
ex: Object.assign({ sets: L, by: 1, j: L.lastIndexOf(best(last)) }, X),
xl: L.map((z, i) => ({ x: (i + 0.5) / n, t: (n <= 7 ? "Set " : "") + (i + 1), c: 1 })),
};
bl.D = below([last]);
}
const wd = [...Array(7)].map((_, i) => shiftDay(T, i - 6)),
md = [...Array(30)].map((_, i) => shiftDay(T, i - 29)),
from = d => H.filter(x => x.d >= d);
add("W", from(wd[0]), d => (wd.indexOf(d) + 0.5) / 7, {
xl: wd.map((d, i) => ({ x: i / 7, t: WEEKDAY_NAMES[dateOf(d).getDay()].slice(0, 3), on: d === T })),
vl: [...Array(8)].map((_, i) => i / 7),
avg: undefined,
});
add("M", from(md[0]), d => (md.indexOf(d) + 0.5) / 30, { xl: fiveColumns(md).xl, vl: fiveColumns(md).vl });
[
["6M", 6],
["Y", 12],
].forEach(([r, n]) => {
const G = monthsInWeeks(n, weekStartDay());
add(
r,
from(G.from),
d => {
const q = d.slice(0, 7),
i = G.ms.indexOf(q);
return (i + (+d.slice(8) - 0.5) / new Date(+q.slice(0, 4), +q.slice(5), 0).getDate()) / n;
},
{ xl: G.xl, vl: G.vl }
);
});
put(R, bl);
}
ACT.openEx = el => {
haptic();
openPage({ kind: exercisePageKind(el.dataset.ex, toneForExercise(el)) });
};
const exercisePageKind = (exId, k) => "n4h_" + exId + "__" + (k || "t");
ACT.iwHist = el => {
const s = activeSession();
if (!s) return;
const i = +el.dataset.i,
it = s.items[i];
closeSheet();
haptic();
openPage({ kind: exercisePageKind(it.ex, "d") });
};
ACT.n4exd = el => {
const nm = el.dataset.x,
id =
el.dataset.i ||
(allExercises().find(x => x.n === nm) || EXERCISES.find(x => x.n.toLowerCase() === String(nm).toLowerCase()) || {}).id;
if (!id) return;
haptic();
openPage({ kind: exercisePageKind(id, toneForExercise(el)) });
}; // rows give the id, so any exercise in the log opens, his own ones too
const pauseKey = s => "nitfit:pause:" + s.id;
function pauseOf(s) {
try {
return JSON.parse(localStorage.getItem(pauseKey(s)) || "null") || { at: null, total: 0 };
} catch (_) {
return { at: null, total: 0 };
}
}
function elapsed(s) {
const P = pauseOf(s);
return (P.at || Date.now()) - Date.parse(s.startTs) - (P.total || 0);
}
ACT.pauseToggle = () => {
const s = activeSession();
if (!s) return;
const P = pauseOf(s);
if (P.at) {
P.total = (P.total || 0) + Date.now() - P.at;
P.at = null;
toast("Workout resumed");
} else {
P.at = Date.now();
toast("Workout paused");
}
try {
localStorage.setItem(pauseKey(s), JSON.stringify(P));
} catch (_) {}
closeSheet();
haptic();
if (PAGE) renderPage(true);
else drawMiniPlayer();
};
ACT.iwPause = () => {
const s = activeSession();
if (!s) return;
const P = pauseOf(s);
if (P.at) return ACT.pauseToggle();
P.at = Date.now();
try {
localStorage.setItem(pauseKey(s), JSON.stringify(P));
} catch (_) {}
haptic();
renderPage(true);
pauseScreenHtml();
};
ACT.iwMenu = () => {
const s = activeSession();
if (!s) return;
const i = openExercise,
inEx = i >= 0 && i < s.items.length;
const row = (ic, t, a) => '<button class="iw-mr" data-a="' + a + '">' + ic + "<b>" + t + "</b></button>";
let h =
'<div class="iw-mg">' +
row(ICON.list, "All exercises", "iwList") +
row(ICON.plus, "Add exercise", "addEx") +
(inEx ? row(ICON.skip, "Skip exercise", "iwSkip") : "") +
row(TRUMP_CARD, "Trump Card", "iwTrump") +
row(ICON.gear, "Settings", "iwSettings") +
"</div>";
openSheet("", "", '<div class="iw-sheet iw8">' + h + "</div>", { ios: true, name: "iwmenu" });
};
ACT.iwSetTog = el => {
const k = el.dataset.k,
cur = setOn(k, el.dataset.def === "1");
addEvent("settings.upserted", { [k]: !cur });
haptic();
if (k === "keepAlive" && cur) wakeOff();
ACT.iwSettings();
};
ACT.iwDropMenu = () => {
const s = activeSession(),
i = openExercise,
R = rowsFor(s, i);
closeSheet();
resumeIfPaused(s);
let k = -1;
for (let q = R.rows.length - 1; q >= 0; q--)
if (R.logged[q]) {
k = q;
break;
}
if (k < 0) k = (currentSet(s, i) || { k: 0 }).k;
addDropSet(s, i, k);
};
function pauseScreenHtml() {
const s = activeSession();
if (!s) return;
const i = openExercise,
inEx = i >= 0 && i < s.items.length,
d = ' data-i="' + i + '"',
t = hundredthsClock(elapsed(s));
let h =
'<div class="pz-top"><button class="gl8 pz-go" data-a="iwPzResume" aria-label="Resume workout">' +
ICON.restart +
'</button><div class="pz-t' +
(t.length > 8 ? " lg" : "") +
'" id="pzclock">' +
t +
"</div>" +
'<button class="gl8" data-a="iwPzAll" aria-label="All exercises">' +
ICON.list +
"</button></div>";
h += '<button class="iw-sb red" data-a="finish">' + ICON.close + "End workout</button>";
if (inEx)
h +=
'<div class="iw-half"><button class="iw-sb" data-a="iwDropMenu">' +
ICON.arrowDown +
'Drop set</button><button class="iw-sb" data-a="ssPick"' +
d +
">" +
ICON.superset +
"Superset</button></div>";
h +=
'<div class="iw-half">' +
(inEx ? '<button class="iw-sb red2" data-a="removeEx"' + d + ">" + ICON.trash + "Remove</button>" : "") +
'<button class="iw-sb" data-a="iwSettings">' +
ICON.gear +
"Settings</button></div>";
openSheet("", "", '<div class="iw-sheet iw8 pz">' + h + "</div>", { ios: true, name: "iwpause" });
tickPauseScreen();
}
function tickPauseScreen() {
const el = document.getElementById("pzclock"),
s = activeSession();
if (!el || !s || openSheetName !== "iwpause") return;
const t = hundredthsClock(elapsed(s));
if (el.textContent !== t) {
el.textContent = t;
el.classList.toggle("lg", t.length > 8);
}
requestAnimationFrame(tickPauseScreen);
}
ACT.iwPzAll = () => {
haptic();
ACT.iwList();
};
let pauseResuming = 0;
ACT.iwPzResume = () => {
const s = activeSession();
if (!s) return;
const t = Date.now();
if (t - pauseResuming < 700) return;
pauseResuming = t;
resumeIfPaused(s);
closeSheet();
haptic();
if (PAGE) renderPage(true);
else drawMiniPlayer();
};
const WORKOUT_OPTIONS = [
["vibe", "Vibration", "When you finish a set", true],
["cdBeep", "Countdown sound", "3, 2, 1, go", true],
["ssScroll", "Jump to the partner exercise", "For supersets", true],
["autoNext", "Next exercise by itself", "When every set is done", true],
["keepAlive", "Keep the screen on", "During a workout", true],
];
ACT.iwSettings = () => {
const s = activeSession(),
vol = S.settings.vol == null ? 1 : S.settings.vol;
let h =
'<p class="iw-cap s22">Sound</p><div class="iw-seg s22">' +
[
["0", "Off"],
["0.35", "Soft"],
["0.6", "Normal"],
["1", "Loud"],
]
.map(
([v, n]) =>
'<button class="' + (Math.abs(vol - +v) < 0.01 ? "on" : "") + '" data-a="iwSetVol22" data-v="' + v + '">' + n + "</button>"
)
.join("") +
"</div>";
h +=
'<div class="iw-mg">' +
WORKOUT_OPTIONS.map(r => {
const on = setOn(r[0], r[3]);
return (
'<button class="iw-mr sw8" data-a="iwSetTog" data-k="' +
r[0] +
'" data-def="' +
(r[3] ? 1 : 0) +
'"><span class="m"><b>' +
r[1] +
"</b><span>" +
r[2] +
'</span></span><i class="tg8' +
(on ? " on" : "") +
'"><i></i></i></button>'
);
}).join("") +
"</div>";
openSheet("Settings", "", '<div class="iw-sheet iw8">' + h + "</div>", { ios: true, name: "iwset" });
};
ACT.iwSetVol22 = el => {
addEvent("settings.upserted", { vol: +el.dataset.v });
if (+el.dataset.v) beep();
ACT.iwSettings();
};
let barClockFrame = 0;
function drawBarClock() {
const el = document.getElementById("iwclk"),
s = el && activeSession();
if (!s || document.hidden) {
barClockFrame = 0;
return;
}
const at = performance.now(),
e0 = elapsed(s),
run = !pauseOf(s).at,
f = now => {
if (!el.isConnected || document.hidden) {
barClockFrame = 0;
return void setTimeout(runBarClock, 0);
}
const t = hundredthsClock(e0 + (run ? now - at : 0));
if (el.textContent !== t) el.textContent = t;
if (now - at > 400) return drawBarClock();
barClockFrame = requestAnimationFrame(f);
};
barClockFrame = requestAnimationFrame(f);
}
function runBarClock() {
if (!barClockFrame && document.getElementById("iwclk")) drawBarClock();
}
document.addEventListener("visibilitychange", runBarClock);
ACT.minimize = (y0, v) => {
const close = () => {
closeSheet();
PAGE = null;
pageStack = [];
renderPage();
render();
};
if (!(PAGE && PAGE.kind === "log") || reducedMotion()) return close();
shrinkToMini(close, typeof y0 === "number" ? y0 : 0, typeof v === "number" ? v : 0);
};
const APPLE_EASE = "cubic-bezier(.32,.72,0,1)";
function rectOf(el) {
if (!el || el.hidden) return null;
const r = el.getBoundingClientRect();
return r.width ? r : null;
}
function miniPlayerBox() {
return rectOf($("#mini")) || { left: innerWidth / 2 - 140, width: 280, top: innerHeight - 150, height: 56 };
}
const reducedMotion = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
const clipTo = (R, r) =>
"inset(" +
R.top.toFixed(1) +
"px " +
(innerWidth - R.left - R.width).toFixed(1) +
"px " +
(innerHeight - R.top - R.height).toFixed(1) +
"px " +
R.left.toFixed(1) +
"px round " +
r +
"px)";
const CLIP_FULL = "inset(0px 0px 0px 0px round 0px)";
function flyBar(F, R, out) {
if (!F) return;
const bar = F.querySelector("#iwbar"),
B = rectOf(bar);
if (!B) return;
const sx = R.width / B.width,
sy = R.height / B.height,
tx = R.left + R.width / 2 - (B.left + B.width / 2),
ty = R.top + R.height / 2 - (B.top + B.height / 2);
const cs = getComputedStyle(bar).transform,
base = cs && cs !== "none" ? cs : "";
const away = "translate(" + tx.toFixed(1) + "px," + ty.toFixed(1) + "px) " + base + " scale(" + sx.toFixed(3) + "," + sy.toFixed(3) + ")",
home = base || "none";
bar.style.transformOrigin = "50% 50%";
return bar.animate(
out
? [
{ transform: home, opacity: 1 },
{ opacity: 1, offset: 0.7 },
{ transform: away, opacity: 0 },
]
: [
{ transform: away, opacity: 0 },
{ opacity: 1, offset: 0.35 },
{ transform: home, opacity: 1 },
],
{ duration: out ? 470 : 540, easing: APPLE_EASE, fill: out ? "forwards" : "none" }
);
}
function growFromMini(R, mini) {
const pg = $("#page"),
M = $("#main"),
F = $("#iwfix"),
w = pg.querySelector(".iw");
pg.style.transformOrigin = "";
pg.animate(
[
{ clipPath: clipTo(R, 28), webkitClipPath: clipTo(R, 28), backgroundColor: "#3A3A3E" },
{ backgroundColor: "#1C1C1E", offset: 0.4 },
{ clipPath: CLIP_FULL, webkitClipPath: CLIP_FULL, backgroundColor: "#000" },
],
{ duration: 560, easing: APPLE_EASE }
);
if (w)
w.animate(
[
{ transform: "translateY(" + Math.round((R.top - innerHeight * 0.5) * 0.35) + "px) scale(.94)", opacity: 0 },
{ opacity: 1, offset: 0.45 },
{ transform: "none", opacity: 1 },
],
{ duration: 560, easing: APPLE_EASE }
);
if (M)
M.animate(
[
{ transform: "none", opacity: 1 },
{ transform: "scale(.93)", opacity: 0.4 },
],
{ duration: 560, easing: APPLE_EASE }
);
flyBar(F, R, false);
if (mini) {
const g = mini.cloneNode(true);
g.removeAttribute("id");
g.className = "iwghost";
g.hidden = false;
g.setAttribute("style", "left:" + R.left + "px;top:" + R.top + "px;width:" + R.width + "px;height:" + R.height + "px");
document.body.appendChild(g);
g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: "ease-out" }).onfinish = () => g.remove();
}
}
let workoutFalling = 0;
function shrinkToMini(close, y0, v) {
const pg = $("#page"),
M = $("#main"),
F = $("#iwfix"),
Hh = innerHeight;
const mt = M ? M.style.transform || "scale(.93)" : "",
mo = M ? M.style.opacity || ".4" : "",
r0 = y0 > 0 ? pg.style.borderRadius || "38px" : "0px";
const Fc = F ? F.cloneNode(true) : null;
pg.classList.add("vup");
workoutFalling = Date.now();
close();
pg.style.transform = "";
pg.style.borderRadius = "";
pg.style.transformOrigin = "";
if (M) {
M.style.transform = "";
M.style.opacity = "";
M.style.transition = "";
}
const R = miniPlayerBox(),
left = Math.max(80, Hh - y0);
const dur = Math.round(Math.max(280, Math.min(480, v > 0.35 ? (left / v) * 1.3 : 330 + (150 * left) / Hh)));
const a = pg.animate(
[
{ transform: "translate3d(0," + y0.toFixed(1) + "px,0)", borderRadius: r0 },
{ borderRadius: "38px", offset: 0.2 },
{ transform: "translate3d(0," + (Hh + 30) + "px,0)", borderRadius: "38px" },
],
{ duration: dur, easing: "cubic-bezier(.25,.75,.3,1)", fill: "forwards" }
);
a.onfinish = () => {
a.cancel();
workoutFalling = 0;
requestAnimationFrame(() => {
if (!PAGE || PAGE.kind !== "log") pg.classList.remove("vup");
});
};
if (M)
M.animate(
[
{ transform: mt, opacity: mo },
{ transform: "none", opacity: 1 },
],
{ duration: dur, easing: "cubic-bezier(.25,.75,.3,1)" }
);
if (Fc) {
Fc.id = "iwfixg";
Fc.style.pointerEvents = "none";
Fc.style.zIndex = "46";
document.body.appendChild(Fc);
const fa = flyBar(Fc, R, true);
if (fa) fa.onfinish = () => Fc.remove();
else Fc.remove();
}
const m = $("#mini");
if (m && !m.hidden)
m.animate(
[
{ opacity: 0, transform: "translateY(10px)" },
{ opacity: 0, transform: "translateY(10px)", offset: 0.35 },
{ opacity: 1, transform: "none" },
],
{ duration: dur + 60, easing: "ease-out", fill: "backwards" }
);
const T = $("#tabs");
if (T && !T.hidden) T.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: Math.round(dur * 0.4), fill: "backwards" });
}
(() => {
let y0 = null,
x0 = 0,
on = false,
dy = 0,
lt = 0,
ly = 0,
v = 0;
const rad = d => Math.min(38, d * 0.6);
const paint = d => {
const pg = $("#page"),
M = $("#main"),
F = $("#iwfix"),
p = Math.min(1, d / (innerHeight * 0.8));
pg.style.transformOrigin = "";
pg.style.transform = "translate3d(0," + d.toFixed(1) + "px,0)";
pg.style.borderRadius = rad(d).toFixed(1) + "px";
if (M) {
M.style.transition = "none";
M.style.transform = "scale(" + (0.93 + 0.07 * p).toFixed(4) + ")";
M.style.opacity = (0.4 + 0.6 * p).toFixed(3);
}
if (F) F.style.transform = "translate3d(0," + d.toFixed(1) + "px,0)";
};
const clear = () => {
const pg = $("#page"),
M = $("#main"),
F = $("#iwfix");
pg.style.transform = "";
pg.style.borderRadius = "";
if (M) {
M.style.transform = "";
M.style.opacity = "";
M.style.transition = "";
}
if (F) F.style.transform = "";
};
document.addEventListener(
"touchstart",
e => {
const pg = $("#page");
y0 = null;
on = false;
if (
!PAGE ||
PAGE.kind !== "log" ||
!pg ||
pg.scrollTop > 1 ||
openSheetName ||
setPad ||
e.touches.length > 1 ||
e.target.closest(".iw-chips8,#sch,.iw-bar,#iwfix,input,textarea")
)
return;
y0 = ly = e.touches[0].clientY;
x0 = e.touches[0].clientX;
lt = Date.now();
v = 0;
dy = 0;
},
{ passive: true }
);
document.addEventListener(
"touchmove",
e => {
if (y0 == null) return;
const y = e.touches[0].clientY,
d = y - y0,
dx = Math.abs(e.touches[0].clientX - x0),
pg = $("#page");
if (!on) {
if (d < 0 || dx > Math.max(d, 4) || pg.scrollTop > 1) {
if (d < 0 || dx > 8) y0 = null;
return;
}
if (d < 2) {
if (e.cancelable) e.preventDefault();
return;
}
on = true;
}
if (e.cancelable) e.preventDefault();
const now = Date.now();
v = (y - ly) / Math.max(1, now - lt);
ly = y;
lt = now;
dy = Math.max(0, d);
paint(dy);
},
{ passive: false }
);
const end = () => {
if (y0 == null) return;
y0 = null;
if (!on) return;
on = false;
if (dy > innerHeight * 0.25 || (dy > 50 && v > 0.45)) {
haptic();
ACT.minimize(dy, Math.max(0, v));
return;
}
const pg = $("#page"),
M = $("#main"),
F = $("#iwfix"),
t0 = pg.style.transform,
r0 = pg.style.borderRadius,
mt = M ? M.style.transform : "",
mo = M ? M.style.opacity : "",
ft = F ? F.style.transform : "";
clear();
pg.animate(
[
{ transform: t0, borderRadius: r0 },
{ transform: "none", borderRadius: "0px" },
],
{ duration: 440, easing: APPLE_EASE }
);
if (M && mt)
M.animate(
[
{ transform: mt, opacity: mo },
{ transform: "scale(.93)", opacity: 0.4 },
],
{ duration: 440, easing: APPLE_EASE }
);
if (F && ft) F.animate([{ transform: ft }, { transform: "none" }], { duration: 440, easing: APPLE_EASE });
};
document.addEventListener("touchend", end, { passive: true });
document.addEventListener("touchcancel", end, { passive: true });
})();
ACT.miniSkip = () => {
const s = activeSession();
if (!s) return;
const cur = pickOpenExercise(s);
let n = s.items.length;
for (let j = cur + 1; j < s.items.length; j++)
if (!exDone(s, j)) {
n = j;
break;
}
openExercise = Math.min(s.items.length, n);
haptic();
drawMiniPlayer();
};
function drawMiniPlayer() {
const m = $("#mini"),
s = activeSession(),
show = !!(s && !PAGE && (isStandalone() || /dev/.test(location.search)));
m.hidden = !show;
document.body.classList.toggle("hasmini", show);
if (!show) return;
const ci = pickOpenExercise(s),
P = pauseOf(s),
n = s.items.length,
inEx = ci >= 0 && ci < n,
it = inEx ? s.items[ci] : null,
ex = it ? getEx(it.ex) || {} : null;
const R = inEx ? rowsFor(s, ci) : null,
done = R ? R.rows.filter((r, k) => R.logged[k]).length : 0,
tot = it ? it.n || (R ? R.rows.length : 0) : 0;
const ph = inEx ? null : ci >= n ? "c" : "w",
PL = ph ? phaseMoves(s, ph) : null,
pd = ph ? fixDone(s, ph, PL.length).filter(Boolean).length : 0;
const p = tot ? done / tot : ph ? pd / PL.length : 0,
L = 2 * Math.PI * 20;
const name = inEx ? shortName(ex.n || "", 17) : ph === "c" ? "Cool-down" : "Warm-up",
sub = inEx ? "Set " + Math.min(tot, done + 1) + " of " + tot : "Move " + Math.min(PL.length, pd + 1) + " of " + PL.length;
m.innerHTML =
'<button class="m19" data-a="resume" aria-label="Open workout"><span class="m19-t"><svg viewBox="0 0 46 46"><circle cx="23" cy="23" r="20" class="tr"/><circle cx="23" cy="23" r="20" class="pr" stroke-dasharray="' +
L.toFixed(1) +
'" stroke-dashoffset="' +
(L * (1 - p)).toFixed(1) +
'"/></svg>' +
(it
? '<span class="m19-i">' + tallThumb(it.ex) + "</span>"
: '<span class="m19-i e' + (ph === "c" ? " cool" : "") + '">' + (ph === "c" ? coolDownFigure(s) : warmUpFigure(s)) + "</span>") +
'</span><span class="m19-x"><b>' +
esc(name) +
"</b><small>" +
sub +
' · <span class="clock' +
(P.at ? " paused" : "") +
'" id="mclock">' +
fmtClock(elapsed(s)) +
"</span></small></span></button>" +
'<button class="mb" data-a="pauseToggle" aria-label="' +
(P.at ? "Resume" : "Pause") +
'">' +
(P.at ? ICON.play : ICON.pause) +
'</button><button class="mb m19n" data-a="miniSkip" aria-label="Next exercise">' +
ICON.skip +
"</button>";
}
function syncFoldedTab() {
let f = document.getElementById("fold");
const T = $("#tabs");
if (!T) return;
const ico = t => {
const b = T.querySelector('[data-tab="' + t + '"] .tic svg.f') || T.querySelector('[data-tab="' + t + '"] .tic svg');
return b ? b.outerHTML : "";
};
if (!f) {
f = document.createElement("div");
f.id = "fold";
document.body.appendChild(f);
}
if (f.dataset.tab !== TAB || !f.querySelector(".fb"))
f.innerHTML = '<button class="fb" data-a="iwUnfold" aria-label="Show tabs">' + ico(TAB) + "</button>";
f.dataset.tab = TAB;
}
ACT.iwUnfold = () => {
haptic();
foldTabBar(false);
};
let OPEN_EXERCISE_KEY = null; // the workout openExercise belongs to
const openExerciseFor = s => "nitfit:logi:" + s.id;
const HALF_SHEETS = ["note", "Swap"];
function offsetTopIn(el, anc) {
let y = 0,
e = el;
while (e && e !== anc) {
y += e.offsetTop;
e = e.offsetParent;
}
return y;
}
(() => {
const pg = document.getElementById("page");
if (!pg) return;
let q = 0;
pg.addEventListener(
"scroll",
() => {
if (q) return;
q = requestAnimationFrame(() => {
q = 0;
layStacks();
});
},
{ passive: true }
);
addEventListener("resize", () => requestAnimationFrame(layStacks));
})();
let openMonths = {},
openMonthsOf = "",
safeArea = null;
const stackHeight = (n, open) => (open ? n * 74 + (n - 1) * 10 : 74 + 11 * Math.min(n - 1, 2));
const STACK_ARROW =
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 9.5l5.5 5.5 5.5-5.5"/></svg>';
function prepareStacks(pg) {
if (openMonthsOf !== PAGE.kind) {
openMonths = {};
openMonthsOf = PAGE.kind;
}
pg.querySelectorAll("h3.dc-mh").forEach(hd => {
if (hd.parentNode.classList.contains("ns-g")) return;
const l = hd.nextElementSibling;
if (!l || !l.classList.contains("dc-l")) return;
const g = document.createElement("div");
g.className = "ns-g";
hd.parentNode.insertBefore(g, hd);
g.appendChild(hd);
g.appendChild(l);
const C = [...l.querySelectorAll(".dc-c")],
n = C.length,
mk = (hd.querySelector("b") || hd).textContent;
g.dataset.m = mk;
g.dataset.n = String(n);
C.forEach((c, k) => c.style.setProperty("--k", String(k)));
if (n > 1) hd.insertAdjacentHTML("beforeend", '<button class="ns-less" data-a="nsLess">' + STACK_ARROW + "Show less</button>");
const open = n <= 1 || !!openMonths[mk];
g.classList.toggle("cl", !open);
l.style.height = stackHeight(n, open) + "px";
});
}
function toggleStack(g, open) {
const l = g.querySelector(".dc-l"),
n = +g.dataset.n;
if (n < 2) return;
openMonths[g.dataset.m] = open;
g.querySelectorAll(".dc-c").forEach(c => {
c.style.transform = "";
c.style.opacity = "";
c.style.zIndex = "";
c.style.removeProperty("--tk");
c.__on = 0;
});
l.style.transform = "";
l.style.opacity = "";
l.__on = 0;
const h0 = l.offsetHeight,
h1 = stackHeight(n, open),
after = [];
for (let e = g.nextElementSibling; e; e = e.nextElementSibling) after.push(e);
g.classList.add("anim");
g.classList.toggle("op", open);
void g.offsetWidth;
g.classList.toggle("cl", !open);
l.style.height = h1 + "px";
haptic();
if (!wantsNoMotion())
after.forEach(e => {
if (e.animate)
e.animate([{ transform: "translateY(" + (h0 - h1) + "px)" }, { transform: "none" }], {
duration: 340,
easing: "cubic-bezier(.3,.85,.35,1)",
});
});
clearTimeout(g.__t);
g.__t = setTimeout(() => {
g.classList.remove("anim", "op");
layStacks();
}, 360);
}
document.addEventListener("click", e => {
const l = e.target.closest && e.target.closest(".ns-g.cl .dc-l");
if (l) toggleStack(l.closest(".ns-g"), true);
});
ACT.nsLess = el => {
const g = el.closest(".ns-g");
if (g) toggleStack(g, false);
};
function layStacks() {
const pg = $("#page");
if (!pg || !PAGE || !String(PAGE.kind || "").startsWith("n4h_")) return;
prepareStacks(pg);
if (!safeArea || safeArea.w !== innerWidth || safeArea.h !== innerHeight) {
const cs = getComputedStyle(document.documentElement);
safeArea = {
w: innerWidth,
h: innerHeight,
sab: parseFloat(cs.getPropertyValue("--sab")) || 0,
sat: parseFloat(cs.getPropertyValue("--sat")) || 0,
};
} // once, not on every frame of a scroll
const sab = safeArea.sab,
sat = safeArea.sat,
gap = Math.max(sab, 14) + 52;
if (pg.__nsb !== gap) {
pg.__nsb = gap;
pg.style.setProperty("--nsb", gap + "px");
}
const B = pg.getBoundingClientRect().bottom - gap,
top0 = pg.getBoundingClientRect().top,
st = pg.scrollTop,
P = 84,
H = 74;
let z = 600;
const T = top0 + sat + 6;
const fadeTop = (u, y, h) => {
const tp = T - y;
if (tp > 0) {
u.style.opacity = Math.max(0, 1 - tp / h).toFixed(2);
u.__on = 1;
return true;
}
return false;
};
const G = [...pg.querySelectorAll(".ns-g")].map(g => {
const l = g.querySelector(".dc-l"),
hd = g.querySelector(".dc-mh");
return { g, l, hd, ly: offsetTopIn(l, pg) - st + top0, lh: l.offsetHeight, hb: hd ? hd.getBoundingClientRect().bottom : 0 };
});
G.forEach(({ g, l, hd, ly, lh, hb }, gi) => {
const cl = g.classList.contains("cl"),
anim = g.classList.contains("anim");
if (cl) {
l.style.zIndex = String(z--);
if (anim) return;
l.style.transform = "";
if (!fadeTop(l, ly, lh) && l.__on) {
l.style.opacity = "";
l.__on = 0;
}
} else
[...l.querySelectorAll(".dc-c")].forEach((u, k) => {
u.style.zIndex = String(z--);
if (anim) return;
const y = ly + k * P,
o = y + H - B; // where the card would be if it did not stick
if (o <= 0) {
if (fadeTop(u, y, H)) {
u.style.transform = "";
u.style.removeProperty("--tk");
return;
}
if (u.__on) {
u.style.transform = "";
u.style.opacity = "";
u.style.removeProperty("--tk");
u.__on = 0;
}
return;
}
const a = Math.min(o / P, 1),
b = Math.max(0, Math.min((o - P) / P, 1)),
c = Math.max(0, Math.min((o - 2 * P) / (P * 0.6), 1));
u.style.transform = "translateY(" + (22 * a + 16 * b).toFixed(1) + "px) scale(" + (1 - 0.045 * a - 0.045 * b).toFixed(3) + ")";
u.style.opacity = c ? (1 - c).toFixed(2) : "";
const tk = (gi || k ? Math.round(Math.max(0, Math.min(1, (a - 0.03) / 0.22)) * 16) / 16 : 0).toFixed(3);
/* its words are gone before the card above reaches them */ if (u.__tk !== tk || !u.__on) {
u.__tk = tk;
u.style.setProperty("--tk", tk);
}
u.__on = 1;
});
if (hd) {
const op = Math.max(0, Math.min(1, (B - 30 - hb) / 30)),
o = op < 1 ? op.toFixed(2) : "";
if (hd.style.opacity !== o) hd.style.opacity = o;
}
});
}
function finishNow() {
const s = activeSession();
if (!s) return;
addEvent("session.finished", { sessionId: s.id });
wakeOff();
haptic();
syncNow();
try {
localStorage.removeItem(pauseKey(s));
} catch (_) {}
PAGE = null;
pageStack = [];
openExercise = null;
TAB = "dashboard";
render();
toast("Workout saved");
if (S.sessions[s.id]) openPage({ kind: "wsum", id: s.id });
}
ACT.finish = () => {
const s = activeSession();
if (!s) return;
if (setPad) closeSetPad();
closeSheet();
closeDialog();
finishNow();
};
function summaryData(s) {
const sets = sessionSets(s.id),
by = {};
sets.forEach(x => (by[x.exId] = by[x.exId] || []).push(x));
const order = s.items ? s.items.map(it => it.ex).filter(x => by[x]) : [];
Object.keys(by).forEach(x => {
if (!order.includes(x)) order.push(x);
});
const mus = {};
let vol = 0,
reps = 0;
const prs = [];
const ex = order.map(id => {
const e = getEx(id) || { n: id },
bw = e.eq === "bw",
L = by[id].sort((a, b) => a.idx - b.idx);
L.forEach(z => {
vol += (z.kg || 0) * (z.reps || 0);
reps += z.reps || 0;
const m = tagsOf(id)[0];
if (m) mus[m] = (mus[m] || 0) + 1;
});
const top = L.reduce(
(b, z) => ((bw ? z.reps > b.reps : (z.kg || 0) > (b.kg || 0) || ((z.kg || 0) === (b.kg || 0) && z.reps > b.reps)) ? z : b),
L[0]
);
const past = histFor(id, s.id).filter(x => x.d <= s.d);
let pr = false;
if (past.length) {
const pb = past
.flatMap(x => x.sets)
.reduce((b, z) => ((bw ? z.reps > b.reps : (z.kg || 0) > (b.kg || 0) || ((z.kg || 0) === (b.kg || 0) && z.reps > b.reps)) ? z : b));
pr = bw ? top.reps > pb.reps : (top.kg || 0) > (pb.kg || 0) || ((top.kg || 0) === (pb.kg || 0) && top.reps > pb.reps);
}
if (pr) prs.push({ id, n: e.n, top, bw });
return { id, n: e.n, sets: L.length, top, bw, pr };
});
const ms = sesTime(s).ms; // from the first set to the last
const plan = (s.items || []).reduce((a, it) => a + (it.n || 0), 0);
return { sets: sets.length, vol, reps, ex, prs, mus, ms, plan, score: plan ? Math.min(1, sets.length / plan) : 1 };
}
const timeText = iso => new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).replace(" ", "").toLowerCase();
ACT.wsDone = () => {
if (pageStack.length) return ACT.pageBack();
PAGE = null;
pageStack = [];
TAB = "dashboard";
render();
}; // opened from a list: back to it
ACT.wsShare = async el => {
const s = S.sessions[el.dataset.id];
if (!s) return;
haptic();
const D = summaryData(s),
dt = noonOf(s.d),
t = Math.max(0, Math.round(D.ms / 1000));
const tx =
s.name +
"\n" +
dt.getDate() +
" " +
MONTHS[dt.getMonth()] +
" " +
dt.getFullYear() +
"\n" +
"Workout Time " +
Math.floor(t / 3600) +
":" +
pad2(Math.floor(t / 60) % 60) +
":" +
pad2(t % 60) +
"\nVolume " +
niceNumber(D.vol) +
" kg\nSets " +
D.sets +
"\nReps " +
niceNumber(D.reps) +
"\nExercises " +
D.ex.length +
"\nNew bests " +
D.prs.length;
try {
if (navigator.share) await navigator.share({ title: s.name, text: tx });
else if (navigator.clipboard) {
await navigator.clipboard.writeText(tx);
toast("Copied");
}
} catch (_) {}
};
const TRUMP_CARD =
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><mask id="iwtrm" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><rect width="24" height="24" fill="#fff" stroke="none"/><rect x="2.85" y="7.65" width="11" height="13.4" rx="2.7" transform="rotate(-5 8.35 14.35)" fill="#000" stroke="none"/></mask><g mask="url(#iwtrm)"><rect x="11.55" y="3.15" width="9.7" height="13.1" rx="2.6" transform="rotate(7 16.4 9.7)"/></g><rect x="2.85" y="7.65" width="11" height="13.4" rx="2.7" transform="rotate(-5 8.35 14.35)"/></svg>';
ACT.iwTrump = () => {
haptic();
closeSheet();
toast("Trump Card is coming soon");
};
const LOWER_BODY = ["Glutes", "Quads", "Hamstrings", "Adductors", "Calves"];
function litBodies(s) {
const lit = {};
sessionSets(s.id).forEach(x => {
const m = (FOCUS[x.exId] || tagsOf(x.exId))[0],
k = BODY_MASK_OF[m] || m;
lit[k] = 1;
});
const on = Object.keys(lit).filter(m => BODY_VIEWS.front.includes(m) || BODY_VIEWS.back.includes(m));
if (!on.length) return { h: "", c: "none" };
const low = on.some(m => LOWER_BODY.includes(m)),
up = on.some(m => !LOWER_BODY.includes(m) && m !== "Abs" && m !== "Obliques" && m !== "Lower Back" && m !== "Neck");
const view = v =>
'<div class="wl-b"><img alt="" decoding="sync" src="pictures/body/' +
v +
'-dark.webp">' +
BODY_VIEWS[v]
.filter(m => lit[m])
.map(m => {
const u = "url(" + bodyMaskSrc(v, m) + ")";
return '<i style="background-image:url(pictures/body/' + v + "-lit.webp);-webkit-mask-image:" + u + ";mask-image:" + u + '"></i>';
})
.join("") +
"</div>";
return { h: view("front") + view("back"), c: low && !up ? "low" : low ? "all" : "up" };
}
function shownSets(L, x) {
if (L.length <= 3) return L.map(() => true);
const b = L.findIndex(z => z.id === x.top.id);
return L.map((_, i) => (b > 2 ? i < 2 || i === b : i < 3));
}
function setBoxes(L, e, x) {
const on = shownSets(L, x);
return (
'<span class="wl-ss">' +
L.map((z, i) => {
const r = (z.reps || 0) + (z.p ? "+" + z.p : ""),
kg = z.kg && e.eq !== "bw",
t = z.id === x.top.id && (L.length > 1 || x.pr),
c = (t ? "t" : "") + (on[i] ? "" : " h");
return (
"<i" +
(c ? ' class="' + c.trim() + '"' : "") +
"><b>" +
(kg ? fmtKg(z.kg) + "<small>kg</small>" : r) +
"</b><span>" +
(kg ? r + (e.t ? " sec" : r === "1" ? " rep" : " reps") : e.t ? "sec" : r === "1" ? "rep" : "reps") +
"</span></i>"
);
}).join("") +
"</span>"
);
}
function workoutSky(t, c) {
const q = sunNow(t),
v = skyVars(SKY_COLORS.page, q),
up = c === "up",
night = q.alt < -4,
h = night ? 0 : clamp(Math.sin((Math.max(0, q.alt) * Math.PI) / 180) / Math.sin((q.top * Math.PI) / 180));
const right = night ? q.n > 0.5 : q.pm,
mid = up && !night && h > 0.8,
lo = up ? 214 : 306,
hi = up ? 170 : 190,
r = mid ? 25 : 44 - 12 * h,
x = mid ? 50 : (right ? 100 : 0) + (right ? -1 : 1) * (night ? 11 : up ? 16 : 15.5 + 1.5 * h),
y = mid ? 132 : night ? (up ? 172 : 210) : lo - (lo - hi) * h;
Object.assign(v, {
"--x": x + "%",
"--mx": x + "%",
"--y": y.toFixed(0) + "px",
"--my": y.toFixed(0) + "px",
"--r": r.toFixed(0) + "px",
"--gr": (r * 2).toFixed(0) + "px",
"--h": "999px",
});
return (
'<div class="n6-sky n6-fix n6-swl n6-on" style="' +
skyStyle(v) +
'"><div class="n6-air"><u></u><b>' +
STARS_HTML.page.map(p => '<i style="left:' + p[0] + "%;top:" + p[1] + "%;width:" + p[2] + "px;height:" + p[2] + 'px"></i>').join("") +
'</b><i class="n6-ml" style="--lt:' +
moonHalo(q, 26) +
'"></i><i class="n6-sun"></i>' +
moonSvg(26, q.moon, q.south) +
"</div></div>"
);
}
const workoutStage = (s, B) =>
!B.h
? '<div class="wl-bs none"></div>'
: '<div class="wl-st">' +
workoutSky(new Date(sesTime(s).a || s.d + "T08:00:00").getTime(), B.c) +
'<div class="wl-bs sh ' +
B.c +
'" aria-hidden="true">' +
B.h +
'</div><div class="wl-bs ' +
B.c +
'">' +
B.h +
"</div></div>";
const moreSetsText = n => "+" + n + (n === 1 ? " set" : " sets"),
moreSetsButton = L =>
L.length > 3
? '<span class="wl-mo" role="button" data-a="wlmore" data-n="' + (L.length - 3) + '">' + moreSetsText(L.length - 3) + "</span>"
: "";
const newBestsHtml = L =>
L.length
? '<div class="wl-nb">' +
L.slice(0, 3)
.map(
x =>
"<div><span>New best<i>" +
esc(x.n) +
"</i></span><b>" +
(x.bw || !x.top.kg ? x.top.reps + "<small>reps</small>" : fmtKg(x.top.kg) + "<small>kg</small> × " + x.top.reps) +
"</b></div>"
)
.join("") +
"</div>"
: "";
ACT.wlmore = el => {
const x = el.closest(".wl-x"),
o = x.classList.toggle("op");
haptic();
el.textContent = o ? "Less" : moreSetsText(+el.dataset.n);
};
function workoutPageHtml(id, just) {
const s = S.sessions[id];
if (!s) return "";
const kind = kindOfDayKey(s.dayKey) || exerciseKind(s, 0),
C = just ? WORK : ORANGE,
D = summaryData(s),
dt = noonOf(s.d),
B = litBodies(s),
by = {};
sessionSets(s.id).forEach(x => (by[x.exId] = by[x.exId] || []).push(x));
const T = sesTime(s),
ap = t => String(t || "").replace(/\s*([ap]m)$/i, (_, q) => " " + q.toUpperCase()),
t1 = ap(timeText(T.a)),
t2 = ap(timeText(T.b)),
when = t1 && t2 && t1 !== t2 ? (t1.slice(-2) === t2.slice(-2) ? t1.slice(0, -2).trim() : t1) + " to " + t2 : t1 || "";
const num = (l, v, u) => "<div><span>" + l + "</span><b>" + v + (u ? "<small>" + u + "</small>" : "") + "</b></div>",
list = D.ex.filter(x => (by[x.id] || []).length);
let h =
'<div class="wl" style="--d1:' +
C[0] +
";--d2:" +
C[1] +
'"><div class="wl-nav">' +
(just
? '<button class="gl8 sm" data-a="wsDone" aria-label="Close">' + ICON.close + "</button>"
: '<button class="gl8 sm" data-a="pageBack" aria-label="Back">' + ICON.back + "</button>") +
"<b>" +
WEEKDAY_NAMES[dt.getDay()] +
" " +
dt.getDate() +
" " +
MONTHS[dt.getMonth()].slice(0, 3) +
"</b>" +
(just ? '<button class="gl8 sm r" data-a="wsShare" data-id="' + s.id + '" aria-label="Share">' + ICON.share + "</button>" : "") +
"</div>" +
workoutStage(s, B) +
'<div class="wl-hd"><h1>' +
esc(
(s.name || "Workout")
.split(" + ")
.map(p => p.replace(/ /g, "\u00a0"))
.join("\u00a0+ ")
) +
"</h1><span>" +
WEEKDAY_NAMES[dt.getDay()] +
" " +
dt.getDate() +
" " +
MONTHS[dt.getMonth()] +
(when ? "<br>" + when : "") +
"</span></div>" +
'<div class="wl-n">' +
num("Workout time", sesMins(s), "min") +
(D.vol ? num("Volume", niceNumber(D.vol), "kg") : num("Reps", niceNumber(D.reps), "")) +
num("Sets", D.sets, "") +
num("Exercises", list.length, "") +
"</div>" +
(just ? newBestsHtml(D.prs) : "") +
'<h2 class="wl-h2">Exercises</h2><div class="wl-l">';
list.forEach(x => {
const L = by[x.id].sort((a, b) => a.idx - b.idx),
e = getEx(x.id) || {};
h +=
'<button class="wl-x" data-a="n4exd" data-k="l" data-i="' +
esc(x.id) +
'" data-x="' +
esc(x.n) +
'"><span class="wl-r"><img alt="" decoding="sync" src="' +
exThumbSrc(x.id) +
'"><b>' +
esc(x.n) +
"</b>" +
moreSetsButton(L) +
CARD_ARROW +
"</span>" +
setBoxes(L, e, x) +
"</button>";
});
return dyeCard(h + '</div><div class="w23-end"></div></div>', PAGE);
}
function updateWorkoutNav() {
const pg = $("#page"),
n = $("#page .wl-nav"),
h = $("#page .wl-hd");
if (!n || !h) return;
const y = pg.scrollTop;
n.classList.toggle("sc", y > 4);
n.classList.toggle("tt", h.getBoundingClientRect().bottom < n.firstChild.getBoundingClientRect().bottom);
}
document.addEventListener(
"scroll",
e => {
if (PAGE && /^w(log|sum)$/.test(PAGE.kind) && e.target === $("#page")) updateWorkoutNav();
},
{ passive: true, capture: true }
);
ACT.wlogOpen = el => {
haptic();
openPage({ kind: "wlog", id: el.dataset.id });
};
const EXAMPLE_DAYS = 400; // how far back they go
const EXAMPLE_SINCE = "2026-12-27"; // the made-up things that happened once (a week in bed, days without the band) all lie before this day, so nothing moves later
const slowWave = (n, len, seed) =>
Math.sin((n / len) * 2 * Math.PI + seed) * 0.32 +
Math.sin((n / (len * 0.37)) * 2 * Math.PI + seed * 2.3) * 0.24 +
Math.sin((n / (len * 2.83)) * 2 * Math.PI + seed * 1.7) * 0.4 +
Math.sin((n / (len * 0.61)) * 2 * Math.PI + seed * 3.1) * 0.2;
let exampleYear = { sig: "", days: {} };
function loggedWorkouts() {
const L = {};
sessionsSorted().forEach(s => {
const sets = sessionSets(s.id).length;
if (!sets) return;
const t = sesTime(s),
a = new Date(t.a),
at = a.getHours() * 60 + a.getMinutes() - 3, // the first set takes time too
min = Math.max(6, Math.round(t.ms / 60000) + 5);
if (Number.isNaN(at) || (L[s.d] && L[s.d].sets > sets)) return;
L[s.d] = { at: Math.min(at, 1380), min: Math.min(min, 1435 - Math.min(at, 1380)), sets, from: Date.parse(t.a) / 60000 - 3, sid: s.id };
});
return L;
}
function sickDays(log) {
const S = {};
[
[24, 88, 7, 1],
[130, 170, 3, 0.55],
[225, 310, 6, 0.9],
].forEach(([from, to, long, bad]) => {
let best = null;
for (let k = from; k <= to; k++) {
const n = [...Array(long)].filter((_, i) => log[shiftDay(EXAMPLE_SINCE, -k + i)]).length;
if (!best || n < best.n) best = { n, k };
}
for (let i = 0; i < long + 2; i++)
S[shiftDay(EXAMPLE_SINCE, -best.k + i)] = bad * Math.min(1, [0.45, 1, 1][i] || Math.max(0.12, 1 - (i - 2) / (long - 1)));
});
return S;
}
const exampleSeed = (d, k) => seededRandom(+d.replace(/-/g, "") * k + 3);
function exampleLife(d) {
const sig = TODAY + EV.length + ":" + (EV.length ? EV[EV.length - 1].id : "");
if (exampleYear.sig === sig) return exampleYear.days[d];
const log = loggedWorkouts(),
first = Object.keys(log).sort()[0] || "9",
sick = sickDays(log),
days = {};
let fit = 62,
tired = 62,
debt = 20,
vo2 = 45.6,
was = { load: 60, out: 0, sick: 0, busy: 0.2 };
for (let i = -EXAMPLE_DAYS - 30; i <= 0; i++) {
const x = shiftDay(TODAY, i),
n = dayNum(x),
R = exampleSeed(x, 31),
wd = dow(x),
free = wd === 0 || wd === 6,
ill = sick[x] || 0,
far = between(1 + (n - dayNum(EXAMPLE_SINCE)) / EXAMPLE_DAYS, 0, 1.2), // how far he is in his year of training
good = slowWave(n, 41, 1),
busy = between((slowWave(n, 33, 5) - 0.12) * 1.9 + (R() - 0.5) * 0.3, 0, 1) * (free ? 0.35 : 1),
eve = R(),
out = ill > 0.4 ? 0 : wd === 5 || wd === 6 ? (eve < 0.5 ? 0.9 + R() * 1.6 : R() * 0.4) : eve < 0.06 ? 0.8 + R() * 0.9 : 0;
let W = null;
const pick = R(),
long = R();
if (log[x])
W = {
kind: "Strength",
at: log[x].at,
min: log[x].min,
avg: Math.round(101 + log[x].sets * 0.6 + R() * 9),
sets: log[x].sets,
from: log[x].from,
sid: log[x].sid,
};
else if (x < first && ill < 0.3 && ![0, 3].includes(wd) && pick < 0.86)
W = { kind: "Strength", at: Math.round(700 + R() * 50), min: Math.round(38 + R() * 24), avg: Math.round(116 + R() * 14), sets: 20 };
else if (i < 0 && ill < 0.2) {
if (wd === 6 && n % 63 < 7) W = { kind: "Hike", at: 495, min: Math.round(170 + long * 60), avg: 140 };
else if (pick < 0.3)
W = {
kind: "Run",
at: Math.round((free ? 500 : 1040) + long * 40),
min: Math.round(24 + long * 16),
avg: Math.round(154 - far * 5),
};
else if (pick < 0.52) W = { kind: "Walk", at: Math.round(1020 + long * 60), min: Math.round(30 + long * 25), avg: 101 };
}
let bed = 22.95 + good * 0.2 + (R() - 0.5) * 0.6 + was.out + was.busy * 0.35 - ill * 0.7,
up = (free ? 7.7 : 6.9) + (R() - 0.5) * 0.5 + was.out * (free ? 0.55 : 0.2) + ill * 1.1;
if (W && W.at / 60 < up + 0.7) up = Math.max(4.8, W.at / 60 - 0.7);
if (up + 24 - bed < 5) bed = up + 19;
const asleep = (up + 24 - bed) * 60 * (0.9 - ill * 0.05 - was.busy * 0.02 - was.out * 0.012);
debt = between(debt * 0.72 + (462 - asleep), 0, 190);
const hard = between((was.load - 62) / 70, 0, 1.6), // the day before, against a normal one
low = between((tired - fit) / 30, 0, 1); // many hard days in a row
days[x] = {
W,
sick: ill,
out,
late: was.out,
busy,
bed,
up,
hard,
debt,
far,
fit,
off:
x < EXAMPLE_SINCE &&
x > shiftDay(EXAMPLE_SINCE, -380) &&
(exampleSeed(x, 7)() < 0.014 || between(dayNum(EXAMPLE_SINCE) - n, 171, 174) === dayNum(EXAMPLE_SINCE) - n),
hrv: Math.round(
62 +
far * 9 +
good * 3 -
hard * 9 -
low * 5 -
was.out * 5.5 -
ill * 32 -
was.sick * 4 -
was.busy * 4 -
debt * 0.03 +
(was.load < 40 ? 3 : 0) +
(R() - 0.5) * 7
),
hr:
Math.round((55.2 - far * 2.6 - good + hard * 1.8 + low * 1.2 + was.out * 1.7 + ill * 9 + was.busy * 0.8 + (R() - 0.5) * 1.6) * 10) /
10,
br: Math.round((14.2 - good * 0.12 + hard * 0.12 + was.out * 0.15 + ill * 1.9 + (R() - 0.5) * 0.4) * 10) / 10,
ox: Math.round((96.8 - ill * 1.7 + (R() - 0.5) * 0.9) * 10) / 10,
temp: Math.round((slowWave(n, 23, 4) * 0.14 + hard * 0.08 + was.out * 0.09 + ill * 1.05 + (R() - 0.5) * 0.24) * 10) / 10,
vo2,
};
const load = 24 + busy * 4 + (W ? W.min * { Strength: 1.75, Run: 3.1, Walk: 0.7, Hike: 1.5 }[W.kind] : 0) - ill * 12;
fit += (load - fit) / 42;
tired += (load - tired) / 6;
vo2 += (44.3 + fit * 0.035 + far * 2.1 - ill * 3 - vo2) * 0.05;
was = { load, out, sick: ill, busy };
}
exampleYear = { sig, days };
return days[d];
}
function exampleStages(R, inBed, fall, L0) {
const L = [["awake", 0, fall]];
let t = fall,
round = 0;
const put = (s, m) => {
m = Math.round(Math.min(m, inBed - t));
if (m < 1) return;
const z = L[L.length - 1];
if (z[0] === s) z[2] += m;
else L.push([s, t, m]);
t += m;
};
while (t < inBed) {
put("light", 14 + R() * 16);
if (round < 4) put("deep", [38, 27, 14, 6][round] * (0.75 + R() * 0.5) * (1 + L0.hard * 0.12 - L0.late * 0.07 - L0.sick * 0.25)); // deeper after a hard day
const woke = R() < 0.45 + L0.sick * 0.4 + L0.late * 0.08 ? 1 + R() * (3 + L0.sick * 9) : 0,
light = 18 + R() * 20;
put("light", light * 0.45);
if (woke) put("awake", woke);
put("light", light * 0.55);
put("rem", [9, 17, 25, 31, 33][Math.min(4, round)] * (0.75 + R() * 0.5) * (1 - L0.late * 0.1 - L0.sick * 0.15));
if (R() < 0.4) put("awake", 1 + R() * (R() < 0.25 ? 14 : 4));
round++;
}
const last = L[L.length - 1];
if (last[0] === "deep") last[0] = "light"; // he gets up out of light sleep
return L;
}
function exampleNightCurves(R, n) {
const N = Math.ceil(n.inBed / 5),
at = m => (n.seg.filter(s => s[1] <= m).pop() || n.seg[0])[0],
C = { hr: [], hrv: [], br: [], ox: [], move: [] };
let a = 0,
b = 0;
for (let i = 0; i < N; i++) {
const s = at(i * 5),
f = i / N;
a = a * 0.7 + (R() - 0.5) * 2.4;
b = b * 0.6 + (R() - 0.5) * 9;
C.hr.push({ awake: 7, light: 0.5, rem: 3, deep: -2.5 }[s] + 4 * (1 - f) * (1 - f) + a);
C.hrv.push({ awake: -14, light: 0, rem: -6, deep: 10 }[s] + 8 * f + b);
C.br.push({ awake: 1.4, light: 0, rem: 0.7, deep: -0.5 }[s] + a * 0.12);
C.ox.push(Math.round(n.ox + (R() - 0.5) * 1.6 - (R() < 0.035 ? 2 + R() * 3 : 0)));
C.move.push(s === "awake" ? 0.45 + R() * 0.55 : R() < 0.1 ? 0.12 + R() * 0.25 : 0.02 + R() * 0.04);
}
const fit = (k, mid) => {
const m = C[k].reduce((x, y) => x + y, 0) / N;
C[k] = C[k].map(v => Math.round((v - m + mid) * 10) / 10);
};
fit("hr", n.hr);
fit("hrv", n.hrv);
fit("br", n.br);
C.ox = C.ox.map(v => Math.max(90, Math.min(99, v)));
const p = R() * 6,
q = R() * 6,
T = C.hr.map((_, i) => {
const h = i / 12,
left = (N - i) / 12;
return -0.55 * Math.exp(-h / 0.8) - 0.4 * Math.exp(-left / 0.9) + 0.17 * Math.sin(h * 3.6 + p) + 0.1 * Math.sin(h * 6.7 + q);
}),
mid = meanOf(T);
C.temp = T.map(v => Math.round((v - mid + n.temp) * 100) / 100);
return C;
}
function exampleNight(d) {
const R = seededRandom(+d.replace(/-/g, "") * 13 + 5),
n = dayNum(d),
L = exampleLife(d),
rough = L.sick * 1.2 + L.late * 0.35 + L.busy * 0.4; // how badly he slept
const bed = Math.round(L.bed * 60) / 60,
inBed = Math.round((L.up + 24 - bed) * 60),
fall = Math.round(6 + R() * 11 + L.busy * 12 + L.sick * 14),
seg = exampleStages(R, inBed, fall, L);
const min = { deep: 0, rem: 0, light: 0, awake: 0 };
seg.forEach(s => {
min[s[0]] += s[2];
});
const wakes = seg.slice(1).filter(s => s[0] === "awake"),
asleep = inBed - min.awake,
extra = Math.round(Math.min(48, L.debt * 0.22 + L.hard * 16 + L.sick * 20)), // on top of his normal 7 hours 40
hard = Math.round(L.hard * 16 + L.sick * 20),
need = 460 + extra,
stir = Math.round(9 + R() * 11 + rough * 11),
{ hrv, hr, br, ox } = L;
const score = Math.round(Math.max(38, Math.min(98, 97 - Math.max(0, need - asleep) * 0.14 - min.awake * 0.13 - stir * 0.25)));
const N = {
bed,
up: bed + inBed / 60,
inBed,
asleep,
fall,
seg,
min,
need,
needBy: { base: 460, debt: Math.max(0, extra - hard), strain: Math.min(extra, hard) },
stir,
score,
hrv,
hr,
br,
ox,
wakes: wakes.length,
longWakes: wakes.filter(s => s[2] >= 5).length,
nap: R() < 0.05 + L.debt * 0.0022 + L.sick * 0.5 ? 20 + Math.round(R() * 35 + L.sick * 40) : 0, // after short nights he lies down
napAt: 13 + ((n * 7) % 9) / 6, // after lunch
hrvDeep: hrv + 7 + Math.round(R() * 4),
brBy: { deep: br - 0.5, rem: br + 0.6, light: br },
temp: L.temp,
breaks: R() < 0.76 - rough * 0.3 ? 1 : R() < 0.8 ? 2 : 3, // changes in breathing: few, some, many
};
lazyField(N, "curves", () => exampleNightCurves(R, N));
return lazyField(N, "oxLow", () => Math.min(...N.curves.ox));
}
const HARD_ON_HEART = {
Quads: 1,
Glutes: 0.95,
Hamstrings: 0.9,
"Lower back": 0.9,
Lats: 0.8,
"Upper back": 0.8,
Chest: 0.72,
Shoulders: 0.7,
Core: 0.45,
Calves: 0.42,
Traps: 0.4,
"Side delts": 0.38,
"Rear delts": 0.36,
Triceps: 0.36,
Biceps: 0.34,
Forearms: 0.22,
Neck: 0.14,
};
const heartOfSet = id => {
const x = getEx(id) || {};
return (HARD_ON_HEART[x.m] || 0.5) * (x.kind === "c" || !HARD_ON_HEART[x.m] || HARD_ON_HEART[x.m] < 0.5 ? 1 : 0.68); // one joint takes less
};
function exampleWorkoutHeart(R, W) {
const L = [],
sets = W.sid ? setMinutes(W.sid, W.from).filter(q => q.m <= W.min) : [],
tops = sets.map(q => 9 + heartOfSet(q.id) * 46 + (R() - 0.3) * 7);
let set = 0,
peak = 0,
a = 0;
for (let m = 0; m < W.min; m++) {
const warm = Math.min(1, 0.45 + m / 12);
a = a * 0.6 + (R() - 0.5) * 4;
if (sets.length > 2) {
const up = Math.max(...sets.map((q, i) => tops[i] * (m < q.m ? Math.exp(-(q.m - m) / 0.7) : Math.exp(-(m - q.m) / 1.9))));
L.push(Math.round(97 + (W.avg - 106) * warm + up * (0.7 + 0.3 * warm) + a * 0.7));
continue;
}
if (W.kind === "Strength") {
if (m >= set) {
set = m + 3 + Math.floor(R() * 2);
peak = 26 + R() * 34;
}
const q = set - m; // minutes until the next set
L.push(Math.round(92 + (W.avg - 100) * warm + (q >= 3 ? peak : q === 2 ? peak * 0.55 : 2) * warm + a));
} else
L.push(
Math.round(
W.avg * (0.78 + 0.22 * warm) + (W.kind === "Run" ? 10 * (m / W.min) : W.kind === "Hike" ? 9 * Math.sin(m / 21) : 0) + a * 1.2
)
);
}
return L;
}
function exampleHeart(R, n, W, now, L) {
const H = [],
up = (n.up % 24) * 60,
hills = [up + 45 + R() * 40, 760 + R() * 60, L.out > 0.7 ? 1190 + R() * 60 : 1060 + R() * 80]
.map(x => [x, 38 + R() * 26, (24 + R() * 12) * (1 - L.sick * 0.7)])
.concat([...Array(11)].map(() => [up + R() * (1380 - up), 18 + R() * 34, 4 + R() * 12]));
let a = 0,
slow = 0;
for (let t = 0; t < 1440; t += 5) {
a = a * 0.7 + (R() - 0.5) * 3.6;
slow = slow * 0.95 + (R() - 0.5) * 2.2;
if (t >= now) continue;
if (t < (n.bed - 24) * 60) {
H.push(Math.round(82 + a * 1.5 + slow * 0.5)); // a late night: midnight has passed and he is still up
continue;
}
if (t < up) {
H.push(Math.round(n.curves.hr[Math.min(n.curves.hr.length - 1, Math.max(0, Math.round((t + (24 - n.bed) * 60) / 5)))]));
continue;
}
let v = n.hr + 13 + 5 * Math.sin((t - 420) / 190) + L.busy * 3 + slow + a;
hills.forEach(h => {
const q = (t - h[0]) / h[1];
if (q > 0 && q < 1) v += h[2] * Math.pow(Math.sin(Math.PI * Math.pow(q, 0.8)), 1.4);
});
if (W && t >= W.at && t < W.at + W.min) {
const part = W.heart.slice(Math.floor(t - W.at), Math.floor(t - W.at) + 5);
v = part.length ? meanOf(part) : W.avg;
} else if (W && t >= W.at + W.min && t < W.at + W.min + 25) v += 22 * (1 - (t - W.at - W.min) / 25);
if (W && W.kind !== "Walk" && t >= W.at + W.min) v += 5 * Math.max(0, 1 - (t - W.at - W.min) / 300); // it stays a little higher for hours
if (t > 1320) v += L.out > 0.7 ? 7 : -6;
if (t < up + 20) v = n.hr + ((v - n.hr) * (t - up + 5)) / 25; // waking up takes a while
H.push(Math.round(Math.max(48, v)));
}
return H;
}
function exampleQuarters(hours, now, d) {
const R = seededRandom(+d.replace(/-/g, "") * 17 + 9);
return hours
.flatMap(s => {
const open = [0, 1, 2, 3].map(() => Math.pow(R(), 2.2) + 0.03),
sum = open.reduce((a, b) => a + b, 0),
L = open.map(v => Math.floor((s * v) / sum));
L[open.indexOf(Math.max(...open))] += s - L.reduce((a, b) => a + b, 0);
return L;
})
.map((v, q) => Math.round(v * between((now - q * 15) / 15, 0, 1)));
}
function exampleBurn(active, hours, W, now) {
const L = hours
.map(
(s, h) =>
s * 0.042 +
2 +
(W ? (between(Math.min(W.at + W.min, h * 60 + 60) - Math.max(W.at, h * 60), 0, 60) / 60) * 420 * ((W.avg - 80) / 50) : 0)
)
.slice(0, Math.ceil(now / 60)),
all = L.reduce((a, b) => a + b, 0) || 1,
V = L.map(v => Math.floor((v / all) * active));
V[V.indexOf(Math.max(...V))] += active - V.reduce((a, b) => a + b, 0);
return V;
}
const EXAMPLE_MAX_HEART = 196;
function exampleDayPart(d, night) {
const R = seededRandom(+d.replace(/-/g, "") * 29 + 11),
n = dayNum(d),
L = exampleLife(d),
free = [0, 6].includes(dow(d)),
clock = new Date(),
now = d === TODAY ? clock.getHours() * 60 + clock.getMinutes() : 1440;
let W = L.W && Object.assign({}, L.W);
if (W) W.heart = exampleWorkoutHeart(exampleSeed(d, 19), W);
const plan = W;
if (W && W.at + 5 > now)
W = null; // still to come
else if (W && W.at + W.min > now) W = Object.assign({}, W, { min: now - W.at, heart: W.heart.slice(0, now - W.at) }); // he is in the middle of it
const heart = exampleHeart(R, night, W, now, L),
zoneOf = b => [0.5, 0.6, 0.7, 0.8, 0.9].filter(f => b >= EXAMPLE_MAX_HEART * f).length,
zones = [0, 0, 0, 0, 0];
heart.forEach((b, i) => {
if (W && i * 5 >= W.at && i * 5 < W.at + W.min) return; // the workout is counted by the minute
const z = zoneOf(b);
if (z) zones[z - 1] += 5;
});
if (W)
W.heart.forEach(b => {
const z = zoneOf(b);
if (z) zones[z - 1]++;
});
const wholeHours = [...Array(24)].map((_, h) => {
const walks = free ? [10, 11, 16, 17] : [8, 12, 13, 17, 18],
s =
(h * 60 + 60 <= (night.up % 24) * 60 || h > (L.out > 0.7 ? 23 : 22)
? 0
: 90 +
R() * 380 +
(walks.includes(h) ? (free ? 200 + R() * 1700 : 600 + R() * 850) : 0) +
(L.out > 0.7 && h > 19 ? 500 + R() * 900 : 0)) *
(1 - L.sick * 0.78);
const inside = plan ? between(Math.min(plan.at + plan.min, h * 60 + 60) - Math.max(plan.at, h * 60), 0, 60) / 60 : 0; // how much of the hour
if (plan && plan.kind === "Hike") return Math.round(inside ? inside * (4900 + R() * 700) + s * (1 - inside) : s);
return Math.round(
s + (plan && Math.floor(plan.at / 60) === h ? (plan.kind === "Strength" ? 500 : plan.min * (plan.kind === "Run" ? 160 : 98)) : 0)
);
}),
quarters = exampleQuarters(wholeHours, now, d),
hours = wholeHours.map((_, h) => quarters.slice(h * 4, h * 4 + 4).reduce((a, b) => a + b, 0)),
steps = hours.reduce((a, b) => a + b, 0),
active = Math.round(steps * 0.042 + zoneEffort(zones) * 2.6),
base = Math.round((1610 * now) / 1440);
const half = Math.ceil(now / 30),
stress = [],
energy = [];
const fresh = between((L.hrv - 62 - L.far * 9) / 12, -2, 1); // the morning after a hard day, a late night or in a sick week he starts lower
let e = 32 + fresh * 7 + R() * 8,
s0 = 0;
const wake = (night.up % 24) * 60,
busy = R() * 8 + L.busy * 16 + L.sick * 20 - fresh * 4 - (free ? 6 : 0),
gain = 20 + (night.score - 55) * 1.02 + fresh * 7;
for (let i = 0; i < 48; i++) {
const t = i * 30,
asleep = t < wake,
hard = W && t + 30 > W.at && t < W.at + W.min,
after = W && W.kind !== "Walk" && t >= W.at + W.min ? 16 * Math.max(0, 1 - (t - W.at - W.min) / 210) : 0; // a workout keeps the body busy for a while
s0 = s0 * 0.6 + (R() - 0.5) * 20;
if (i >= half) continue;
stress.push(
hard
? 0
: Math.round(
Math.max(
5,
Math.min(92, asleep ? 13 + L.sick * 14 + L.late * 4 + s0 * 0.4 : 32 + busy + after + 12 * Math.sin(t / 150) + s0 * 1.25)
)
)
);
e += asleep
? (gain * 30) / Math.max(60, wake)
: hard
? -between((W.avg - 88) / 5, 1.5, 9)
: t > 1380 && !(L.out > 0.7)
? 1.5
: -0.95 - Math.max(0, stress[i] - 30) * 0.025 - L.sick * 0.4;
e = Math.max(6, Math.min(98, e));
energy.push(Math.round(e));
}
const split = [0, 0, 0, 0];
stress.forEach(v => {
if (v) split[v <= 25 ? 0 : v <= 50 ? 1 : v <= 75 ? 2 : 3] += 30;
});
const D = {
heart,
zones,
hours,
quarters,
steps,
active,
burn: exampleBurn(active, hours, W, now),
energy,
stress,
rest: Math.round(night.hr + 1.5),
maxHeart: EXAMPLE_MAX_HEART,
zoneMin: zones[1] + zones[2] + 2 * (zones[3] + zones[4]), // hard minutes count twice, on both bands
kcal: base + active,
km: Math.round(steps * 0.00073 * 100) / 100,
stressAvg: Math.round(stress.filter(Boolean).reduce((a, b) => a + b, 0) / Math.max(1, stress.filter(Boolean).length)),
stressSplit: split,
brAwake: Math.round((night.br + 1.6) * 10) / 10,
vo2: Math.round(L.vo2 * 10) / 10,
fitAge: 21,
alerts: [],
workouts: [],
};
if (W) {
const cut = W.heart,
wz = [0, 0, 0, 0, 0];
cut.forEach(b => {
const z = zoneOf(b);
if (z) wz[z - 1]++;
});
const l = Math.round(zoneEffort(wz) + (W.kind === "Strength" ? W.min * 0.9 : 0));
D.workouts.push({
kind: W.kind,
at: W.at,
min: W.min,
avg: Math.round(cut.reduce((a, b) => a + b, 0) / cut.length),
max: Math.max(...cut),
heart: cut,
zones: wz,
kcal: Math.round(W.min * { Run: 11.5, Walk: 5, Hike: 7.4, Strength: 6.4 }[W.kind]),
load: l,
aerobic: Math.round(Math.min(4.6, W.kind === "Strength" ? 1.1 + l / 130 : 0.9 + l / 24) * 10) / 10,
anaerobic: Math.round((W.kind === "Strength" ? 2.5 + R() * 1.2 : W.kind === "Run" ? 0.6 + R() * 0.8 : 0) * 10) / 10,
reps: W.kind === "Strength" ? W.sets * 8 + Math.round(R() * W.sets * 2) : 0,
km: W.kind === "Run" ? Math.round(W.min * 0.168 * 10) / 10 : W.kind === "Strength" ? 0 : Math.round(W.min * 0.085 * 10) / 10,
recover: Math.min(72, Math.round(8 + l * 0.32)),
});
}
D.vo2Word = D.vo2 >= 51 ? "Excellent" : D.vo2 >= 45 ? "Good" : "Fair";
return D;
}
function exampleDay(d) {
if (d > TODAY || d < shiftDay(TODAY, -EXAMPLE_DAYS)) return null;
if (!exampleLife(d) || exampleLife(d).off) return null; // the band lay on the table
const night = exampleNight(d);
const clock = new Date();
if (d === TODAY && clock.getHours() + clock.getMinutes() / 60 < (night.up % 24) + 0.1) return null; // still asleep: today has no numbers yet
if (d === TODAY && night.nap && night.napAt * 60 + night.nap > clock.getHours() * 60 + clock.getMinutes()) night.nap = 0; // still to come
return { night, day: exampleDayPart(d, night) };
}
const exampleSource = {
band: "example",
example: true,
at: () => Math.floor(Date.now() / 60000) * 60000, // these grow every minute, like a band would
day: exampleDay,
};
const bandSource = () => exampleSource;
const bandIsExample = () => !!bandSource().example;
const bandDays = {};
let bandDaysAt = 0,
bandDaysOf = "";
function bandDay(d) {
const S = bandSource(),
t = S.at();
if (S.band !== bandDaysOf) {
bandDaysOf = S.band;
Object.keys(bandDays).forEach(k => delete bandDays[k]);
usualCache = {};
readyCache = {};
}
if (t !== bandDaysAt) {
bandDaysAt = t;
delete bandDays[TODAY]; // only today still grows
delete readyCache[TODAY];
}
if (!(d in bandDays)) {
const r = S.day(d);
bandDays[d] = r && Object.assign(r, { date: d });
}
return bandDays[d];
}
const newestBandDay = () => {
for (let i = 0; i < 14; i++) if (bandDay(shiftDay(TODAY, -i))) return shiftDay(TODAY, -i);
return TODAY;
};
const bandValue = (d, of) => {
const r = bandDay(d);
if (!r) return null;
const v = of(r, d);
return v == null || Number.isNaN(v) ? null : v;
};
const meanOf = L => (L.length ? L.reduce((a, b) => a + b, 0) / L.length : 0);
const bandMean = (ds, of) => {
const L = ds.map(d => bandValue(d, of)).filter(v => v != null);
return L.length ? meanOf(L) : null;
};
const daysBefore = (d, n) => [...Array(n)].map((_, i) => shiftDay(d, i - n));
let usualCache = {},
readyCache = {};
function usualFor(id, of, d) {
const k = id + d;
if (k in usualCache) return usualCache[k];
const L = daysBefore(d, 28)
.map(x => bandValue(x, of))
.filter(v => v != null);
if (L.length < 7) return (usualCache[k] = null);
const m = meanOf(L),
sd = Math.sqrt(meanOf(L.map(v => (v - m) * (v - m))));
return (usualCache[k] = { mid: m, lo: m - sd * 1.5, hi: m + sd * 1.5, sd: sd || 1 });
}
const READY_PARTS = [
{ id: "hrv", w: 30, of: r => r.night.hrv, up: 1 },
{ id: "rest", w: 20, of: r => r.day.rest, up: -1 },
{ id: "sleep", w: 25, of: r => r.night.asleep },
{ id: "sleep3", w: 10, of: r => r.night.asleep },
{ id: "load", w: 10, of: r => dayEffort(r) },
{ id: "stress", w: 5, of: r => r.day.stressAvg, up: -1 },
];
const between = (v, a, b) => Math.max(a, Math.min(b, v));
function readyPart(p, d) {
if (p.id === "sleep" || p.id === "sleep3") {
const ds = p.id === "sleep" ? [d] : [d, shiftDay(d, -1), shiftDay(d, -2)],
a = bandMean(ds, p.of),
need = bandMean(ds, needOf);
return a == null ? null : { v: a, usual: need, p: between(100 - (1 - a / need) * 260, 0, 100) };
}
if (p.id === "load") {
const wk = bandMean(daysBefore(shiftDay(d, 1), 7), p.of),
mo = bandMean(daysBefore(shiftDay(d, 1), 28), p.of);
if (wk == null || !mo) return null;
const q = wk / mo;
return { v: wk * 7, usual: mo * 7, p: between(q <= 1.1 ? 82 : 82 - (q - 1.1) * 130, 5, 100) };
}
const day = p.id === "stress" ? shiftDay(d, -1) : d, // the stress of the day before: today's is not finished
v = bandValue(day, p.of),
u = usualFor(p.id, p.of, day);
return v == null || !u ? null : { v, usual: u.mid, p: between(60 + ((v - u.mid) / u.sd) * 20 * p.up, 0, 100) };
}
function readiness(d) {
const rec = bandDay(d); // first, because it empties the caches when they are old
if (d in readyCache) return readyCache[d];
if (!rec) return (readyCache[d] = null);
const L = READY_PARTS.map(p => Object.assign({ part: p }, readyPart(p, d))).filter(x => x.p != null),
w = L.reduce((a, x) => a + x.part.w, 0);
return (readyCache[d] =
L.length < 3 ? null : { score: Math.round(between(L.reduce((a, x) => a + x.p * x.part.w, 0) / w, 1, 100)), parts: L });
}
const readyWord = s => (s >= 65 ? "High" : s >= 40 ? "Normal" : "Low");
const ZONE_WEIGHT = [0.35, 0.75, 1.5, 2.6, 4];
const zoneEffort = z => (z || []).reduce((a, m, i) => a + m * ZONE_WEIGHT[i], 0);
const setsDone = r => ((daysFromLog[r.date] || {}).sets || []).filter(x => !x.ts || Date.parse(x.ts) <= Date.now());
const setEffort = x => 2.6 - 0.3 * (x.rir == null ? 2 : between(x.rir, 0, 4));
function stressEfforts(r) {
const W = r.day.workouts || [],
H = r.day.heart,
easy = (r.day.maxHeart || 196) * 0.5,
up = (r.night.up % 24) * 60;
return (r.day.stress || []).map((v, i) => {
const t = i * 30;
if (!(v > 50) || t < up || W.some(w => t + 30 > w.at && t < w.at + w.min + 120)) return 0;
const calm = H ? H.slice(i * 6, i * 6 + 6).filter(b => b < easy).length * 5 : 30;
return calm * 0.15 * ((v - 50) / 50);
});
}
function effortParts(r) {
const W = r.day.workouts || [],
sets = setsDone(r).reduce((a, x) => a + setEffort(x), 0),
lifting = sets || W.reduce((a, w) => a + (w.kind === "Strength" ? w.min * 0.9 : 0), 0),
inside = lifting + W.reduce((a, w) => a + zoneEffort(w.zones), 0),
rest = Math.max(0, zoneEffort(r.day.zones) - W.reduce((a, w) => a + zoneEffort(w.zones), 0));
return { workouts: inside, heart: rest, steps: ((r.day.steps || 0) / 1000) * 1.3, stress: stressEfforts(r).reduce((a, v) => a + v, 0) };
}
const dayEffort = r => {
const P = effortParts(r);
return Math.round(P.workouts + P.heart + P.steps + P.stress);
};
const strainScale = e => {
const bend = 95 * Math.log(5);
return e <= bend ? 100 * (1 - Math.exp(-e / 95)) : 80 + ((e - bend) * 20) / 95;
};
const strainOf = r => Math.round(strainScale(dayEffort(r)));
function strainLevel(d) {
const s = readiness(d),
L = daysBefore(d, 28)
.filter(x => workoutsOn(x).length)
.map(x => bandValue(x, strainOf))
.filter(v => v != null)
.sort((a, b) => a - b);
if (!s || L.length < 4) return null;
const more = s.score - 60;
return Math.round(between(L[L.length >> 1] + more * (more > 0 ? 0.4 : 1), 20, 95));
}
const needOf = r => r.night.need || 480;
const ownSleepScore = (r, d) => {
const n = r.night,
calm = n.inBed ? n.asleep / n.inBed : 0.9,
rhythm = rhythmOf(d);
return Math.round(
between((n.asleep / needOf(r)) * 100, 0, 100) * 0.7 + between((calm - 0.6) * 285, 0, 100) * 0.18 + (rhythm == null ? 80 : rhythm) * 0.12
);
};
const sleepScore = (r, d) => (r.night.score != null ? r.night.score : ownSleepScore(r, d));
const sleepScoreIsOwn = r => r.night.score == null;
const sleepWord = s => (s >= 90 ? "Excellent" : s >= 80 ? "Good" : s >= 60 ? "Fair" : "Poor");
function rhythmOf(d) {
const L = daysBefore(shiftDay(d, 1), 7)
.map(x => bandDay(x))
.filter(Boolean);
if (L.length < 4) return null;
const off = of => {
const m = meanOf(L.map(of));
return meanOf(L.map(r => Math.abs(of(r) - m))) * 60;
};
return Math.round(between(100 - (off(r => r.night.bed) + off(r => r.night.up)) / 2, 0, 100));
}
const CHECK_PARTS = [
["hrv", r => r.night.hrv],
["rest", r => r.day.rest],
["breath", r => r.night.br],
["ox", r => r.night.ox],
["temp", r => r.night.temp],
];
function bodyCheck(d) {
return CHECK_PARTS.map(([id, of]) => {
const v = bandValue(d, of),
u = v == null ? null : usualFor("c-" + id, of, d);
if (!u) return null;
const lo = u.lo,
hi = id === "ox" ? 100 : u.hi; // more oxygen is never a warning
return { id, v, lo, hi, sd: u.sd, off: v > hi ? 1 : v < lo ? -1 : 0 };
}).filter(Boolean);
}
const checkTitle = L => {
const n = L.filter(x => !x.off).length;
return n === 2 && L.length === 2 ? "Both normal" : n === L.length ? "All " + n + " normal" : n + " of " + L.length + " normal";
};
function tonight(d) {
const r = bandDay(d);
if (!r) return null;
const need = needOf(r),
L = daysBefore(shiftDay(d, 1), 14)
.map(x => bandDay(x))
.filter(Boolean),
up = meanOf(L.map(x => x.night.up)),
lost = meanOf(L.map(x => (x.night.inBed || x.night.asleep * 1.08) - x.night.asleep)), // falling asleep and waking up take time too
bed = Math.round((up - (need + lost) / 60) * 12) / 12;
return { need, by: r.night.needBy, bed, up: Math.round(up * 12) / 12 };
}
const againstUsual = (v, u) => (!u ? "" : v > u.hi ? "Above your usual" : v < u.lo ? "Below your usual" : "In your usual range");
const hourClock = h => {
let m = Math.round((((h % 24) + 24) % 24) * 60) % 1440;
const H = Math.floor(m / 60);
return [(H % 12 || 12) + ":" + String(m % 60).padStart(2, "0"), H < 12 ? "AM" : "PM"];
};
const clockHtml = h => hourClock(h)[0] + "<small>" + hourClock(h)[1] + "</small>";
const minuteClock = m => hourClock(m / 60).join(" ");
const twoDigits = v => Math.round(v * 100) / 100;
const healthWidth = () => Math.min(($("#main") && $("#main").clientWidth) || innerWidth, 600);
const cardGraphWidth = () => healthWidth() - 72; // a card stands 20 from the edge and its graph 16 inside of it
const pageGraphWidth = () => healthWidth() - 32;
const CARD_PLOT = { hours: 220, ruler: 208, words: 182 }; // hours (axisWords), a ruler with three times (threeTimes), a row of words
const CARD_PICTURE = 144; // the round picture in a small card
function smoothLine(P, start) {
const n = P.length;
if (!n) return "";
let h = (start || "M") + twoDigits(P[0][0]) + " " + twoDigits(P[0][1]);
if (n < 3)
return (
h +
P.slice(1)
.map(p => "L" + twoDigits(p[0]) + " " + twoDigits(p[1]))
.join("")
);
const s = [],
m = [];
for (let i = 0; i < n - 1; i++) s.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0] || 1));
for (let i = 0; i < n; i++) {
const a = s[i - 1],
b = s[i];
m.push(a == null ? b : b == null ? a : a * b <= 0 ? 0 : (2 * a * b) / (a + b));
}
for (let i = 0; i < n - 1; i++) {
const d = (P[i + 1][0] - P[i][0]) / 3;
h +=
"C" +
[P[i][0] + d, P[i][1] + m[i] * d, P[i + 1][0] - d, P[i + 1][1] - m[i + 1] * d, P[i + 1][0], P[i + 1][1]].map(twoDigits).join(" ");
}
return h;
}
const areaUnder = (P, floor) =>
smoothLine(P) + "L" + twoDigits(P[P.length - 1][0]) + " " + floor + "L" + twoDigits(P[0][0]) + " " + floor + "Z";
const areaBetween = (A, B) => smoothLine(A) + smoothLine(B.slice().reverse(), "L") + "Z";
function calmed(V, times) {
for (let t = 0; t < (times == null ? 1 : times); t++)
V = V.map((v, i) => (i && i < V.length - 1 ? (V[i - 1] + 2 * v + V[i + 1]) / 4 : v));
return V;
}
function smoothRun(P) {
let d = "M" + twoDigits(P[0][0]) + " " + twoDigits(P[0][1]);
for (let i = 0; i < P.length - 1; i++) {
const a = P[i - 1] || P[i],
b = P[i],
c = P[i + 1],
e = P[i + 2] || c;
d +=
(i ? "S" : "C" + twoDigits(b[0] + (c[0] - a[0]) / 6) + " " + twoDigits(b[1] + (c[1] - a[1]) / 6) + " ") +
[c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map(twoDigits).join(" ");
}
return d;
}
const upDownColour = (id, h, stops) =>
'<linearGradient id="' +
id +
'" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="' +
h +
'">' +
stops
.slice()
.sort((a, b) => a[0] - b[0])
.map(
s =>
'<stop offset="' +
twoDigits(between(s[0] / h, 0, 1) * 100) +
'%" stop-color="' +
s[1] +
'"' +
(s[2] == null ? "" : ' stop-opacity="' + twoDigits(s[2]) + '"') +
"/>"
)
.join("") +
"</linearGradient>";
const lightUnder = (id, h, stops, y1, strong) => {
const at = y => strong * Math.pow(1 - between((y - y1) / (h - y1), 0, 1), 1.35),
colourAt = y => {
const S = stops.slice().sort((a, b) => a[0] - b[0]);
return (S.find(s => s[0] >= y) || S[S.length - 1])[1];
},
ys = [...new Set(stops.map(s => s[0]).concat([0.25, 0.5, 0.75, 1].map(f => y1 + (h - y1) * f)))].filter(y => y >= 0 && y <= h);
return upDownColour(
id,
h,
ys.map(y => [y, colourAt(y), at(y)])
);
};
const softEnd = (id, x, w, h, room) =>
x > w - 2 || x < 3
? ["", ""]
: [
'<linearGradient id="' +
id +
'g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="' +
twoDigits(x) +
'" y2="0">' +
[0, 0.25, 0.5, 0.75, 1]
.map(f => {
const long = Math.min(x, room || 30);
return (
'<stop offset="' +
twoDigits(((x - long * (1 - f)) / x) * 100) +
'%" stop-color="#fff" stop-opacity="' +
twoDigits(0.5 + Math.cos(Math.PI * f) / 2) +
'"/>'
);
})
.join("") +
'</linearGradient><mask id="' +
id +
'" maskUnits="userSpaceOnUse" x="0" y="0" width="' +
w +
'" height="' +
h +
'"><rect width="' +
w +
'" height="' +
h +
'" fill="url(#' +
id +
'g)"/></mask>',
' mask="url(#' + id + ')"',
];
const graphSvg = (w, h, body, cls) =>
'<svg class="h-g' +
(cls ? " " + cls : "") +
'" width="' +
w +
'" height="' +
h +
'" viewBox="0 0 ' +
w +
" " +
h +
'" aria-hidden="true">' +
body +
"</svg>";
const hairlines = (w, h, X, Y) =>
'<path class="h-hair" d="' +
X.filter(x => x === 0 || x === 1 || (x * w > 14 && x * w < w - 14))
.map(x => "M" + twoDigits(between(x * w, 0.25, w - 0.25)) + " 0V" + h)
.join("") +
(Y || []).map(y => "M0 " + twoDigits(y) + "H" + w).join("") +
'"/>';
const axisWords = L =>
'<div class="h-ax">' +
L.map(
x =>
'<span class="' + (x[0] <= 0.03 ? "a" : x[0] >= 0.97 ? "z" : "") + '" style="left:' + twoDigits(x[0] * 100) + '%">' + x[1] + "</span>"
).join("") +
"</div>";
const threeTimes = (a, b, c) =>
'<div class="h-three"><div class="n4-ebt"><i></i><span></span><i></i><span></span><i></i></div><div class="n4-ebx n4-ebx3"><div><span>' +
a +
'</span><span style="left:50%">' +
b +
"</span><span>" +
c +
"</span></div></div></div>";
const DAY_WORDS = [
[0, "12 AM"],
[0.25, "6 AM"],
[0.5, "12 PM"],
[0.75, "6 PM"],
[1, "12 AM"],
];
const DAY_LINES = [0, 0.25, 0.5, 0.75, 1];
function layeredStreams(Z, colours, P, F, y, light) {
const edge = k => P.map((q, i) => [q.x, y(Z.slice(0, k).reduce((a, z) => a + z[i], 0))]);
return Z.map((z, k) => {
if (Math.max(...z) < 0.4) return "";
const top = edge(k + 1).map(q => [q[0], q[1] + 2]), // a little dark between two of them
low = edge(k).reverse(),
g = F.key + k,
side = (id, from, to) =>
'<linearGradient id="' +
id +
'" gradientUnits="userSpaceOnUse" x1="0" x2="' +
F.w +
'" y1="0" y2="0"><stop offset="0" stop-color="' +
colours[k] +
'" stop-opacity="' +
from +
'"/><stop offset="1" stop-color="' +
colours[k] +
'" stop-opacity="' +
to +
'"/></linearGradient>';
return (
side(g, light ? 0.2 : 0.04, light || 0.24) +
side(g + "l", light ? 0.7 : 0.4, 1) +
'<path fill="url(#' +
g +
')" d="' +
smoothLine(top) +
"L" +
smoothLine(low).slice(1) +
'Z"/>' +
strokePath(smoothLine(top), "url(#" + g + "l)", 'style="stroke-width:1.75"')
);
}).join("");
}
const headOf = (label, value, unit, right) =>
(right
? '<div class="n4-hd2"><span>' + right[0] + "</span><b" + (right[2] ? ' class="' + right[2] + '"' : "") + ">" + right[1] + "</b></div>"
: "") +
"<span>" +
label +
"</span><b>" +
value +
(unit ? "<small>" + unit + "</small>" : "") +
"</b>";
const healthGlides = {};
let glideCount = 0;
const glideBox = (key, html) => {
const id = "#" + ++glideCount;
healthGlides[id] = healthGlides[key];
delete healthGlides["#" + (glideCount - 60)];
return '<div class="h-gl" data-g="' + id + '">' + html + '<i class="h-cur"></i></div>';
};
let healthGlide = null;
function showHealthPoint(box, i) {
const G = healthGlides[box.dataset.g],
hd = G && G.head && $("#n4in .n4-hd"), // At a glance has no number over the graph: it has them beside it
cur = $(".h-cur", box);
if (!G || (G.head && !hd)) return;
const foot = G.foot && $(".h-foot", box.parentNode); // a small line under the graph that follows the finger too
if (hd && box.__hd == null) {
box.__hd = hd.innerHTML;
if (foot) box.__ft = foot.innerHTML;
}
box.classList.toggle("on", i != null);
if (hd) hd.innerHTML = i == null ? box.__hd : G.head(i);
if (foot) foot.innerHTML = i == null ? box.__ft : G.foot(i);
if (i == null) flowOf(box, true);
if (i != null && G.xs) ($(".h-own", box) || cur).style.transform = "translateX(" + twoDigits(G.xs[i] * box.clientWidth) + "px)";
$$("[data-i]", box).forEach(e => e.classList.toggle("sel", i != null && +e.dataset.i === i));
if (G.live) G.live(i, box); // a picture that changes with the finger. i is null when he lets go
}
function runTo(el, v, from, draw) {
const R = el.__run || (el.__run = { v: from, s: 0 });
R.to = v;
R.draw = draw;
if (R.on) return;
if (wantsNoMotion()) return draw((R.v = v));
R.on = true;
let last = performance.now();
const step = now => {
const dt = between((now - last) / 1000, 0.001, 0.032);
last = now;
R.s += ((R.to - R.v) * 320 - R.s * 34) * dt;
R.v += R.s * dt;
const near = Math.abs(R.to - R.v) < 0.002 * (1 + Math.abs(R.to)) && Math.abs(R.s) < 0.02 * (1 + Math.abs(R.to));
if (near) {
R.v = R.to;
R.s = 0;
R.on = false;
}
if (!el.isConnected) return (R.on = false);
R.draw(R.v);
if (!near) requestAnimationFrame(step);
};
requestAnimationFrame(step);
}
const healthPointAt = (box, x, cy) => {
const G = healthGlides[box.dataset.g],
r = box.getBoundingClientRect(),
p = (x - r.left) / r.width;
if (G.pick) return G.pick(x - r.left, cy - r.top, healthGlide); // a round graph finds its own point
let k = 0;
G.xs.forEach((q, i) => {
if (Math.abs(q - p) < Math.abs(G.xs[k] - p)) k = i;
});
return k;
};
document.addEventListener("pointerdown", e => {
const box = e.target.closest && e.target.closest(".h-gl"),
held = $(".h-gl.on");
if (held && held !== box && !(e.target.closest && e.target.closest(".n4-seg"))) showHealthPoint(held, null);
if (!box || e.button > 0 || healthGlide || !healthGlides[box.dataset.g]) return;
const i = healthPointAt(box, e.clientX, e.clientY);
healthGlide = {
id: e.pointerId,
box,
i,
i0: i,
dx: 0,
x: e.clientX,
y: e.clientY,
t: Date.now(),
was: box.classList.contains("on") ? box.__i : null,
};
showHealthPoint(box, i);
flowOf(box);
});
const flowOf = (box, end) => {
const G = healthGlides[box.dataset.g];
if (G && G.flow) G.flow(box, end);
};
document.addEventListener("pointermove", e => {
const G = healthGlide;
if (!G || G.id !== e.pointerId || !G.box.isConnected) return;
if (Math.abs(e.clientX - G.x) > 6) G.moved = true;
G.dx = e.clientX - G.x;
const i = healthPointAt(G.box, e.clientX, e.clientY);
if (i !== G.i) showHealthPoint(G.box, (G.i = i));
flowOf(G.box);
});
const endHealthGlide = e => {
const G = healthGlide;
if (!G || G.id !== e.pointerId) return;
healthGlide = null;
if (!G.box.isConnected) return;
const keep = e.type === "pointerup" && !G.moved && Date.now() - G.t < 350 && G.was !== G.i;
G.box.__i = keep ? G.i : null;
if (!keep) showHealthPoint(G.box, null);
};
const glideHolds = t => {
const G = healthGlide;
if (!G || !G.box.isConnected) return false;
if (!G.locked) {
const dx = Math.abs(t.clientX - G.x),
dy = Math.abs(t.clientY - G.y),
W = healthGlides[G.box.dataset.g],
r = G.box.getBoundingClientRect();
G.locked = Date.now() - G.t > 130 || dx > dy * 0.55 || !!(W && W.hold && W.hold(G.x - r.left, G.y - r.top));
}
return G.locked;
};
document.addEventListener("pointerup", endHealthGlide);
document.addEventListener("pointercancel", endHealthGlide);
const plainMinutes = m => {
m = Math.round(m);
return (m >= 60 ? Math.floor(m / 60) + "h" : "") + (m % 60 || !m ? (m >= 60 ? " " : "") + (m % 60) + "m" : "");
};
const shortDay = d => DAYS_SHORT[dateOf(d).getDay()] + " " + dateOf(d).getDate() + " " + MONTHS_SHORT[dateOf(d).getMonth()];
const dayName = d => (d === TODAY ? "Today" : d === shiftDay(TODAY, -1) ? "Yesterday" : shortDay(d));
const onHealthPage = () => !!PAGE && /^n4b_/.test(PAGE.kind || "") && !!HEALTH_PAGES[PAGE.kind.slice(4)];
const periodAt = r => (onHealthPage() && PAGE.per === r && PAGE.at) || null;
const weekUpTo = d => [...Array(7)].map((_, i) => shiftDay(d, i - 6));
const daysOfMonth = a => {
const m = dateOf(a);
return [...Array(new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate())].map((_, j) => shiftDay(a, j));
};
const healthWeek = () => weekUpTo(periodAt("W") || newestBandDay());
const healthWeeks = () => {
const at = periodAt("M");
if (!at) return [3, 2, 1, 0].map(k => weekUpTo(shiftDay(TODAY, -k * 7)));
const D = daysOfMonth(at);
return [0, 7, 14, 21, 28].map(k => D.slice(k, k + 7)).filter(q => q.length);
};
function rangePieces(r) {
if (r === "W") {
const D = healthWeek();
return {
g: D.map(d => [d]),
xs: D.map((_, i) => (i + 0.5) / 7),
end: 1,
lines: [...Array(8)].map((_, i) => i / 7),
words: D.map((d, i) => [(i + 0.5) / 7, DAYS_SHORT[dateOf(d).getDay()]]),
};
}
if (r === "M") {
const W = healthWeeks(),
D = W.flat(),
n = D.length;
if (periodAt("M"))
return {
g: D.map(d => [d]),
xs: D.map((_, i) => (i + 0.5) / n),
end: 1,
lines: [0, 7, 14, 21, 28].map(k => k / n).concat([1]),
words: [1, 8, 15, 22, 29]
.filter(k => k <= n)
.map(k => [(k - 0.5) / n, k === 1 ? "1 " + MONTHS_SHORT[dateOf(D[0]).getMonth()] : String(k)]),
};
return {
g: D.map(d => [d]),
xs: D.map((_, i) => (i + 0.5) / 28),
end: 1,
lines: [0, 0.25, 0.5, 0.75, 1],
words: W.map((q, i) => [(i + 0.5) / 4, dateOf(q[3]).getDate() + " " + MONTHS_SHORT[dateOf(q[3]).getMonth()]]),
};
}
const n = r === "Y" ? 12 : 6,
T = dateOf(TODAY),
months = [...Array(n)].map((_, i) => new Date(T.getFullYear(), T.getMonth() - n + 1 + i, 1, 12)),
at = d => {
const c = dateOf(d),
i = months.findIndex(m => m.getMonth() === c.getMonth());
return (i + (c.getDate() - 1) / new Date(c.getFullYear(), c.getMonth() + 1, 0).getDate()) / n;
},
g = [];
for (let d = dstr(months[0]); d <= TODAY; d = shiftDay(d, 1)) {
const q = g[g.length - 1];
if (q && q.length < 7) q.push(d);
else g.push([d]);
}
if (g.length > 1 && g[g.length - 1].length < 4) g[g.length - 2] = g[g.length - 2].concat(g.pop());
return {
g,
xs: g.map(q => (at(q[0]) + at(q[q.length - 1])) / 2),
end: Math.min(1, at(TODAY) + 1 / 31 / n),
lines: [...Array(n + 1)].map((_, i) => i / n),
words: months.map((m, i) => [(i + 0.5) / n, r === "Y" ? MONTHS_SHORT[m.getMonth()][0] : MONTHS_SHORT[m.getMonth()]]),
};
}
const pieceXs = (P, keep, w) => keep.map((i, j) => (j === 0 ? 0 : j === keep.length - 1 ? P.end * w : P.xs[i] * w));
function monthPieces(n) {
const T = dateOf(TODAY),
M = [...Array(n)].map((_, i) => new Date(T.getFullYear(), T.getMonth() - n + 1 + i, 1, 12));
return {
g: M.map(m =>
[...Array(new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate())].map((_, j) => shiftDay(dstr(m), j)).filter(d => d <= TODAY)
),
xs: M.map((_, i) => (i + 0.5) / n),
end: 1,
lines: [...Array(n + 1)].map((_, i) => i / n),
words: M.map((m, i) => [(i + 0.5) / n, n > 6 ? MONTHS_SHORT[m.getMonth()][0] : MONTHS_SHORT[m.getMonth()]]),
months: true,
};
}
const pieceName = (q, r) =>
r === "months"
? MONTHS[dateOf(q[0]).getMonth()]
: r === "W" || r === "M"
? dayName(q[0])
: dateOf(q[0]).getDate() +
" " +
MONTHS_SHORT[dateOf(q[0]).getMonth()] +
" to " +
dateOf(q[q.length - 1]).getDate() +
" " +
MONTHS_SHORT[dateOf(q[q.length - 1]).getMonth()];
function pieceRows(id, r, text, note) {
const row = (name, ds, go) => {
const t = text(ds.filter(d => d <= TODAY));
return t
? '<button class="n4-li h-li" data-a="' +
(Array.isArray(go) ? 'healthSpan" data-r="' + go[0] + '" data-d="' + go[1] : 'healthDay" data-d="' + go) +
'" data-k="' +
id +
'"><div class="n4-m"><b>' +
name +
(note ? "<i>" + note(ds.filter(d => d <= TODAY)) + "</i>" : "") +
"</b></div><em>" +
t +
"</em>" +
ROW_ARROW +
"</button>"
: "";
};
let L;
if (r === "W")
L = healthWeek()
.filter(d => d <= TODAY)
.reverse()
.map(d => row(d === TODAY ? "Today" : WEEKDAY_NAMES[dateOf(d).getDay()], [d], d));
else if (r === "M") L = healthWeeks().map((ds, i) => row("Week " + (i + 1), ds, ["W", shiftDay(ds[0], 6)]));
else {
const T = dateOf(TODAY);
L = [...Array(r === "Y" ? 12 : 6)].map((_, i) => {
const a = dstr(new Date(T.getFullYear(), T.getMonth() - i, 1, 12));
return row(MONTHS[dateOf(a).getMonth()], daysOfMonth(a), ["M", a]);
});
}
return L.join("") ? '<div class="n4-list h-rows">' + L.join("") + "</div>" : "";
}
function openHealthSpan(el, r, more) {
const k = "n4b_" + el.dataset.k,
st = graphState(k),
r0 = st.r;
haptic();
st.r = r;
openPage(Object.assign({ kind: k, _r0: r0 }, more));
}
ACT.healthDay = el => openHealthSpan(el, "D", { day: el.dataset.d });
ACT.healthSpan = el => openHealthSpan(el, el.dataset.r, { per: el.dataset.r, at: el.dataset.d });
const plainRangeTap = ACT.n4r;
ACT.n4r = el => {
if (onHealthPage() && graphState(PAGE.kind).r !== el.dataset.r) {
PAGE.per = PAGE.at = null;
fillBandPage(PAGE.kind);
}
plainRangeTap(el);
};
const STEP_ICON =
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
function healthNeighbour(n) {
if (!onHealthPage()) return null;
const r = graphState(PAGE.kind).r,
at = periodAt(r);
if (r === "D") {
for (let i = 1; i < 9; i++) {
const d = shiftDay(PAGE.day || newestBandDay(), n * i);
if (bandDay(d)) return { day: d };
}
return null;
}
if (!at) return null;
const T = dateOf(at),
to = r === "W" ? shiftDay(at, n * 7) : dstr(new Date(T.getFullYear(), T.getMonth() + n, 1, 12)),
ds = r === "W" ? weekUpTo(to) : daysOfMonth(to);
return ds.some(d => d <= TODAY && bandDay(d)) ? { at: to } : null;
}
function periodStepper(r) {
const at = periodAt(r);
if (r !== "D" && !at) return "";
const step = (n, w) =>
'<button data-a="healthStep" data-n="' +
n +
'" aria-label="' +
w +
'"' +
(healthNeighbour(n) ? "" : " disabled") +
">" +
STEP_ICON +
"</button>";
return (
'<div class="h-day">' +
step(-1, "Before") +
"<b>" +
(r === "D"
? dayName(PAGE.day || newestBandDay())
: r === "W"
? pieceName(weekUpTo(at), "")
: MONTHS[dateOf(at).getMonth()] + " " + dateOf(at).getFullYear()) +
"</b>" +
step(1, "After") +
"</div>"
);
}
let sideCount = 0;
function sidePage(n) {
const to = healthNeighbour(n),
box = $("#n4in"),
k = PAGE.kind,
was = { day: PAGE.day, at: PAGE.at };
if (!to || !box) return null;
Object.assign(PAGE, to);
fillBandPage(k);
const names = new Set(),
more = "s" + (++sideCount % 9),
h = graphPageBody(k)
.replace(/url\(#([\w-]+)\)/g, (_, id) => (names.add(id), "url(#" + id + more + ")"))
.replace(/ id="([\w-]+)"/g, (t, id) => (names.has(id) ? ' id="' + id + more + '"' : t));
Object.assign(PAGE, was);
fillBandPage(k);
const el = document.createElement("div");
el.className = "h-next";
el.innerHTML = h;
el.style.top = box.offsetTop + "px";
el.style.transform = "translateX(" + n * 100 + "%)";
box.after(el);
wakeHealthPage(el);
return { n, el, to, box, page: PAGE };
}
let daySlide = null; // { n, el, to, box } while two pages stand side by side
const moveSlide = (S, x, how) => {
S.box.style.transition = S.el.style.transition = how ? "transform " + how : "none";
S.box.style.transform = x ? "translateX(" + x + "px)" : "";
S.el.style.transform = "translateX(calc(" + S.n * 100 + "% + " + x + "px))";
};
function endSlide(S, go) {
if (S.done) return;
S.done = true;
if (daySlide === S) daySlide = null;
clearTimeout(S.timer);
S.box.style.transition = S.box.style.transform = "";
if (go && S.box.isConnected && PAGE === S.page) {
Object.assign(PAGE, S.to);
fillBandPage(PAGE.kind);
S.box.textContent = "";
S.box._n4b = null;
while (S.el.firstChild) S.box.appendChild(S.el.firstChild);
}
S.el.remove();
}
function finishSlide(S, go, quick) {
const w = S.box.clientWidth,
ms = wantsNoMotion() ? 0 : quick ? 260 : 340;
if (go) haptic();
if (!ms) return endSlide(S, go);
moveSlide(S, go ? -S.n * w : 0, ms + "ms cubic-bezier(.22,.8,.3,1)");
S.timer = setTimeout(() => endSlide(S, go), ms + 20);
}
function healthStep(n, quick) {
if (daySlide) endSlide(daySlide, daySlide.go);
const S = sidePage(n);
if (!S) return;
daySlide = S;
S.go = true;
void S.el.offsetWidth;
finishSlide(S, true, quick);
}
ACT.healthStep = el => healthStep(+el.dataset.n);
let dayDrag = null;
const EDGE = 24;
const swipesDays = () => onHealthPage() && !!$("#n4in > .h-day");
document.addEventListener(
"touchstart",
e => {
dayDrag = null;
const t = e.touches[0],
on = q => e.target.closest && e.target.closest(q);
if (!t || e.touches.length > 1 || t.clientX < EDGE || !swipesDays() || on(".n4-seg,.h-turn,.n4-nav,.h-gl")) return;
dayDrag = { x: t.clientX, y: t.clientY, t: Date.now(), dx: 0 };
},
{ passive: true }
);
document.addEventListener(
"touchmove",
e => {
const D = dayDrag,
t = e.touches[0];
if (t && healthGlide && e.cancelable && glideHolds(t)) return e.preventDefault();
if (!D || !t) return;
const dx = t.clientX - D.x,
dy = t.clientY - D.y;
D.dx = dx;
if (!D.on) {
if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) return (dayDrag = null); // scrolling
if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
D.on = true;
D.x += Math.sign(dx) * 10; // it starts from where it stands, without a jump
if (daySlide) endSlide(daySlide, daySlide.go);
}
e.preventDefault();
const x = t.clientX - D.x,
n = x > 0 ? -1 : 1;
if (!D.S || (D.S.n && D.S.n !== n)) {
if (D.S && D.S.el) endSlide(D.S, false);
D.S = sidePage(n) || { n, none: true };
}
if (D.S.none)
$("#n4in").style.transform = "translateX(" + twoDigits(x * 0.2) + "px)"; // nothing there: it only gives a little
else moveSlide((daySlide = D.S), x);
},
{ passive: false }
);
const endDayDrag = e => {
const D = dayDrag;
dayDrag = null;
if (!D) return;
const quick = Date.now() - D.t < 260 && Math.abs(D.dx) > 46;
if (!D.on) return;
const box = $("#n4in");
if (D.S && !D.S.none) {
const x = D.dx * D.S.n < 0 ? Math.abs(D.dx) : 0;
D.S.go = e.type === "touchend" && (quick || x > box.clientWidth * 0.3) && x > 0;
finishSlide(D.S, D.S.go, quick);
} else if (box) {
box.style.transition = "transform .3s cubic-bezier(.22,.8,.3,1)";
box.style.transform = "";
setTimeout(() => (box.style.transition = ""), 320);
}
};
document.addEventListener("touchend", endDayDrag, { passive: true });
document.addEventListener("touchcancel", endDayDrag, { passive: true });
const HEALTH_PAGES = {};
function addHealthPage(id, P) {
HEALTH_PAGES[id] = P;
HOME_PAGES["n4b_" + id] = graphPage(P.title, "h-pg h-" + id, "", {
def: "D",
dayR: d => healthRange(id, "D", d),
dayBelow: d => healthRange(id, "D", d).below,
top: periodStepper,
});
}
const healthRange = (id, r, d) => {
const P = HEALTH_PAGES[id];
return Object.assign(
{ kind: "html", unit: "" },
r !== "D"
? P.range(r)
: bandDay(d || newestBandDay())
? P.day(d || newestBandDay())
: { label: dayName(d), value: "No numbers", html: "", below: "" }
); // not worn
};
const HEALTH_LIVE = {};
function wakeHealthPage(root) {
if (!root) return;
Object.keys(HEALTH_LIVE).forEach(c =>
$$("." + c, root).forEach(el => {
if (el.__awake) return;
el.__awake = true;
HEALTH_LIVE[c](el);
})
);
}
function fillBandPage(k) {
const id = k.slice(4),
i = HOME_PAGES[k].i;
if (!HEALTH_PAGES[id]) return;
requestAnimationFrame(() => wakeHealthPage($("#page")));
i.ranges = {};
i.below = {};
["D", "W", "M", "6M", "Y"].forEach(r => {
lazyField(i.ranges, r, () => healthRange(id, r));
lazyField(i.below, r, () => i.ranges[r].below || "");
});
}
const linePath = P => "M" + P.map(p => twoDigits(p[0]) + " " + twoDigits(p[1])).join("L");
const strokePath = (d, colour, more) =>
'<path d="' +
d +
'" fill="none" stroke="' +
colour +
'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ' +
(more || "") +
"/>";
function sideMarks(a, b) {
const step = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000, 2000].find(s => (b - a) / s <= 4.5) || 5000,
L = [];
for (let v = Math.ceil((a + (b - a) * 0.04) / step) * step; v < b - (b - a) * 0.02; v += step) L.push(Math.round(v * 10) / 10);
return L;
}
const simpleRows = L => {
const H = L.filter(Boolean)
.map(x => '<div class="n4-li h-li"><div class="n4-m"><b>' + x[0] + "</b></div><em>" + x[1] + "</em></div>")
.join("");
return H ? '<div class="n4-list h-rows">' + H + "</div>" : "";
};
function measureRange(id, r, M) {
const P = (M.months || "").split(" ").includes(r) ? monthPieces(r === "Y" ? 12 : 6) : rangePieces(r),
w = pageGraphWidth() - (M.mark === false ? 0 : 34),
h = M.h || 280,
done = q => (M.grows && r !== "W" ? q.filter(d => d < TODAY) : q),
V = P.g.map(q => bandMean(done(q), M.of)),
keep = V.map((_, i) => i).filter(i => V[i] != null),
L = calmed(
keep.map(i => V[i]),
r === "W" || M.grows ? 0 : M.calm && r === "Y" && !P.months ? 2 : 1 // a week, and everything that adds up, stands exactly as it is
),
also = M.also ? keep.map(i => M.also(P.g[i])).filter(v => v != null) : [],
lo = Math.min(...L, ...also),
hi = Math.max(...L, ...also),
span = hi - lo || Math.abs(hi) * 0.1 || 1,
a = M.from != null ? (typeof M.from === "function" ? M.from(lo) : M.from) : lo - span * (M.pad ? M.pad[0] : 0.25),
b = M.to != null ? (typeof M.to === "function" ? M.to(hi) : M.to) : hi + span * (M.pad ? M.pad[1] : 0.18),
y = v => h - ((v - a) / (b - a)) * h,
xs = M.edge ? pieceXs(P, keep, w) : keep.map(i => P.xs[i] * w),
pts = keep.map((i, j) => ({ x: xs[j], y: y(L[j]), v: V[i], ds: P.g[i] })),
marks = M.mark === false ? [] : sideMarks(a, b),
key = id + r,
all = bandMean(done(P.g.flat()), M.of);
if (pts.length === 1) pts.push(Object.assign({}, pts[0], { x: Math.min(w, pts[0].x + 14) })); // the very first day
healthGlides[key] = {
xs: xs.map(x => x / w),
head: j => headOf(pieceName(P.g[keep[j]], P.months ? "months" : r), M.show(V[keep[j]]), "", M.beside && M.beside(P.g[keep[j]])),
};
return {
label: M.label || "Average",
value: all == null ? "" : M.show(all),
side: M.beside && M.beside(P.g.flat()),
html: !keep.length
? ""
: '<div class="h-plot' +
(M.mark === false ? " h-whole" : "") +
'">' +
glideBox(
key,
graphSvg(
w,
h,
(M.grid === false ? "" : hairlines(w, h, P.lines, marks.map(y))) +
M.draw(pts, { w, h, r, y, end: P.end == null ? 1 : P.end, key: "g" + key })
)
) +
(marks.length
? '<div class="h-side">' +
marks
.map(v => '<span style="top:' + twoDigits(y(v)) + 'px">' + (M.markText ? M.markText(v) : settingNumber(v)) + "</span>")
.join("") +
"</div>"
: "") +
axisWords(P.words) +
(M.foot || "") +
"</div>",
below: pieceRows(id, r, ds => {
const v = bandMean(done(ds), M.of);
return v == null ? "" : M.show(v);
}),
};
}
const CELL_COLS = { W: 7, M: 7, "6M": 3, Y: 4 };
function measureCells(id, r, M) {
const out = measureRange(id, r, Object.assign({}, M, { draw: () => "", mark: false, grid: false, months: "6M Y" })),
long = r === "6M" || r === "Y",
G = (long ? monthPieces(r === "Y" ? 12 : 6) : rangePieces(r)).g,
done = q => (M.grows && long ? q.filter(d => d < TODAY) : q),
V = G.map(q => bandMean(done(q), M.of)),
cols = (M.cols || CELL_COLS)[r],
w = pageGraphWidth(),
cw = w / cols,
ch = M.cells[r],
word = r === "M" ? 0 : 26, // the room for the word under a picture
top = r === "M" ? 26 : 0,
row = ch + word + (r === "M" ? 14 : 18),
rows = Math.ceil(G.length / cols),
key = id + r,
L = V.map((_, i) => i).filter(i => V[i] != null),
mid = i => [((i % cols) + 0.5) * cw, top + Math.floor(i / cols) * row + ch / 2];
if (!L.length) return out;
healthGlides[key] = {
pick: (x, y) =>
L.reduce((a, i) => {
const far = q => Math.hypot(mid(q)[0] - x, mid(q)[1] - y);
return far(i) < far(a) ? i : a;
}, L[0]),
head: i => headOf(pieceName(G[i], long ? "months" : r), M.show(V[i]), "", M.beside && M.beside(G[i])),
};
const words = (x, y, t) => '<text class="h-tx" x="' + twoDigits(x) + '" y="' + twoDigits(y) + '">' + t + "</text>";
out.html =
'<div class="h-plot h-whole">' +
glideBox(
key,
graphSvg(
w,
top + rows * row - (r === "M" ? 14 : 18),
(M.under ? M.under(w, ch) : "") +
(r === "M" ? G.slice(0, 7).map((q, i) => words((i + 0.5) * cw, 9, DAYS_SHORT[dateOf(q[0]).getDay()])) : []).join("") +
L.map(i => {
const [x, y] = mid(i);
return (
'<g data-i="' +
i +
'"><g transform="translate(' +
twoDigits(x - cw / 2) +
" " +
twoDigits(y - ch / 2) +
')">' +
(M.box ? "" : M.cell(G[i], V[i], cw, ch, "c" + key + i)) +
"</g>" +
(r === "M"
? ""
: words(x, y + ch / 2 + 20, long ? MONTHS_SHORT[dateOf(G[i][0]).getMonth()] : DAYS_SHORT[dateOf(G[i][0]).getDay()])) +
"</g>"
);
}).join("")
) +
(M.box
? L.map(i => {
const [x, y] = mid(i);
return (
'<div class="h-cell" data-i="' +
i +
'" style="left:' +
twoDigits(x) +
"px;top:" +
twoDigits(y) +
'px">' +
M.box(V[i], ch) +
"</div>"
);
}).join("")
: "")
) +
"</div>";
return out;
}
function mixColour(stops, v) {
let i = stops.findIndex(s => s[0] >= v);
if (i === 0 || v == null) return "rgb(" + stops[0][1] + ")";
if (i < 0) return "rgb(" + stops[stops.length - 1][1] + ")";
const a = stops[i - 1],
b = stops[i],
f = (v - a[0]) / (b[0] - a[0]);
return "rgb(" + a[1].map((c, k) => Math.round(c + (b[1][k] - c) * f)) + ")";
}
const dayPart = d => (d === TODAY ? (new Date().getHours() * 60 + new Date().getMinutes()) / 1440 : 1);
const smallUnit = u => "<small>" + u + "</small>";
const STAGES = [
["awake", "Awake", "#ffdc7c"],
["rem", "Dream", "#54d5ff"],
["light", "Light", "#4f8dff"],
["deep", "Deep", "#7a5cff"],
];
const STAGE_AT = { awake: 0.07, rem: 0.36, light: 0.63, deep: 0.9 };
const stageColour = id => STAGES.find(s => s[0] === id)[2];
const hoursAsleep = r => r.night.asleep;
const nightWords = n => threeTimes(...[n.bed, (n.bed + n.up) / 2, n.up].map(h => hourClock(h).join(" ")));
function nightPieces(n, w) {
const W = n.seg.map(s => (s[2] / n.inBed) * w),
least = Math.min(13, (w / W.length) * 0.8),
more = W.map(v => Math.max(0, least - v)),
give = W.map(v => Math.max(0, v - least)),
part = more.reduce((q, v) => q + v, 0) / (give.reduce((q, v) => q + v, 0) || 1);
let x = 0;
return W.map((v, i) => {
const from = x;
x += v + more[i] - give[i] * part;
return [from, x];
});
}
function nightLine(n, w, h, key) {
const y = s => STAGE_AT[s] * h,
S = nightPieces(n, w).map((q, i) => ({ y: y(n.seg[i][0]), a: q[0], b: q[1] })),
last = S.length - 1,
P = [[0, S[0].y]];
S.forEach((s, i) => {
const mid = (s.a + s.b) / 2,
p = S[i - 1],
t = S[i + 1];
if (!p || !t) {
if (s.b - s.a > 26) P.push([p ? s.a + 13 : s.b - 13, s.y]);
return;
}
if ((s.y - p.y) * (t.y - s.y) <= 0) {
const flat = (s.b - s.a) / 2 - 15;
if (flat > 6) P.push([mid - flat, s.y], [mid + flat, s.y]);
else P.push([mid, s.y]);
return;
}
const from = P[P.length - 1],
to = t.b - t.a > 42 ? t.a + 15 : (t.a + t.b) / 2;
P.push([between(from[0] + ((to - from[0]) * (s.y - from[1])) / (t.y - from[1]), s.a + 1, s.b - 1), s.y]);
});
P.push([w, S[last].y]);
const p = smoothLine(P);
const stops = STAGES.flatMap(s => [
[y(s[0]) - h * 0.03, s[2]],
[y(s[0]) + h * 0.03, s[2]],
]);
return graphSvg(
w,
h,
"<defs>" +
upDownColour(key + "l", h, stops) +
lightUnder(key + "f", h, stops, 0, 0.5) +
"</defs>" +
hairlines(w, h, [0, 0.5, 1]) +
'<path d="' +
p +
"L" +
w +
" " +
h +
"L0 " +
h +
'Z" fill="url(#' +
key +
'f)"/><path d="' +
p +
'" fill="none" stroke="url(#' +
key +
'l)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
);
}
const stageTimes = (M, cls) =>
'<div class="h-st ' +
(cls || "") +
'">' +
STAGES.slice()
.reverse()
.map(s => '<div><span style="color:' + s[2] + '">' + s[1] + "</span><b>" + hoursMinutesHtml(M[s[0]]) + "</b></div>")
.join("") +
"</div>";
const sleepCard = d => {
const n = bandDay(d).night,
w = cardGraphWidth();
return healthCard(
"sleep",
"Sleep",
hoursMinutesHtml(n.asleep),
"",
n.seg
? '<div class="h-in">' + nightLine(n, w, CARD_PLOT.words, "hsc") + "</div>" + stageTimes(n.min)
: sleepThreads("W", { w: w - 34, h: CARD_PLOT.words }) + (n.min ? stageTimes(n.min) : "")
);
};
function nightThread(n, x, w, y, id, i, calm) {
const a = y(n.bed),
b = y(n.up),
stops =
n.seg && !calm
? n.seg.flatMap(s => {
const c = stageColour(s[0]),
p = s[1] / n.inBed,
q = (s[1] + s[2]) / n.inBed,
soft = Math.min(0.012, (q - p) / 3);
return [
[p + soft, c],
[q - soft, c],
];
})
: [
[0, stageColour("deep")],
[0.55, stageColour("light")],
[1, stageColour("rem")],
];
return (
'<linearGradient id="' +
id +
'" x1="0" y1="0" x2="0" y2="1">' +
stops.map(s => '<stop offset="' + twoDigits(s[0] * 100) + '%" stop-color="' + s[1] + '"/>').join("") +
'</linearGradient><rect data-i="' +
i +
'" x="' +
twoDigits(x - w / 2) +
'" y="' +
twoDigits(a) +
'" width="' +
w +
'" height="' +
twoDigits(b - a) +
'" rx="' +
w / 2 +
'" fill="url(#' +
id +
')"/>'
);
}
const clockSide = (H, y) =>
'<div class="h-side">' +
H.map(v => '<span style="top:' + twoDigits(y(v)) + 'px">' + hourClock(v)[0].replace(":00", "") + " " + hourClock(v)[1] + "</span>").join(
""
) +
"</div>";
const inBedLine = (bed, up) => "In bed " + hourClock(bed).join(" ") + " to " + hourClock(up).join(" ");
const inBedFoot = ds => {
const bed = bandMean(ds, x => x.night.bed);
return bed == null
? ""
: inBedLine(
bed,
bandMean(ds, x => x.night.up)
);
};
const footLine = t => '<p class="h-foot">' + t + "</p>";
function sleepThreads(r, at) {
const P = rangePieces(r),
w = at ? at.w : pageGraphWidth() - 34,
h = at ? at.h : 300,
N = P.g.map(q => bandDay(q[0]) && bandDay(q[0]).night),
L = N.filter(Boolean),
a = Math.floor(Math.min(...L.map(n => n.bed)) - 0.2),
b = Math.ceil(Math.max(...L.map(n => n.up)) + 0.2),
y = v => ((v - a) / (b - a)) * h,
hours = [...Array(b - a + 1)].map((_, i) => a + i).filter(v => v % 2 === 0),
keep = P.g.map((_, i) => i).filter(i => N[i]);
healthGlides["sleep" + r] = {
xs: keep.map(i => P.xs[i]),
head: i => headOf(dayName(P.g[keep[i]][0]), hoursMinutesHtml(N[keep[i]].asleep)),
foot: i => inBedFoot(P.g[keep[i]]),
};
return (
'<div class="' +
(at ? "h-in h-part" : "h-plot") +
'">' +
(at ? (k, x) => x : glideBox)(
"sleep" + r,
graphSvg(
w,
h,
hairlines(w, h, P.lines, hours.map(y)) +
keep.map((i, j) => nightThread(N[i], P.xs[i] * w, r === "W" ? 7 : 4, y, (at ? "hsk" : "hsn") + r + i, j, r !== "W")).join("")
)
) +
clockSide(hours, y) +
axisWords(P.words) +
(at ? "" : footLine(inBedFoot(P.g.flat()))) +
"</div>"
);
}
function sleepWeeks(r) {
const P = rangePieces(r),
w = pageGraphWidth() - 34,
h = 300,
W = P.g.map(q => q.map(d => bandValue(d, hoursAsleep)).filter(v => v != null)),
keep = W.map((_, i) => i).filter(i => W[i].length),
of = (f, k) =>
calmed(
keep.map(i => f(W[i]) / 60),
r === "Y" ? k + 1 : k
),
mid = of(meanOf, 1),
lo = of(L => Math.min(...L), 2),
hi = of(L => Math.max(...L), 2),
a = Math.min(...lo) - 0.35,
b = Math.max(...hi) + 0.35,
y = v => h - ((v - a) / (b - a)) * h,
X = pieceXs(P, keep, w),
line = V => V.map((v, j) => [X[j], y(v)]),
marks = [...Array(24)].map((_, i) => (i + 1) / 2).filter(v => v > a + 0.1 && v < b - 0.1 && (b - a < 2 || v % 1 === 0)),
y0 = y(Math.max(...hi)),
y1 = y(Math.min(...lo)),
soft = softEnd("hsm" + r, X[X.length - 1], w, h),
path = (d, more) => '<path d="' + d + '" ' + more + "/>";
healthGlides["sleep" + r] = {
xs: X.map(x => x / w),
head: j => {
const q = W[keep[j]];
return headOf(pieceName(P.g[keep[j]], r), hoursMinutesHtml(meanOf(q)), "", ["Longest night", hoursMinutesHtml(Math.max(...q))]);
},
foot: j => inBedFoot(P.g[keep[j]]),
};
return (
'<div class="h-plot">' +
glideBox(
"sleep" + r,
graphSvg(
w,
h,
"<defs>" +
upDownColour("hsw" + r, h, [
[y0, stageColour("rem"), 0.42],
[(y0 + y1) / 2, stageColour("light"), 0.3],
[y1, stageColour("deep"), 0.12],
]) +
upDownColour("hsl" + r, h, [
[y(Math.max(...mid)), "#7fe0ff"],
[y(Math.min(...mid)), "#7d8cff"],
]) +
soft[0] +
"</defs>" +
hairlines(w, h, P.lines, marks.map(y)) +
path(areaBetween(line(hi), line(lo)), 'fill="url(#hsw' + r + ')"' + soft[1]) +
path(
smoothLine(line(mid)),
'fill="none" stroke="url(#hsl' + r + ')" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'
)
)
) +
'<div class="h-side">' +
marks.map(v => '<span style="top:' + twoDigits(y(v)) + 'px">' + v + "h</span>").join("") +
"</div>" +
axisWords(P.words) +
footLine(inBedFoot(P.g.flat())) +
"</div>"
);
}
const sleepMissing = d =>
daysBefore(shiftDay(d, 1), 7).reduce((a, x) => a + Math.max(0, bandValue(x, r => needOf(r) - r.night.asleep) || 0), 0);
const DEPTH_COLOURS = [
[0, [130, 218, 255]],
[0.5, [104, 128, 255]],
[1, [138, 74, 246]],
];
function missingDepth(d, w, h, key) {
const D = daysBefore(shiftDay(d, 1), 28).filter(x => bandDay(x)),
V = D.map(sleepMissing),
most = Math.max(240, ...V),
top = 3,
y = v => top + (v / most) * (h - top - 4),
X = D.map((_, i) => (i / Math.max(1, D.length - 1)) * w),
P = calmed(V, 1).map((v, i) => [X[i], y(v)]);
P[P.length - 1][1] = y(V[V.length - 1]); // the end is the number itself
const at = x => {
const f = between((x / w) * (P.length - 1), 0, P.length - 1),
i = Math.min(P.length - 2, Math.floor(f)),
t = f - i,
[a, b, c, e] = [i - 1, i, i + 1, i + 2].map(k => P[between(k, 0, P.length - 1)][1]);
return Math.max(top, 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - e) * t * t + (3 * b - a - 3 * c + e) * t * t * t));
};
let lines = "";
for (let t = top + 6.5; t < h; t += 6.5) {
let s = "",
from = null;
for (let x = 0; x <= w + 2; x += 2) {
const under = x <= w && at(x) > t + 3;
if (under && from == null) from = x;
if (!under && from != null) {
if (x - from > 8) s += "M" + twoDigits(from + 2) + " " + twoDigits(t) + "H" + twoDigits(Math.min(w, x) - 4);
from = null;
}
}
if (s) lines += '<path d="' + s + '" stroke="' + mixColour(DEPTH_COLOURS, (t - top) / (h - top)) + '" stroke-opacity=".62"/>';
}
const curve = [];
for (let x = 0; x <= w; x += 3) curve.push([x, at(x)]);
curve.push([w, at(w)]);
healthGlides[key] = {
xs: X.map(x => x / w),
live(i, box) {
const card = box.closest(".h-box"),
k = i == null ? D.length - 1 : i,
[a, b] = $$(".h-duo > div", card);
a.innerHTML = depthWords(D[k], i == null)[0];
b.innerHTML = depthWords(D[k], i == null)[1];
},
};
return (
glideBox(
key,
graphSvg(
w,
h,
"<defs>" +
upDownColour(key + "c", h, [
[top, "#9be4ff"],
[h / 2, "#7f95ff"],
[h, "#9a5cff"],
]) +
'<linearGradient id="' +
key +
'f" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".22" stop-color="#fff"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="' +
key +
'm" maskUnits="userSpaceOnUse" x="0" y="-4" width="' +
(w + 4) +
'" height="' +
(h + 8) +
'"><rect x="0" y="-4" width="' +
(w + 4) +
'" height="' +
(h + 8) +
'" fill="url(#' +
key +
'f)"/></mask></defs><g mask="url(#' +
key +
'm)"><g fill="none" stroke-width="1.4" stroke-linecap="round">' +
lines +
'<path d="M0 ' +
top +
"H" +
(w - 1) +
'" stroke="#c8f0ff" stroke-width="1.5"/></g>' +
strokePath(linePath(curve), "url(#" + key + "c)") +
"</g>"
)
) +
threeTimes(
shortDay(D[0]).replace(/^\w+ /, ""),
shortDay(D[Math.floor(D.length / 2)]).replace(/^\w+ /, ""),
D[D.length - 1] === TODAY ? "Today" : shortDay(D[D.length - 1]).replace(/^\w+ /, "")
)
);
}
const depthWords = (d, newest) => {
const m = bandValue(d, r => r.night.asleep - needOf(r));
return [
"<span>Missing sleep, 7 nights</span><b>" + hoursMinutesHtml(sleepMissing(d)) + "</b>",
"<span>" + (d === TODAY ? "Last night" : newest ? "That night" : dayName(d)) + "</span><b>" + moreOrLess(m) + "</b>",
];
};
const moreOrLess = m => hoursMinutesHtml(Math.abs(m)) + "<q>" + (m < 0 ? "less" : "more") + "</q>";
addHealthPage("sleep", {
title: "Sleep",
day(d) {
const n = bandDay(d).night,
w = pageGraphWidth();
if (n.seg)
healthGlides.sleepD = {
xs: nightPieces(n, w).map(q => (q[0] + q[1]) / 2 / w),
head: i => {
const q = n.seg[i],
c = m => hourClock(n.bed + m / 60)[0];
return headOf(
c(q[1]) + " to " + c(q[1] + q[2]),
'<span style="color:' + stageColour(q[0]) + '">' + STAGES.find(z => z[0] === q[0])[1] + "</span>",
"",
["For", hoursMinutesHtml(q[2])]
);
},
};
return {
label: "Asleep",
value: hoursMinutesHtml(n.asleep),
side: ["Score", Math.round(sleepScore(bandDay(d), d))],
html: n.seg
? '<div class="h-plot h-whole">' + glideBox("sleepD", nightLine(n, w, 300, "hsp")) + nightWords(n) + "</div>"
: sleepThreads("W"),
below:
(n.min ? stageTimes(n.min, "h-big") : "") +
(n.need == null
? ""
: '<div class="n4-card h-box"><div class="h-duo">' +
depthWords(d, true)
.map(x => "<div>" + x + "</div>")
.join("") +
"</div>" +
missingDepth(d, w - 32, 132, "hsd") +
"</div>") +
simpleRows([
["In bed", clockHtml(n.bed)],
n.fall != null && ["Fell asleep", clockHtml(n.bed + n.fall / 60)],
["Up", clockHtml(n.up)],
n.wakes != null && ["Woke up", n.wakes + smallUnit(n.wakes === 1 ? "time" : "times")],
n.nap ? ["Nap", hoursMinutesHtml(n.nap)] : null,
]),
};
},
range(r) {
const days = rangePieces(r).g.flat(),
few = r === "W" || r === "M";
return {
label: "Average night",
value: hoursMinutesHtml(bandMean(days, hoursAsleep)),
html: few ? sleepThreads(r) : sleepWeeks(r),
below:
(bandMean(days, x => x.night.min && x.night.min.deep) == null
? ""
: stageTimes(Object.fromEntries(STAGES.map(s => [s[0], bandMean(days, x => x.night.min && x.night.min[s[0]])])), "h-big")) +
pieceRows("sleep", r, ds => {
const v = bandMean(ds, hoursAsleep);
return v == null ? "" : hoursMinutesHtml(v);
}),
};
},
});
const BEAT_COLOURS = [
[48, "#3f9bff"],
[62, "#7d86ff"],
[78, "#ff5f74"],
[110, "#ff4a62"],
[170, "#ff2f4c"],
];
const beatStops = y => BEAT_COLOURS.map(c => [y(c[0]), c[1]]);
const AWAKE_RED = "#ff4a62",
ASLEEP_BLUE = "#4a9dff";
const awakeBeats = r => {
if (!r.day.heart) return r.day.heartAvg;
const V = r.day.heart.slice(Math.ceil((r.night.up % 24) * 12));
return V.length ? meanOf(V) : null;
};
const asleepBeats = r => (r.night.hr != null ? r.night.hr : r.day.rest);
const inPieces = (V, n) =>
[...Array(Math.ceil(V.length / n))].map((_, i) => {
const q = V.slice(i * n, i * n + n);
return [meanOf(q), Math.min(...q), Math.max(...q)];
});
function heartLine(V, all, w, h, key, o) {
const B = inPieces(V, o.n),
mid = calmed(
B.map(b => b[0]),
2
),
lo = calmed(
B.map(b => b[1]),
2
),
hi = calmed(
B.map(b => b[2]),
2
),
y = v => h - ((v - o.a) / (o.b - o.a)) * h,
reach = (E, k, f) => {
const day = Math.round(288 / o.n);
for (let s = 0; s < B.length; s += day) {
const q = B.slice(s, s + day).map(b => b[k]),
v = f(...q),
at = s + q.indexOf(v);
[-1, 0, 1].forEach(j => {
if (E[at + j] != null) E[at + j] = f(E[at + j], j ? (E[at + j] + v) / 2 : v);
});
}
},
x = i => Math.min(((i + 0.5) * o.n) / all, V.length / all) * w,
P = mid.map((v, i) => [i ? x(i) : 0, y(v)]),
stops = beatStops(y);
reach(hi, 2, Math.max);
reach(lo, 1, Math.min);
const soft = softEnd(key + "m", (V.length / all) * w, w, h);
return {
y,
P,
hi: hi.map(y),
lo: lo.map(y),
svg: graphSvg(
w,
h,
"<defs>" +
upDownColour(key + "l", h, stops) +
lightUnder(key + "f", h, stops, Math.min(...P.map(p => p[1])), 0.34) +
soft[0] +
"</defs>" +
hairlines(w, h, o.lines, (o.marks || []).map(y)) +
"<g" +
soft[1] +
'><path d="' +
areaUnder(P, h) +
'" fill="url(#' +
key +
'f)"/><path d="' +
areaBetween(
hi.map((v, i) => [P[i][0], y(v)]),
lo.map((v, i) => [P[i][0], y(v)])
) +
'" fill="url(#' +
key +
'l)" opacity=".2"/></g><path d="' +
smoothLine(P) +
'" fill="none" stroke="url(#' +
key +
'l)" stroke-width="' +
(o.thick || 2) +
'" stroke-linecap="round" stroke-linejoin="round"/>'
),
};
}
function beatWords(V, w, G, n) {
const at = v => V.indexOf(v),
hi = Math.max(...V),
lo = Math.min(...V),
word = (v, cls, Y, end) =>
'<b class="' +
cls +
'" style="left:' +
twoDigits(between((at(v) / 288) * w, 14, w - 14)) +
"px;top:" +
twoDigits(end(...Y.slice(Math.max(0, Math.floor(at(v) / n) - 2), Math.floor(at(v) / n) + 3))) +
'px">' +
v +
"</b>";
return word(hi, "hi", G.hi, Math.min) + word(lo, "lo", G.lo, Math.max);
}
const beatScale = V => {
const a = Math.min(...V),
b = Math.max(...V);
return { a: Math.floor((a - 8) / 10) * 10, b: Math.max(110, Math.ceil((b + 4) / 10) * 10) };
};
const heartCard = d => {
const D = bandDay(d).day,
V = D.heart;
if (D.heartAvg != null && !V)
return healthCard(
"heart",
"Heart rate",
D.heartAvg,
"bpm",
'<p class="h-two">Highest <b style="color:' + AWAKE_RED + '">' + D.heartTop + "</b></p>"
);
if (!V) return "";
const w = cardGraphWidth(),
L = heartLine(V, 288, w, CARD_PLOT.hours, "hhc", Object.assign({ n: 3, lines: DAY_LINES }, beatScale(V)));
return healthCard(
"heart",
"Heart rate",
d === TODAY ? V[V.length - 1] : Math.round(meanOf(V)),
"bpm",
'<div class="h-in h-hr">' + L.svg + beatWords(V, w, L, 3) + axisWords(DAY_WORDS) + "</div>"
);
};
const sideNumbers = (marks, y) =>
'<div class="h-side">' + marks.map(v => '<span style="top:' + twoDigits(y(v)) + 'px">' + v + "</span>").join("") + "</div>";
const marksIn = (a, b, step) => {
const L = [];
for (let v = Math.ceil((a + 1) / step) * step; v < b; v += step) L.push(v);
return L;
};
function heartWeek() {
const D = healthWeek(),
past = D.filter(d => d <= TODAY && bandDay(d) && bandDay(d).day.heart),
w = pageGraphWidth() - 34,
h = 300,
V = past.flatMap(d => bandDay(d).day.heart),
S = beatScale(V),
marks = marksIn(S.a, S.b, 30),
P = rangePieces("W"),
L = heartLine(V, 288 * 7, w, h, "hhw", Object.assign({ n: 18, lines: P.lines, marks, thick: 1.75 }, S));
healthGlides.heartW = {
xs: L.P.map(p => p[0] / w),
head: i => {
const at = Math.min(i * 18 + 9, V.length - 1),
q = V.slice(i * 18, i * 18 + 18);
return headOf(
shortDay(D[Math.floor(at / 288)]) + ", " + hourClock(Math.floor((i * 18) % 288) / 12).join(" "),
Math.round(meanOf(q)),
"bpm"
);
},
};
return '<div class="h-plot">' + glideBox("heartW", L.svg) + sideNumbers(marks, L.y) + axisWords(P.words) + "</div>";
}
function heartTwoLines(r) {
const P = rangePieces(r),
w = pageGraphWidth() - 34,
h = 300,
A = P.g.map(q => bandMean(q, awakeBeats)),
S = P.g.map(q => bandMean(q, asleepBeats)),
keep = A.map((_, i) => i).filter(i => A[i] != null && S[i] != null),
X = pieceXs(P, keep, w),
half = (V, c, id, y0, y1) => {
const L = calmed(
keep.map(i => V[i]),
r === "Y" ? 2 : r === "W" ? 0 : 1
),
lo = Math.min(...L),
hi = Math.max(...L),
step = hi - lo > 9 ? 5 : 2,
a = Math.floor(lo - 1.5),
b = Math.ceil(hi + 1),
y = v => y1 - ((v - a) / (b - a)) * (y1 - y0),
Q = L.map((v, j) => [X[j], y(v)]);
const soft = softEnd(id + "m", X[X.length - 1], w, h);
return {
y,
marks: marksIn(a, b, step),
svg:
"<defs>" +
upDownColour(id, h, [
[Math.min(...Q.map(p => p[1])), c, 0.42],
[y1, c, 0],
]) +
soft[0] +
"</defs><path" +
soft[1] +
' d="' +
areaUnder(Q, y1) +
'" fill="url(#' +
id +
')"/><path d="' +
smoothLine(Q) +
'" fill="none" stroke="' +
c +
'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
};
},
up = half(A, AWAKE_RED, "hhu" + r, 0, 142),
down = half(S, ASLEEP_BLUE, "hhd" + r, 158, h);
healthGlides["heart" + r] = { xs: X.map(x => x / w), head: j => twoBeats(pieceName(P.g[keep[j]], r), A[keep[j]], S[keep[j]]) };
return (
'<div class="h-plot">' +
glideBox("heart" + r, graphSvg(w, h, hairlines(w, h, P.lines, up.marks.map(up.y).concat(down.marks.map(down.y))) + up.svg + down.svg)) +
sideNumbers(up.marks, up.y) +
sideNumbers(down.marks, down.y) +
axisWords(P.words) +
"</div>"
);
}
const beats = v => Math.round(v) + "<small>bpm</small>";
const twoBeats = (name, a, s) => headOf(name, '<span class="h-red">' + beats(a) + "</span>", "", ["Asleep", beats(s), "h-calm"]);
const fourNumbers = L =>
'<div class="h-four">' +
L.filter(Boolean)
.map(
x =>
"<div><span>" +
x[0] +
"</span><b" +
(x[2] ? ' style="color:' + x[2] + '"' : "") +
">" +
x[1] +
"</b>" +
(x[3] ? "<i>" + x[3] + "</i>" : "") +
"</div>"
)
.join("") +
"</div>";
const heartAlerts = d => daysBefore(shiftDay(d, 1), 30).reduce((a, x) => a + (bandValue(x, r => (r.day.alerts || []).length) || 0), 0);
addHealthPage("heart", {
title: "Heart rate",
day(d) {
const R = bandDay(d),
V = R.day.heart;
if (!V)
return {
label: "Average",
value: String(R.day.heartAvg),
unit: "bpm",
side: ["Highest", '<span class="h-red">' + beats(R.day.heartTop) + "</span>"],
html: heartTwoLines("M"),
below: "",
};
const w = pageGraphWidth() - 34,
S = beatScale(V),
marks = marksIn(S.a, S.b, 20),
L = heartLine(V, 288, w, 300, "hhp", Object.assign({ n: 3, lines: DAY_LINES, marks }, S)),
when = v => minuteClock(V.indexOf(v) * 5),
hi = Math.max(...V),
lo = Math.min(...V);
healthGlides.heartD = { xs: V.map((_, i) => (i + 0.5) / 288), head: i => headOf(minuteClock(i * 5), V[i], "bpm") };
return {
label: d === TODAY ? "Now" : "Average",
value: String(d === TODAY ? V[V.length - 1] : Math.round(meanOf(V))),
unit: "bpm",
html: '<div class="h-plot">' + glideBox("heartD", L.svg) + sideNumbers(marks, L.y) + axisWords(DAY_WORDS) + "</div>",
below:
fourNumbers([
["Highest", beats(hi), AWAKE_RED, when(hi)],
["Lowest", beats(lo), ASLEEP_BLUE, when(lo)],
["Awake", beats(awakeBeats(R))],
["Asleep", beats(asleepBeats(R))],
]) + (R.day.alerts ? simpleRows([["Heart alerts, 30 days", heartAlerts(d)]]) : ""),
};
},
range(r) {
const days = rangePieces(r).g.flat(),
a = bandMean(days, awakeBeats),
s = bandMean(days, asleepBeats),
rows = pieceRows("heart", r, ds => {
const L = ds.map(d => bandValue(d, x => x.day.heart && [Math.min(...x.day.heart), Math.max(...x.day.heart)])).filter(Boolean);
return L.length ? Math.min(...L.map(x => x[0])) + "<q>to</q>" + Math.max(...L.map(x => x[1])) : "";
});
return {
label: "Awake",
value: '<span class="h-red">' + beats(a) + "</span>",
side: ["Asleep", '<span class="h-calm">' + beats(s) + "</span>"],
html: r === "W" && bandMean(days, x => x.day.heart && 1) ? heartWeek() : heartTwoLines(r),
below: rows,
};
},
});
const STEP_LOW = "#0fae6e",
STEP_HIGH = "#c4ff57";
function stepsLine(V, w, h, across) {
const n = V.length,
top = Math.max(300, ...V) * 1.06,
y = v => h - (v / top) * h,
bar = 2;
return graphSvg(
w,
h,
"<defs>" +
upDownColour("hstl", h, [
[0, STEP_HIGH],
[h * 0.55, "#4fe07a"],
[h, STEP_LOW],
]) +
"</defs>" +
hairlines(w, h, DAY_LINES, (across || []).concat(h - 0.25)) +
'<path d="' +
V.map((v, i) => (v ? "M" + twoDigits(((i + 0.5) / n) * w) + " " + h + "V" + twoDigits(Math.min(h - 2, y(v))) : "")).join("") +
'" fill="none" stroke="url(#hstl)" stroke-width="' +
bar +
'" stroke-linecap="round"/>'
);
}
const stepsCard = d => {
const D = bandDay(d).day,
V = D.quarters || D.hours;
return healthCard(
"steps",
"Steps",
settingNumber(D.steps),
"",
V ? '<div class="h-in">' + stepsLine(V, cardGraphWidth(), CARD_PLOT.hours) + axisWords(DAY_WORDS) + "</div>" : ""
);
};
const stepsOf = r => r.day.steps;
const km = v => v.toFixed(1) + smallUnit("km");
addHealthPage("steps", {
title: "Steps",
day(d) {
const D = bandDay(d).day,
V = D.quarters || D.hours,
w = pageGraphWidth() - 34,
h = 300,
side = D.km != null && ["Distance", km(D.km)];
if (!V) return { label: dayName(d), value: settingNumber(D.steps), side, html: "", below: "" };
const top = Math.max(300, ...V) * 1.06,
y = v => h - (v / top) * h,
marks = sideMarks(0, top).slice(-3),
best = D.hours ? D.hours.indexOf(Math.max(...D.hours)) : -1,
step = 1440 / V.length;
healthGlides.stepsD = {
xs: V.map((_, i) => (i + 0.5) / V.length),
head: i => headOf(minuteClock(i * step) + " to " + minuteClock((i + 1) * step), settingNumber(V[i])),
};
return {
label: "Total",
value: settingNumber(D.steps),
side,
html:
'<div class="h-plot">' +
glideBox("stepsD", stepsLine(V, w, h, marks.map(y))) +
sideNumbers(marks, y) +
axisWords(DAY_WORDS) +
"</div>",
below: simpleRows([
best >= 0 && ["Most in one hour", settingNumber(D.hours[best])],
best >= 0 && ["That was from", minuteClock(best * 60) + "<q>to</q>" + minuteClock(best * 60 + 60)],
]),
};
},
range(r) {
return measureRange("steps", r, {
of: stepsOf,
show: v => settingNumber(Math.round(v)),
label: "Average a day",
from: lo => (r === "W" ? 0 : lo * 0.5),
pad: [0, 0.35],
grows: true,
markText: v => (v >= 1000 ? v / 1000 + "k" : v),
beside: ds => {
const v = bandMean(ds, x => x.day.km);
return v == null ? null : ["Distance", km(v)];
},
draw: (P, F) =>
"<defs>" +
upDownColour(F.key, F.h, [
[0, STEP_HIGH],
[F.h * 0.55, "#4fe07a"],
[F.h, STEP_LOW],
]) +
"</defs>" +
P.map(
(p, i) =>
'<path data-i="' +
i +
'" d="M' +
twoDigits(p.x) +
" " +
F.h +
"V" +
twoDigits(p.y) +
'" stroke="url(#' +
F.key +
')" stroke-width="' +
(r === "W" ? 5 : r === "Y" ? 2 : 3.5) +
'" stroke-linecap="round"/>'
).join(""),
});
},
});
const CLOCK_WORDS = [
[0, "12 AM"],
[6, "6 AM"],
[12, "12 PM"],
[18, "6 PM"],
];
const arcLight = (n, i) => twoDigits(n > 8 ? 0.5 + (0.5 * (i + 1)) / n : i === n - 1 ? 1 : 0.62);
function clockFace(N, size, key, words) {
const c = size / 2,
R = c - (words ? 34 : 8),
at = (hour, r) => {
const a = ((hour % 24) / 24) * 2 * Math.PI;
return twoDigits(c + Math.sin(a) * r) + " " + twoDigits(c - Math.cos(a) * r);
},
first = R - 9,
gap = Math.min(words ? 15 : 8.5, (first - R * 0.26) / Math.max(1, N.length - 1)),
thick = Math.min(3, Math.max(1.4, gap * 0.5)); // every night the same
let ticks = "";
for (let i = 0; i < 48; i++) ticks += "M" + at(i / 2, R) + "L" + at(i / 2, R - (i % 12 ? (i % 2 ? 2.5 : 4) : 7));
const G = N.map((n, i) => ({ r: first - (N.length - 1 - i) * gap, i }));
const from = meanOf(N.map(n => n.bed)) + 24,
to = meanOf(N.map(n => n.up)) + 24,
glow = (k, colour, strong) => {
const [x, y] = at(from + (to - from) * (k === 1 ? 0.3 : 0.72), first * 0.62).split(" ");
return (
'<radialGradient id="' +
key +
k +
'" gradientUnits="userSpaceOnUse" cx="' +
x +
'" cy="' +
y +
'" r="' +
twoDigits(first * 0.62) +
'"><stop offset="0" stop-color="' +
colour +
'" stop-opacity="' +
strong +
'"/><stop offset=".5" stop-color="' +
colour +
'" stop-opacity="' +
strong * 0.4 +
'"/><stop offset="1" stop-color="' +
colour +
'" stop-opacity="0"/></radialGradient>'
);
};
healthClocks[key] = { c, first, gap, n: N.length, thick };
return graphSvg(
size,
size,
'<defs><linearGradient id="' +
key +
'" gradientUnits="userSpaceOnUse" x1="' +
c * 0.72 +
'" y1="0" x2="' +
size * 0.94 +
'" y2="' +
size * 0.5 +
'"><stop offset="0" stop-color="#8a5cff"/><stop offset=".45" stop-color="#5f8bff"/><stop offset="1" stop-color="#62d6ff"/></linearGradient>' +
glow(1, "#7a5cff", 0.22) +
glow(2, "#4f8dff", 0.2) +
'</defs><circle cx="' +
c +
'" cy="' +
c +
'" r="' +
c +
'" fill="url(#' +
key +
'1)"/><circle cx="' +
c +
'" cy="' +
c +
'" r="' +
c +
'" fill="url(#' +
key +
'2)"/><path d="' +
ticks +
'" stroke="rgba(235,235,245,.28)" stroke-width="1" stroke-linecap="round"/><g fill="none">' +
G.map(g => {
const n = N[g.i],
arc = (from, to) =>
'<path d="M' +
at(from + 24, g.r) +
"A" +
twoDigits(g.r) +
" " +
twoDigits(g.r) +
" 0 " +
(to - from > 12 ? 1 : 0) +
" 1 " +
at(to + 24, g.r) +
'" ',
look = ' stroke-linecap="round"/>';
return (
'<g class="h-arc" data-n="' +
g.i +
'" stroke-width="' +
twoDigits(thick) +
'" opacity="' +
arcLight(N.length, g.i) +
'">' +
arc(n.bed, n.up) +
'stroke="url(#' +
key +
')"' +
look +
"</g>"
);
}).join("") +
"</g>" +
(words
? CLOCK_WORDS.map(
x =>
'<text class="h-tx" x="' +
at(x[0], R + (x[0] % 12 ? 19 : 14)).split(" ")[0] +
'" y="' +
(+at(x[0], R + 14).split(" ")[1] + 4) +
'">' +
x[1] +
"</text>"
).join("")
: "")
);
}
const healthClocks = {};
const arcUnder = key => {
const C = healthClocks[key];
return {
hold: (x, y) => x > C.c - C.first * 0.45 && y < C.c + C.first * 0.6 && Math.hypot(x - C.c, y - C.c) < C.first + 20,
pick(x, y, G) {
const f = G
? (G.f0 == null ? (G.f0 = C.at) : G.f0) + G.dx / between((C.c * 1.3) / C.n, 3.5, 26)
: x < C.c - C.first * 0.35 || y > C.c + C.first * 0.6
? (x / (2 * C.c)) * C.n - 0.5 // beside the lines: the old nights are left, the new ones right
: C.n - 1 - (C.first - Math.hypot(x - C.c, y - C.c)) / C.gap;
return Math.round((C.at = between(f, 0, C.n - 1)));
},
flow(box, end) {
const L = $$(".h-arc", box);
if (end) {
box.__run = null;
L.forEach((e, i) => {
e.setAttribute("opacity", arcLight(C.n, i));
e.setAttribute("stroke-width", twoDigits(C.thick));
});
return;
}
runTo(box, C.at, C.at, f => {
if (!box.classList.contains("on")) return;
const wide = Math.max(0.7, C.n / 26);
L.forEach((e, i) => {
const near = Math.exp(-Math.pow((i - f) / wide, 2));
e.setAttribute("opacity", twoDigits(0.24 + 0.76 * near));
e.setAttribute("stroke-width", twoDigits(C.thick * (1 + 0.55 * near)));
});
});
},
};
};
function dayFace(n, size, key, small) {
const c = size / 2,
R = c - (small ? 4 : 34),
r = R - (small ? 13 : 16),
at = (hour, q) => {
const a = ((hour % 24) / 24) * 2 * Math.PI;
return twoDigits(c + Math.sin(a) * q) + " " + twoDigits(c - Math.cos(a) * q);
},
sleep = (from, to, colour) =>
'<path d="M' +
at(from + 24, r) +
"A" +
twoDigits(r) +
" " +
twoDigits(r) +
" 0 " +
(to - from > 12 ? 1 : 0) +
" 1 " +
at(to + 24, r) +
'" stroke="url(#' +
colour +
')" stroke-width="' +
(small ? 5 : 6) +
'"/>',
light = (id, from, to, colour, strong) => {
const [x, y] = at((from + to) / 2 + 24, r * (to - from > 3 ? 0.62 : 0.84)).split(" "),
far = twoDigits(r * between((to - from) / 8, 0.3, 0.85));
return [
'<radialGradient id="' +
id +
'" gradientUnits="userSpaceOnUse" cx="' +
x +
'" cy="' +
y +
'" r="' +
far +
'"><stop offset="0" stop-color="' +
colour +
'" stop-opacity="' +
strong +
'"/><stop offset=".5" stop-color="' +
colour +
'" stop-opacity="' +
strong * 0.4 +
'"/><stop offset="1" stop-color="' +
colour +
'" stop-opacity="0"/></radialGradient>',
'<circle cx="' + x + '" cy="' + y + '" r="' + far + '" fill="url(#' + id + ')"/>',
];
},
A = light(key + "1", n.bed, n.up, "#5f7dff", 0.24);
let ticks = "";
for (let i = 0; i < 96; i++) ticks += "M" + at(i / 4, R) + "L" + at(i / 4, R - (i % 24 ? (i % 4 ? 2.5 : 4.5) : 7));
return graphSvg(
size,
size,
'<defs><linearGradient id="' +
key +
'" gradientUnits="userSpaceOnUse" x1="' +
c * 0.72 +
'" y1="0" x2="' +
size * 0.94 +
'" y2="' +
size * 0.5 +
'"><stop offset="0" stop-color="#8a5cff"/><stop offset=".45" stop-color="#5f8bff"/><stop offset="1" stop-color="#62d6ff"/></linearGradient>' +
A[0] +
"</defs>" +
A[1] +
'<path d="' +
ticks +
'" stroke="rgba(235,235,245,.28)" stroke-width="1" stroke-linecap="round"/><g fill="none" stroke-linecap="round">' +
sleep(n.bed, n.up, key) +
'</g><g class="h-hand"><path d="M' +
c +
" " +
twoDigits(c - r * 0.42) +
"V" +
twoDigits(c - R + 1) +
'"/></g><text class="h-tm' +
(small ? " h-tm2" : "") +
'" x="' +
c +
'" y="' +
(c + (small ? 3 : 5)) +
'">' +
plainMinutes(n.inBed || (n.up - n.bed) * 60) +
'</text><text class="h-tx" x="' +
c +
'" y="' +
(c + (small ? 19 : 23)) +
'">in bed</text>' +
(small ? [] : CLOCK_WORDS)
.map(
x =>
'<text class="h-tx" x="' +
at(x[0], R + (x[0] % 12 ? 19 : 14)).split(" ")[0] +
'" y="' +
(+at(x[0], R + 14).split(" ")[1] + 4) +
'">' +
x[1] +
"</text>"
)
.join("")
);
}
const SLEEP_WORDS = { deep: "Deep sleep", light: "Light sleep", rem: "Dreaming", awake: "Awake" };
function hourOnFace(d, n, size) {
const c = size / 2;
let h = 0; // 0 to 24, in small steps
return {
hold: (x, y) => between(Math.hypot(x - c, y - c), c * 0.42, c) === Math.hypot(x - c, y - c), // along the round of the clock
pick(x, y) {
h = ((Math.atan2(x - c, c - y) / (2 * Math.PI)) * 24 + 24) % 24;
return Math.round(h * 12) % 288;
},
head(i) {
const t = i / 12,
night = t < n.bed % 24 && n.bed >= 24 ? t + 24 : t >= n.bed ? t : t + 24, // on the scale of the night
name = hourClock(t).join(" ");
if (night >= n.bed && night <= n.up) {
const m = (night - n.bed) * 60,
s = n.seg && n.seg.filter(q => q[1] <= m).pop();
return headOf(name, s ? SLEEP_WORDS[s[0]] : "In bed", "", ["In bed for", hoursMinutesHtml(m)]);
}
const later = d === TODAY && t > dayPart(d) * 24;
return headOf(name, later ? "Not yet" : "Up", "");
},
flow(box, end) {
const hand = $(".h-hand", box);
if (end) return;
const now = box.__run ? box.__run.v : h,
to = h + Math.round((now - h) / 24) * 24; // the short way round
runTo(box, to, h, v => hand.setAttribute("transform", "rotate(" + twoDigits(v * 15) + " " + c + " " + c + ")"));
if (!box.__run.on) hand.setAttribute("transform", "rotate(" + twoDigits(h * 15) + " " + c + " " + c + ")");
},
};
}
const bedAndUp = n => clockHtml(n.bed) + "<q>to</q>" + clockHtml(n.up);
const bedCard = d => {
const n = bandDay(d).night;
if (n.bed == null) return "";
return healthCard(
"bed",
"Bedtimes",
hourClock(n.bed)[0],
hourClock(n.bed)[1],
'<p class="h-two">Up at <b>' +
hourClock(n.up).join(" ") +
'</b></p><div class="h-right">' +
dayFace(n, CARD_PICTURE, "hbc", true) +
"</div>"
);
};
const sameHoursRow = v => v != null && ["Same hours every night", Math.round(v) + smallUnit("of 100")];
addHealthPage("bed", {
title: "Bedtimes",
day(d) {
const n = bandDay(d).night,
size = Math.min(340, pageGraphWidth());
healthGlides.bedD = hourOnFace(d, n, size);
return {
label: "In bed",
value: bedAndUp(n),
html: '<div class="h-plot h-round">' + glideBox("bedD", dayFace(n, size, "hbp") + '<i class="h-own"></i>') + "</div>",
below: rowsWith(simpleRows([["Time in bed", hoursMinutesHtml(n.inBed || (n.up - n.bed) * 60)]]), napLink("D", [d])),
};
},
range(r) {
const P = rangePieces(r),
size = Math.min(330, pageGraphWidth()),
L = P.g
.map(q => ({ q, N: q.map(d => bandDay(d) && bandDay(d).night).filter(n => n && n.bed != null) }))
.filter(x => x.N.length)
.map(x => ({ q: x.q, bed: meanOf(x.N.map(n => n.bed)), up: meanOf(x.N.map(n => n.up)) })),
key = "hb" + r,
days = P.g.flat(),
bed = bandMean(days, x => x.night.bed),
up = bandMean(days, x => x.night.up),
face = clockFace(L, size, key, true);
healthGlides["bed" + r] = Object.assign(arcUnder(key), { head: i => headOf(pieceName(L[i].q, r), bedAndUp(L[i])) });
return {
label: "Average",
value: bedAndUp({ bed, up }),
html: '<div class="h-plot h-round">' + glideBox("bed" + r, face + '<i class="h-own"></i>') + "</div>",
below:
rowsWith(r === "W" ? simpleRows([sameHoursRow(rhythmOf(TODAY))]) : "", napLink(r, days)) +
pieceRows("bed", r, ds => {
const a = bandMean(ds, x => x.night.bed);
return a == null ? "" : bedAndUp({ bed: a, up: bandMean(ds, x => x.night.up) });
}),
};
},
});
const NAP_GOLD = "#ffd884";
const napOf = r => (r.night.nap && r.night.napAt != null ? r.night.nap : 0);
const napTimes = n => minuteClock(n.napAt * 60) + " to " + minuteClock(n.napAt * 60 + n.nap);
const napDepth = min => (min ? 0.4 + 0.6 * Math.sqrt(between(min / 75, 0, 1)) : 0);
function napField(w, h, count, deep, key, side) {
side = side || 0;
const big = count > 12,
full = h * 0.52, // how far the lowest line can sink
room = h - full * deep - 3,
whole = w + side * 2,
points = big ? 26 : 14;
let lines = "";
for (let k = 0; k < count; k++) {
const f = count > 1 ? k / (count - 1) : 1,
y = big ? h * 0.09 + f * (h * 0.33) + f * f * h * 0.05 : 2 + f * Math.min(room, h * 0.4),
sink = full * deep * Math.pow(Math.sin((f * Math.PI) / 2), 0.8) * Math.min(1, 0.12 + f * 1.1),
wide = big ? 0.25 + 0.09 * f : 0.3,
P = [];
for (let i = 0; i <= points; i++) {
const t = (i / points) * 2 - 1,
q = (t - (big ? 0.02 * Math.sin(k * 0.3) : 0)) / wide;
P.push([w / 2 + (t * whole) / 2, sink * Math.exp(-0.6 * q * q) + (big ? Math.sin(t * 3.2 + k * 0.2) * 1.5 : 0)]);
}
const strong = big ? k % 6 === 1 && k > 1 : k === count - 1;
lines +=
'<path transform="translate(0 ' +
twoDigits(y) +
')" d="' +
smoothRun(P) +
'" stroke-width="' +
(strong ? (big ? 1.7 : 1.5) : 0.85) +
'" opacity="' +
twoDigits((big ? Math.pow(f, 0.7) : 0.25 + 0.75 * f) * (strong ? 1 : 0.72)) +
'"/>';
}
return (
"<defs>" +
upDownColour(key, full, [
[0, NAP_GOLD],
[full * 0.12, "#f3cf9a"],
[full * 0.34, "#62c9f2"],
[full * 0.66, "#4f86ff"],
[full, "#9a63ff"],
]) +
'</defs><g fill="none" stroke="url(#' +
key +
')" stroke-linecap="round">' +
lines +
"</g>"
);
}
const napClocks = n => threeTimes(...[0, n.nap / 2, n.nap].map(m => minuteClock(n.napAt * 60 + m)));
const napCard = d => {
const r = bandDay(d);
if (!napOf(r)) return "";
const w = cardGraphWidth();
return healthCard(
"nap",
"Nap",
hoursMinutesHtml(napOf(r)),
"",
'<div class="h-in h-dip">' +
graphSvg(w, CARD_PLOT.ruler, napField(w, CARD_PLOT.ruler, 34, napDepth(napOf(r)), "hnc", 16)) +
napClocks(r.night) +
"</div>"
);
};
const napsIn = ds => {
const L = ds.filter(d => d <= TODAY && bandDay(d) && napOf(bandDay(d)));
return { L, min: L.reduce((a, d) => a + napOf(bandDay(d)), 0) };
};
const napCount = n => n + (n === 1 ? " nap" : " naps");
const napRow = d =>
'<button class="n4-li h-li" data-a="healthDay" data-d="' +
d +
'" data-k="nap"><div class="n4-m"><b>' +
dayName(d) +
"<i>" +
napTimes(bandDay(d).night) +
"</i></b></div><em>" +
hoursMinutesHtml(napOf(bandDay(d))) +
"</em>" +
ROW_ARROW +
"</button>";
const napRows = L => (L.length ? '<div class="n4-list h-rows h-under">' + L.map(napRow).join("") + "</div>" : "");
addHealthPage("nap", {
title: "Naps",
day(d) {
const n = bandDay(d).night,
m = napOf(bandDay(d)),
w = pageGraphWidth(),
before = napsIn(daysBefore(d, 28)),
field = graphSvg(w, m ? 300 : 170, napField(w, 300, 44, napDepth(m), "hnp", 16));
if (m)
healthGlides.napD = {
xs: [...Array(m + 1)].map((_, i) => i / m),
head: i => headOf(minuteClock(n.napAt * 60 + i), hoursMinutesHtml(i)),
};
return {
label: m ? napTimes(n) : dayName(d),
value: m ? hoursMinutesHtml(m) : "No nap",
html: '<div class="h-plot h-whole h-dip">' + (m ? glideBox("napD", field) + napClocks(n) : field) + "</div>",
below:
simpleRows([
m && n.asleep != null && ["Together with the night", hoursMinutesHtml(n.asleep + m)],
before.L.length && ["Your usual nap", hoursMinutesHtml(before.min / before.L.length)],
]) + napRows(before.L.slice().reverse().slice(0, 6)),
};
},
range(r) {
const long = r === "6M" || r === "Y",
G = (long ? monthPieces(r === "Y" ? 12 : 6) : rangePieces(r)).g,
all = napsIn(G.flat()),
beside = ds => {
const N = napsIn(ds);
return N.L.length ? ["Naps", String(N.L.length)] : null;
},
M = measureCells("nap", r, {
of: x => napOf(x),
show: v => (v ? hoursMinutesHtml(v) : "No nap"),
cells: { W: 74, M: 44, "6M": 104, Y: 76 },
cell(ds, v, w, h, key) {
const N = napsIn(ds);
return napField(w, h, 6, napDepth(N.L.length ? N.min / (long ? N.L.length : 1) : 0), key);
},
}),
G2 = healthGlides["nap" + r];
if (G2)
G2.head = i => {
const N = napsIn(G[i]);
return headOf(pieceName(G[i], long ? "months" : r), N.min ? hoursMinutesHtml(N.min) : "No nap", "", long ? beside(G[i]) : null);
};
return Object.assign(M, {
label: napCount(all.L.length),
value: all.L.length ? hoursMinutesHtml(all.min) : "No nap",
side: all.L.length > 1 ? ["Usual nap", hoursMinutesHtml(all.min / all.L.length)] : null,
below: long
? pieceRows(
"nap",
r,
ds => (napsIn(ds).min ? hoursMinutesHtml(napsIn(ds).min) : ""),
ds => napCount(napsIn(ds).L.length)
).replace("h-rows", "h-rows h-under")
: napRows(all.L.slice().reverse()),
});
},
});
ACT.napPage = el => {
const r = el.dataset.r;
openHealthSpan(el, r, r === "D" ? { day: PAGE.day || newestBandDay() } : { per: PAGE.per, at: PAGE.at });
};
const napLink = (r, ds) => {
const N = napsIn(ds);
return N.L.length
? '<button class="n4-li h-li" data-a="napPage" data-k="nap" data-r="' +
r +
'"><div class="n4-m"><b>' +
(r === "D" ? "Nap" : napCount(N.L.length)) +
"</b></div><em>" +
hoursMinutesHtml(N.min) +
"</em>" +
ROW_ARROW +
"</button>"
: "";
};
const rowsWith = (list, more) =>
!more ? list : list ? list.replace(/<\/div>$/, more + "</div>") : '<div class="n4-list h-rows">' + more + "</div>";
const ENERGY_COLOURS = [
[0, [31, 199, 164]],
[30, [98, 217, 128]],
[62, [255, 220, 58]],
[100, [255, 246, 160]],
];
const energyColour = v => mixColour(ENERGY_COLOURS, between(v, 0, 100));
const BODY_LIGHT = [
[0, "#128a78"],
[35, "#35c487"],
[66, "#a2e25c"],
[90, "#ffdf45"],
[100, "#fffbd8"],
];
const bodyLight = v =>
"linear-gradient(0deg," +
BODY_LIGHT.map(q => q[1] + " " + twoDigits((q[0] * v) / 100) + "%").join() +
",rgba(222,232,238,.3) " +
twoDigits(v + 1.4) +
"%,rgba(222,232,238,.42))";
const BODY_WIDE = 0.474; // how wide the body is for its height
const bodyOf = (h, v) =>
'<i class="h-body" style="width:' + twoDigits(h * BODY_WIDE) + "px;height:" + h + "px;background:" + bodyLight(v) + '"></i>';
const energyNow = r => (r.day.energy && r.day.energy.length ? r.day.energy[r.day.energy.length - 1] : null);
const energyTop = r => (r.day.energy && r.day.energy.length ? Math.max(...r.day.energy) : null);
const energyLow = r => (r.day.energy && r.day.energy.length ? Math.min(...r.day.energy) : null);
const energyCard = d => {
const r = bandDay(d),
V = r.day.energy;
if (!V || V.length < 2) return "";
return healthCard(
"energy",
"Energy",
energyNow(r),
"",
'<p class="h-two">Highest <b>' + energyTop(r) + '</b></p><div class="h-right">' + bodyOf(322, energyNow(r)) + "</div>"
);
};
const energyRow = (V, w) =>
graphSvg(
w,
18,
[...Array(48)]
.map(
(_, i) =>
'<path d="M' +
twoDigits(((i + 0.5) / 48) * w) +
' 2V16" stroke="' +
(i < V.length ? energyColour(V[i]) : "rgba(235,235,245,.16)") +
'" stroke-width="2.5" stroke-linecap="round"/>'
)
.join("")
);
addHealthPage("energy", {
title: "Energy",
day(d) {
const V = bandDay(d).day.energy,
w = pageGraphWidth(),
now = V[V.length - 1],
hi = Math.max(...V),
lo = Math.min(...V),
when = v => minuteClock(V.indexOf(v) * 30);
healthGlides.energyD = {
xs: V.map((_, i) => (i + 0.5) / 48),
head: i => headOf(minuteClock(i * 30), V[i]),
live(i, box) {
runTo(box, i == null ? now : V[i], now, v => ($(".h-body", box).style.background = bodyLight(v)));
},
};
return {
label: d === TODAY ? "Now" : "At the end of the day",
value: String(now),
html:
'<div class="h-plot h-whole">' +
glideBox(
"energyD",
'<div class="h-mid-box">' +
bodyOf(338, now) +
'</div><div class="h-night">' +
energyRow(V, w) +
'<i class="h-cur h-own"></i></div>'
) +
threeTimes("12 AM", "12 PM", "12 AM") +
"</div>",
below: simpleRows([
["Highest<i>" + when(hi) + "</i>", hi],
["Lowest<i>" + when(lo) + "</i>", lo],
["Filled in the night", "+" + Math.max(0, hi - V[0])],
["Used since then", Math.max(0, hi - now)],
]).replace("h-rows", "h-rows h-under"),
};
},
range(r) {
return measureCells("energy", r, {
of: energyTop,
show: v => String(Math.round(v)),
label: "Average high",
beside: ds => [ds.length > 1 ? "Average low" : "Lowest", Math.round(bandMean(ds, energyLow))],
cells: { W: 104, M: 66, "6M": 190, Y: 128 },
box: (v, h) => bodyOf(h, v).replace("h-body", "h-body small"),
});
},
});
const AURORA = h => [
[0, "#c06bff"],
[h * 0.38, "#7d7bff"],
[h * 0.68, "#33d6c0"],
[h, "#2ee58f"],
];
function auroraRays(P, w, h, key, even) {
const x0 = P[0][0],
x1 = P[P.length - 1][0],
at = x => {
let i = 1;
while (i < P.length - 1 && P[i][0] < x) i++;
const f = between((x - P[i - 1][0]) / (P[i][0] - P[i - 1][0] || 1), 0, 1),
s = (1 - Math.cos(Math.PI * f)) / 2;
return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * s;
},
foot = x => (even ? h - 1 : h - 7 - 4 * Math.sin(x / 31) - 2 * Math.sin(x / 13 + 1)),
layer = (part, more) => {
let d = "";
for (let x = x0 + 1.5, i = 0; x < x1; x += 3.5, i++) {
const y = foot(x),
wave = even ? 1 : 0.97 + 0.03 * Math.sin(i * 1.7);
d += "M" + twoDigits(x) + " " + twoDigits(y) + "V" + twoDigits(y - (8 + at(x) * (h - (even ? 10 : 22))) * wave * part);
}
return '<path d="' + d + '" stroke="url(#' + key + ')" stroke-width="2" stroke-linecap="round" opacity="' + more + '"/>';
};
return "<defs>" + upDownColour(key, h, AURORA(h)) + "</defs>" + layer(1, 0.5) + layer(0.8, 0.5) + layer(0.55, 0.7) + layer(0.25, 1);
}
const stressPoints = (V, w, all) => {
const L = V.map((v, i) => [((i + 0.5) / all) * w, v]).filter(p => p[1]);
if (!L.length) return [];
L.unshift([0, L[0][1]]);
L.push([(V.length / all) * w, L[L.length - 1][1]]);
const top = Math.max(58, ...L.map(p => p[1]));
return L.map(p => [Math.min(w, p[0]), Math.pow(between((p[1] - 6) / (top - 6), 0, 1), 1.15)]);
};
const stressAverage = r => r.day.stressAvg;
const stressCard = d => {
const D = bandDay(d).day,
V = D.stress;
if (D.stressAvg == null) return "";
const w = cardGraphWidth(),
h = CARD_PLOT.hours,
P = V && stressPoints(V, w, 48);
return healthCard(
"stress",
"Stress",
D.stressAvg,
"",
P && P.length ? '<div class="h-in">' + graphSvg(w, h, auroraRays(P, w, h, "hac")) + axisWords(DAY_WORDS) + "</div>" : ""
);
};
const STRESS_LEVELS = [
["Rest", "0 to 25", 25, "#2ee58f"],
["Low", "26 to 50", 50, "#33d6c0"],
["Medium", "51 to 75", 75, "#8d88ff"],
["High", "76 to 100", 100, "#c06bff"],
];
const stressLevel = v => STRESS_LEVELS.find(s => v <= s[2]) || STRESS_LEVELS[3];
const stressWord = v => '<span style="color:' + stressLevel(v)[3] + '">' + stressLevel(v)[0] + "</span>";
const stressTimes = D => D.stressSplit || STRESS_LEVELS.map(s => D.stress.filter(v => v && stressLevel(v) === s).length * 30);
addHealthPage("stress", {
title: "Stress",
day(d) {
const D = bandDay(d).day,
V = D.stress,
w = pageGraphWidth(),
h = 280,
hi = Math.max(...V),
lo = Math.min(...V.filter(Boolean)),
T = stressTimes(D);
healthGlides.stressD = {
xs: V.map((_, i) => (i + 0.5) / 48),
head: i => headOf(minuteClock(i * 30), V[i] ? String(V[i]) : "Moving", "", V[i] && ["Stress", stressWord(V[i])]),
};
return {
label: "Average",
value: String(D.stressAvg),
side: ["Mostly", stressWord(STRESS_LEVELS[T.indexOf(Math.max(...T))][2])],
html:
'<div class="h-plot h-whole">' +
glideBox("stressD", graphSvg(w, h, auroraRays(stressPoints(V, w, 48), w, h, "hap"))) +
axisWords(DAY_WORDS) +
"</div>",
below:
fourNumbers([
["Highest", hi, "#c06bff", minuteClock(V.indexOf(hi) * 30)],
["Lowest", lo, "#2ee58f", minuteClock(V.indexOf(lo) * 30)],
]) +
simpleRows(
T.map((m, i) => [
'<span style="color:' + STRESS_LEVELS[i][3] + '">' + STRESS_LEVELS[i][0] + "</span><i>" + STRESS_LEVELS[i][1] + "</i>",
hoursMinutesHtml(m),
])
),
};
},
range(r) {
return measureRange("stress", r, {
of: stressAverage,
show: v => String(Math.round(v)),
mark: false,
grid: false,
edge: true,
calm: true,
draw(P, F) {
const L = P.map(p => p.v),
a = Math.min(...L),
b = Math.max(...L);
return auroraRays(
P.map(p => [p.x, 0.16 + 0.8 * between((p.v - a) / (b - a || 1), 0, 1)]),
F.w,
F.h,
F.key
);
},
});
},
});
const HRV_LOW = [139, 108, 255],
HRV_MID = [92, 170, 255],
HRV_HIGH = [88, 240, 190];
const hrvColour = f =>
mixColour(
[
[0, HRV_LOW],
[0.5, HRV_MID],
[1, HRV_HIGH],
],
f
);
const inGroups = (V, n) =>
[...Array(n)].map((_, i) => meanOf(V.slice(Math.floor((i * V.length) / n), Math.floor(((i + 1) * V.length) / n))));
const truePieces = (C, n) => {
const hi = C.indexOf(Math.max(...C)),
lo = C.indexOf(Math.min(...C)),
V = inGroups(C, n),
of = i => [...Array(n)].findIndex((_, k) => i < Math.floor(((k + 1) * C.length) / n));
V[of(hi)] = C[hi];
V[of(lo)] = C[lo];
return V;
};
const hrvOf = r => r.night.hrv;
const hrvUsual = d => usualFor("hrv", hrvOf, d);
const TWO_WEEKS = [
[0, "2 weeks ago"],
[1, "Last night"],
];
const DIAL_ROOM = 5.2; // how many of his usual steps up and down fit on the whole dial
const dialPlace = (v, u) => between(0.5 + (v - u.mid) / (u.sd * DIAL_ROOM), 0.02, 0.98);
const DIAL_LINES = 72;
function dialLines(f, size, key) {
const c = size / 2,
R = c - 2,
usual = 1.5 / DIAL_ROOM,
here = Math.round(f * DIAL_LINES);
let h = "";
for (let i = 0; i <= DIAL_LINES; i++) {
const q = i / DIAL_LINES,
a = Math.PI * (1 - q),
near = Math.exp(-Math.pow((q - f) / 0.03, 2)),
calm = 1 / (1 + Math.exp((Math.abs(q - 0.5) - usual) * 90)), // 1 inside of his usual range, soft at its ends
long = size * (0.06 + 0.045 * calm + 0.13 * near),
r0 = R - size * 0.13,
r1 = r0 - size * 0.045 + long,
x = Math.cos(a),
y = -Math.sin(a);
h +=
'<path d="M' +
[c + x * (r0 - size * 0.045), c + y * (r0 - size * 0.045)].map(twoDigits).join(" ") +
"L" +
[c + x * r1, c + y * r1].map(twoDigits).join(" ") +
'" stroke="' +
(i === here ? "#fff" : hrvColour(q)) +
'" stroke-opacity="' +
twoDigits(i === here ? 1 : Math.max(0.2 + 0.4 * calm, near * 0.8)) +
'" stroke-width="' +
twoDigits(size > 250 ? 2 + near : 1.75 + near * 0.75) +
'"/>';
}
const a = Math.PI * (1 - f),
lx = twoDigits(c + Math.cos(a) * R * 0.62),
ly = twoDigits(c - Math.sin(a) * R * 0.62);
return (
'<defs><radialGradient id="' +
key +
'" gradientUnits="userSpaceOnUse" cx="' +
lx +
'" cy="' +
ly +
'" r="' +
twoDigits(R * 0.8) +
'"><stop offset="0" stop-color="' +
hrvColour(f) +
'" stop-opacity=".22"/><stop offset=".5" stop-color="' +
hrvColour(f) +
'" stop-opacity=".08"/><stop offset="1" stop-color="' +
hrvColour(f) +
'" stop-opacity="0"/></radialGradient></defs><circle cx="' +
lx +
'" cy="' +
ly +
'" r="' +
twoDigits(R * 0.8) +
'" fill="url(#' +
key +
')"/><g stroke-linecap="round">' +
h +
"</g>"
);
}
const hrvWord = (v, u) => (v > u.hi ? "Higher" : v < u.lo ? "Lower" : "Normal");
const hrvDial = (v, u, size, key) =>
'<div class="h-dial" style="width:' +
size +
'px">' +
graphSvg(size, size / 2 + 6, dialLines(dialPlace(v, u), size, key)) +
'<p class="h-dw"><b>' +
hrvWord(v, u) +
'</b><span>for you</span></p><p class="h-de"><span>Low</span><span>High</span></p></div>';
const hrvCard = d => {
const v = bandValue(d, hrvOf),
u = hrvUsual(d);
if (v == null) return "";
return healthCard(
"hrv",
"HRV",
Math.round(v),
"ms",
u ? hrvDial(v, u, Math.min(318, cardGraphWidth()), "hvc") : '<p class="h-two">A week more, then you see your usual</p>'
);
};
const overUnder = (P, w, h, y0, key, thick) => {
const over = P.map(p => [p[0], Math.min(p[1], y0)]),
under = P.map(p => [p[0], Math.max(p[1], y0)]),
rgb = c => "rgb(" + c + ")",
top = Math.min(...P.map(p => p[1]), y0 - 8),
low = Math.max(...P.map(p => p[1]), y0 + 8);
return (
"<defs>" +
upDownColour(key, h, [
[top, rgb(HRV_HIGH)],
[y0, rgb(HRV_MID)],
[low, rgb(HRV_LOW)],
]) +
upDownColour(key + "a", h, [
[top, rgb(HRV_HIGH), 0.42],
[y0, rgb(HRV_MID), 0.03],
]) +
upDownColour(key + "b", h, [
[y0, rgb(HRV_MID), 0.03],
[low, rgb(HRV_LOW), 0.5],
]) +
'</defs><path d="' +
linePath(over) +
"L" +
twoDigits(P[P.length - 1][0]) +
" " +
twoDigits(y0) +
"L" +
twoDigits(P[0][0]) +
" " +
twoDigits(y0) +
'Z" fill="url(#' +
key +
'a)"/><path d="' +
linePath(under) +
"L" +
twoDigits(P[P.length - 1][0]) +
" " +
twoDigits(y0) +
"L" +
twoDigits(P[0][0]) +
" " +
twoDigits(y0) +
'Z" fill="url(#' +
key +
'b)"/><path d="M0 ' +
twoDigits(y0) +
"H" +
w +
'" class="h-mid"/>' +
strokePath(linePath(P), "url(#" + key + ")", thick ? 'style="stroke-width:' + thick + '"' : "")
);
};
function manyPoints(P) {
const O = [];
const n = P.length,
s = [],
m = [];
for (let i = 0; i < n - 1; i++) s.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0] || 1));
for (let i = 0; i < n; i++) {
const a = s[i - 1],
b = s[i];
m.push(a == null ? b || 0 : b == null ? a : a * b <= 0 ? 0 : (2 * a * b) / (a + b));
}
for (let i = 0; i < n - 1; i++) {
const d = P[i + 1][0] - P[i][0],
k = Math.max(2, Math.ceil(d / 2.5));
for (let j = 0; j < k; j++) {
const t = j / k,
t2 = t * t,
t3 = t2 * t;
O.push([
P[i][0] + d * t,
(2 * t3 - 3 * t2 + 1) * P[i][1] + (t3 - 2 * t2 + t) * d * m[i] + (3 * t2 - 2 * t3) * P[i + 1][1] + (t3 - t2) * d * m[i + 1],
]);
}
}
O.push(P[n - 1]);
return O;
}
addHealthPage("hrv", {
title: "HRV",
day(d) {
const v = bandValue(d, hrvOf),
n = bandDay(d).night,
w = pageGraphWidth(),
u = hrvUsual(d),
C = n.curves && n.curves.hrv,
size = Math.min(w, 330),
h = 120;
let night = "";
if (C && u) {
const V = truePieces(C, 26),
a = Math.min(...V, u.lo) - 4,
b = Math.max(...V, u.hi) + 4,
y = q => h - ((q - a) / (b - a)) * h,
P = manyPoints(V.map((q, i) => [(i / (V.length - 1)) * w, y(q)]));
night =
'<div class="h-night">' + graphSvg(w, h, overUnder(P, w, h, y(u.mid), "hvn")) + '<i class="h-cur h-own"></i></div>' + nightWords(n);
healthGlides.hrvD = {
xs: V.map((_, i) => i / (V.length - 1)),
head: i =>
headOf(hourClock(n.bed + (i / (V.length - 1)) * (n.inBed / 60)).join(" "), Math.round(V[i]), "ms", [
"Usual",
Math.round(u.mid) + smallUnit("ms"),
]),
live(i, box) {
const g = $(".h-dial .h-g", box),
now = i == null ? v : V[i];
runTo(box, dialPlace(now, u), dialPlace(v, u), f => (g.innerHTML = dialLines(f, size, "hvp")));
$(".h-dw b", box).textContent = hrvWord(now, u);
},
};
}
return {
label: "Last night",
value: String(Math.round(v)),
unit: "ms",
side: u && ["Usual", Math.round(u.mid) + smallUnit("ms")],
html: !u
? ""
: night
? '<div class="h-plot h-whole">' + glideBox("hrvD", hrvDial(v, u, size, "hvp") + night) + "</div>"
: '<div class="h-plot h-whole">' + hrvDial(v, u, size, "hvp") + "</div>",
below: simpleRows([
u && ["Your usual range", Math.round(u.lo) + "<q>to</q>" + Math.round(u.hi) + smallUnit("ms")],
n.hrvDeep != null && ["In deep sleep", n.hrvDeep + smallUnit("ms")],
C && ["Highest", Math.round(Math.max(...C)) + smallUnit("ms")],
C && ["Lowest", Math.round(Math.min(...C)) + smallUnit("ms")],
]),
};
},
range(r) {
const u = hrvUsual(r === "W" || r === "M" ? (periodAt(r) && periodAt(r) < TODAY ? periodAt(r) : newestBandDay()) : newestBandDay());
return measureRange("hrv", r, {
of: hrvOf,
show: v => Math.round(v) + smallUnit("ms"),
h: 270,
calm: true,
edge: r !== "W",
also: () => (u ? u.mid : null),
beside: () => u && ["Usual", Math.round(u.mid) + smallUnit("ms")],
draw(P, F) {
return overUnder(manyPoints(P.map(p => [p.x, p.y])), F.w, F.h, u ? F.y(u.mid) : F.h, F.key);
},
});
},
});
const restOf = r => r.day.rest;
function ripples(bpm, size) {
const beat = 60 / bpm;
return (
'<div class="h-rip" style="width:' +
size +
"px;height:" +
size +
"px;--t:" +
twoDigits(beat * 4) +
's">' +
[0, 1, 2, 3].map(i => '<i style="animation-delay:' + twoDigits(-i * beat) + 's"></i>').join("") +
'<u style="--t:' +
twoDigits(beat) +
's"></u></div>'
);
}
const restCard = d => {
const v = bandValue(d, restOf);
if (v == null) return "";
return healthCard("rest", "Resting heart", Math.round(v), "bpm", '<div class="h-right">' + ripples(v, CARD_PICTURE) + "</div>");
};
function restRound(id, r) {
const P = rangePieces(r),
size = Math.min(330, pageGraphWidth()),
c = size / 2,
V = P.g.map(q => bandMean(q, restOf)),
keep = V.map((_, i) => i).filter(i => V[i] != null),
L = calmed(
keep.map(i => V[i]),
r === "Y" ? 6 : r === "6M" ? 2 : r === "M" ? 1 : 0
),
mid = meanOf(L),
far = Math.max(1.2, ...L.map(v => Math.abs(v - mid))),
R = v => c * 0.62 + ((v - mid) / far) * c * 0.17,
open = 0.05, // the ring stays open on top, there the oldest and the newest day meet
ang = i => (open + (1 - 2 * open) * P.xs[keep[i]]) * 2 * Math.PI,
at = (a, q) => [c + Math.sin(a) * q, c - Math.cos(a) * q],
Q = L.map((v, i) => at(ang(i), R(v))),
key = id + r;
let d = "M" + Q[0].map(twoDigits).join(" ");
for (let i = 0; i < Q.length - 1; i++) {
const a = Q[Math.max(0, i - 1)],
b = Q[i],
e = Q[i + 1],
f = Q[Math.min(Q.length - 1, i + 2)];
d +=
"C" +
[b[0] + (e[0] - a[0]) / 6, b[1] + (e[1] - a[1]) / 6, e[0] - (f[0] - b[0]) / 6, e[1] - (f[1] - b[1]) / 6, e[0], e[1]]
.map(twoDigits)
.join(" ");
}
healthGlides[key] = {
pick: (x, y) => {
let a = Math.atan2(x - c, c - y) / 2 / Math.PI;
if (a < 0) a++;
let k = 0;
keep.forEach((_, i) => {
if (Math.abs(ang(i) / 2 / Math.PI - a) < Math.abs(ang(k) / 2 / Math.PI - a)) k = i;
});
return k;
},
head: i => headOf(pieceName(P.g[keep[i]], r), beats(V[keep[i]])),
};
return (
'<div class="h-plot h-round">' +
glideBox(
key,
graphSvg(
size,
size,
'<circle cx="' +
c +
'" cy="' +
c +
'" r="' +
twoDigits(R(mid)) +
'" fill="none" stroke="rgba(235,235,245,.22)" stroke-width="1"/><path d="' +
d +
"L" +
at(ang(Q.length - 1), R(mid))
.map(twoDigits)
.join(" ") +
"A" +
twoDigits(R(mid)) +
" " +
twoDigits(R(mid)) +
" 0 " +
(ang(Q.length - 1) - ang(0) > Math.PI ? 1 : 0) +
" 0 " +
at(ang(0), R(mid)).map(twoDigits).join(" ") +
'Z" fill="#ff3b57" fill-opacity=".2" fill-rule="evenodd"/>' +
strokePath(d, "#ff5068") +
Q.map(
(q, i) =>
'<path class="h-spk" data-i="' +
i +
'" d="M' +
at(ang(i), c * 0.3)
.map(twoDigits)
.join(" ") +
"L" +
at(ang(i), c * 0.86)
.map(twoDigits)
.join(" ") +
'"/>'
).join("") +
P.words
.map(x => {
const q = at((open + (1 - 2 * open) * x[0]) * 2 * Math.PI, c - 9);
return '<text class="h-tx" x="' + twoDigits(q[0]) + '" y="' + twoDigits(q[1] + 4) + '">' + x[1] + "</text>";
})
.join("")
)
) +
"</div>"
);
}
addHealthPage("rest", {
title: "Resting heart",
day(d) {
const v = bandValue(d, restOf),
u = usualFor("rest", restOf, d),
week = daysBefore(shiftDay(d, 1), 7);
return {
label: "Beats a minute",
value: String(Math.round(v)),
unit: "bpm",
side: u && ["Usual", beats(u.mid)],
html: '<div class="h-plot h-round">' + ripples(v, Math.min(300, pageGraphWidth())) + "</div>",
below: simpleRows([
bandDay(d).night.hr != null && ["While asleep", beats(bandDay(d).night.hr)],
["Average of 7 days", beats(bandMean(week, restOf))],
]),
};
},
range(r) {
return {
label: "Average",
value: beats(bandMean(rangePieces(r).g.flat(), restOf)),
html: restRound("rest", r),
below: pieceRows("rest", r, ds => {
const v = bandMean(ds, restOf);
return v == null ? "" : beats(v);
}),
};
},
});
const breathOf = r => r.night.br;
const CLOTH_COLOURS = [
[0, [31, 127, 120]],
[0.35, [54, 184, 156]],
[0.7, [168, 245, 226]],
[1, [255, 255, 255]],
];
function clothThread(f, v, w, h, more) {
const turn = x => x * v * 2 * Math.PI + f * 3.1 + 0.7 * Math.sin(x * 6 + f * 2),
rest = x => h * (0.3 + f * 0.5 + Math.sin(x * 4.6 + f * 1.7) * 0.075),
deep = x => ((5 + 15 * f) * (0.8 + 0.2 * Math.sin(x * 5 + 1)) * h) / 260,
P = [],
step = 0.004;
let k = Math.ceil(turn(-0.09) / Math.PI - 0.5),
x = -0.09;
for (; x < more + 0.09; x += step) {
const want = (k + 0.5) * Math.PI,
b = turn(x + step);
if (b < want) continue;
const a = turn(x),
at = x + (step * (want - a)) / (b - a || 1);
P.push([at * w, rest(at) + deep(at) * (k % 2 ? -1 : 1)]);
k++;
}
let d = "M" + P[0].map(twoDigits).join(" ");
for (let i = 1; i < P.length; i++) {
const p = P[i - 1],
q = P[i],
s = (q[0] - p[0]) * 0.37;
d += (i > 1 ? "S" : "C" + twoDigits(p[0] + s) + " " + twoDigits(p[1]) + " ") + [q[0] - s, q[1], q[0], q[1]].map(twoDigits).join(" ");
}
return d;
}
const clothOf = (v, w, h, n, more) =>
'<g fill="none" stroke-linejoin="round">' +
[...Array(n)]
.map((_, k) => {
const f = k / (n - 1);
return (
'<path d="' +
clothThread(f, v, w, h, more || 1) +
'" stroke="' +
mixColour(CLOTH_COLOURS, f) +
'" stroke-width="' +
(k === n - 1 ? 2 : 0.85) +
'" opacity="' +
twoDigits(0.04 + 0.88 * Math.pow(f, 0.85)) +
'"/>'
);
})
.join("") +
"</g>";
function wind(L, key, h) {
const n = 11,
line = f => smoothLine(L.map(p => [p.x, f < 0.5 ? p.lo + (p.mid - p.lo) * f * 2 : p.mid + (p.hi - p.mid) * (f - 0.5) * 2]));
return (
"<defs>" +
upDownColour(key, h, [
[0, "#f4fffb"],
[h * 0.55, "#8fe6cf"],
[h, "#4fb79f"],
]) +
"</defs>" +
[...Array(n)]
.map((_, k) => {
const mid = k === (n - 1) / 2;
return (
'<path d="' +
line(k / (n - 1)) +
'" fill="none" stroke="url(#' +
key +
')" stroke-width="' +
(mid ? 2 : 1.1) +
'" stroke-linecap="round" opacity="' +
(mid ? 1 : twoDigits(0.72 - Math.abs(k / (n - 1) - 0.5) * 0.9)) +
'"/>'
);
})
.join("")
);
}
const breathCard = d => {
const v = bandValue(d, breathOf);
if (v == null) return "";
const w = cardGraphWidth() + 32;
return healthCard(
"breath",
"Breathing",
v.toFixed(1),
"a minute",
'<div class="h-cloth">' + graphSvg(w, 262, clothOf(v, w, 262, 52)) + "</div>"
);
};
const SHIFT_WORDS = ["", "Few", "Some", "Many"];
const breathEdges = new WeakMap();
const breathEdge = (r, k) => {
const C = r.night.curves && r.night.curves.br;
if (!C) return null;
if (!breathEdges.has(C))
breathEdges.set(
C,
C.slice().sort((a, b) => a - b)
);
const V = breathEdges.get(C);
return V[Math.round((V.length - 1) * k)];
};
addHealthPage("breath", {
title: "Breathing",
day(d) {
const n = bandDay(d).night,
w = pageGraphWidth(),
h = 270,
u = usualFor("c-breath", breathOf, d),
C = n.curves && n.curves.br,
V = C && calmed(truePieces(C, 30), 1);
let night = "";
if (V) {
const a = Math.min(...V) - 0.5,
b = Math.max(...V) + 0.5,
nh = 84,
y = v => nh - ((v - a) / (b - a)) * nh;
night =
'<div class="h-night">' +
graphSvg(
w,
nh,
wind(
V.map((v, i) => ({ x: (i / (V.length - 1)) * w, lo: y(v - 0.42), mid: y(v), hi: y(v + 0.42) })),
"hbn",
nh
)
) +
'<i class="h-cur h-own"></i></div>' +
nightWords(n);
healthGlides.breathD = {
xs: V.map((_, i) => i / (V.length - 1)),
head: i => headOf(hourClock(n.bed + (i / (V.length - 1)) * (n.inBed / 60)).join(" "), V[i].toFixed(1), "a minute"),
live(i, box) {
runTo(box, i == null ? n.br : V[i], n.br, v =>
$(".h-cloth g", box).setAttribute("transform", "scale(" + twoDigits((n.br / v) * 100) / 100 + " 1)")
);
},
};
}
const wide = w + 32,
cloth = '<div class="h-cloth">' + graphSvg(wide, h, clothOf(n.br, wide, h, 50, 1.3)) + "</div>";
return {
label: "Breaths a minute",
value: n.br.toFixed(1),
side: u && ["Usual", u.mid.toFixed(1)],
html: '<div class="h-plot h-whole">' + (night ? glideBox("breathD", cloth + night) : cloth) + "</div>",
below: simpleRows([
n.brBy && ["In deep sleep", n.brBy.deep.toFixed(1)],
n.brBy && ["In light sleep", n.brBy.light.toFixed(1)],
n.brBy && ["While dreaming", n.brBy.rem.toFixed(1)],
bandDay(d).day.brAwake != null && ["Awake", bandDay(d).day.brAwake.toFixed(1)],
n.breaks && ["Changes in your breathing", SHIFT_WORDS[n.breaks]],
]),
};
},
range(r) {
const low = x => breathEdge(x, 0.12),
high = x => breathEdge(x, 0.88);
return measureRange("breath", r, {
of: breathOf,
show: v => v.toFixed(1),
h: 260,
months: "Y",
edge: r !== "W",
calm: true,
from: a => a - 1.1,
to: b => b + 1.1,
beside: ds => {
const a = bandMean(ds, low),
b = bandMean(ds, high);
return a == null ? null : ["From slow to quick", a.toFixed(1) + "<q>to</q>" + b.toFixed(1)];
},
draw(P, F) {
const soft = of =>
calmed(
P.map(p => bandMean(p.ds, of)),
1
);
const A = soft(low),
B = soft(high);
const L = P.map((p, i) => ({
x: p.x,
mid: p.y,
lo: F.y(A[i] == null ? p.v - 0.4 : Math.min(A[i], p.v - 0.1)),
hi: F.y(B[i] == null ? p.v + 0.4 : Math.max(B[i], p.v + 0.1)),
}));
if (L.length > 1) (L.unshift({ ...L[0], x: 0 }), L.push({ ...L[L.length - 1], x: F.w }));
return wind(L, F.key, F.h);
},
});
},
});
const oxOf = r => r.night.ox;
const oxLowOf = r => (r.night.oxLow != null ? r.night.oxLow : null);
const OX_TOP = "#b9fbff",
OX_AIR = "#3fd6ff",
OX_DEEP = "#2f6bff";
let lungTree = null;
function lungs() {
if (lungTree) return lungTree;
const R = seededRandom(11),
LINES = [],
edge = [
[118, 22],
[96, 24],
[72, 48],
[50, 88],
[34, 136],
[26, 186],
[30, 222],
[52, 222],
[84, 206],
[112, 200],
[126, 188],
[129, 150],
[130, 104],
[131, 60],
[128, 32],
],
inside = (x, y, E) => {
let q = false;
for (let i = 0, j = E.length - 1; i < E.length; j = i++)
if (E[i][1] > y !== E[j][1] > y && x < ((E[j][0] - E[i][0]) * (y - E[i][1])) / (E[j][1] - E[i][1]) + E[i][0]) q = !q;
return q;
};
let ends = 0,
SHAPE = "";
[1, -1].forEach(side => {
const E = edge.map(p => [p[0] + (side < 0 && p[1] > 110 && p[0] > 100 ? -11 : 0), p[1]]),
P = [];
while (P.length < 50) {
let best = null,
far = -1;
for (let k = 0; k < 60; k++) {
const x = 26 + R() * 106,
y = 22 + R() * 200;
if (!inside(x, y, E)) continue;
let q = 1e9;
for (const p of P) q = Math.min(q, (p[0] - x) * (p[0] - x) + (p[1] - y) * (p[1] - y));
if (q > far) {
far = q;
best = [x, y];
}
}
P.push(best);
}
const X = x => (side > 0 ? x : 300 - x),
M = [meanOf(E.map(p => p[0])), meanOf(E.map(p => p[1]))];
aroundPoints(
E.map(p => [X(M[0] + (p[0] - M[0]) * 1.13), M[1] + (p[1] - M[1]) * 1.07]),
(c, V) => (SHAPE += c + V.map(twoDigits).join(" "))
);
SHAPE += "Z";
const T = P.map((p, i) => ({ x: p[0], y: p[1], i: ends + i }));
ends += 50;
const grow = (L, x, y, dx, dy, deep) => {
if (L.length === 1) {
const p = L[0],
a = Math.atan2(p.y - y, p.x - x),
far = Math.hypot(p.x - x, p.y - y),
l = between(far * 0.5, 4, 8.5);
let q = bow(x, y, dx, dy, p.x, p.y);
[-0.75, 0.1, 0.8].forEach((t, j) => {
const f = 0.62 + j * 0.16, // along the line
sx = x + (p.x - x) * f,
sy = y + (p.y - y) * f,
b = a + t + (R() - 0.5) * 0.3;
q +=
"M" +
[X(j === 1 ? p.x : sx), j === 1 ? p.y : sy].map(twoDigits).join(" ") +
"l" +
[side * Math.cos(b) * l, Math.sin(b) * l].map(twoDigits).join(" ");
});
LINES.push([q, [p.i], 0.9]);
return;
}
const mx = meanOf(L.map(p => p.x)),
my = meanOf(L.map(p => p.y));
let a = 0,
b = 0,
c = 0;
L.forEach(p => {
a += (p.x - mx) * (p.x - mx);
b += (p.y - my) * (p.y - my);
c += (p.x - mx) * (p.y - my);
});
const t = Math.atan2(2 * c, a - b) / 2,
S = L.slice().sort((p, q) => (p.x - q.x) * Math.cos(t) + (p.y - q.y) * Math.sin(t)),
half = Math.round(S.length / 2);
[S.slice(0, half), S.slice(half)].forEach(G => {
if (G.length === 1) return grow(G, x, y, dx, dy, deep + 1);
const gx = meanOf(G.map(p => p.x)),
gy = meanOf(G.map(p => p.y)),
k = G.length > 12 ? 0.62 : 0.56,
nx = x + (gx - x) * k,
ny = y + (gy - y) * k,
len = Math.hypot(nx - x, ny - y) || 1;
LINES.push([bow(x, y, dx, dy, nx, ny), G.map(p => p.i), 0.9 + Math.pow(G.length, 0.55) * 0.34]);
grow(G, nx, ny, (nx - x) / len, (ny - y) / len, deep + 1);
});
};
const bow = (x, y, dx, dy, tx, ty) => {
const l = Math.hypot(tx - x, ty - y) * 0.42;
return "M" + [X(x), y].map(twoDigits).join(" ") + "Q" + [X(x + dx * l), y + dy * l, X(tx), ty].map(twoDigits).join(" ");
};
LINES.push(["M" + X(150) + " 52Q" + X(149) + " 72 " + X(122) + " 88", T.map(p => p.i), 3.8]);
grow(T, 122, 88, -0.83, 0.5, 0);
});
LINES.push(["M150 6V52", [...Array(100).keys()], 4.4]);
const O = [...Array(100).keys()],
dark = O.map(i => [i, (i * 37) % 100]).sort((a, b) => a[1] - b[1]);
const place = {};
dark.forEach((x, k) => (place[x[0]] = k));
return (lungTree = { shape: SHAPE, lines: LINES.map(l => ({ d: l[0], thick: l[2], until: Math.max(...l[1].map(i => place[i])) })) });
}
function lungLines(lit) {
const dark = 100 - lit,
by = {};
lungs().lines.forEach(l => {
const on = between(l.until + 1 - dark, 0, 1),
k = l.thick.toFixed(1) + "|" + (on > 0.98 ? 1 : on.toFixed(1));
(by[k] = by[k] || []).push(l.d);
});
return Object.keys(by)
.map(k => {
const [t, on] = k.split("|");
return (
'<path d="' +
by[k].join("") +
'" stroke-width="' +
t +
'"' +
(+on === 1
? ""
: ' style="stroke:rgba(120,170,220,.22)"/><path d="' + by[k].join("") + '" stroke-width="' + t + '" opacity="' + on + '"') +
"/>"
);
})
.join("");
}
const lungPicture = (lit, w, h, key) =>
'<svg class="h-g h-lungs" width="' +
w +
'" height="' +
h +
'" viewBox="16 -4 268 232" aria-hidden="true"><defs>' +
upDownColour(key, 232, [
[0, OX_TOP],
[90, OX_AIR],
[225, OX_DEEP],
]) +
'<radialGradient id="' +
key +
'g" gradientUnits="userSpaceOnUse" cx="150" cy="130" r="150"><stop offset="0" stop-color="' +
OX_AIR +
'" stop-opacity=".16"/><stop offset=".6" stop-color="' +
OX_DEEP +
'" stop-opacity=".07"/><stop offset="1" stop-color="' +
OX_DEEP +
'" stop-opacity="0"/></radialGradient></defs><circle cx="150" cy="130" r="150" fill="url(#' +
key +
'g)"/><path d="' +
lungs().shape +
'" fill="url(#' +
key +
')" fill-opacity=".07" stroke="url(#' +
key +
')" stroke-opacity=".2" stroke-width=".8"/><g class="h-air" fill="none" stroke="url(#' +
key +
')" stroke-linecap="round">' +
lungLines(lit) +
"</g></svg>";
const oxCard = d => {
const v = bandValue(d, oxOf);
if (v == null) return "";
return healthCard(
"ox",
"Blood oxygen",
Math.round(v),
"%",
'<div class="h-right">' + lungPicture(Math.round(v), 159, 138, "hoc") + "</div>"
);
};
const oxStops = (y, b) => [
[y(b), OX_TOP],
[y(95), OX_AIR],
[y(90), OX_DEEP],
];
const oxShow = v => (Math.round(v * 10) / 10).toFixed(1) + smallUnit("%");
addHealthPage("ox", {
title: "Blood oxygen",
day(d) {
const n = bandDay(d).night,
v = bandValue(d, oxOf),
C = n.curves && n.curves.ox,
w = pageGraphWidth(),
size = Math.min(w, 320),
h = 110;
let night = "";
if (C) {
const k = 48,
V = [...Array(k)].map((_, i) =>
Math.min(
...C.slice(Math.floor((i * C.length) / k), Math.max(Math.floor((i * C.length) / k) + 1, Math.floor(((i + 1) * C.length) / k)))
)
),
a = Math.min(89.4, ...V.map(q => q - 0.6)),
y = q => 4 + ((100 - q) / (100 - a)) * (h - 4),
P = V.map((q, i) => [(i / (k - 1)) * (w - 34), y(q)]);
night =
'<div class="h-night h-short">' +
graphSvg(
w - 34,
h,
"<defs>" +
upDownColour("hoxl", h, oxStops(y, 98)) +
lightUnder("hoxf", h, oxStops(y, 98), y(98), 0.3) +
"</defs>" +
hairlines(w - 34, h, [], [100, 95, 90].map(y)) +
'<path d="' +
areaUnder(P, h) +
'" fill="url(#hoxf)"/>' +
strokePath(smoothLine(P), "url(#hoxl)")
) +
'<div class="h-side">' +
[100, 95, 90].map(q => '<span style="top:' + twoDigits(y(q)) + 'px">' + q + "%</span>").join("") +
'</div><i class="h-cur h-own"></i></div><div class="h-short">' +
nightWords(n) +
"</div>";
const part = (w - 34) / w;
healthGlides.oxD = {
xs: V.map((_, i) => (i / (k - 1)) * part),
head: i => headOf(hourClock(n.bed + (i / (k - 1)) * (n.inBed / 60)).join(" "), V[i], "%"),
live(i, box) {
runTo(box, i == null ? Math.round(v) : V[i], Math.round(v), q => ($(".h-air", box).innerHTML = lungLines(q)));
},
};
}
const picture = '<div class="h-mid-box">' + lungPicture(Math.round(v), size, size * 0.866, "hop") + "</div>";
return {
label: "Last night",
value: String(Math.round(v)),
unit: "%",
side: C && ["Lowest", Math.min(...C) + smallUnit("%")],
html: '<div class="h-plot h-whole h-close">' + (night ? glideBox("oxD", picture + night) : picture) + "</div>",
below: '<p class="h-say">How much oxygen your blood carried. Each of the 100 branch ends is one percent.</p>',
};
},
range(r) {
return measureRange("ox", r, {
of: oxOf,
show: oxShow,
markText: v => v + "%",
from: () => 88.6,
to: () => 100,
months: "Y",
edge: r !== "W",
beside: ds => {
const L = ds.map(d => bandValue(d, oxLowOf)).filter(v => v != null);
return L.length ? ["Lowest", Math.min(...L) + smallUnit("%")] : null;
},
draw(P, F) {
const up = P.map(p => [p.x, p.y]),
low = P.map(p => {
const L = p.ds.map(d => bandValue(d, oxLowOf)).filter(v => v != null);
return [p.x, F.y(L.length ? meanOf(L) : p.v)];
}),
A = manyPoints(up),
B = manyPoints(low),
K = F.key;
return (
"<defs>" +
upDownColour(K, F.h, oxStops(F.y, 98)) +
"</defs>" +
'<path d="' +
A.map((p, i) => (i % 2 ? "" : "M" + twoDigits(p[0]) + " " + twoDigits(p[1]) + "V" + twoDigits(B[i][1]))).join("") +
'" stroke="url(#' +
K +
')" stroke-width="1" opacity=".34"/>' +
strokePath(linePath(B), "url(#" + K + ")", 'style="stroke-width:1.5"') +
strokePath(linePath(A), "url(#" + K + ")")
);
},
});
},
});
const tempOf = r => r.night.temp;
const HEAT = [
[-1, [92, 178, 255]],
[-0.45, [82, 122, 246]],
[0, [136, 124, 178]],
[0.45, [238, 82, 104]],
[1, [255, 118, 88]],
];
const heatText = v => (v >= 0.05 ? "+" : "") + (Math.abs(v) < 0.05 ? "0.0" : v.toFixed(1));
function heatThreads(P, w, h) {
const n = P.length,
room = n > 1 ? (P[n - 1][0] - P[0][0]) / (n - 1) : 24,
k = Math.max(1, Math.round(room / 9)), // fine threads on each side of a point
far = Math.max(0.3, ...P.map(p => Math.abs(p[1]))),
at = q => {
const i = between(Math.floor(q), 0, n - 1),
j = Math.min(n - 1, i + 1),
s = (1 - Math.cos(Math.PI * between(q - i, 0, 1))) / 2;
return P[i][1] + (P[j][1] - P[i][1]) * s;
},
thread = (x, t, own, i) => {
const mid = h / 2 - (t / far) * h * 0.2,
tall = h * 0.29 * (own ? 1 : 0.9 + 0.1 * Math.sin(i * 1.9)),
line = (part, wide, more) =>
'<path d="M' +
twoDigits(x) +
" " +
twoDigits(mid - tall * part) +
"V" +
twoDigits(mid + tall * part) +
'" stroke-width="' +
wide +
'" opacity="' +
more +
'"/>';
return (
'<g stroke="' +
mixColour(HEAT, t / far) +
'" stroke-linecap="round">' +
(own ? line(1, 2, 1) : line(1, 1, 0.3) + line(0.55, 1.25, 0.75)) +
"</g>"
);
};
return (
'<path class="h-hair" d="M0 ' +
h / 2 +
"H" +
w +
'"/>' +
P.map((p, i) => {
let g = thread(p[0], p[1], true, i);
for (let q = -k; q <= k; q++) {
const f = q / (2 * k + 1),
x = p[0] + f * room;
if (q && x > 0.5 && x < w - 0.5) g += thread(x, at(i + f), false, i * 9 + q);
}
return '<g data-i="' + i + '">' + g + "</g>";
}).join("")
);
}
const HEAT_KEY = '<div class="h-heat"><span>Cooler</span><i></i><span>Warmer</span></div>';
const NOON_WORDS = [
[0, "12 PM"],
[0.25, "6 PM"],
[0.5, "12 AM"],
[0.75, "6 AM"],
[1, "12 PM"],
];
function nightHeat(d, w) {
const n = bandDay(d).night,
T = n.curves.temp,
from = ((n.bed - 12) / 24) * w,
long = ((n.up - n.bed) / 24) * w,
N = Math.max(3, Math.round(long / 9));
return Array.from({ length: N }, (_, i) => {
const f = (i + 0.5) / N;
return [from + long * f, T[Math.min(T.length - 1, Math.floor(f * T.length))], n.bed + (n.up - n.bed) * f];
});
}
const skinNight = (P, w, h) => graphSvg(w, h, heatThreads(P, w, h));
const skinCard = d => {
const v = bandValue(d, tempOf);
if (v == null) return "";
const w = cardGraphWidth();
return healthCard(
"skin",
"Skin temperature",
heatText(v),
"°C",
'<div class="h-in">' + skinNight(nightHeat(d, w), w, CARD_PLOT.hours) + axisWords(NOON_WORDS) + "</div>"
);
};
addHealthPage("skin", {
title: "Skin temperature",
day(d) {
const w = pageGraphWidth(),
P = nightHeat(d, w);
healthGlides.skinD = { xs: P.map(p => p[0] / w), head: i => headOf(hourClock(P[i][2]).join(" "), heatText(P[i][1]), "°C") };
return {
label: "Against your normal",
value: heatText(bandValue(d, tempOf)),
unit: "°C",
html: '<div class="h-plot h-whole">' + glideBox("skinD", skinNight(P, w, 190)) + axisWords(NOON_WORDS) + HEAT_KEY + "</div>",
below: "",
};
},
range(r) {
return measureRange("skin", r, {
of: tempOf,
show: v => heatText(v) + smallUnit("°C"),
label: "Against your normal",
h: 190,
foot: HEAT_KEY,
mark: false,
grid: false,
draw: (P, F) =>
heatThreads(
calmed(
P.map(p => p.v),
r === "W" ? 0 : 1
).map((v, i) => [P[i].x, v]),
F.w,
F.h
),
});
},
});
const kcalOf = r => r.day.kcal;
const EMBER = "#d9263f",
FIRE = "#ffd84d";
function burnCoil(all, moving, usual, size, key) {
const c = size / 2,
most = Math.max(all, usual || 0, 1000),
turns = most / 500,
r0 = size * 0.1,
gap = Math.min(size * 0.1, (c - r0 - 5) / turns),
thick = Math.max(3, gap * 0.42),
piece = (from, to) => {
const P = [];
for (let k = from; k < to; k += 4) P.push(k);
P.push(to);
return linePath(
P.map(k => {
const t = k / 500,
a = t * 2 * Math.PI,
r = r0 + t * gap;
return [c + Math.sin(a) * r, c - Math.cos(a) * r];
})
);
},
stroke = (d, colour) => strokePath(d, colour, "").replace('stroke-width="2"', 'stroke-width="' + twoDigits(thick) + '"'),
base = Math.max(0, all - (moving || 0)),
t = all / 500,
tip = [c + Math.sin(t * 2 * Math.PI) * (r0 + t * gap), c - Math.cos(t * 2 * Math.PI) * (r0 + t * gap)].map(twoDigits);
return graphSvg(
size,
size,
'<defs><radialGradient id="' +
key +
'"><stop offset="0" stop-color="' +
FIRE +
'" stop-opacity=".75"/><stop offset="1" stop-color="' +
FIRE +
'" stop-opacity="0"/></radialGradient></defs>' +
stroke(piece(0, most), "#3a1620") +
stroke(piece(0, base), EMBER) +
(moving ? stroke(piece(base, all), FIRE) : "") +
'<circle cx="' +
tip[0] +
'" cy="' +
tip[1] +
'" r="' +
twoDigits(thick * 2.6) +
'" fill="url(#' +
key +
')"/>'
);
}
const usualKcal = d => bandMean(daysBefore(d, 28), kcalOf);
const kcalCard = d => {
const D = bandDay(d).day;
if (D.kcal == null) return "";
return healthCard(
"kcal",
"Calories",
settingNumber(D.kcal),
"",
(D.active != null ? '<p class="h-two"><b style="color:' + FIRE + '">' + settingNumber(D.active) + "</b> by moving</p>" : "") +
'<div class="h-right">' +
burnCoil(D.kcal, D.active, usualKcal(d), CARD_PICTURE, "hcc") +
"</div>"
);
};
function flamePath(x, y, H, half, size, lean) {
const q = (a, k) => twoDigits(x + a * size) + " " + twoDigits(y - H * k * size);
return (
"M" +
[q(0, 0) + "C" + q(-half * 1.75, 0.1), q(-half * 0.95, 0.52), q(lean, 1)].join(" ") +
"C" +
[q(lean * 0.4 + half * 0.35, 0.62), q(half * 1.8, 0.3), q(0, 0)].join(" ") +
"Z"
);
}
const FLAME = key =>
'<linearGradient id="' +
key +
'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0a0"/><stop offset=".45" stop-color="' +
FIRE +
'"/><stop offset=".72" stop-color="#ffc04a"/><stop offset="1" stop-color="#e8304a"/></linearGradient>';
function hourFlames(V, w, h, key) {
const s = w / 24,
y = h - 3,
top = Math.max(150, ...V);
return (
"<defs>" +
FLAME(key) +
'</defs><path d="M0 ' +
y +
"H" +
twoDigits(Math.max(2, (V.length / 24) * w)) +
'" stroke="' +
EMBER +
'" stroke-width="2.5" stroke-linecap="round"/>' +
V.map((v, i) => {
const H = Math.sqrt(v / top) * (h - 12);
return v < 8
? ""
: '<path data-i="' +
i +
'" d="' +
flamePath((i + 0.5) * s, y - 2, H, Math.min(s * 0.36, 2.5 + H * 0.06), 1, s * 0.16 * Math.sin(i * 2.1 + 0.8)) +
'" fill="' +
FIRE +
'" fill-opacity=".1" stroke="url(#' +
key +
')" stroke-width="1.5" stroke-linejoin="round"/>';
}).join("")
);
}
addHealthPage("kcal", {
title: "Calories",
day(d) {
const D = bandDay(d).day,
u = usualKcal(d),
w = pageGraphWidth(),
hour = i => minuteClock(i * 60) + " to " + minuteClock(i * 60 + 60);
if (D.burn)
healthGlides.kcalD = {
xs: D.burn.map((_, i) => (i + 0.5) / 24),
head: i => headOf(hour(i), D.burn[i] < 8 ? "At rest" : settingNumber(D.burn[i]), D.burn[i] < 8 ? "" : "by moving"),
};
return {
label: d === TODAY ? "Burned so far" : "Burned",
value: settingNumber(D.kcal),
html: '<div class="h-plot h-round">' + burnCoil(D.kcal, D.active, u, Math.min(286, w), "hcp") + "</div>",
below:
'<div class="h-st h-coil">' +
[
D.active != null && ["At rest", EMBER, D.kcal - D.active],
D.active != null && ["Moving", FIRE, D.active],
u && ["Usual day", "#c2919a", Math.round(u)],
]
.filter(Boolean)
.map(x => '<div><span style="color:' + x[1] + '">' + x[0] + "</span><b>" + settingNumber(x[2]) + "</b></div>")
.join("") +
"</div>" +
(D.burn
? '<div class="h-plot h-whole">' +
glideBox("kcalD", graphSvg(w, 130, hourFlames(D.burn, w, 130, "hch"))) +
axisWords(DAY_WORDS) +
"</div>"
: ""),
};
},
range(r) {
const whole = ds => (r === "W" ? ds : ds.filter(d => d < TODAY)),
atRest = ds => bandMean(whole(ds), x => (x.day.kcal == null || x.day.active == null ? null : x.day.kcal - x.day.active));
return measureRange("kcal", r, {
of: kcalOf,
also: atRest,
show: v => settingNumber(Math.round(v)),
label: "Average a day",
beside: ds => {
const m = bandMean(whole(ds), x => x.day.active);
return m == null ? null : ["By moving", '<span style="color:' + FIRE + '">' + settingNumber(Math.round(m)) + "</span>"];
},
from: lo => (r === "W" ? 0 : lo * 0.55),
pad: [0, 0.12],
months: "6M Y",
grows: true,
draw(P, F) {
const half = Math.min(9, (F.w / Math.max(7, P.length)) * 0.3);
return (
"<defs>" +
FLAME(F.key) +
upDownColour(F.key + "s", F.h, [
[0, EMBER],
[F.h * 0.55, EMBER],
[F.h, EMBER, 0.12],
]) +
"</defs>" +
P.map((p, i) => {
const rest = atRest(p.ds),
foot = rest == null ? p.y : F.y(rest),
H = foot - p.y,
wide = half * between(0.72 + H / 260, 0.72, 1.35),
lean = wide * 0.5 * Math.sin(i * 2.1 + 0.8),
flame = (size, more) =>
'<path d="' +
flamePath(p.x, foot - 2, H - 2, wide, size, lean) +
'" fill="' +
FIRE +
'" fill-opacity=".07" stroke="url(#' +
F.key +
')" stroke-width="1.5" stroke-linejoin="round" ' +
more +
"/>";
return (
'<g data-i="' +
i +
'"><path d="M' +
twoDigits(p.x) +
" " +
F.h +
"V" +
twoDigits(foot) +
'h.01" stroke="url(#' +
F.key +
's)" stroke-width="1.75" fill="none"/>' +
(H > 6 ? flame(1, "") + (half > 5 ? flame(0.5, 'opacity=".6"') : "") : "") +
"</g>"
);
}).join("")
);
},
});
},
});
const MOVED = 250, // steps in an hour that count as moving
GOT_UP = 100; // steps in a quarter of an hour that count as getting up
const movedHours = r => (r.day.hours ? r.day.hours.filter(s => s >= MOVED).length : null);
const awakeQuarters = (r, d) => {
const n = d < TODAY && bandDay(shiftDay(d, 1)),
bed = n && n.night.bed != null ? n.night.bed : 24;
return [Math.ceil(((r.night.up || 0) % 24) * 4), Math.floor(Math.min(d === TODAY ? dayPart(d) * 24 : 24, bed) * 4)];
};
function sittings(r, d) {
if (!r.day.quarters) return [];
const [from, to] = awakeQuarters(r, d),
busy = q => (r.day.workouts || []).some(w => q * 15 + 15 > w.at && q * 15 < w.at + w.min),
L = [];
for (let q = from; q < to; q++) {
const s = r.day.quarters[q] || 0,
sat = s < GOT_UP && !busy(q),
z = L[L.length - 1];
if (z && z.sat === sat) {
z.b = q + 1;
z.steps += s;
} else L.push({ a: q, b: q + 1, sat, steps: s });
}
return L;
}
const stillOf = (r, d) => (r.day.quarters ? sittings(r, d).reduce((a, p) => a + (p.sat ? (p.b - p.a) * 15 : 0), 0) : null);
const rootColours = (key, y0, h) =>
"<defs>" +
upDownColour(key, h, [
[y0, "#fff0a8"],
[y0 + (h - y0) * 0.2, "#d3e06a"],
[y0 + (h - y0) * 0.55, "#46b98f"],
[h, "#2b8fb8"],
]) +
"</defs>";
function thinning(P, a, b) {
const last = P.length - 1,
side = s =>
P.map((p, i) => {
const q = P[Math.max(0, i - 1)],
z = P[Math.min(last, i + 1)],
l = Math.hypot(z[0] - q[0], z[1] - q[1]) || 1,
t = ((a + (b - a) * Math.pow(i / last, 0.8)) / 2) * s;
return [p[0] - ((z[1] - q[1]) / l) * t, p[1] + ((z[0] - q[0]) / l) * t];
});
return smoothRun(side(1)) + "L" + smoothRun(side(-1).reverse()).slice(1) + "Z";
}
function rootsOf(x, y, half, deep, room, n, seed) {
const R = seededRandom(seed),
turn = R() < 0.5 ? -1 : 1,
wide = Math.max(1, Math.min(room * 0.84, half * 0.75 + deep * 0.2, 7 * n)),
gap = (2 * wide) / Math.max(1, n - 1), // between two roots where they are widest
waves = [...Array(n)].map(() => R() * 6),
sway = t => turn * Math.min(9, room * 0.16, deep * 0.07) * Math.sin(t * 4.6) * Math.sqrt(t),
at = (u, t) => {
const open = 1 - Math.exp((-t * deep) / (wide * 0.8 + 6)),
k = Math.round(((u + 1) / 2) * (n - 1));
return [
x +
sway(t) +
u * (half * 0.3 + Math.max(0, wide - half * 0.3) * open) +
Math.sin((t * deep) / 17 + waves[k]) * Math.min(2.6, gap * 0.2) * open,
y + t * deep,
];
},
ends = [...Array(n)].map((_, k) => {
const u = n < 2 ? 0 : (k / (n - 1)) * 2 - 1;
return u ? (0.84 - 0.46 * Math.pow(Math.abs(u), 1.2)) * (0.8 + R() * 0.32) : 1;
});
let d = "";
ends.forEach((end, k) => {
const u = n < 2 ? 0 : (k / (n - 1)) * 2 - 1,
m = Math.max(4, Math.round((deep * end) / 9)),
thick = between(deep / 60, 0.55, 1) * (u ? 1.9 : 2.7);
d += thinning(
[...Array(m + 1)].map((_, i) => at(u, (i / m) * end)),
thick,
0.6
);
const sides = u ? [Math.sign(u)] : [-1, 1];
sides.forEach((s, j) => {
const next = ends[k + s],
from = next == null ? end * 0.4 : next + 0.04;
for (let t = from + (j ? 0.08 : 0); t < end - 0.06; t += (17 + R() * 13) / deep) {
const p = at(u, t),
l = Math.min((end - t) * deep * 0.7, 11 + R() * 13, Math.abs(x + s * room - p[0]) - 1);
if (l < 5) continue;
d += thinning(
[0, 0.3, 0.6, 1].map(f => [p[0] + s * l * 0.9 * Math.pow(f, 0.75), p[1] + l * (0.25 * f + 1.05 * f * f)]),
1.15,
0.5
);
}
});
});
return d;
}
const dayX = (L, w) => {
const a = L[0].a,
s = w / (L[L.length - 1].b - a);
return q => (q - a) * s;
};
function groundOf(L, w, h, key) {
const y0 = 16, // the ground
X = dayX(L, w),
most = Math.max(4, ...L.map(p => (p.sat ? p.b - p.a : 0))),
Y = q => y0 + (q / most) * (h - y0 - 3),
S = L.map((p, i) => ({ i, p, x: X((p.a + p.b) / 2), half: Math.max(1.2, (X(p.b) - X(p.a)) / 2 - 1) })).filter(q => q.p.sat),
step = most > 12 ? 8 : 4; // an hour, or two on a day with a very long sit
let lines = "",
words = "";
for (let q = step; q <= most; q += step) {
const free = s => !S.some(z => Y(z.p.b - z.p.a) > Y(q) - 18 && (s ? w - z.x : z.x) < 34 + z.half),
right = !free(0) && free(1);
lines += "M0 " + twoDigits(Y(q)) + "H" + w;
words +=
'<text class="h-tx" style="text-anchor:' +
(right ? "end" : "start") +
'" x="' +
(right ? w : 0) +
'" y="' +
twoDigits(Y(q) - 6) +
'">' +
q / 4 +
"h</text>";
}
const roots = S.map((q, k) => {
const len = q.p.b - q.p.a,
left = k ? ((q.x - S[k - 1].x) * (q.half + 4)) / (q.half + S[k - 1].half + 8) : q.x,
right = k < S.length - 1 ? ((S[k + 1].x - q.x) * (q.half + 4)) / (q.half + S[k + 1].half + 8) : w - q.x,
room = Math.min(left, right) - 1.5;
return (
'<g data-i="' +
q.i +
'"><path d="' +
rootsOf(
q.x,
y0,
q.half,
Y(len) - y0,
room,
Math.min([1, 1, 3, 5, 5, 7, 7][len] || 9, Math.max(1, Math.floor(room / 5) * 2 + 1)),
7 + q.p.a
) +
'" fill="url(#' +
key +
')"/><path d="M' +
twoDigits(q.x - q.half) +
" " +
y0 +
"H" +
twoDigits(q.x + q.half) +
'" stroke="#fff0a8" stroke-width="2.5" stroke-linecap="round"/></g>'
);
}).join("");
const grass = L.map((p, i) => {
if (p.sat) return "";
const R = seededRandom(p.a + 3),
a = X(p.a) + 2.5,
b = X(p.b) - 2.5,
n = Math.max(1, Math.round((b - a) / 4.4));
let d = "";
for (let k = 0; k < n; k++) {
const x = n < 2 ? (a + b) / 2 : a + ((b - a) * k) / (n - 1),
l = 5 + R() * 7,
s = (R() - 0.4) * 5;
d +=
"M" +
twoDigits(x) +
" " +
(y0 - 1) +
"q" +
twoDigits(s * 0.1) +
" " +
twoDigits(-l * 0.6) +
" " +
twoDigits(s) +
" " +
twoDigits(-l);
}
return '<path data-i="' + i + '" d="' + d + '" fill="none" stroke="#7fe08a" stroke-width="1.1" stroke-linecap="round"/>';
}).join("");
return (
rootColours(key, y0, h) +
'<path d="' +
lines +
'" class="h-hair"/>' +
'<path d="M0 ' +
y0 +
"H" +
w +
'" stroke="#7fe08a" stroke-opacity=".35"/>' +
roots +
grass +
words
);
}
const dayTimes = L =>
threeTimes(...[L[0].a, (L[0].a + L[L.length - 1].b) / 2, L[L.length - 1].b].map(q => minuteClock(Math.round(q * 15))));
const stillCard = d => {
const r = bandDay(d);
if (!r.day.quarters) return "";
const w = cardGraphWidth(),
L = sittings(r, d);
if (!L.length) return "";
return healthCard(
"still",
"Time sitting",
hoursMinutesHtml(stillOf(r, d)),
"",
'<div class="h-in">' + graphSvg(w, CARD_PLOT.ruler, groundOf(L, w, CARD_PLOT.ruler, "hsc2")) + "</div>" + dayTimes(L)
);
};
const typicalSit = S => {
const V = S.map(p => (p.b - p.a) * 15).sort((a, b) => a - b);
return V[Math.floor(V.length / 2)];
};
addHealthPage("still", {
title: "Time sitting",
day(d) {
const r = bandDay(d),
w = pageGraphWidth(),
L = sittings(r, d),
S = L.filter(p => p.sat),
most = S.reduce((a, p) => (!a || p.b - p.a > a.b - a.a ? p : a), null),
usual = bandMean(daysBefore(d, 28), stillOf),
h = 290;
healthGlides.stillD = {
pick: x => {
const X = dayX(L, w),
i = L.findIndex(p => X(p.b) > x);
return i < 0 ? L.length - 1 : i;
},
head: i => {
const p = L[i];
return headOf(
minuteClock(p.a * 15) + " to " + minuteClock(p.b * 15),
hoursMinutesHtml((p.b - p.a) * 15),
"",
p.sat ? ["You were", "Sitting"] : ["You were", "Up"]
);
},
};
return {
label: "You sat for",
value: hoursMinutesHtml(stillOf(r, d)),
side: usual != null && ["Usual day", hoursMinutesHtml(usual)],
html: L.length
? '<div class="h-plot h-whole">' + glideBox("stillD", graphSvg(w, h, groundOf(L, w, h, "hsd"))) + dayTimes(L) + "</div>"
: "",
below: simpleRows([
most && [
"Longest without a break<i>" + minuteClock(most.a * 15) + " to " + minuteClock(most.b * 15) + "</i>",
hoursMinutesHtml((most.b - most.a) * 15),
],
S.length && ["Usually you got up after", hoursMinutesHtml(typicalSit(S))],
["Breaks from sitting<i>Counted from your steps</i>", String(L.filter(p => !p.sat).length)],
["Hours you moved<i>250 steps or more</i>", String(movedHours(r))],
]).replace("h-rows", "h-rows h-under"),
};
},
range(r) {
const long = r === "6M" || r === "Y",
V = (long ? monthPieces(r === "Y" ? 12 : 6) : rangePieces(r)).g.map(q => bandMean(q, stillOf)).filter(v => v != null),
a = Math.min(...V) * 0.8,
b = Math.max(...V);
return measureCells("still", r, {
of: stillOf,
show: v => hoursMinutesHtml(v),
label: "Average a day",
grows: true,
beside: ds => {
const m = bandMean(ds, movedHours);
return m == null ? null : ["Hours you moved", Math.round(m) + (ds.length > 1 ? smallUnit("a day") : "")];
},
cells: { W: 170, M: 60, "6M": 150, Y: 100 },
cell(ds, v, w, h, key) {
const deep = (h - 6) * (0.4 + 0.6 * between((v - a) / (b - a || 1), 0, 1)),
half = w * 0.26;
return (
rootColours(key, 2, h) +
'<path d="' +
rootsOf(w / 2, 2, half, deep, w * 0.44, h > 100 ? 7 : 5, 3 + (parseInt(key.replace(/\D+/g, "").slice(-2)) || 0)) +
'" fill="url(#' +
key +
')"/><path d="M' +
twoDigits(w / 2 - half) +
" 2H" +
twoDigits(w / 2 + half) +
'" stroke="#fff0a8" stroke-width="2.25" stroke-linecap="round"/>'
);
},
});
},
});
const ZONES = [
["Very easy", "#4a7bff"],
["Easy", "#27c4e8"],
["Medium", "#35d58a"],
["Hard", "#ffd84a"],
["Very hard", "#ff4d5a"],
];
const zoneTime = r => (r.day.zones ? r.day.zones.reduce((a, b) => a + b, 0) : null);
function heartLand(r, w, h, n, key, floors) {
const top = r.day.maxHeart || 196,
W = r.day.workouts || [],
B = r.day.heart.flatMap(b => [b, b, b, b, b]), // by the minute, and a workout knows every minute
low = 40,
y = v => h - ((v - low) / (top - low)) * h;
W.forEach(q =>
(q.heart || []).forEach((b, m) => {
if (q.at + m < B.length) B[Math.round(q.at + m)] = b;
})
);
let d = "";
for (let i = 0; i < n; i++) {
const L = B.slice(Math.floor((i / n) * 1440), Math.ceil(((i + 1) / n) * 1440)).filter(Boolean);
if (L.length) d += "M" + twoDigits(((i + 0.5) / n) * w) + " " + h + "V" + twoDigits(between(y(Math.max(...L)), 1, h - 2));
}
return {
y: i => y(top * (0.5 + i / 10)),
svg:
"<defs>" +
upDownColour(
key,
h,
[
[y(top * 0.44), "#7c8bd0", 0.8],
[h, "#4a5590", 0.22],
].concat(ZONES.map((q, i) => [y(top * (0.53 + i / 10)), q[1]]))
) +
"</defs>" +
(floors
? ZONES.map(
(q, i) => '<path d="M0 ' + twoDigits(y(top * (0.5 + i / 10))) + "H" + w + '" stroke="' + q[1] + '" stroke-opacity=".3"/>'
).join("")
: "") +
'<path d="' +
d +
'" stroke="url(#' +
key +
')" stroke-width="1.5" stroke-linecap="round"/>',
};
}
function zoneBand(V, w) {
const L = V.map((v, i) => [v, i]).filter(x => x[0]),
all = L.reduce((a, x) => a + x[0], 0) || 1,
gap = 3,
t = 12,
room = w - gap * (L.length - 1) - t * L.length;
let x = 0;
return graphSvg(
w,
t,
L.map(q => {
const long = t + (q[0] / all) * room,
s =
'<rect x="' +
twoDigits(x) +
'" width="' +
twoDigits(long) +
'" height="' +
t +
'" rx="' +
t / 2 +
'" fill="' +
ZONES[q[1]][1] +
'"/>';
x += long + gap;
return s;
}).join("")
);
}
const zoneWords = V =>
'<div class="h-st h-five">' +
ZONES.map((z, i) => '<div><span style="color:' + z[1] + '">' + z[0] + "</span><b>" + hoursMinutesHtml(V[i]) + "</b></div>").join("") +
"</div>";
const zoneRows = (V, top) =>
simpleRows(
ZONES.map((z, i) => [
'<span style="color:' +
z[1] +
'">' +
z[0] +
"</span>" +
(top ? "<i>" + Math.ceil(top * (0.5 + i / 10)) + " to " + (i === 4 ? top : Math.ceil(top * (0.6 + i / 10)) - 1) + " bpm</i>" : ""),
hoursMinutesHtml(V[i]),
]).reverse()
);
const zonesCard = d => {
const r = bandDay(d),
w = cardGraphWidth();
if (!r.day.zones || !r.day.heart) return "";
return healthCard(
"zones",
"Heart zones",
hoursMinutesHtml(zoneTime(r)),
"",
'<div class="h-in">' + graphSvg(w, CARD_PLOT.hours, heartLand(r, w, CARD_PLOT.hours, 118, "hzc").svg) + axisWords(DAY_WORDS) + "</div>"
);
};
const zoneMean = ds => ZONES.map((_, i) => bandMean(ds, r => r.day.zones && r.day.zones[i]) || 0);
addHealthPage("zones", {
title: "Heart zones",
day(d) {
const r = bandDay(d),
V = r.day.zones || [0, 0, 0, 0, 0],
top = r.day.maxHeart || 196,
w = pageGraphWidth(),
h = 340,
H = r.day.heart,
L = H && heartLand(r, w, h, 150, "hzf", true),
zoneAt = b => ZONES[Math.min(4, Math.floor((b / top) * 10 - 5 + 1e-9))];
if (H)
healthGlides.zonesD = {
xs: H.map((_, i) => (i + 0.5) / 288),
head: i => {
const q = zoneAt(H[i]);
return headOf(minuteClock(i * 5), H[i], "bpm", ["Zone", q ? '<span style="color:' + q[1] + '">' + q[0] + "</span>" : "Calm"]);
},
};
return {
label: "Heart at work",
value: hoursMinutesHtml(zoneTime(r) || 0),
html: !H
? ""
: '<div class="h-plot h-whole">' +
glideBox("zonesD", graphSvg(w, h, L.svg)) +
ZONES.map(
(q, i) =>
'<span class="h-floor" style="top:' +
twoDigits(L.y(i) - 22) +
"px;color:" +
q[1] +
'">' +
q[0] +
" <i>" +
Math.ceil(top * (0.5 + i / 10)) +
"+</i></span>"
).join("") +
axisWords(DAY_WORDS) +
"</div>",
below:
'<div class="h-zlist">' +
ZONES.map(
(q, i) =>
"<div" +
(V[i] ? "" : ' class="h-nil"') +
'><span style="color:' +
q[1] +
'">' +
q[0] +
"</span><b>" +
hoursMinutesHtml(V[i]) +
"</b></div>"
)
.reverse()
.join("") +
"</div>",
};
},
range(r) {
const M = measureRange("zones", r, {
of: zoneTime,
show: v => hoursMinutesHtml(v),
label: "Average a day",
from: 0,
mark: false,
grid: false,
edge: true,
grows: true,
h: 260,
draw(P, F) {
const Z = ZONES.map((_, k) =>
calmed(
P.map(p => bandMean(p.ds, x => x.day.zones && x.day.zones[k]) || 0),
r === "W" ? 0 : r === "M" ? 1 : 2
)
),
S = P.map((_, i) => Z.reduce((a, z) => a + z[i], 0)),
most = Math.max(1, ...S) * 1.04;
return layeredStreams(
Z,
ZONES.map(z => z[1]),
P,
F,
v => F.h - 2 - (v / most) * (F.h - 6),
0.42
);
},
});
const V = zoneMean(rangePieces(r).g.flat());
M.below = zoneRows(V) + M.below;
return M;
},
});
const loadWeek = d => {
const L = daysBefore(shiftDay(d, 1), 7)
.map(x => bandValue(x, dayEffort))
.filter(v => v != null);
return L.length < 4 ? null : meanOf(L) * 7;
};
const loadUsual = d => {
const L = daysBefore(shiftDay(d, 1), 28)
.map(x => bandValue(x, dayEffort))
.filter(v => v != null);
return L.length < 14 ? null : meanOf(L) * 7;
};
const againstWeek = (a, b) => Math.round((a / b - 1) * 100);
const signed = v => (v > 0 ? "+" : "") + v;
const TOO_FAR = 30; // so many percent over or under his usual week is a bank
const balanceOf = (d, week, usual) => {
const a = (week || loadWeek)(d),
b = (usual || loadUsual)(d);
return a == null || !b ? null : (a / b - 1) * 100;
};
const balanceWord = v => (v > TOO_FAR ? "Too much" : v < -TOO_FAR ? "Too little" : "Steady");
function balanceStream(L, w, h, key) {
const c = h / 2,
bank = h * 0.18,
y = v => c - between((v / TOO_FAR) * bank, -c + 14, c - 14),
now = L[L.length - 1].v,
big = h > 230,
n = 13;
let land = "";
for (const s of [-1, 1])
for (let k = 0; k < n; k++) {
const f = k / (n - 1),
P = [...Array(13)].map((_, i) => {
const q = i * 2.25;
return [
(i / 12) * w,
c +
s *
(bank +
(f * f * 23 + k * 1.9 + f * (Math.sin(q * 0.52 + k * 0.16 + s * 2) * 6 + Math.sin(q * 0.21 - k * 0.1) * 5)) * (h / 190)),
];
});
land +=
'<path d="' +
(k ? smoothRun(P) : "M0 " + twoDigits(c + s * bank) + "H" + w) +
'" stroke-width="' +
(k ? 0.9 : 1.5) +
'" opacity="' +
twoDigits(k ? 0.85 - 0.62 * f : 1) +
'"/>';
}
const over = s => (s < 0 ? now > TOO_FAR : now < -TOO_FAR), // the stream ends in that bank: the word makes room for it on the card
wordY = s => c + s * (bank + (big ? 30 : over(s) ? 46 : 23)),
word = (s, t, on) =>
'<text x="' + w + '" y="' + twoDigits(wordY(s) + 4.5) + '" class="h-tx h-bank' + (on ? " on" : "") + '">' + t + "</text>",
hole = s => '<ellipse cx="' + (w - 30) + '" cy="' + twoDigits(wordY(s)) + '" rx="74" ry="22" fill="url(#' + key + 'h)"/>';
let water = "";
for (let k = -8; k <= 8; k++) {
const u = k / 8;
water +=
'<path d="' +
smoothRun(
L.map((p, i) => {
const t = (i / Math.max(1, L.length - 1)) * 27;
return [p.x, y(p.v) + (h / 190) * (15 * (1 - t / 27) + 3.2) * (u * 0.9 + (1 - u * u) * 0.55 * Math.sin(t * 0.55 + u * 2.6))];
})
) +
'" stroke-width="' +
(k ? 1 : 2) +
'" opacity="' +
twoDigits(k ? 0.76 - 0.3 * Math.abs(u) : 1) +
'"/>';
}
const across = (id, stops) =>
'<linearGradient id="' +
key +
id +
'" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="' +
w +
'" y2="0">' +
stops.map(q => '<stop offset="' + q[0] + '" stop-color="' + q[1] + '" stop-opacity="' + q[2] + '"/>').join("") +
"</linearGradient>";
return (
"<defs>" +
across("l", [
[0, "#7f8bd0", 0],
[0.14, "#7f8bd0", 1],
[0.86, "#7f8bd0", 1],
[1, "#7f8bd0", 0.25],
]) +
across("w", [
[0, "#3557ff", 0.05],
[0.12, "#3557ff", 0.6],
[0.55, "#4fa3ff", 1],
[1, "#e4faff", 1],
]) +
'<radialGradient id="' +
key +
'h"><stop offset=".62"/><stop offset="1" stop-opacity="0"/></radialGradient><mask id="' +
key +
'm" maskUnits="userSpaceOnUse" x="0" y="0" width="' +
w +
'" height="' +
h +
'"><rect width="' +
w +
'" height="' +
h +
'" fill="#fff"/>' +
hole(-1) +
hole(1) +
'</mask></defs><g fill="none" stroke="url(#' +
key +
'l)" mask="url(#' +
key +
'm)">' +
land +
'</g><g fill="none" stroke="url(#' +
key +
'w)" stroke-linecap="round">' +
water +
"</g>" +
word(-1, "Too much", now > TOO_FAR) +
word(1, "Too little", now < -TOO_FAR)
);
}
function balanceWeeks(d, w) {
const ds = daysBefore(shiftDay(d, 1), 28).filter(x => balanceOf(x) != null),
V = calmed(
ds.map(x => balanceOf(x)),
1
);
return { ds, L: V.map((v, i) => ({ x: ds.length < 2 ? w : (i / (ds.length - 1)) * w, v })) };
}
const dayOfYear = d => (d === TODAY ? "Today" : dateOf(d).getDate() + " " + MONTHS_SHORT[dateOf(d).getMonth()]);
const balanceTimes = ds => threeTimes(...[ds[0], ds[Math.floor((ds.length - 1) / 2)], ds[ds.length - 1]].map(dayOfYear));
const balanceCard = d => {
const v = balanceOf(d);
if (v == null) return "";
const w = cardGraphWidth(),
B = balanceWeeks(d, w);
if (B.L.length < 2) return "";
return healthCard(
"load",
"Training balance",
balanceWord(v),
"",
'<div class="h-in">' + graphSvg(w, CARD_PLOT.ruler, balanceStream(B.L, w, CARD_PLOT.ruler, "hsb")) + "</div>" + balanceTimes(B.ds)
);
};
addHealthPage("load", {
title: "Training balance",
day(d) {
const v = balanceOf(d),
a = loadWeek(d),
b = loadUsual(d),
w = pageGraphWidth(),
B = balanceWeeks(d, w),
points = x => Math.round(x) + smallUnit("points");
if (v == null || B.L.length < 2) return { label: "Training balance", value: "Not yet", html: "" };
const against = x => ["Against your usual week", signed(Math.round(x)) + smallUnit("%")];
healthGlides.loadD = {
xs: B.L.map(p => p.x / w),
head: i => headOf(dayName(B.ds[i]), balanceWord(balanceOf(B.ds[i])), "", against(balanceOf(B.ds[i]))),
};
return {
label: "Last 7 days",
value: balanceWord(v),
side: against(v),
html:
'<div class="h-plot h-whole">' +
glideBox("loadD", graphSvg(w, 280, balanceStream(B.L, w, 280, "hpb"))) +
balanceTimes(B.ds) +
"</div>",
below: simpleRows([
["Last 7 days", points(a)],
["Your usual week", points(b)],
[dayName(d), points(bandValue(d, dayEffort) || 0)],
]).replace("h-rows", "h-rows h-under"),
};
},
range(r) {
const once = f => {
const M = {};
return d => (d in M ? M[d] : (M[d] = f(d)));
},
now = once(loadWeek),
usual = once(loadUsual),
of = once(d => balanceOf(d, now, usual));
return measureRange("load", r, {
of: (x, d) => of(d),
show: v => signed(Math.round(v)) + smallUnit("%"),
label: "Against your usual",
beside: ds => {
const v = bandMean(ds, (x, d) => of(d));
return v == null ? null : ["Your training", balanceWord(v)];
},
h: 280,
mark: false,
grid: false,
edge: true,
draw(P, F) {
const V = calmed(
P.map(p => p.v),
r === "W" ? 0 : 1
);
return balanceStream(
P.map((p, i) => ({ x: p.x, v: V[i] })),
F.w,
F.h,
F.key
);
},
});
},
});
const vo2Of = r => r.day.vo2;
const LAND = [
[0, [98, 88, 70]],
[0.35, [232, 214, 160]],
[0.7, [120, 214, 170]],
[1, [60, 220, 220]],
];
const VO2_LEVELS = {
Male: [
[41.7, 45.4, 51.1, 55.4],
[40.5, 44, 48.3, 54],
[38.5, 42.4, 46.4, 52.5],
[35.6, 39.2, 43.4, 48.9],
[32.3, 35.5, 39.5, 45.7],
[29.4, 32.3, 36.7, 42.1],
],
Female: [
[36.1, 39.5, 43.9, 49.6],
[34.4, 37.8, 42.4, 47.4],
[33, 36.3, 39.7, 45.3],
[30.1, 33, 36.7, 41.1],
[27.5, 30, 33, 37.8],
[25.9, 28.1, 30.9, 36.7],
],
};
const VO2_WORDS = ["Fair", "Good", "Excellent", "Superior"];
function vo2Table() {
const b = homeSettings().body,
born = b.bd ? new Date(b.bd) : null;
if (!born || isNaN(born) || !VO2_LEVELS[b.sex]) return null;
const age = (dateOf(TODAY) - born) / 31557600000;
return { L: VO2_LEVELS[b.sex][between(Math.floor(age / 10) - 2, 0, 5)], young: age < 20 };
}
const vo2Word = (v, L) => {
const n = L.filter(q => v >= q).length;
return n ? VO2_WORDS[n - 1] : "Low";
};
function mountainPlan(v, w, h) {
const T = vo2Table(),
foot = (T ? Math.min(T.L[0], v) : v - 8) - 10,
top = T ? Math.max(T.L[3] + 0.6, v + 2.4) : v + 6,
L = T ? T.L : [0, 1, 2].map(k => Math.floor(top / 5) * 5 - 5 * (2 - k)), // without a table: plain numbers
low = h * 0.88; // under it is only the front of the foot
return { T, L, foot, low, w, h, r: w * 0.355, x: w * 0.41, y: q => low - ((q - foot) / (top - foot)) * (low - 12) };
}
function mountainRings(v, M, fine = 40) {
const O = [],
n = Math.ceil(v) - Math.ceil(M.foot);
for (let k = 0; k < n * 3; k++) {
const q = Math.ceil(M.foot) + k / 3 - 1;
if (q < M.foot || q > v - 0.12) continue;
const f = (v - q) / (v - M.foot), // 1 at the foot, 0 at the top
P = [];
for (let i = 0; i < fine; i++) {
const a = (i / fine) * 2 * Math.PI,
ridge = Math.pow(0.5 + 0.5 * Math.cos(1.5 * (a - 0.5) + 0.5 * Math.sin(a)), 2), // two long arms run down to the plain
bump = 0.8 + (0.12 + 0.34 * f) * ridge + 0.05 * f * Math.sin(5 * a + 1.4 * f) + 0.03 * Math.sin(8 * a - 2 * f),
r = M.r * (0.42 * f + 0.58 * Math.pow(f, 1.9)) * bump;
P.push([Math.cos(a) * r - M.r * 0.1 * f * (1 - f), Math.sin(a) * r]);
}
O.push({ P, q, whole: k % 3 === 0, five: k % 3 === 0 && Math.round(q) % 5 === 0, colour: mixColour(LAND, 1 - f) });
}
return O;
}
const MOUNTAIN_FLAT = 0.34; // how much of its depth is seen: he looks at it from a little above
const ringPoints = (R, M, spin, up) => {
const ss = Math.sin(spin),
cs = Math.cos(spin),
y = M.low - (M.low - M.y(R.q)) * up;
return R.P.map(p => [M.x + p[0] * cs - p[1] * ss, y + (p[0] * ss + p[1] * cs) * MOUNTAIN_FLAT]);
};
const darkOf = c => "rgb(" + c.match(/\d+/g).map((v, i) => Math.round(v * 0.2 + [20, 22, 23][i] * 0.8)) + ")";
const levelLines = M => '<path class="h-hair" d="' + M.L.map(q => "M0 " + twoDigits(M.y(q)) + "H" + M.w).join("") + '"/>';
const levelWords = (M, v) =>
'<div class="h-levels">' +
M.L.map((q, i) => {
const here = M.T && v >= q && !(v >= M.L[i + 1]);
return '<span style="top:' + twoDigits(M.y(q)) + 'px"' + (here ? ' class="on"' : "") + ">" + (M.T ? VO2_WORDS[i] : q) + "</span>";
}).join("") +
"</div>";
const mountain = (v, M) =>
mountainRings(v, M, 24) // the card is small: fewer points, the same shape
.map(R => {
let d = "";
aroundPoints(ringPoints(R, M, 0, 1), (c, V) => (d += c + V.map(q => Math.round(q * 10) / 10).join(" ")));
return (
'<path d="' +
d +
'Z" fill="' +
darkOf(R.colour) +
'" stroke="' +
R.colour +
'" stroke-width="' +
(R.whole ? (R.five ? 1.75 : 1.1) : 0.6) +
'"' +
(R.whole ? "" : ' stroke-opacity=".28"') +
"/>"
);
})
.join("");
function aroundPoints(P, go) {
const n = P.length;
go("M", P[0]);
for (let i = 0; i < n; i++) {
const a = P[(i + n - 1) % n],
b = P[i],
e = P[(i + 1) % n],
g = P[(i + 2) % n];
go("C", [b[0] + (e[0] - a[0]) / 6, b[1] + (e[1] - a[1]) / 6, e[0] - (g[0] - b[0]) / 6, e[1] - (g[1] - b[1]) / 6, e[0], e[1]]);
}
}
HEALTH_LIVE["h-turn"] = box => {
const v = +box.dataset.v,
was = +box.dataset.was,
w = +box.dataset.w,
h = +box.dataset.h,
sharp = Math.min(3, devicePixelRatio || 1),
cv = document.createElement("canvas"),
X = cv.getContext("2d"),
M = mountainPlan(v, w, h),
L = mountainRings(v, M),
S = { spin: 0, vs: 0, up: 1 },
room = 40, // under it, for the front of the foot
side = 16; // and beside it, up to the edge of the page
cv.width = (w + side * 2) * sharp;
cv.height = (h + room) * sharp;
cv.style.cssText = "left:" + -side + "px;width:" + (w + side * 2) + "px;height:" + (h + room) + "px";
L.forEach(q => (q.solid = darkOf(q.colour)));
const old = was ? L.reduce((a, q) => (Math.abs(q.q - was) < Math.abs(a.q - was) ? q : a)) : null;
function draw() {
X.setTransform(sharp, 0, 0, sharp, side * sharp, 0);
X.clearRect(-side, 0, w + side * 2, h + room);
X.lineJoin = "round";
L.forEach(q => {
X.beginPath();
aroundPoints(ringPoints(q, M, S.spin, S.up), (c, V) =>
c === "M" ? X.moveTo(V[0], V[1]) : X.bezierCurveTo(V[0], V[1], V[2], V[3], V[4], V[5])
);
X.closePath();
X.globalAlpha = 1;
X.fillStyle = q.solid;
X.fill();
X.globalAlpha = q === old ? 1 : q.whole ? 1 : 0.28;
X.strokeStyle = q === old ? "#fff" : q.colour;
X.lineWidth = q === old ? 2 : q.whole ? (q.five ? 1.75 : 1.1) : 0.6;
X.stroke();
});
X.globalAlpha = 1;
}
let running = false,
last = 0,
P = null,
grow = 0; // when it began to grow
function run() {
if (running) return;
running = true;
last = performance.now();
requestAnimationFrame(step);
}
function step(now) {
if (!box.isConnected) return (running = false);
const dt = between((now - last) / 1000, 0.001, 0.032);
last = now;
if (grow) {
const f = between((now - grow) / 1000, 0, 1);
S.up = 1 - Math.pow(1 - f, 3.2);
S.spin = -1.1 * Math.pow(1 - f, 3);
if (f === 1) grow = 0;
}
if (P) {
const d = S.to - S.spin;
S.vs = d * 14;
S.spin += d * Math.min(1, dt * 24);
} else if (S.vs) {
S.spin += S.vs * dt;
S.vs *= Math.exp(-2.2 * dt); // it runs out softly
if (Math.abs(S.vs) < 0.02) S.vs = 0;
}
draw();
if (!grow && !S.vs && !P) return (running = false);
if (!grow && P && Math.abs(S.to - S.spin) < 0.002) return (running = false); // a finger that rests holds it still
requestAnimationFrame(step);
}
box.prepend(cv);
$(".h-g", box).remove();
if (!wantsNoMotion() && !document.documentElement.classList.contains("n4calm") && Date.now() - ($("#page").__slideAt || 0) < 600) {
S.up = 0.02;
draw();
setTimeout(() => {
grow = performance.now();
run();
}, 180);
} else draw();
box.addEventListener("pointerdown", e => {
if (e.button > 0 || P) return;
try {
box.setPointerCapture(e.pointerId);
} catch (_) {}
grow = 0;
S.up = 1;
P = { id: e.pointerId, x: e.clientX, spin: S.spin };
S.to = S.spin;
run();
});
box.addEventListener("pointermove", e => {
if (!P || e.pointerId !== P.id) return;
S.to = P.spin - ((e.clientX - P.x) / w) * 4.4;
run();
});
const up = e => {
if (!P || e.pointerId !== P.id) return;
P = null;
run();
};
box.addEventListener("pointerup", up);
box.addEventListener("pointercancel", up);
};
let cardMountain = ["", ""]; // the last one drawn for the card: his number changes about once a week
const vo2Card = d => {
const D = bandDay(d).day;
if (D.vo2 == null) return "";
const w = cardGraphWidth(),
h = 226,
M = mountainPlan(D.vo2, w, h),
key = [D.vo2, w, M.L].join();
if (cardMountain[0] !== key) cardMountain = [key, mountain(D.vo2, M)];
return healthCard(
"vo2",
"Fitness",
D.vo2.toFixed(1),
"VO2 max",
'<div class="h-in">' + graphSvg(w, h + 16, levelLines(M) + cardMountain[1]) + levelWords(M, D.vo2) + "</div>"
);
};
addHealthPage("vo2", {
title: "Fitness",
day(d) {
const D = bandDay(d).day,
w = pageGraphWidth(),
h = 300,
v = D.vo2,
M = mountainPlan(v, w, h),
was = bandValue(shiftDay(d, -365), vo2Of),
T = M.T,
body = homeSettings().body,
next = T ? T.L.findIndex(q => q > v) : -1,
show = was != null && was < v - 0.3 && was > M.foot + 1; // only when the mountain has grown
return {
label: "VO2 max",
value: v.toFixed(1),
side: T ? [T.young ? "For age 20 to 29" : "For your age", vo2Word(v, T.L)] : D.fitAge != null ? ["As fit as at age", D.fitAge] : null,
html:
'<div class="h-plot h-whole"><div class="h-peak">' +
graphSvg(w, h, levelLines(M)) +
levelWords(M, v) +
'<div class="h-turn" style="height:' +
h +
'px" data-w="' +
w +
'" data-h="' +
h +
'" data-v="' +
v +
'" data-was="' +
(show ? was : "") +
'">' +
graphSvg(w, h, mountain(v, M)) +
"</div></div></div>" +
(show ? '<p class="h-white"><i></i>A year ago ' + was.toFixed(1) + "</p>" : ""),
below:
'<p class="h-say">How much oxygen your body can use when you go all out. A higher top means a fitter heart and lungs.</p>' +
(T
? ""
: '<div class="n4-list h-rows"><button class="n4-li h-li" data-a="n4go" data-k="n4body"><div class="n4-m"><b>Your level</b></div><em class="h-word">Add ' +
[!body.bd && "birthday", !VO2_LEVELS[body.sex] && "sex"].filter(Boolean).join(" and ") +
"</em>" +
ROW_ARROW +
"</button></div>") +
simpleRows(
[
next >= 0 && ["To " + VO2_WORDS[next], (M.L[next] - v).toFixed(1) + smallUnit("more")],
T && D.fitAge != null && ["As fit as at age", D.fitAge],
].concat(
[30, 90, 180, 365].map(k => {
const q = bandValue(shiftDay(d, -k), vo2Of);
return q == null
? null
: [{ 30: "A month before", 90: "3 months before", 180: "6 months before", 365: "A year before" }[k], q.toFixed(1)];
})
)
),
};
},
range(r) {
return measureRange("vo2", r, {
of: vo2Of,
show: v => v.toFixed(1),
markText: v => v.toFixed(1).replace(".0", ""),
edge: true,
calm: true,
pad: [2.4, 0.4],
draw: (P, F) => {
const L = P.map(p => [p.x, p.y]),
n = 15;
return [...Array(n)]
.map((_, i) => {
const k = n - 1 - i,
drop = k * 5 + k * k * 0.55,
flat = Math.max(0.3, 1 - k * 0.05),
mid = meanOf(L.map(p => p[1]));
return strokePath(
smoothLine(L.map(p => [p[0], mid + (p[1] - mid) * flat + drop])),
mixColour(LAND, 1 - k / n),
'opacity="' + twoDigits(k ? 0.62 * (1 - k / n) : 1) + '"' + (k ? ' style="stroke-width:1.1"' : "")
);
})
.join("");
},
});
},
});
const FLOWS = {
hrv: ["HRV", "#7df0c8", v => Math.round(v) + smallUnit("ms")],
rest: ["Resting heart", "#ff6478", v => beats(v)],
sleep: ["Last night", "#7d8bff", v => hoursMinutesHtml(v)],
sleep3: ["Last 3 nights", "#56c5ff", v => hoursMinutesHtml(v)],
load: ["Training, 7 days", "#ffd35c", v => Math.round(v) + smallUnit("points")],
stress: ["Stress yesterday", "#c58bff", v => String(Math.round(v))],
};
const FLOW_SHORT = { hrv: "HRV", rest: "Resting heart", sleep: "The night", sleep3: "3 nights", load: "Training", stress: "Stress" };
const plainWords = t => t.replace(/<[^>]+>/g, "").replace(/(\d)([a-z]{2,})/, "$1 $2");
function flowGraph(S, w, h, key) {
const L = S.parts,
total = L.reduce((a, x) => a + x.p * x.part.w, 0),
full = h * 0.5, // how thick all streams are together
row = h / L.length,
x0 = w * 0.37,
x1 = w * 0.84;
let y = (h - full) / 2;
return (
L.map((x, i) => {
const t = Math.max(1.5, ((x.p * x.part.w) / total) * full),
from = row * (i + 0.5),
a = from - t / 2,
b = from + t / 2,
c = y,
e = y + t - 1.2,
col = FLOWS[x.part.id][1],
k = key + i;
y += t;
return (
'<linearGradient id="' +
k +
'" gradientUnits="userSpaceOnUse" x1="' +
twoDigits(x0) +
'" y1="0" x2="' +
w +
'" y2="0"><stop offset="0" stop-color="' +
col +
'" stop-opacity="0"/><stop offset=".3" stop-color="' +
col +
'" stop-opacity=".55"/><stop offset=".72" stop-color="' +
col +
'" stop-opacity=".95"/><stop offset="1" stop-color="' +
col +
'" stop-opacity=".95"/></linearGradient><path fill="url(#' +
k +
')" d="M' +
[x0, a].map(twoDigits).join(" ") +
"C" +
[x0 + (x1 - x0) * 0.6, a, x0 + (x1 - x0) * 0.4, c, x1, c].map(twoDigits).join(" ") +
"H" +
w +
"V" +
twoDigits(e) +
"H" +
twoDigits(x1) +
"C" +
[x0 + (x1 - x0) * 0.4, e, x0 + (x1 - x0) * 0.6, b, x0, b].map(twoDigits).join(" ") +
'Z"/>'
);
}).join("") +
L.map(
(x, i) =>
'<text class="h-tl" x="0" y="' +
twoDigits(row * (i + 0.5) - 2) +
'">' +
FLOWS[x.part.id][0] +
'</text><text class="h-tl h-ts" x="0" y="' +
twoDigits(row * (i + 0.5) + 16) +
'">' +
plainWords(FLOWS[x.part.id][2](x.v)) +
"</text>"
).join("")
);
}
const readyShare = id => (r, d) => {
const S = readiness(d);
if (!S) return null;
const x = S.parts.find(q => q.part.id === id);
return x ? (x.p * x.part.w) / S.parts.reduce((a, q) => a + q.part.w, 0) : 0;
};
const riverGraph = (P, F) =>
layeredStreams(
READY_PARTS.map(p =>
calmed(
P.map(q => bandMean(q.ds, readyShare(p.id)) || 0),
F.r === "W" ? 0 : 1
)
).reverse(),
READY_PARTS.map(p => FLOWS[p.id][1]).reverse(),
P,
F,
F.y
);
function usualHills(L, w, key) {
const row = 66,
x0 = w * 0.36,
span = w - x0,
h = row * L.length;
return graphSvg(
w,
h,
L.map((q, i) => {
const [name, colour, text, v, before] = q,
mid = meanOf(before),
sd = Math.sqrt(meanOf(before.map(b => (b - mid) * (b - mid)))) || 1,
z = before.map(b => (b - mid) / sd),
N = 48,
far = 3.1,
high = f => z.reduce((a, b) => a + Math.exp(-Math.pow((f - b) / 0.55, 2) / 2), 0),
H = [...Array(N + 1)].map((_, k) => high(-far + (2 * far * k) / N)),
most = Math.max(...H),
base = row * (i + 1) - 14,
X = f => x0 + ((f + far) / (2 * far)) * span,
y = c => base - (c / most) * (row - 26),
P = H.map((c, k) => [X(-far + (2 * far * k) / N), y(c)]),
at = between((v - mid) / sd, -far + 0.15, far - 0.15),
k = key + i,
x = twoDigits(X(at));
return (
'<linearGradient id="' +
k +
'" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="' +
(base - row + 26) +
'" y2="' +
base +
'"><stop offset="0" stop-color="' +
colour +
'" stop-opacity=".5"/><stop offset="1" stop-color="' +
colour +
'" stop-opacity="0"/></linearGradient><linearGradient id="' +
k +
'l" gradientUnits="userSpaceOnUse" y1="0" y2="0" x1="' +
twoDigits(x0) +
'" x2="' +
w +
'">' +
[0, 0.2, 0.5, 0.8, 1]
.map((f, j) => '<stop offset="' + f + '" stop-color="' + colour + '" stop-opacity="' + [0, 0.35, 0.8, 0.35, 0][j] + '"/>')
.join("") +
'</linearGradient><path d="' +
smoothLine(P) +
"L" +
w +
" " +
base +
"L" +
twoDigits(x0) +
" " +
base +
'Z" fill="url(#' +
k +
')"/>' +
strokePath(smoothLine(P), "url(#" + k + "l)", 'style="stroke-width:1.5"') +
'<path d="M' +
x +
" " +
twoDigits(base) +
"V" +
twoDigits(Math.min(base - 12, y(high(at)) - 5)) +
'" stroke="' +
mixColour(
[
[0, hexParts(colour)],
[1, [255, 255, 255]],
],
0.45
) +
'" stroke-width="3" stroke-linecap="round"/><text class="h-tl" x="0" y="' +
(base - 22) +
'">' +
name +
'</text><text class="h-tl h-ts" x="0" y="' +
(base - 4) +
'">' +
text +
"</text>"
);
}).join("")
);
}
const hexParts = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const readyScore = (r, d) => {
const s = readiness(d);
return s ? s.score : null;
};
addHealthPage("ready", {
title: "Recovery",
day(d) {
const S = readiness(d),
w = pageGraphWidth(),
R = bandDay(d);
if (!S) return { label: dayName(d), value: "Not yet", html: "", below: "" };
const usual = (name, colour, of, f) => {
const v = bandValue(d, of),
L = daysBefore(d, 28)
.map(x => bandValue(x, of))
.filter(x => x != null);
return v == null || L.length < 7 ? null : [name, colour, plainWords(f(v)), v, L];
},
hills = [
usual("HRV", FLOWS.hrv[1], hrvOf, v => Math.round(v) + smallUnit("ms")),
usual("Resting heart", FLOWS.rest[1], restOf, beats),
usual("Asleep", FLOWS.sleep[1], hoursAsleep, hoursMinutesHtml),
usual("Breathing", "#a9e6d2", breathOf, v => v.toFixed(1) + " a minute"),
usual("Blood oxygen", "#4cc3ff", oxOf, v => Math.round(v) + "%"),
usual("Skin", "#ff9a6b", tempOf, v => heatText(v) + "°C"),
].filter(Boolean);
return {
label: "Recovery",
value: String(S.score),
html: '<div class="h-plot h-whole">' + graphSvg(w, 66 * S.parts.length, flowGraph(S, w, 66 * S.parts.length, "hfl")) + "</div>",
below: hills.length
? '<div class="h-usuals"><div class="h-duo"><b>Last night</b><span>Less<i></i>Usual<i></i>More</span></div>' +
usualHills(hills, w, "huh") +
"</div>"
: "",
};
},
range: r => {
const M = measureRange("ready", r, {
of: readyScore,
show: v => String(Math.round(v)),
from: 0,
to: 100,
edge: true,
calm: true,
months: "Y",
h: 270,
draw: riverGraph,
}),
days = rangePieces(r).g.flat();
M.below =
'<div class="h-sides h-kinds h-six">' +
READY_PARTS.filter(p => bandMean(days, readyShare(p.id)))
.map(p => '<span style="color:' + FLOWS[p.id][1] + '">' + FLOW_SHORT[p.id] + "</span>")
.join("") +
"</div>" +
M.below;
return M;
},
});
const STRAIN_PARTS = [
["workouts", "Workout"],
["heart", "Heart, rest of day"],
["steps", "Steps"],
["stress", "Stress"],
];
function strainShares(r) {
const P = effortParts(r),
all = strainOf(r),
sum = STRAIN_PARTS.reduce((a, p) => a + P[p[0]], 0) || 1,
exact = STRAIN_PARTS.map(p => (P[p[0]] / sum) * all),
S = exact.map(Math.floor);
exact
.map((v, i) => [v - S[i], i])
.sort((a, b) => b[0] - a[0])
.slice(0, all - S.reduce((a, v) => a + v, 0))
.forEach(x => S[x[1]]++);
return S;
}
function strainGrows(r) {
const D = r.day,
W = D.workouts || [],
top = D.maxHeart || 196,
P = effortParts(r),
all = dayEffort(r),
lifts = W.filter(w => w.kind === "Strength"),
liftMin = lifts.reduce((a, w) => a + w.min, 0),
lifting = P.workouts - W.reduce((a, w) => a + zoneEffort(w.zones), 0),
H = D.heart,
Q = D.quarters || (D.hours || []).flatMap(v => [v / 4, v / 4, v / 4, v / 4]),
S = stressEfforts(r),
weight = b => (b < top * 0.5 ? 0 : ZONE_WEIGHT[Math.min(4, Math.floor((b / top) * 10 - 5 + 1e-9))]),
clock = new Date(),
now = H ? H.length : r.date === TODAY ? Math.ceil((clock.getHours() * 60 + clock.getMinutes()) / 5) : 288;
const own = {};
if (!lifts.length)
setsDone(r).forEach(x => {
const t = new Date(x.ts || r.date + "T12:00"),
i = Math.min(now - 1, Math.floor((t.getHours() * 60 + t.getMinutes()) / 5));
own[i] = (own[i] || 0) + setEffort(x);
});
let sum = 0;
const L = [...Array(Math.min(288, now))].map((_, i) => {
const w = W.find(x => (i + 1) * 5 > x.at && i * 5 < x.at + x.min);
if (w) {
const from = Math.max(w.at, i * 5),
min = Math.min(w.at + w.min, i * 5 + 5) - from;
sum += w.heart
? w.heart.slice(Math.round(from - w.at), Math.round(from - w.at + min)).reduce((a, b) => a + weight(b), 0)
: (zoneEffort(w.zones) * min) / w.min;
if (w.kind === "Strength") sum += (lifting * min) / liftMin;
} else if (H) sum += weight(H[i]) * 5;
sum += (own[i] || 0) + (((Q[Math.floor(i / 3)] || 0) / 1000) * 1.3) / 3 + (S[Math.floor(i / 6)] || 0) / 6;
return sum;
});
return L.map(v => strainScale(sum ? (v / sum) * all : 0)); // it ends exactly on the number of the day
}
function strainClimb(r, level, w, h) {
const V = strainGrows(r),
all = strainOf(r),
most = Math.max(100, all + 4),
y = v => h - (v / most) * (h - 10),
n = 120,
top = level == null ? 1e9 : level;
let under = "",
over = "";
for (let i = 0; i < n; i++) {
const at = Math.round((i / n) * 288),
v = V[at],
x = twoDigits(((i + 0.5) / n) * w);
if (v == null) break;
if (v < 0.6) continue;
under += "M" + x + " " + h + "V" + twoDigits(y(Math.min(v, top)));
if (v > top + 0.5) over += "M" + x + " " + twoDigits(y(top) - 1) + "V" + twoDigits(y(v));
}
const yl = level == null ? 0 : y(level);
return (
graphSvg(
w,
h,
"<defs>" +
upDownColour("hslin", h, [
[y(most), "#f6b93b"],
[y(43), "#e8a531", 0.8],
[h, "#7a5a1c", 0.25],
]) +
'<linearGradient id="hslev" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/></linearGradient></defs>' +
'<path class="h-hair" d="M0 ' +
(h - 0.5) +
"H" +
w +
'"/><g stroke-width="1.5" stroke-linecap="round"><path d="' +
under +
'" stroke="url(#hslin)"/><path d="' +
over +
'" stroke="#ff5a4d"/></g>' +
(level == null ? "" : '<rect y="' + twoDigits(yl - 0.6) + '" width="' + w + '" height="1.2" fill="url(#hslev)"/>')
) +
(level == null
? ""
: '<span class="h-level" style="top:' +
twoDigits(yl - 25) +
'px">' +
(r.date === TODAY ? "Today's level" : "Level") +
" <b>" +
level +
"</b></span>")
);
}
const strainDay = r => strainOf(r);
addHealthPage("strain", {
title: "Strain",
day(d) {
const r = bandDay(d),
S = strainShares(r),
all = strainOf(r),
level = strainLevel(d),
w = pageGraphWidth(),
V = strainGrows(r);
healthGlides.strainD = {
xs: V.map((_, i) => (i + 0.5) / 288),
head: i => headOf(minuteClock(i * 5), String(Math.round(V[i])), "", level == null ? null : ["Level", level]),
};
return {
label: "Strain",
value: String(all),
side:
level == null
? null
: all > level
? ["Over by", '<span class="h-over">' + (all - level) + "</span>"]
: [d === TODAY ? "Left today" : "Under by", String(level - all)],
html: '<div class="h-plot h-whole">' + glideBox("strainD", strainClimb(r, level, w, 330)) + axisWords(DAY_WORDS) + "</div>",
below:
'<div class="h-gave">' + STRAIN_PARTS.map((p, i) => "<div><b>" + S[i] + "</b><span>" + p[1] + "</span></div>").join("") + "</div>",
};
},
range(r) {
const T = dateOf(TODAY),
w = pageGraphWidth() - 44,
days = rangePieces(r).g.flat(),
R =
r === "W"
? [{ ds: days, name: "" }]
: r === "M"
? healthWeeks().map((q, i) => ({ ds: q, name: "Week " + (i + 1) }))
: [...Array(r === "Y" ? 12 : 6)].map((_, i, L) => {
const m = new Date(T.getFullYear(), T.getMonth() - L.length + 1 + i, 1, 12);
return {
ds: [...Array(new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate())].map((_, j) => shiftDay(dstr(m), j)),
name: MONTHS_SHORT[m.getMonth()],
};
}),
step = r === "W" ? 0 : r === "M" ? 58 : r === "6M" ? 44 : 27,
tall = r === "W" ? 220 : r === "Y" ? 62 : 84,
h = tall + step * (R.length - 1) + 8,
most = r === "W" || r === "M" ? 7 : 31,
top = r === "W" ? Math.max(100, ...days.map(d => (d <= TODAY && bandValue(d, strainDay)) || 0)) : 100,
key = "strain" + r,
flat = [],
calm = r === "Y" ? 2 : r === "6M" ? 1 : 0,
ridge = (q, i) => {
const base = tall + step * i + 4,
half = w / most / 2,
P = [[0, base]];
q.ds.forEach((d, j) => {
const v = d <= TODAY ? bandValue(d, strainDay) : null;
if (v == null) return;
const x = ((j + 0.5) / most) * w;
flat.push({ d, v, x, base, y: base - 4 - (v / top) * (tall - 10) });
if (most === 7) P.push([x - half, base - 3]);
P.push([x, base - 4 - (v / top) * (tall - 10)]);
});
if (calm)
calmed(
P.map(p => p[1]),
calm
).forEach((v, k) => {
if (k) flat[flat.length - P.length + k].y = P[k][1] = v;
});
const last = P[P.length - 1][0];
P.push([Math.min(w, last + half), base]);
const c = mixColour(
[
[0, [150, 92, 20]],
[1, [255, 216, 100]],
],
(i + 1) / R.length
);
return (
'<linearGradient id="g' +
key +
i +
'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' +
c +
'" stop-opacity=".42"/><stop offset="1" stop-color="' +
c +
'" stop-opacity="0"/></linearGradient><path d="' +
smoothLine(P) +
'Z" fill="#0b0a08"/><path d="' +
smoothLine(P) +
'Z" fill="url(#g' +
key +
i +
')"/>' +
strokePath(smoothLine(P), c, 'style="stroke-width:1.75"')
);
},
body = R.map(ridge).join("");
healthGlides[key] = {
pick: (x, y) => {
let k = 0,
best = 1e9;
flat.forEach((p, i) => {
const far =
Math.abs(p.x - x) +
(y < p.base - tall * 0.75 || y > p.base + 4 ? 400 + Math.abs(p.base - tall / 3 - y) * 3 : Math.abs(p.base - tall / 3 - y));
if (far < best) ((best = far), (k = i));
});
return k;
},
head: i => headOf(dayName(flat[i].d), String(flat[i].v)),
};
return {
label: "Average",
value: String(Math.round(bandMean(days, strainDay) || 0)),
html:
'<div class="h-plot h-ridge">' +
glideBox(
key,
graphSvg(
w,
h,
body +
flat
.map((p, i) => '<circle class="h-spk" data-i="' + i + '" cx="' + twoDigits(p.x) + '" cy="' + twoDigits(p.y) + '" r="5"/>')
.join("")
)
) +
'<div class="h-side">' +
R.map((q, i) => (q.name ? '<span style="top:' + (tall + step * i) + 'px">' + q.name + "</span>" : "")).join("") +
"</div>" +
axisWords(
most === 7
? r === "W"
? rangePieces("W").words
: R[0].ds.map((d, i) => [(i + 0.5) / 7, DAYS_SHORT[dateOf(d).getDay()]])
: [1, 8, 15, 22, 29].map(n => [(n - 0.5) / 31, String(n)])
) +
"</div>",
below: pieceRows("strain", r, ds => {
const v = bandMean(ds, strainDay);
return v == null ? "" : String(Math.round(v));
}),
};
},
});
const workoutsOn = d => ((bandDay(d) || { day: {} }).day.workouts || []).map((w, i) => ({ w, d, i }));
const workoutsIn = ds =>
ds
.filter(d => d <= TODAY)
.flatMap(workoutsOn)
.sort((a, b) => (a.d === b.d ? b.w.at - a.w.at : a.d < b.d ? 1 : -1));
const KIND_COLOURS = { Strength: "#a57bff", Run: "#ff5a6e", Walk: "#3fd0ff", Hike: "#3ddc97" };
const kindColour = k => KIND_COLOURS[k] || "#a57bff";
const KIND_ENDS = {
Strength: ["#d8c8ff", "#7a5cf5"],
Run: ["#ffb9ae", "#c93650"],
Walk: ["#b9eeff", "#2b9fe0"],
Hike: ["#bdf6d6", "#1f9c86"],
};
const kindStops = (kind, y1, y2) => {
y1 -= (y2 - y1) * 0.3;
const e = KIND_ENDS[kind] || KIND_ENDS.Strength;
return [
[y1, e[0]],
[y1 + (y2 - y1) * 0.45, kindColour(kind)],
[y2, e[1]],
];
};
const MOST_HEART = 196; // until the band says how high his heart can go
const mostHeart = d => bandValue(d, r => r.day.maxHeart) || MOST_HEART;
const heartZone = (v, most) => between(Math.floor((v / most) * 10) - 5, 0, 4);
const timeOf = L => L.reduce((t, x) => t + x.w.min, 0);
const kindTimes = L =>
Object.keys(KIND_COLOURS)
.map(k => [k, timeOf(L.filter(x => x.w.kind === k))])
.filter(x => x[1]);
const USUAL_DOTS = '<svg class="h-dots" viewBox="0 0 20 8" aria-hidden="true"><path class="h-usual" d="M1 4H19"/></svg>';
const kindWords = (L, usual) =>
kindTimes(L).length < 2 && !usual
? ""
: '<div class="h-st h-kinds">' +
kindTimes(L)
.map(x => '<div><span style="color:' + kindColour(x[0]) + '">' + x[0] + "</span><b>" + hoursMinutesHtml(x[1]) + "</b></div>")
.join("") +
(usual ? '<div><span class="h-quiet">' + USUAL_DOTS + "Usual</span><b>" + hoursMinutesHtml(usual) + "</b></div>" : "") +
"</div>";
function setMinutes(sid, from) {
const L = sessionSets(sid)
.map(q => ({ id: q.exId, t: Date.parse(q.ts) / 60000 - from }))
.filter(q => q.t >= 0)
.sort((a, b) => a.t - b.t);
let last = 0;
for (let i = 0; i < L.length;) {
let n = i + 1;
while (n < L.length && L[n].t - L[i].t < 0.6) n++;
const end = L[n - 1].t,
step = Math.min(2.4, Math.max(0, end - last) / (n - i));
for (let k = i; k < n; k++) L[k].m = n - i === 1 ? L[k].t : end - (n - 1 - k) * step;
last = end;
i = n;
}
return L;
}
function exercisesIn(x) {
const W = x.w;
if (W.kind !== "Strength" || !W.heart) return [];
const G = {},
day = dateOf(x.d).getTime() / 60000,
H = m => W.heart[between(Math.round(m), 0, W.heart.length - 1)];
sessionsOn([x.d]).forEach(s =>
setMinutes(s.id, day + W.at).forEach(q => {
if (q.m > W.min + 1) return;
const g = G[q.id] || (G[q.id] = { name: exerciseName(q.id), a: q.m, b: q.m, sets: 0, top: 0 });
g.a = Math.min(g.a, q.m);
g.b = Math.max(g.b, q.m);
g.top = Math.max(g.top, H(q.m), H(q.m + 0.5));
g.sets++;
})
);
return Object.values(G)
.sort((a, b) => a.a - b.a)
.map(g => {
const heart = W.heart.slice(Math.max(0, Math.round(g.a - 1)), Math.round(g.b) + 2);
return heart.length > 1 ? Object.assign(g, { heart }) : null;
})
.filter(Boolean);
}
const workoutName = x => {
const s = x.w.kind === "Strength" && sessionsOn([x.d]).pop();
return s ? sessionName(s) : x.w.kind;
};
const exercisesDone = x => {
const L = exercisesIn(x);
if (L.length < 2) return "";
const most = Math.max(...L.map(g => g.top)),
least = Math.min(...L.map(g => Math.min(...g.heart))),
c = kindColour(x.w.kind);
return (
'<div class="n4-list h-rows">' +
L.map(g => {
const n = g.heart.length,
P = g.heart.map((v, i) => [(i / (n - 1)) * 52, 31 - ((v - least) / Math.max(1, most - least)) * 28]);
return (
'<div class="n4-li h-li h-wo">' +
graphSvg(
52,
34,
'<path d="' + areaUnder(P, 34) + '" fill="' + c + '" opacity=".16"/>' + strokePath(smoothLine(P), c, 'style="stroke-width:1.75"')
) +
'<div class="n4-m"><b>' +
g.name +
"</b><span>" +
g.sets +
(g.sets === 1 ? " set" : " sets") +
"</span></div><em>" +
beats(g.top) +
"</em></div>"
);
}).join("") +
"</div>"
);
};
function climbPoints(L, o) {
const P = [[0, o.y(0)]],
C = [];
let sum = 0;
L.forEach(q => {
const a = Math.max(P[P.length - 1][0], o.w * q[0] - o.step / 2),
b = Math.max(a + 1, o.w * q[0] + o.step / 2);
for (let i = 0; i <= 10; i++) {
const f = i / 10;
P.push([a + (b - a) * f, o.y(sum + (q[1] * (1 - Math.cos(Math.PI * f))) / 2)]);
}
C.push([a, b, kindColour(q[2])]);
sum += q[1];
});
if (P[P.length - 1][0] < o.w * o.far) P.push([o.w * o.far, o.y(sum)]);
return { P, C, sum };
}
function climbDrawing({ P, C }, w, h, key, plain) {
const far = P[P.length - 1][0],
top = Math.min(...P.map(p => p[1])),
stops = C.flatMap(c => [
[c[0] + (c[1] - c[0]) * 0.3, c[2]],
[c[1], c[2]],
]),
soft = softEnd(key + "e", far, w, h, 46);
if (!C.length) return strokePath(linePath(P), "rgba(235,235,245,.3)");
return (
'<defs><linearGradient id="' +
key +
'" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="' +
w +
'" y2="0">' +
stops.map(s => '<stop offset="' + twoDigits(between(s[0] / w, 0, 1) * 100) + '%" stop-color="' + s[1] + '"/>').join("") +
"</linearGradient>" +
upDownColour(key + "v", h, [
[top, "#fff", 0.5],
[top + (h - top) * 0.45, "#fff", 0.17],
[h, "#fff", 0],
]) +
'<mask id="' +
key +
'm" maskUnits="userSpaceOnUse" x="0" y="0" width="' +
w +
'" height="' +
h +
'"><rect width="' +
w +
'" height="' +
h +
'" fill="url(#' +
key +
'v)"/></mask>' +
soft[0] +
"</defs><g" +
soft[1] +
'><path mask="url(#' +
key +
'm)" fill="' +
(plain ? kindColour() : "url(#" + key + ")") +
'" d="' +
linePath(P) +
"L" +
twoDigits(far) +
" " +
h +
"L" +
twoDigits(P[0][0]) +
" " +
h +
'Z"/></g>' +
strokePath(linePath(P), "url(#" + key + ")")
);
}
const daysClimb = ds => {
let s = 0;
return ds.map(d => (s += timeOf(workoutsOn(d))));
};
function climbOf(ds, w, h, key, room) {
const n = ds.length,
now = ds.filter(d => d <= TODAY),
L = workoutsIn(now).reverse(),
before = (n > 7 ? [1, 2, 3] : [1, 2, 3, 4])
.map(k => ds.map(d => shiftDay(d, -n * k)))
.filter(q => bandDay(q[0]))
.map(daysClimb),
usual = before.length ? ds.map((_, i) => meanOf(before.map(q => q[i]))) : null,
sum = timeOf(L),
most = Math.max(60, sum, usual ? usual[n - 1] : 0),
y = v => h - 2 - (v / most) * (h - room),
slot = w / n,
line = usual && [[0, y(0)]].concat(usual.map((v, i) => [(i + 1) * slot, y(v)]));
return {
y,
most,
sum,
usual: usual && usual[n - 1],
svg:
(usual ? '<path class="h-usual" d="' + smoothLine(line) + '"/>' : "") +
climbDrawing(
climbPoints(
L.map(x => [(ds.indexOf(x.d) + 0.5) / n, x.w.min, x.w.kind]),
{ w, y, step: slot * (n > 7 ? 1.3 : 0.86), far: now.length / n }
),
w,
h,
key,
n > 7 // many small steps: one light under all of them, or it looks like stripes
),
};
}
function monthHills(G, w, h, key) {
const T = G.map(q => timeOf(workoutsIn(q))),
most = Math.max(60, ...T),
y = v => h - 1 - (v / most) * (h - 22),
slot = w / G.length,
half = slot * 0.5, // each one comes down to the floor before the next one starts
hill = (x, top) => {
const P = [];
for (let i = -14; i <= 14; i++) P.push([x + (i / 14) * half, h - 1 - (h - 1 - top) * Math.pow(Math.cos((Math.PI * i) / 28), 1.9)]);
return P;
};
return {
y,
most,
svg:
"<defs>" +
G.map((q, i) => {
let s = 0;
const L = kindTimes(workoutsIn(q)),
stops = L.flatMap(k => {
const from = s;
s += k[1];
const soft = Math.min(k[1] * 0.3, most * 0.05);
return [
[y(from + soft), kindColour(k[0])],
[y(s - soft), kindColour(k[0])],
];
});
return stops.length ? upDownColour(key + "l" + i, h, stops) + lightUnder(key + "f" + i, h, stops, y(T[i]), 0.42) : "";
}).join("") +
"</defs>" +
G.map((q, i) => {
if (!T[i]) return "";
const P = hill((i + 0.5) * slot, y(T[i]));
return (
'<g data-i="' +
i +
'"><path d="' +
areaUnder(P, h - 1) +
'" fill="url(#' +
key +
"f" +
i +
')"/>' +
strokePath(smoothLine(P), "url(#" + key + "l" + i + ")") +
"</g>"
);
}).join(""),
};
}
function workoutLine(W, n) {
const L = (W.heart || []).length > 2 ? W.heart : [W.avg, W.max || W.avg, W.avg],
k = Math.min(n, L.length);
return k === L.length ? L.slice() : truePieces(L, k);
}
function workoutGraph(x, key) {
const W = x.w,
w = pageGraphWidth() - 34,
h = 270,
most = mostHeart(x.d),
V = workoutLine(W, 90),
a = Math.min(most * 0.44, Math.min(...V) - 6),
b = Math.max(most * 0.68, Math.max(...V) + 12),
y = v => h - ((v - a) / (b - a)) * h,
P = V.map((v, i) => [(i / (V.length - 1)) * w, y(v)]),
stops = kindStops(W.kind, y(Math.max(...V)), h),
lines = ZONES.map((_, i) => most * (0.5 + i / 10)).filter(v => v > a + 4 && v < b - 4),
c = t => hourClock(t).join(" "),
does = exercisesIn(x),
end = (W.at + W.min) / 60;
healthGlides[key] = {
xs: P.map(p => p[0] / w),
head: i => {
const z = ZONES[heartZone(V[i], most)],
m = (i / (V.length - 1)) * W.min,
g = does.filter(q => q.a - 2 <= m).pop();
return headOf(c((W.at + (i / (V.length - 1)) * W.min) / 60), Math.round(V[i]), "bpm", [
g ? g.name : "Zone",
'<span style="color:' + z[1] + '">' + z[0] + "</span>",
]);
},
};
return (
'<div class="h-plot">' +
glideBox(
key,
graphSvg(
w,
h,
"<defs>" +
upDownColour(key + "l", h, stops) +
lightUnder(key + "f", h, [[h, kindColour(W.kind)]], Math.min(...P.map(p => p[1])), 0.5) +
"</defs>" +
hairlines(w, h, [], lines.map(y)) +
'<path d="' +
areaUnder(P, h) +
'" fill="url(#' +
key +
'f)"/>' +
strokePath(smoothLine(P), "url(#" + key + "l)")
)
) +
'<div class="h-side">' +
lines.map(v => '<span style="top:' + twoDigits(y(v)) + 'px">' + Math.round(v) + "</span>").join("") +
"</div>" +
threeTimes(c(W.at / 60), c((W.at + W.min / 2) / 60), c(end)) +
"</div>"
);
}
const restWord = d => (d === TODAY && dayPart(d) < 0.875 ? "Not yet" : "Rest day");
const wosCard = d => {
const x = workoutsOn(d)[0];
if (!x) {
if (!workoutsIn(daysBefore(shiftDay(d, 1), 35)).length) return "";
return healthCard("wos", "Workouts", restWord(d), "", '<div class="h-in h-calm"></div>', true).replace(
'class="h-n"',
'class="h-n h-none"'
);
}
const W = x.w,
w = cardGraphWidth(),
h = CARD_PLOT.ruler,
V = workoutLine(W, 70),
b = Math.max(...V) + 14,
a = Math.min(Math.min(...V) - 10, b - 56), // a calm walk stays a calm line
y = v => h - ((v - a) / (b - a)) * h,
P = V.map((v, i) => [(i / (V.length - 1)) * w, y(v)]),
stops = kindStops(W.kind, y(Math.max(...V)), h),
soft = softEnd("hwcm", w - 2.5, w, h, w * 0.6); // his heart is still high at the end: the light under it has no wall there
return healthCard(
"wos",
"Workouts",
hoursMinutesHtml(W.min),
workoutName(x),
'<div class="h-in">' +
graphSvg(
w,
h,
"<defs>" +
upDownColour("hwcl", h, stops) +
lightUnder("hwcf", h, [[h, kindColour(W.kind)]], Math.min(...P.map(p => p[1])), 0.5) +
soft[0] +
'</defs><path d="' +
areaUnder(P, h) +
'" fill="url(#hwcf)"' +
soft[1] +
"/>" +
strokePath(smoothLine(P), "url(#hwcl)")
) +
threeTimes(...[W.at, W.at + W.min / 2, W.at + W.min].map(minuteClock)) +
"</div>"
).replace("<a ", '<a style="--g:' + kindColour(W.kind) + '1c" ');
};
const outOfFive = v => v.toFixed(1) + smallUnit("of 5");
function workoutBelow(x) {
const W = x.w;
return (
fourNumbers([
["Average heart", beats(W.avg)],
W.max && ["Highest heart", beats(W.max)],
W.kcal && ["Calories", settingNumber(W.kcal)],
W.km ? ["Distance", W.km.toFixed(1) + smallUnit("km")] : W.reps ? ["Reps", W.reps] : null,
]) +
exercisesDone(x) +
(W.zones && W.zones.some(Boolean)
? '<div class="n4-card h-box"><span class="h-label">Heart zones</span><div class="h-band">' +
zoneBand(W.zones, pageGraphWidth() - 32) +
"</div>" +
zoneWords(W.zones) +
"</div>"
: "") +
simpleRows([
W.aerobic != null && ["Good for your stamina", outOfFive(W.aerobic)],
W.anaerobic != null && ["Good for your power", outOfFive(W.anaerobic)],
W.recover != null && ["Rest until the next hard one", W.recover + smallUnit("hours")],
])
);
}
const workoutRow = x => {
const V = workoutLine(x.w, 26),
most = mostHeart(x.d),
P = V.map((v, i) => [(i / (V.length - 1)) * 52, 31 - between((v / most - 0.42) / 0.5, 0, 1) * 28]),
c = kindColour(x.w.kind);
return (
'<button class="n4-li h-li h-wo" data-a="healthWorkout" data-d="' +
x.d +
'" data-i="' +
x.i +
'">' +
graphSvg(
52,
34,
'<path d="' + areaUnder(P, 34) + '" fill="' + c + '" opacity=".16"/>' + strokePath(smoothLine(P), c, 'style="stroke-width:1.75"')
) +
'<div class="n4-m"><b>' +
workoutName(x) +
"</b><span>" +
dayName(x.d) +
"</span></div><em>" +
hoursMinutesHtml(x.w.min) +
"</em>" +
ROW_ARROW +
"</button>"
);
};
ACT.healthWorkout = el => {
haptic();
openPage({ kind: "n4b_workout", d: el.dataset.d, i: +el.dataset.i });
};
PAGE_VIEWS.n4b_workout = () => {
const x = workoutsOn(PAGE.d)[PAGE.i];
return wrapHomePage(
"n4b_workout",
pageShell(
workoutName(x),
"h-pg n4-glow h-wos",
'<div class="n4-hd"><span>' +
dayName(x.d) +
"</span><b>" +
hoursMinutesHtml(x.w.min) +
"</b></div>" +
workoutGraph(x, "wosOne") +
workoutBelow(x) +
'<div style="height:40px"></div>',
'<span class="n4-sp"></span>'
)
);
};
addHealthPage("wos", {
title: "Workouts",
day(d) {
const L = workoutsOn(d);
if (!L.length) {
const last = workoutsIn(daysBefore(d, 30)).slice(0, 6);
return {
label: dayName(d),
value: restWord(d),
html: "",
below: last.length ? '<div class="n4-list h-rows">' + last.map(workoutRow).join("") + "</div>" : "",
};
}
const x = L[0];
return {
label: workoutName(x),
value: hoursMinutesHtml(x.w.min),
html: workoutGraph(x, "wosD"),
below: workoutBelow(x) + (L.length > 1 ? '<div class="n4-list h-rows">' + L.slice(1).map(workoutRow).join("") + "</div>" : ""),
};
},
range(r) {
const w = pageGraphWidth() - 34,
h = 280,
key = "wos" + r,
frame = (K, words, lines, L) => {
const step = [15, 30, 60, 120, 180, 300, 600, 1200].find(v => K.most / v <= 4.2) || 2400,
marks = [1, 2, 3, 4].map(k => k * step).filter(v => v < K.most * 0.99);
return (
'<div class="h-plot">' +
glideBox(key, graphSvg(w, h, hairlines(w, h, lines, marks.map(K.y)) + K.svg)) +
'<div class="h-side">' +
marks.map(v => '<span style="top:' + twoDigits(K.y(v)) + 'px">' + (v % 60 ? v + "m" : v / 60 + "h") + "</span>").join("") +
"</div>" +
axisWords(words) +
"</div>" +
kindWords(L)
);
};
if (r === "W" || r === "M") {
const P = rangePieces(r),
ds = P.g.flat(),
all = workoutsIn(ds),
K = climbOf(ds, w, h, "hw" + key, 20);
healthGlides[key] = {
xs: ds.filter(d => d <= TODAY).map((_, i) => (i + 0.5) / ds.length),
head: i => {
const L = workoutsOn(ds[i]);
return L.length
? headOf(dayName(ds[i]), hoursMinutesHtml(timeOf(L)), "", [
hourClock(L[0].w.at / 60).join(" "),
'<span style="color:' + kindColour(L[0].w.kind) + '">' + L[0].w.kind + "</span>",
])
: headOf(dayName(ds[i]), "Rest day", "");
},
};
return {
label: workoutCount(all),
value: hoursMinutesHtml(K.sum),
side: K.usual ? [USUAL_DOTS + (r === "W" ? "Usual week" : "Usual month"), hoursMinutesHtml(K.usual)] : null,
html: frame(K, P.words, P.lines, all),
below: r === "W" ? (all.length ? '<div class="n4-list h-rows">' + all.map(workoutRow).join("") + "</div>" : "") : workoutRows(r),
};
}
const Q = monthPieces(r === "Y" ? 12 : 6),
G = Q.g,
all = workoutsIn(G.flat()),
full = G.filter(q => q.length === daysOfMonth(q[0]).length && workoutsIn(q).length),
K = monthHills(G, w, h, "hw" + key);
healthGlides[key] = {
xs: Q.xs,
head: i => {
const L = workoutsIn(G[i]);
return headOf(pieceName(G[i], "months"), hoursMinutesHtml(timeOf(L)), "", ["Workouts", L.length]);
},
};
return {
label: workoutCount(all),
value: hoursMinutesHtml(timeOf(all)),
side: full.length ? ["Usual month", hoursMinutesHtml(meanOf(full.map(q => timeOf(workoutsIn(q)))))] : null,
html: all.length ? frame(K, Q.words, [], all) : "",
below: workoutRows(r),
};
},
});
const workoutSum = ds => {
const L = workoutsIn(ds);
return L.length ? hoursMinutesHtml(timeOf(L)) : "";
};
const workoutCount = L => L.length + (L.length === 1 ? " workout" : " workouts");
const workoutRows = r => pieceRows("wos", r, workoutSum, ds => workoutCount(workoutsIn(ds))).replace("h-rows", "h-rows h-under");
const HEALTH_FIXED = ["rings"];
const HEALTH_NAMES = {
sleep: "Sleep",
heart: "Heart rate",
steps: "Steps",
bed: "Bedtimes",
nap: "Naps",
energy: "Energy",
hrv: "HRV",
kcal: "Calories",
stress: "Stress",
load: "Training balance",
ox: "Blood oxygen",
zones: "Heart zones",
rest: "Resting heart",
still: "Time sitting",
vo2: "Fitness",
breath: "Breathing",
wos: "Workouts",
skin: "Skin temperature",
};
const healthSaved = () => {
const h = homeSettings().health,
known = L => (Array.isArray(L) ? L.filter((x, i) => HEALTH_NAMES[x] && L.indexOf(x) === i) : []);
return { ids: known(h.ids), off: known(h.off) };
};
function healthOrder() {
const s = healthSaved(),
all = HEALTH_CARDS.map(c => c[0]).filter(id => HEALTH_NAMES[id]);
if (!s.ids.length && !s.off.length) return all;
const out = s.ids.filter(id => !s.off.includes(id));
all.forEach((id, i) => {
if (out.includes(id) || s.off.includes(id)) return;
const before = all
.slice(0, i)
.reverse()
.find(x => out.includes(x));
out.splice(before ? out.indexOf(before) + 1 : 0, 0, id);
});
return out;
}
const healthHidden = () => {
const on = healthOrder();
return Object.keys(HEALTH_NAMES).filter(id => !on.includes(id));
};
function saveHealthOrder(ids) {
const on = ids.filter(id => HEALTH_NAMES[id]);
saveHomeSettings({ health: { ids: on, off: Object.keys(HEALTH_NAMES).filter(id => !on.includes(id)) } });
}
let copyCount = 0;
function cardCopy(html) {
const names = new Set(),
more = "c" + (++copyCount % 97);
return asPicture(
html
.replace(/url\((&quot;|")?#([\w-]+)(&quot;|")?\)/g, (_, a, id) => (names.add(id), "url(#" + id + more + ")"))
.replace(/ id="([\w-]+)"/g, (t, id) => (names.has(id) ? ' id="' + id + more + '"' : t))
);
}
const healthCardHtml = id => {
const d = newestBandDay(),
c = HEALTH_CARDS.find(x => x[0] === id);
return c && bandDay(d) ? c[1](d) : "";
};
const healthCardOn = id => $('#main .h-tab > [data-hp="' + id + '"]');
const HEALTH_BOARD = {
tab: "levels",
grid: "#main .h-tab",
held: "#main .h-tab > [data-hp]",
pull: 21, // the page is long, so it rolls quicker than Home while he carries a card
idOf: el => el.dataset.hp,
width: grid => grid.firstElementChild.offsetWidth,
ids: () => ["rings"].concat(healthOrder().filter(id => healthCardOn(id) && healthCardOn(id).offsetHeight)),
fixed: id => HEALTH_FIXED.includes(id),
last: () => false,
wide: () => true,
name: id => HEALTH_NAMES[id] || "Card",
pack(ids, W) {
const out = {};
let y = 0;
ids.forEach(id => {
const h = (HEALTH_BOARD.high[id] = (healthCardOn(id) || {}).offsetHeight || HEALTH_BOARD.high[id] || 200);
out[id] = { x: 0, y, w: W, h };
y += h + 10; // the gap of .h-tab
});
out.H = Math.max(0, y - 10);
return out;
},
high: {},
pictures(need) {
const out = {};
need.forEach(id => {
const on = healthCardOn(id);
out[id] = '<div class="still h-pic">' + cardCopy(on ? on.innerHTML : healthCardHtml(id)) + "</div>";
if (!on) {
const t = document.createElement("div");
t.className = "n4 h-measure";
t.style.width = editing.W + "px";
t.innerHTML = out[id];
document.body.appendChild(t);
HEALTH_BOARD.high[id] = t.offsetHeight;
t.remove();
}
});
return out;
},
save: ids => {
const seen = ids.filter(id => HEALTH_NAMES[id]),
away = healthOrder().filter(id => !seen.includes(id) && !(editing && editing.gone.includes(id)) && !healthCardOn(id));
saveHealthOrder(seen.concat(away));
},
hide: () => ({}),
add: () => openHealthCards(),
tap: null,
menu: [
["e6hm", "Move cards"],
["e6hr", "Hide", 1],
],
ready: () => {},
placed(o) {
if (!editing.eye)
editing.eye = new IntersectionObserver(L => L.forEach(e => e.target.classList.toggle("far", !e.isIntersecting)), {
root: editing.s,
rootMargin: "500px 0px",
});
editing.eye.observe(o);
},
};
ACT.healthEdit = () => openEditMode(HEALTH_BOARD);
ACT.e6hm = () => {
if (!holdMenu) return;
haptic();
closeHoldMenu(() => openEditMode(HEALTH_BOARD), true);
};
function hideHealthCard(id) {
const box = $("#main .h-tab"),
at = () => {
const o = {};
$$("[data-hp]", box).forEach(e => (o[e.dataset.hp] = e.getBoundingClientRect().top));
return o;
},
was = at();
saveHealthOrder(healthOrder().filter(x => x !== id));
const el = healthCardOn(id);
if (el) el.remove();
delete healthShown[id];
if (wantsNoMotion()) return;
const now = at();
$$("[data-hp]", box).forEach(e => {
const dy = was[e.dataset.hp] - now[e.dataset.hp];
if (Math.abs(dy) > 1 && e.getBoundingClientRect().top < innerHeight + 60)
e.animate([{ transform: "translateY(" + dy + "px)" }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.32,.72,0,1)" });
});
}
function openHealthCards() {
const L = healthHidden().filter(id => healthCardHtml(id));
openPickSheet(
"Add a card",
"",
L.length
? '<div class="h-adds">' +
L.map(
id =>
'<button class="n4-card" data-a="healthAdd" data-id="' +
id +
'"><div class="h-mini"><div class="still">' +
cardCopy(healthCardHtml(id)) +
"</div></div><b>" +
HEALTH_NAMES[id] +
"</b><i>" +
EDIT_ICONS.add +
"</i></button>"
).join("") +
"</div>"
: '<p class="h-allon">All your cards are on Summary</p>'
);
}
ACT.healthAdd = el => {
const id = el.dataset.id;
if (!editing || editing.ids.includes(id)) return;
haptic();
closeSheet();
editing.ids.push(id);
editing.gone = editing.gone.filter(x => x !== id);
fillEditGrid();
saveEditOrder();
const p = editing.L[id];
setTimeout(() => {
if (editing) editing.s.scrollTo({ top: editing.g.offsetTop + p.y - innerHeight * 0.3, behavior: wantsNoMotion() ? "auto" : "smooth" });
}, 120);
};
const GLANCE_TABS = ["Today", "Yesterday", "Last week"];
const GLANCE_SIDE = 78, // the room on the left for the names and the numbers
GLANCE_EDGE = 17; // and on the right, so the last hour stands right under its own line
const STAGE_WORD = { deep: "Deep", light: "Light", rem: "Dream", awake: "Awake" };
const glanceDays = t => (t === 2 ? daysBefore(TODAY, 7) : [shiftDay(TODAY, -t)]);
const SLEEP_DEEP = { awake: 0, rem: 0.36, light: 0.68, deep: 1 };
const SLEEP_LIGHT = [
[0, "#ffdf7a"],
[0.12, "#ffdf7a"],
[0.36, "#52d3f5"],
[0.68, "#4f8dff"],
[1, "#8a5cff"],
];
function sleepDepth(r, m, next) {
const n = r && r.night,
at = (q, t) => {
if (!q || q.bed == null || t < 0 || t > (q.up - q.bed) * 60) return null;
const s = q.seg && q.seg.filter(z => z[1] <= t).pop();
return q.seg ? (s ? SLEEP_DEEP[s[0]] : 0.1) : SLEEP_DEEP.light;
};
let v = n && n.bed != null ? at(n, m - (n.bed - 24) * 60) : null;
if (v == null && n && n.nap && n.napAt != null && m >= n.napAt * 60 && m <= n.napAt * 60 + n.nap) v = 0.62;
if (v == null && next && next.bed != null) v = at(next, m - next.bed * 60);
return v || 0;
}
const softened = (V, wide) => {
const n = Math.ceil(wide * 3);
return V.map((_, i) => {
let sum = 0,
all = 0;
for (let j = -n; j <= n; j++) {
const g = Math.exp((-j * j) / (2 * wide * wide));
sum += V[between(i + j, 0, V.length - 1)] * g;
all += g;
}
return sum / all;
});
};
const STRIP_HIGH = 82,
STRIP_ROOM = 34;
const GLANCE_STRIPS = [
{
name: "Sleep",
colour: "#8f9bff",
draw({ R, X, one, live, now, w, key, next }) {
const h = STRIP_HIGH,
y = deep => 1 + deep * (h - 2),
end = X(R.length - 1, live ? now : 1440),
stops = SLEEP_LIGHT.map(q => [y(q[0]), q[1]]),
value = hoursMinutesHtml(meanOf(R.filter(r => r && r.night && r.night.asleep != null).map(r => r.night.asleep)));
let svg = "<defs>" + upDownColour(key, h, stops);
if (!R.some(r => r && r.night && r.night.bed != null)) return { value: "", svg: "", at: () => "" };
if (one) {
const last = live ? now : 1440,
D = [...Array(Math.floor(last / 6) + 1)].map((_, i) => sleepDepth(R[0], i * 6, next)),
S = softened(D, 2.1),
deepest = Math.max(0.2, ...S),
P = S.map((v, i) => [X(0, i * 6), y(v / deepest)]).filter((_, i) => i % 2 === 0 || i === D.length - 1);
P[P.length - 1][0] = end;
svg +=
upDownColour(key + "f", h, [
[1, SLEEP_LIGHT[0][1], 0],
[h * 0.3, "#52d3f5", 0.1],
[h, "#8a5cff", 0.42],
]) +
'</defs><path d="' +
smoothRun(P) +
"L" +
twoDigits(end) +
" " +
y(0) +
"L" +
twoDigits(P[0][0]) +
" " +
y(0) +
'Z" fill="url(#' +
key +
'f)"/>' +
strokePath(smoothRun(P), "url(#" + key + ")");
} else {
const L = ["", ""],
share = n => (n.asleep || (n.up - n.bed) * 60) / Math.max(...R.map(r => (r && r.night && r.night.asleep) || 1));
R.forEach((r, i) => {
const n = r && r.night;
if (!n || n.bed == null) return;
const ray = (x, deep, k) => (L[k % 2] += "M" + twoDigits(x) + " " + y(0) + "V" + twoDigits(y(deep))),
hang = (a, b, deep) => {
const count = Math.max(1, Math.round((b - a) / 1.9)),
gap = (b - a) / count;
for (let k = 0; k < count; k++) {
const f = count > 1 ? k / (count - 1) : 0.5;
ray(a + (k + 0.5) * gap, deep * (0.8 + 0.2 * Math.sin(Math.PI * f)) * (k % 2 ? 0.94 : 1), k);
}
};
hang(Math.max(0.8, X(i, (n.bed - 24) * 60)), X(i, (n.up - 24) * 60), between(Math.pow(share(n), 1.5), 0.2, 1));
if (n.nap && n.napAt != null) hang(X(i, n.napAt * 60) - 1, X(i, n.napAt * 60 + n.nap) + 1, 0.12 + 0.3 * Math.min(1, n.nap / 60));
});
svg +=
'</defs><path d="M0 ' +
y(0) +
"H" +
twoDigits(end) +
'" stroke="' +
SLEEP_LIGHT[0][1] +
'" stroke-width="1.4" stroke-linecap="round" opacity=".55"/>' +
L.map(
(d, k) =>
'<path d="' + d + '" stroke="url(#' + key + ')" stroke-width="1.5" stroke-linecap="round" opacity="' + (k ? 0.5 : 1) + '"/>'
).join("");
}
return {
value,
svg,
at(i, m) {
const n = R[i] && R[i].night,
stage = (q, t) => {
const s = q.seg && q.seg.filter(z => z[1] <= t).pop();
return s ? STAGE_WORD[s[0]] : "In bed";
};
if (!n || n.bed == null) return "";
const t = m - (n.bed - 24) * 60;
if (t >= 0 && m <= (n.up - 24) * 60) return stage(n, t);
if (n.nap && n.napAt != null && m >= n.napAt * 60 && m <= n.napAt * 60 + n.nap) return "Nap";
const e = one ? next : R[i + 1] && R[i + 1].night;
return e && e.bed != null && m >= e.bed * 60 ? stage(e, m - e.bed * 60) : "Up";
},
};
},
},
{
name: "Heart",
colour: "#ff5f68",
draw({ R, X, one, live, w, key }) {
const h = STRIP_HIGH,
all = R.flatMap(r => (r ? r.day.heart : [])),
n = one ? 3 : 18, // points of five minutes that become one
runs = glanceRuns(R, r => r.day.heart).map(q => ({
q,
V: calmed(
inPieces(q.V, n).map(p => p[0]),
1
),
})),
a = Math.min(...runs.flatMap(z => z.V)),
b = Math.max(a + 30, ...runs.flatMap(z => z.V)),
y = v => h - 1 - ((v - a) / (b - a)) * (h - 2),
L = runs.map(({ q, V }) => {
const P = V.map((v, i) => [Math.min(w, X(q.i, Math.min((i + 0.5) * n, q.V.length) * 5)), y(v)]);
P[0][0] = X(q.i, 0);
return P;
}),
stops = beatStops(y);
if (!L.length) return { value: "", svg: "", at: () => "" };
return {
value: Math.round(live ? all[all.length - 1] : meanOf(all)) + smallUnit("bpm"),
svg:
"<defs>" +
upDownColour(key, h, stops) +
lightUnder(key + "f", h, stops, Math.min(...L.flat().map(p => p[1])), 0.3) +
"</defs>" +
L.map(P => '<path d="' + areaUnder(P, h) + '" fill="url(#' + key + 'f)"/>' + strokePath(smoothLine(P), "url(#" + key + ")")).join(
""
),
at(i, m) {
const H = R[i] ? R[i].day.heart : [];
return H.length ? H[Math.min(H.length - 1, Math.floor(m / 5))] + smallUnit("bpm") : "";
},
};
},
},
{
name: "Steps",
colour: "#5fe08a",
draw({ R, X, one, key }) {
const h = STRIP_HIGH,
n = one ? 1 : 8, // quarter hours in one line
L = R.flatMap((r, i) => (r ? inPieces(r.day.quarters, n).map((q, k) => [X(i, (k + 0.5) * n * 15), q[0] * n]) : [])),
top = Math.max(300, ...L.map(p => p[1]));
return {
value: settingNumber(Math.round(meanOf(R.filter(Boolean).map(r => r.day.steps)))),
svg:
"<defs>" +
upDownColour(key, h, [
[0, STEP_HIGH],
[h * 0.5, "#4fe07a"],
[h, STEP_LOW],
]) +
'</defs><path d="' +
L.filter(p => p[1])
.map(p => "M" + twoDigits(p[0]) + " " + (h - 1) + "V" + twoDigits(Math.min(h - 2, h - 1 - (p[1] / top) * (h - 2))))
.join("") +
'" stroke="url(#' +
key +
')" stroke-width="2" stroke-linecap="round"/>',
at: (i, m) =>
R[i]
? settingNumber(
R[i].day.quarters.slice(0, Math.floor(m / 15) + 1).reduce((a, b) => a + b, 0) // how many he had by then
)
: "",
};
},
},
{
name: "Energy",
colour: "#ffd83a",
draw({ R, X, one, live, now, key }) {
const mid = STRIP_HIGH / 2,
all = R.flatMap(r => (r ? r.day.energy : [])),
n = one ? 1 : 4,
widest = { v: 1 },
half = v => 1.5 + (v / widest.v) * (mid - 2.5),
L = glanceRuns(R, r => r.day.energy).map(q => {
const V = calmed(
inPieces(q.V, n).map(p => p[0]),
one ? 2 : 1
),
end = X(q.i, live ? now : q.V.length * 30),
P = V.map((v, i) => [X(q.i, (i + 0.5) * n * 30), v]).filter(p => p[0] < end - 1);
return [[X(q.i, 0), V[0]]].concat(P, [[end, V[V.length - 1]]]);
});
if (!L.length) return { value: "", svg: "", at: () => "" };
widest.v = Math.max(20, ...L.flat().map(p => p[1]));
return {
value: Math.round(live ? all[all.length - 1] : meanOf(all)),
svg: L.map((P, k) => {
const id = key + "e" + k,
x0 = P[0][0],
long = P[P.length - 1][0] - x0 || 1,
edge = f => P.map(p => [p[0], mid + f * half(p[1])]),
line = (f, more) => strokePath(smoothLine(edge(f)), "url(#" + id + ")", more);
return (
'<linearGradient id="' +
id +
'" gradientUnits="userSpaceOnUse" x1="' +
twoDigits(x0) +
'" y1="0" x2="' +
twoDigits(x0 + long) +
'" y2="0">' +
P.filter((_, i) => i % 3 === 0 || i === P.length - 1)
.map(p => '<stop offset="' + twoDigits(((p[0] - x0) / long) * 100) + '%" stop-color="' + energyColour(p[1]) + '"/>')
.join("") +
'</linearGradient><path d="' +
areaBetween(edge(-1), edge(1)) +
'" fill="url(#' +
id +
')" opacity=".2"/>' +
[-0.5, 0, 0.5].map(f => line(f, 'opacity=".45" style="stroke-width:1"')).join("") +
line(-1, 'style="stroke-width:1.75"') +
line(1, 'style="stroke-width:1.75"')
);
}).join(""),
at(i, m) {
const E = R[i] ? R[i].day.energy : [];
return E.length ? E[Math.min(E.length - 1, Math.floor(m / 30))] : "";
},
};
},
},
{
name: "Stress",
colour: "#a98bff",
draw({ R, X, one, key }) {
const h = STRIP_HIGH,
n = one ? 1 : 6, // half hours in one ray
T = glanceRuns(R, r => r.day.stress).map(q => {
const V = inPieces(q.V, n).map((_, i) => meanOf(q.V.slice(i * n, i * n + n).filter(Boolean)) || 0),
wide = X(q.i, one ? 1440 : V.length * n * 30) - X(q.i, 0);
return { q, wide, P: stressPoints(V, wide, one ? 48 : V.length) };
}),
most = Math.max(0.1, ...T.flatMap(t => t.P.map(p => p[1]))),
rays = T.map(({ q, wide, P }, k) =>
P.length
? '<g transform="translate(' +
twoDigits(X(q.i, 0)) +
' 0)">' +
auroraRays(
P.map(p => [p[0], p[1] / most]),
wide,
h,
key + "r" + k,
true
) +
"</g>"
: ""
).join("");
return {
value: Math.round(meanOf(R.filter(r => r && r.day.stressAvg).map(r => r.day.stressAvg))) || "",
svg: rays,
at(i, m) {
const S = R[i] ? R[i].day.stress : [];
return S.length ? S[Math.min(S.length - 1, Math.floor(m / 30))] || "Moving" : "";
},
};
},
},
];
const glanceRuns = (R, of) => {
const out = [];
R.forEach((r, i) => {
const V = r ? of(r) : [];
if (!V.length) return;
if (i && R[i - 1] && of(R[i - 1]).length && out.length) out[out.length - 1].V = out[out.length - 1].V.concat(V);
else out.push({ i, V });
});
return out;
};
function glancePicture(t) {
const ds = glanceDays(t),
N = ds.length,
R = ds.map(d => bandDay(d)),
one = N === 1,
live = t === 0,
w = healthWidth() - 32 - GLANCE_SIDE - GLANCE_EDGE,
now = live ? dayPart(TODAY) * 1440 : 1440,
X = (i, m) => ((i * 1440 + m) / (N * 1440)) * w,
key = "hgl" + t,
after = !live && one && bandDay(shiftDay(ds[0], 1)),
words = one ? DAY_WORDS : ds.map((d, i) => [(i + 0.5) / N, DAYS_SHORT[dateOf(d).getDay()]]);
if (!R.some(Boolean)) return '<div class="h-nothing">No numbers yet</div>';
const S = GLANCE_STRIPS.map((s, i) =>
Object.assign(
{ s, y: STRIP_ROOM / 2 + i * (STRIP_HIGH + STRIP_ROOM) },
s.draw({ R, X, one, live, now, w, key: key + i, next: after && after.night })
)
),
H = GLANCE_STRIPS.length * (STRIP_HIGH + STRIP_ROOM);
const n = one ? 96 : N * 24, // where a finger can stand: every quarter of an hour, or every hour of the week
whole = GLANCE_SIDE + w + GLANCE_EDGE;
healthGlides.glance = {
xs: [...Array(live ? Math.ceil((now / 1440) * n) : n)].map((_, i) => (GLANCE_SIDE + ((i + 0.5) / n) * w) / whole),
live(i, box) {
const day = one || i == null ? 0 : Math.floor(i / 24),
m = i == null ? 0 : one ? i * 15 : (i % 24) * 60;
$$(".h-reads b", box).forEach((e, k) => (e.innerHTML = i == null ? S[k].value : S[k].at(day, m + (one ? 7 : 30))));
if (i == null) return;
const e = $(".h-hour", box);
e.textContent = (one ? "" : DAYS_SHORT[dateOf(ds[day]).getDay()] + " ") + minuteClock(m);
e.style.transform =
"translateX(" +
twoDigits(between(GLANCE_SIDE + ((i + 0.5) / n) * w, GLANCE_SIDE + 30, GLANCE_SIDE + w - 34)) +
"px) translateX(-50%)";
},
};
return (
'<p class="h-mean">' +
["So far", "All day", "Daily average"][t] +
"</p>" +
glideBox(
"glance",
'<div class="h-reads">' +
S.map(
s =>
'<div style="top:' +
(s.y + STRIP_HIGH / 2 - 23) +
'px"><span style="color:' +
s.s.colour +
'">' +
s.s.name +
"</span><b>" +
s.value +
"</b></div>"
).join("") +
'</div><div class="h-strips">' +
graphSvg(
w,
H,
'<path class="h-hair" d="' +
(one ? DAY_LINES : [...Array(N + 1)].map((_, i) => i / N))
.map(x => "M" + twoDigits(between(x * w, 0.25, w - 0.25)) + " 0V" + H)
.join("") +
'"/>' +
S.map(s => '<g transform="translate(0 ' + s.y + ')">' + s.svg + "</g>").join("")
) +
'</div><em class="h-hour"></em>'
) +
'<div class="h-strips">' +
axisWords(words) +
"</div>"
);
}
ACT.glanceDay = el => {
const t = +el.dataset.i,
seg = $("#page .n4-seg");
if (!PAGE || PAGE.t === t || !seg) return;
haptic();
PAGE.t = t;
$(".n4-th", seg).style.transform = "translateX(" + t * 100 + "%)";
$$("button", seg).forEach((b, i) => {
b.style.fontWeight = i === t ? "600" : "500";
b.classList.toggle("on", i === t);
});
$("#page .h-glance").innerHTML = glancePicture(t);
};
const openGlance = () => openPage({ kind: "n4b_glance", t: bandDay(TODAY) ? 0 : 1 }); // before he is up, today has no numbers
PAGE_VIEWS.n4b_glance = () =>
wrapHomePage(
"n4b_glance",
pageShell(
"At a glance",
"h-pg n4-glow h-look",
'<div class="n4-seg" style="grid-template-columns:repeat(3,1fr)"><i class="n4-th" style="width:calc((100% - 4px) / 3);transform:translateX(' +
PAGE.t * 100 +
'%)"></i>' +
GLANCE_TABS.map(
(q, i) =>
'<button data-a="glanceDay" data-i="' +
i +
'"' +
(i === PAGE.t ? ' class="on"' : "") +
' style="font-weight:' +
(i === PAGE.t ? 600 : 500) +
'">' +
q +
"</button>"
).join("") +
'</div><div class="h-glance">' +
glancePicture(PAGE.t) +
"</div>"
)
);
const HEALTH_MENU_BUTTON =
'<button class="h-more" data-a="healthMenu" aria-label="Menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>';
function menuRings(d) {
const r = bandDay(d),
s = r && readiness(d),
V = r
? [
[sleepScore(r, d), "#7f86ff"],
[s ? s.score : 0, "#2fd69a"],
[strainOf(r), "#f6b93b"],
]
: [];
return (
'<svg class="h-mrings" viewBox="0 0 56 56" fill="none" stroke-width="4.6" stroke-linecap="round" aria-hidden="true">' +
V.map((q, i) => {
const R = 24.5 - i * 7,
all = 2 * Math.PI * R;
return (
'<circle cx="28" cy="28" r="' +
R +
'" stroke="' +
q[1] +
'" opacity=".24"/><circle cx="28" cy="28" r="' +
R +
'" stroke="' +
q[1] +
'" stroke-dasharray="' +
twoDigits((all * between(q[0], 1, 100)) / 100) +
" " +
twoDigits(all) +
'" transform="rotate(-90 28 28)"/>'
);
}).join("") +
"</svg>"
);
}
const menuTile = (name, act, body, more) =>
'<button class="n4-sgp h-tile" data-a="' +
act +
'"' +
(more || "") +
'><span class="h-tn">' +
name +
LINK_ARROW +
"</span>" +
body +
"</button>";
const viewTile = (name, v, body) => menuTile(name, "n4psGo", body, ' data-v="' + v + '"');
const menuKept = {};
const keptToday = (id, f) => {
const key = TODAY + new Date().getHours();
if (!menuKept[id] || menuKept[id].key !== key) menuKept[id] = { key, v: f() };
return menuKept[id].v;
};
const readyMenu = () => setTimeout(nightsWithRecovery, 60);
function miniGlance() {
const d = newestBandDay(),
w = healthWidth() - 64,
now = d === TODAY ? dayPart(d) * 1440 : 1440;
let y = 0,
out = "";
GLANCE_STRIPS.slice(0, 3).forEach((s, i) => {
const o = s.draw({ R: [bandDay(d)], X: (_, m) => (m / now) * w, one: true, live: true, now, w, key: "hmg" + i, next: null });
out +=
'<g transform="translate(0 ' +
twoDigits(y) +
') scale(1 .42)">' +
o.svg.replace(/stroke-width="2"/g, 'stroke-width="1.7" vector-effect="non-scaling-stroke"') +
"</g>";
y += STRIP_HIGH * 0.42 + 9;
});
return graphSvg(w, Math.ceil(y), out);
}
PROFILE_VIEWS.health = [
"Health",
() => {
const d = newestBandDay();
if (!bandDay(d)) return settingsGroup(opensFromProfile("Body details", "", "n4body"));
const gone = healthHidden();
return (
'<div class="h-tiles">' +
menuTile("At a glance", "menuGlance", miniGlance()) +
viewTile(
"Last 7 days",
"healthWeek",
'<span class="h-seven">' +
weekUpTo(d)
.map(x => "<span" + (x === TODAY ? ' class="on"' : "") + ">" + menuRings(x) + DAYS_SHORT[dateOf(x).getDay()] + "</span>")
.join("") +
"</span>"
) +
sleepTile() +
"</div>" +
settingsGroup(
settingsRow("Cards on Summary", gone.length ? gone.length + " hidden" : "", "menuCards", {
sub: gone.map(id => HEALTH_NAMES[id]).join(", "),
}) +
opensFromProfile("Body details", "", "n4body") +
settingsRow("Share my day", "", "menuShare") +
opensProfileView("Connect with your tracker", "", "healthTracker")
)
);
},
];
ACT.menuShare = () => {
const d = newestBandDay(),
r = bandDay(d),
s = readiness(d),
t = [
dayName(d) + " on NitFit",
"Sleep " + sleepScore(r, d) + (s ? ", recovery " + s.score : "") + ", strain " + strainOf(r),
plainMinutes(r.night.asleep) + " of sleep and " + settingNumber(r.day.steps) + " steps",
].join("\n");
if (navigator.share) navigator.share({ text: t }).catch(() => {});
else if (navigator.clipboard)
navigator.clipboard.writeText(t).then(
() => toast("Copied to share"),
() => toast(t)
);
};
PROFILE_VIEWS.healthWeek = [
"Last 7 days",
() =>
'<div class="n4-sgp">' +
weekUpTo(newestBandDay())
.reverse()
.filter(d => bandDay(d))
.map(d => {
const r = bandDay(d),
s = readiness(d);
return (
'<button class="n4-sr h-dayrow" data-a="menuDay" data-k="ready" data-d="' +
d +
'">' +
menuRings(d) +
'<span class="n4-st">' +
dayName(d) +
'<span class="h-trio"><span>Sleep <b>' +
sleepScore(r, d) +
"</b></span>" +
(s ? "<span>Recovery <b>" + s.score + "</b></span>" : "") +
"<span>Strain <b>" +
strainOf(r) +
"</b></span></span></span>" +
LINK_ARROW +
"</button>"
);
})
.join("") +
"</div>",
];
const nightsWithRecovery = () =>
keptToday("nights", () =>
daysBefore(shiftDay(TODAY, 1), 180)
.map(d => [bandValue(d, r => r.night.asleep), (readiness(d) || {}).score])
.filter(q => q[0] && q[1] != null)
.sort((a, b) => a[0] - b[0])
);
const meanAt = (L, i) => Math.round(meanOf(L.map(q => q[i])));
function hill(x, v, wide, h, colour, id) {
const y = h - (v / 100) * h + 2,
d = smoothRun([
[x - wide, h],
[x - wide * 0.55, h - (h - y) * 0.22],
[x - wide * 0.22, y + (h - y) * 0.16],
[x, y],
[x + wide * 0.22, y + (h - y) * 0.16],
[x + wide * 0.55, h - (h - y) * 0.22],
[x + wide, h],
]);
return (
"<defs>" +
upDownColour(id, h, [
[y, colour, 0.5],
[h, colour, 0],
]) +
'</defs><path d="' +
d +
'Z" fill="url(#' +
id +
')"/><path d="' +
d +
'" fill="none" stroke="' +
colour +
'" stroke-width="2.2" stroke-linecap="round"/><text class="h-tm" x="' +
twoDigits(x) +
'" y="' +
twoDigits(y - 10) +
'">' +
v +
"</text>"
);
}
function sleepTile() {
const N = nightsWithRecovery(),
q = Math.floor(N.length / 4);
if (q < 3) return ""; // a few weeks of nights first
const w = healthWidth() - 64,
short = N.slice(0, q),
long = N.slice(-q);
return viewTile(
"Recovery after sleep",
"healthAfter",
graphSvg(
w,
110,
hill(w * 0.25, meanAt(short, 1), w * 0.24, 108, "#8a7cff", "hhs") + hill(w * 0.75, meanAt(long, 1), w * 0.24, 108, "#2fd69a", "hhl")
) +
'<span class="h-hills"><span style="color:#a79bff">Short nights<small>about ' +
plainMinutes(meanAt(short, 0)) +
'</small></span><span style="color:#2fd69a">Long nights<small>about ' +
plainMinutes(meanAt(long, 0)) +
"</small></span></span>"
);
}
const SLEEP_GROUPS = [
["Under 6 hours", 0, 360],
["6 to 6½ hours", 360, 390],
["6½ to 7 hours", 390, 420],
["7 to 7½ hours", 420, 450],
["7½ to 8 hours", 450, 480],
["Over 8 hours", 480, 2000],
];
function nightThreads(N, w, h) {
const n = N.length,
x = i => ((i + 0.5) / n) * w,
y = v => h - (v / 100) * h,
P = [...Array(9)].map((_, k) => {
const c = (k / 8) * (n - 1);
let all = 0,
sum = 0;
N.forEach((q, i) => {
const near = Math.exp((-(i - c) * (i - c)) / Math.max(12, n * 1.5));
all += near;
sum += near * q[1];
});
return [(k / 8) * w, y(sum / all)];
});
return graphSvg(
w,
h,
'<defs><linearGradient id="hnt" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="' +
w +
'" y2="0"><stop offset="0" stop-color="#8f7dff"/><stop offset=".5" stop-color="#4fa9f0"/><stop offset="1" stop-color="#2fe0a0"/></linearGradient>' +
upDownColour("hntf", h, [
[h * 0.12, "#fff", 0.85],
[h, "#fff", 0.05],
]) +
'<mask id="hntm"><rect width="' +
w +
'" height="' +
h +
'" fill="url(#hntf)"/></mask></defs><path d="' +
N.map((q, i) => "M" + twoDigits(x(i)) + " " + h + "V" + twoDigits(y(q[1]))).join("") +
'" fill="none" stroke="url(#hnt)" stroke-width="' +
twoDigits(between((w / n) * 0.46, 0.8, 2)) +
'" mask="url(#hntm)"/>' +
strokePath(smoothLine(P), "#fff", 'style="stroke-width:2.2"')
);
}
PROFILE_VIEWS.healthAfter = [
"Recovery after sleep",
() => {
const N = nightsWithRecovery(),
n = N.length,
part = g => N.filter(q => q[0] >= g[1] && q[0] < g[2]),
G = SLEEP_GROUPS.filter(g => part(g).length >= 8) // a few nights say nothing about their group yet
.map(g => [g[0], meanAt(part(g), 1)])
.sort((a, b) => b[1] - a[1]),
low = G[G.length - 1],
hours = [5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9]
.map(q => [N.filter(x => x[0] < q * 60).length / n, Math.floor(q) + (q % 1 ? "\u00bd" : "") + "h"])
.filter(x => x[0] > 0.04 && x[0] < 0.96)
.reduce((L, x) => (L.length && x[0] - L[L.length - 1][0] < 0.1 ? L.slice(0, -1).concat([x]) : L.concat([x])), []);
return (
'<div class="h-after"><div class="n4-hd">' +
(G.length ? headOf(G[0][0], String(G[0][1]), "", G.length > 1 && [low[0], low[1]]) : "") +
'</div><div class="h-plot h-whole">' +
nightThreads(N, pageGraphWidth(), 340) +
axisWords(hours) +
'</div><p class="n4-sgf">Your last ' +
plural(n, "night") +
", shortest to longest</p></div>"
);
},
];
const TRACKERS = ["Garmin CIRQA", "Fitbit Air", "WHOOP", "Oura", "Polar", "Amazfit", "Apple Watch"];
const GUIDE = [
["Plug in your band", "Use its own cable. The light flashes purple when it's ready to pair.", "It flashes purple"],
["Pair it with your phone", "Keep the band close. Open the Garmin Connect app and follow the screen.", "It's paired"],
[
"Open your key page",
"Sign in to Garmin Connect on the web.",
"I'm signed in",
["Open Garmin", "https://connect.garmin.com/app/settings/personalApiToken"],
"NitFit can't use a key yet, so you can wait with this one.",
],
["Create a key", "Tap Create Key. Read Garmin's terms, then pick how long it lasts, up to a year.", "I have a key"],
["Copy the key", "Garmin shows it only once. Keep it safe, like a password.", "I copied it"],
["Connect to NitFit", "This last step isn't ready yet.", "Got it"],
];
PROFILE_VIEWS.healthTracker = [
"Connect with your tracker",
() =>
settingsGroup(
TRACKERS.map((t, i) =>
i
? '<div class="h-off">' + settingsRow(t, "Not available", null) + "</div>"
: settingsRow(t, "Available", "n4psGo", { attr: ' data-v="healthGuide0"' })
).join("")
),
];
function bandLoop(k, w, h) {
const n = 15,
rx = Math.min(132, w * 0.38),
ry = 46,
all = GUIDE.length;
let back = "",
front = "",
lit = "";
for (let i = 0; i < n; i++) {
const y = h / 2 + (i - (n - 1) / 2) * 4.6,
half = up =>
"M" +
twoDigits(w / 2 - rx) +
" " +
twoDigits(y) +
"A" +
rx +
" " +
ry +
" 0 0 " +
up +
" " +
twoDigits(w / 2 + rx) +
" " +
twoDigits(y);
back += half(1);
front += half(0);
lit +=
'<path pathLength="1" stroke-dasharray="' +
twoDigits(Math.max(0.03, k / all - i * 0.006)) +
' 2" d="' +
half(0) +
"A" +
rx +
" " +
ry +
" 0 0 0 " +
twoDigits(w / 2 - rx) +
" " +
twoDigits(y) +
'"/>';
}
return graphSvg(
w,
h,
'<defs><linearGradient id="hloop" gradientUnits="userSpaceOnUse" x1="' +
twoDigits(w / 2 - rx) +
'" x2="' +
twoDigits(w / 2 + rx) +
'" y1="0" y2="0"><stop offset="0" stop-color="#9a7bff"/><stop offset=".55" stop-color="#4fa9f0"/><stop offset="1" stop-color="#2fe0a0"/></linearGradient></defs><g fill="none" stroke-width="1.4" stroke-linecap="round" transform="rotate(-9 ' +
w / 2 +
" " +
h / 2 +
')"><path d="' +
back +
'" stroke="rgba(255,255,255,.09)"/><path d="' +
front +
'" stroke="rgba(255,255,255,.2)"/><g stroke="url(#hloop)">' +
lit +
"</g></g>"
);
}
GUIDE.forEach((s, k) => {
const last = k === GUIDE.length - 1;
PROFILE_VIEWS["healthGuide" + k] = [
"Garmin CIRQA",
() =>
'<div class="h-guide"><div class="h-bars">' +
GUIDE.map((_, i) => "<i" + (i <= k ? ' class="on"' : "") + "></i>").join("") +
"</div>" +
bandLoop(k, pageGraphWidth(), 250) +
"<h3>" +
s[0] +
"</h3><p>" +
s[1] +
"</p>" +
(s[4] ? '<p class="h-wait">' + s[4] + "</p>" : "") +
(s[3] ? '<a class="h-more2" href="' + s[3][1] + '" target="_blank" rel="noopener">' + s[3][0] + "</a>" : "") +
'<button class="h-go" data-a="' +
(last ? "guideDone" : "n4psGo") +
'" data-v="healthGuide' +
(k + 1) +
'">' +
s[2] +
"</button></div>",
];
});
ACT.guideDone = () => {
haptic();
profileViews = profileViews.filter(v => !/^healthGuide/.test(v));
drawProfile(-1);
};
ACT.menuDay = el =>
leaveProfile(() => {
graphState("n4b_" + el.dataset.k).r = "D";
openPage({ kind: "n4b_" + el.dataset.k, day: el.dataset.d });
});
const switchHealthCard = (id, on) => {
const s = healthSaved();
saveHomeSettings({ health: { ids: s.ids.length ? s.ids : healthOrder(), off: s.off.filter(x => x !== id).concat(on ? [] : id) } });
};
let cardsListed = null;
ACT.menuCards = () => {
cardsListed = null;
ACT.n4psGo({ dataset: { v: "healthCards" } });
};
PROFILE_VIEWS.healthCards = [
"Cards on Summary",
() => {
const on = healthOrder(),
L = cardsListed || (cardsListed = { off: healthHidden(), on: on.slice() }),
rows = ids =>
ids
.map(id =>
settingsRow(HEALTH_NAMES[id], "", null, {
sub: id === "nap" ? "Only on days with a nap" : "",
right: toggleHtml(on.includes(id), "menuCard", id),
})
)
.join("");
return settingsGroup(rows(L.on), L.off.length ? "On Summary" : "") + (L.off.length ? settingsGroup(rows(L.off), "Hidden") : "");
},
];
let menuDraws = 0;
ACT.menuCard = el => {
const id = el.dataset.k,
on = !el.classList.contains("n4-on");
haptic();
el.classList.toggle("n4-on", on);
switchHealthCard(id, on);
clearTimeout(menuDraws);
menuDraws = setTimeout(() => {
if (PAGE || TAB !== "levels") return;
const m = $("#main"),
y = m.scrollTop;
render();
m.scrollTop = y;
}, 320); // after the switch has moved
};
ACT.healthMenu = () => openProfile(["health"]);
ACT.menuGlance = () => leaveProfile(openGlance);
const healthRing = (id, v, name) =>
'<a class="h-r h-r-' +
id +
'" data-a="healthOpen" data-k="' +
id +
'"><div class="h-ring" style="--p:' +
Math.max(v, 1) +
'"><i class="t"></i><i class="a"></i><i class="s"></i>' +
(v > 100 ? '<i class="o"></i>' : "") + // over 100 it goes on over its own start
'<i class="e"></i><b>' +
v +
"</b></div><span>" +
name +
"</span></a>";
const ringsCard = d => {
const r = bandDay(d),
s = readiness(d);
return (
'<div class="n4-card h-rings">' +
healthRing("sleep", sleepScore(r, d), "Sleep") +
(s ? healthRing("ready", s.score, "Recovery") : "") +
healthRing("strain", strainOf(r), "Strain") +
"</div>"
);
};
const SMALL_CARDS = ["bed", "kcal", "rest", "ox"];
const healthCard = (id, title, value, unit, body, small) =>
'<a class="n4-card h-card h-c-' +
id +
(small || SMALL_CARDS.includes(id) ? " h-small" : "") +
'" data-a="healthOpen" data-k="' +
id +
'"><b class="n4-ct">' +
title +
"</b>" +
CARD_ARROW +
'<strong class="h-n">' +
value +
(unit ? "<small" + (unit.length > 3 ? ' class="far"' : "") + ">" + unit + "</small>" : "") +
"</strong>" +
body +
"</a>";
ACT.healthOpen = el => {
const k = "n4b_" + el.dataset.k;
if (!HOME_PAGES[k]) return;
freshCard(el.closest && el.closest("[data-hp]")); // the card says what its page says, also after he comes back
const st = graphState(k);
st.r = "D"; // a page opens on its newest day
st.pick = null;
openPage({ kind: k });
};
const HEALTH_CARDS = [
["rings", ringsCard],
["sleep", sleepCard],
["heart", heartCard],
["steps", stepsCard],
["bed", bedCard],
["nap", napCard],
["energy", energyCard],
["hrv", hrvCard],
["kcal", kcalCard],
["stress", stressCard],
["load", balanceCard],
["ox", oxCard],
["zones", zonesCard],
["rest", restCard],
["still", stillCard],
["vo2", vo2Card],
["breath", breathCard],
["wos", wosCard],
["skin", skinCard],
];
const healthCardsNow = () => {
const card = id => HEALTH_CARDS.find(c => c[0] === id);
return [card("rings")].concat(healthOrder().map(card));
};
const SLOW_CARDS = ["rings", "ox", "vo2", "wos"];
function readyHealth() {
const id = SLOW_CARDS.shift(),
d = newestBandDay();
if (id && bandDay(d)) HEALTH_CARDS.find(c => c[0] === id)[1](d);
return !!id;
}
let healthShown = {}; // what stands on the page, by name
let yearReady = false;
function readyTheYear(i) {
if (i > 400) return readyMenu();
const busy = TAB !== "levels" || document.hidden || healthGlide || Date.now() - lastTouch < 400;
if (!busy) for (let j = 0; j < 4; j++) bandDay(shiftDay(TODAY, -i - j));
setTimeout(() => readyTheYear(busy ? i : i + 4), busy ? 500 : 24);
}
function healthTabHtml() {
const d = newestBandDay();
if (!yearReady) {
yearReady = true;
setTimeout(() => readyTheYear(28), 1200);
}
healthShown = {};
return wrapHomePage(
"n4health",
'<i class="h-sky-up"></i><div class="h-sky"></div><div class="n4-dhead"><h1 class="n4-lt">Summary</h1>' +
HEALTH_MENU_BUTTON +
'</div><div class="n4-dpad h-tab">' +
(bandDay(d)
? healthCardsNow()
.map(c => '<div data-hp="' + c[0] + '">' + (healthShown[c[0]] = c[1](d)) + "</div>")
.join("")
: '<div class="n4-card h-none"><b class="n4-ct">No numbers yet</b></div>') +
"</div>"
);
}
function freshCard(el) {
const d = newestBandDay(),
c = el && HEALTH_CARDS.find(x => x[0] === el.dataset.hp),
h = c && bandDay(d) ? c[1](d) : "";
if (!c || h === healthShown[c[0]]) return;
el.classList.add("still");
el.innerHTML = healthShown[c[0]] = h;
}
function freshenHealth() {
const box = TAB === "levels" && !PAGE && $("#main .h-tab");
if (!box || document.hidden || openSheetName || healthGlide || editing || holdMenu || Date.now() - lastTouch < 1500) return;
$$("[data-hp]", box).forEach(freshCard);
}
let energyShown = null;
function showEnergyOnTab() {
const d = bandDay(newestBandDay()),
e = d && energyNow(d),
v = e == null ? 100 : Math.round(between(e, 3, 100) / 3) * 3; // small steps: the bar makes new pictures of its icons for each one
if (v === energyShown || healthGlide || tabGlass.run) return;
energyShown = v;
$$("#tabs .en-r").forEach(c => c.setAttribute("stroke-dasharray", twoDigits(Math.min(59.7, (v / 100) * 59.7)) + " 99"));
$$("#tabs .en-h").forEach(g =>
g.setAttribute("transform", "translate(12 12.3) scale(" + twoDigits(0.78 + 0.22 * (v / 100)) + ") translate(-12 -12.3)")
);
$$('#tabs [data-tab="levels"]').forEach(b => (b.dataset.look = v)); // tells the glass bar that this icon changed (app/liquid-glass.js)
}
const lookAgain = () => {
freshenHealth();
showEnergyOnTab();
};
setTimeout(showEnergyOnTab, 350);
setInterval(lookAgain, 60000);
document.addEventListener("visibilitychange", () => {
if (!document.hidden) setTimeout(lookAgain, 1600);
});
function bootDone() {
const b = document.getElementById("nfboot");
if (!b) return;
b.classList.add("go");
setTimeout(() => b.remove(), 300);
}
setTimeout(bootDone, 6000);
const BOOT_AT = Date.now();
if ("serviceWorker" in navigator)
navigator.serviceWorker.addEventListener("message", e => {
if (!e.data || e.data.t !== "nitfit-updated") return;
if (Date.now() - BOOT_AT < 8000 && !sessionStorage.getItem("nitfit:reloaded")) {
sessionStorage.setItem("nitfit:reloaded", "1");
location.reload();
}
}); // never leave the spinner up, whatever happens
document.addEventListener("visibilitychange", async () => {
if (document.visibilityState !== "visible") return;
try {
if ("serviceWorker" in navigator)
navigator.serviceWorker
.getRegistration()
.then(r => r && r.update())
.catch(() => {});
const t = await (await fetch("index.html?nfcheck=" + Date.now(), { cache: "no-store" })).text(),
m = /app\.([0-9a-f]{10})\.js/.exec(t);
const cur = [...document.scripts].map(s => /app\.([0-9a-f]{10})\.js/.exec(s.src)).find(Boolean);
if (m && cur && m[1] !== cur[1] && !activeSession()) location.reload();
} catch (_) {}
});
async function boot() {
try {
await openLog();
} catch (e) {
bootDone();
$("#main").innerHTML =
'<div class="head"><div class="title">NitFit</div></div><p class="hint" style="padding:20px">NitFit could not open its storage. Close it and open it again.</p>';
return;
}
applyStartSettings();
render();
foldOnScroll($("#main"));
bindTabGlass();
requestAnimationFrame(bootDone);
if (activeSession()) {
PAGE = { kind: "log" };
renderPage();
}
if (KV.token) syncNow(true);
if ("serviceWorker" in navigator && isStandalone()) navigator.serviceWorker.register("sw.js").catch(() => {});
setInterval(() => {
const s = activeSession();
if (!s) return;
const P = pauseOf(s),
t = fmtClock(elapsed(s));
["#clock", "#mclock"].forEach(q => {
const el = $(q);
if (el) {
el.textContent = t;
el.classList.toggle("paused", !!P.at);
}
});
}, 1000);
let lastDay = today();
document.addEventListener("visibilitychange", () => {
if (document.visibilityState !== "visible") return;
if (today() !== lastDay) {
lastDay = today();
render();
}
if (KV.token) syncNow();
});
}
boot();