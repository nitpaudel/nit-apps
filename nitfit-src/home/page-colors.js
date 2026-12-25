// A page keeps the colour of the card he came from, through every level.

// both set in styles/colors.css: the orange of the app, and the colour of the day of the workout he is in
const ORANGE = ["var(--orange)", "var(--orange)", "var(--orange-track)"];
const WORK = ["var(--work)", "var(--work)", "var(--work-track)"];
const AQUA = ["#5DE0E6", "#00BFCE", "#00474D"];
const kindOfDayKey = dk =>
  (dk || "").startsWith("chest") ? "chest" : (dk || "").startsWith("back") ? "back" : (dk || "").startsWith("legs") ? "legs" : null;

// purple, maroon or yellow: the day of the page he looks at, of the workout that runs, or of the open day card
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

// the page keeps the colour you came from: Sets purple, a muscle page's rose, one workout's own colour, else teal
const PAGE_COLORS = { s: ["#D08FE6", "#C06ADA", "#3E1D49"], m: ["#F28AB2", "#EA5E96", "#4B1A2F"] };

// the colour a page of one exercise gets: from the page he is on, or from the row he tapped
const toneForExercise = el => toneOf(PAGE) || toneFromProfile || el.dataset.k || null;

// A page keeps the colour of the card you came from, through every level
// A tone is one letter on PAGE: w orange (Training score), l orange too (Workouts), d the day of the workout he is in, s violet, x aqua, m muscles and k Scale weight (the same rose), p champagne, b peach (Weigh-in). A card tapped inside a page is a new door.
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

// a page that is about to open takes the tone of the one it is opened from
function toneWhenOpening(p) {
  if (!p.tone && /^(wlog|preview|n4mon|n4wgrp|n4weighin|n4scale|n4body)$/.test(p.kind)) {
    const t = PAGE ? toneOf(PAGE) : toneFromProfile;
    if (t && (p.kind !== "n4weighin" || t === "k") && (p.kind !== "n4scale" || t === "b")) p.tone = t;
  }
  toneFromProfile = null;
}

// a finished Home page in the colour it was opened with
function colorPage(k, h) {
  const tone = (PAGE || {}).tone;
  if (k === "n4weighin") return reddenWeighIn(h);
  if (k === "n4body" && tone === "m") return h.replace('class="n4 n4-spg"', 'class="n4 n4-spg" style="--c-nav:var(--c-body)"');
  if (/^n4(scale|wgrp)$/.test(k) && tone === "b")
    return h.replace(/class="([^"]*n4-k-scale[^"]*)"/g, 'class="$1" style="--c:var(--c-weigh)"'); // Scale weight opened inside Weigh-in stays silver
  return h;
}

// the same for a sheet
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

// Scale weight opens a day in Weigh-in, its + the ruler and its calendar: all stay red
const isRedWeighIn = () => {
  const k = (PAGE || {}).kind;
  return toneOf(PAGE) === "k" && /^n4(scale|wgrp|weighin)$/.test(k);
};
const reddenWeighIn = h => (isRedWeighIn() ? h.replace(/class="([^"]*n4-k-weigh[^"]*)"/g, 'class="$1" style="--c:var(--c-scale)"') : h);
ACT.n6recs = () => openProfile(["rec"]); // PRs opens the list of records, so the card's record is its first row
