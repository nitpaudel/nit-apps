// The D W M Y switch and the pieces of the plain muscle page (opened from an exercise in a workout).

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

// The range switcher. Same glass thumb, same spring and squish as the bottom bar.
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

// Drag it like the bottom bar: the thumb swells, follows the finger, snaps home with a spring.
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

// weighted sets per muscle over the last n days (main muscle 1, others 0.5)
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
