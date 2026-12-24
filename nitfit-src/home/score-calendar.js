// The calendar sheet with a ring for every day, and sharing a day.

// the calendar's own ring, measured from Apple's calendar: 38.8 pt wide, 8.3 pt thick, the round start sits right on
// 12 o'clock, and when the end comes back round to the start a small shadow shows where it stops
function n4calRing(f) {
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

// The ring calendar sheet (Apple Fitness's calendar), opened from the calendar button
function n4calHTML() {
  const first = Object.keys(N4DAY).sort()[0],
    cur = (PAGE && PAGE.day) || N4TODAY;
  let d = n4dt(first.slice(0, 8) + "01"),
    end = n4dt(N4TODAY);
  end = new Date(end.getFullYear(), end.getMonth() + 2, 0); // through next month
  let h = "";
  while (d <= end) {
    const y = d.getFullYear(),
      mo = d.getMonth(),
      n = new Date(y, mo + 1, 0).getDate(),
      lead = (new Date(y, mo, 1).getDay() + 7 - n4wsd()) % 7;
    // like Apple: the month's short name on its own row, over the column of its first day
    h +=
      '<section class="n4-cm" data-t="' +
      N4MON[mo] +
      " " +
      y +
      '"><div class="n4-cmh"><span style="grid-column:' +
      (lead + 1) +
      '">' +
      N4MON[mo].slice(0, 3) +
      '</span></div><div class="n4-cg">';
    for (let i = 0; i < lead; i++) h += "<i></i>";
    for (let k = 1; k <= n; k++) {
      const iso = n4iso(new Date(y, mo, k)),
        rec = N4DAY[iso],
        fu = iso > N4TODAY;
      h +=
        '<button class="n4-cd' +
        (fu ? " n4-fu" : "") +
        (iso === N4TODAY ? " n4-td" : "") +
        (iso === cur ? " n4-cur" : "") +
        '"' +
        (rec && !fu ? ' data-a="n4calday" data-d="' + iso + '"' : "") +
        "><b>" +
        k +
        "</b>" +
        (n7off(iso) ? n4calRing(0).replace("n4-k-score", "n4-k-score n7-gr") : n4calRing(rec && !fu ? rec.f : 0)) +
        "</button>";
    }
    h += "</div></section>";
    d = new Date(y, mo + 1, 1);
  }
  return (
    '<div class="n4 n4-calov n4-rcal" id="n4cal"><div class="n4-calsh"><div class="n4-calhd"><button class="n4-circ n4-calx" data-a="n4calx" aria-label="Close">' +
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h2 id="n4calt"></h2></div>' +
    '<div class="n4-calwk">' +
    n4wl()
      .split("")
      .map(l => "<span>" + l + "</span>")
      .join("") +
    '</div><div class="n4-calsc" id="n4calsc">' +
    h +
    "</div></div></div>"
  );
}
function n4calTitle() {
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
  document.body.insertAdjacentHTML("beforeend", n4calHTML());
  const ov = $("#n4cal"),
    sc = $("#n4calsc"),
    cur = (PAGE && PAGE.day) || N4TODAY;
  const el = sc.querySelector(".n4-cur") || sc.querySelector(".n4-td");
  // like Apple, the month opens from its first day, with the last week of the month before it above
  if (el) {
    const mo = el.closest(".n4-cm"),
      pv = mo.previousElementSibling,
      at = q => q.getBoundingClientRect().top - sc.getBoundingClientRect().top;
    sc.scrollTop = Math.max(0, pv ? at(pv.querySelector(".n4-cg").lastElementChild) : at(mo));
  }
  n4calTitle();
  sc.addEventListener("scroll", n4calTitle, { passive: true });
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
  if (PAGE && PAGE.kind === "n4score") n4goDay(d);
};

// a day picked on the calendar opens that day's Training score
const _w7calday = ACT.n4calday;
ACT.n4calday = el => {
  if (PAGE && PAGE.kind === "n4score") return _w7calday(el);
  const d = el.dataset.d;
  ACT.n4calx();
  openPage({ kind: "n4score", day: d });
};
ACT.n4share = () => {
  const c = n4c(),
    H = n4hist(),
    t =
      c.prof.name +
      " on NitFit: " +
      lvPl(finSessions().length, "workout") +
      ", " +
      lvPl(H.sets, "set") +
      ", " +
      lvPl(H.streak, "week") +
      " in a row.";
  if (navigator.share) navigator.share({ title: c.prof.name, text: t }).catch(() => {});
  else if (navigator.clipboard)
    navigator.clipboard.writeText(t).then(
      () => toast("Copied to share"),
      () => toast(t)
    );
};
