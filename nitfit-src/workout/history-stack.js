// A list of workouts, stacked per month like iPhone notifications.

// History: cards stack at the bottom like notifications on the lock screen, and fan out as you scroll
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

// History: workouts stack per month like iPhone notifications. Tap a stack and it opens into the
// full list; Show less folds it back. Scrolling, cards that reach the bottom tuck under each other.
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
  // the list takes its new height at once and everything under it slides over from where it stood, by transform only.
  // The words of a card show once it is clear of the one in front, so no text is ever cut in half on the way.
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
  // the cards that reach the bottom now stick there with CSS (position: sticky), which the iPhone moves
  // in step with your finger. Before, the script moved them a frame late, so scrolling up made them shake.
  // The script only adds the small peek, the narrowing and the fades, which a late frame cannot make jump.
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
  // first read where every list stands, then write. Reading and writing in turns made the phone lay the page out again for each month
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
