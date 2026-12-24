// A page keeps the colour of the card he came from, through every level.

// 15.12 (Nit, 18 Dec 06:01): Apple pause sheet, round glass buttons, swipe anywhere,
// History page, more chips, cool-down pictures, full how-to, smoother sheets and minimize,
// and a new day overview page.
const IWTEAL = ["#5DE0E6", "#00BFCE", "#00474D"];
const iwKindDk = dk => (dk || "").startsWith("chest") ? "chest" : (dk || "").startsWith("back") ? "back" : (dk || "").startsWith("legs") ? "legs" : null;

// 15.40 (Nit, 24 Dec): the page keeps the colour you came from: Sets purple, a muscle page's rose, one workout's own colour, else teal
const IWFROM = { s: ["#D08FE6", "#C06ADA", "#3E1D49"], m: ["#F28AB2", "#EA5E96", "#4B1A2F"] };

// the colour a page of one exercise gets: from the page he is on, or from the row he tapped
const iwHxFrom = el => n6tone(PAGE) || N6FROM || el.dataset.k || null;

// 2) a page keeps the colour of the card you came from, through every level (chapter 04 of the book)
// A tone is one letter on PAGE: w orange (Training score), l orange too (Workouts), s violet, x aqua, m muscles and k Scale weight (the same rose), p champagne, b peach (Weigh-in). A card tapped inside a page is a new door.
const N6T = { w: ["#FF5A00", "#FF5A00", "#451D0A"], l: ["#FF5A00", "#FF5A00", "#451D0A"], s: ["#A98BFF", "#8F6BFF", "#2C2446"], x: ["#35D0E6", "#1FB9D0", "#0F3A41"], m: ["#FF6482", "#F4456A", "#4A1D28"], k: ["#FF6482", "#F4456A", "#4A1D28"], p: ["#E6C594", "#D2AC72", "#3F3525"], b: ["#C9CED9", "#9BA3B3", "#2B2E36"] };
Object.assign(IWFROM, N6T);
IWTEAL.splice(0, 3, ...N6T.x);
function n6tone(P) {
  if (!P) return null; if (P.tone) return P.tone; const k = String(P.kind || "");
  if (k === "n4sets") return "s"; if (k === "n4ex") return "x"; if (k === "n4workouts") return "l"; if (k === "n4score") return "w"; if (k === "n4mon") return P.w ? "l" : "s";
  if (/^n4m_/.test(k)) return "m"; if (/^n4(scale|wgrp)/.test(k)) return "k"; if (k === "n4weighin") return "b";
  const m = /^n4h_.+__([wlsxmkpb])$/.exec(k); return m ? m[1] : null;
}

// a page that is about to open takes the tone of the one it is opened from
function n6openTone(p) {
  if (!p.tone && /^(wlog|preview|n4mon|n4wgrp|n4weighin|n4scale|n4body)$/.test(p.kind)) {
    const t = PAGE ? n6tone(PAGE) : N6FROM;
    if (t && (p.kind !== "n4weighin" || t === "k") && (p.kind !== "n4scale" || t === "b")) p.tone = t;
  }
  N6FROM = null;
}

// a finished Home page in the colour it was opened with
function n6pageTone(k, h) {
  const tone = (PAGE || {}).tone;
  if (k === "n4weighin") return n6redden(h);
  if (k === "n4body" && tone === "m") return h.replace('class="n4 n4-spg"', 'class="n4 n4-spg" style="--c-nav:var(--c-body)"');
  if (/^n4(scale|wgrp)$/.test(k) && tone === "b") return h.replace(/class="([^"]*n4-k-scale[^"]*)"/g, 'class="$1" style="--c:var(--c-weigh)"');   // Scale weight opened inside Weigh-in stays silver
  return h;
}

// the same for a sheet
function n6sheetTone(html) {
  if (typeof html !== "string" || !PAGE || !(n6red() || PAGE.tone === "m")) return html;
  return n6redden(html).replace('class="n4 n4-shc"', 'class="n4 n4-shc" style="--c-nav:var(--c-' + (n6red() ? "scale" : "body") + ')"');
}
let N6FROM = null;   // a row on the Profile sheet says which colour its page gets
const n4psFrom = (tone, open) => { N6FROM = tone; try { open(); } finally { N6FROM = null; } };
const n6dye = (h, P) => { const t = P && N6T[P.tone]; return t ? h.replace(/--d1:[^;"]+;--d2:[^;"]+/, "--d1:" + t[0] + ";--d2:" + t[1]).replace(/--d3:[^;"]+/, "--d3:" + t[2]) : h; };

// Scale weight opens a day in Weigh-in, its + the ruler and its calendar: all stay red
const n6red = () => { const k = (PAGE || {}).kind; return n6tone(PAGE) === "k" && /^n4(scale|wgrp|weighin)$/.test(k); };
const n6redden = h => n6red() ? h.replace(/class="([^"]*n4-k-weigh[^"]*)"/g, 'class="$1" style="--c:var(--c-scale)"') : h;
ACT.n6recs = () => n4psOpen(["rec"]);   // PRs opens the list of records, so the card's record is its first row
