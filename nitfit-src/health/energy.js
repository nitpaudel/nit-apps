// Energy: what is left in him. A hill of level lines: each thin line is one step of energy and lasts as long as he had that much.
// It fills while he sleeps, and through the day the lines run out one by one.

const ENERGY_STOPS = h => [
  [0, "#fff27a"],
  [h * 0.3, "#ffd83a"],
  [h * 0.62, "#8fdc6a"],
  [h, "#1fb39a"],
];
// V: every half hour, all: how many the whole day has
function energyLines(V, all, w, h, key) {
  const top = 100,
    L = calmed(V, 1),
    X = L.map((_, i) => (Math.min(i + (i === 0 ? 0 : i === L.length - 1 ? 1 : 0.5), all) / all) * w),
    gap = Math.max(3, Math.round((top * 6.2) / h)),
    now = X[X.length - 1],
    done = L.length >= all;
  let d = "",
    still = "";
  for (let v = gap; v < top; v += gap) {
    const y = twoDigits(h - (v / top) * h);
    let from = L[0] >= v ? 0 : null;
    for (let i = 1; i < L.length; i++) {
      const cross = () => X[i - 1] + ((v - L[i - 1]) / (L[i] - L[i - 1])) * (X[i] - X[i - 1]);
      if (from == null && L[i] >= v && L[i - 1] < v) from = cross();
      else if (from != null && L[i] < v) {
        const to = cross();
        if (to - from > 2) d += "M" + twoDigits(from + 1) + " " + y + "H" + twoDigits(to - 1);
        from = null;
      }
    }
    if (from != null) {
      d += "M" + twoDigits(from + 1) + " " + y + "H" + twoDigits(now - (done ? 1 : 0));
      if (!done) still += "M" + twoDigits(now) + " " + y + "H" + twoDigits(Math.min(w, now + 44)); // what is still there fades into the coming hours
    }
  }
  const line = (p, c) =>
    '<path d="' + p + '" fill="none" stroke="url(#' + key + c + ')" stroke-width="1.75" stroke-linecap="' + (c ? "butt" : "round") + '"/>';
  return (
    "<defs>" +
    upDownColour(key, h, ENERGY_STOPS(h)) +
    '<linearGradient id="' +
    key +
    'f" gradientUnits="userSpaceOnUse" x1="' +
    twoDigits(now) +
    '" y1="0" x2="' +
    twoDigits(now + 44) +
    '" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="' +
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
    'f)"/></mask></defs>' +
    line(d, "") +
    (still ? '<g mask="url(#' + key + 'm)">' + line(still, "") + "</g>" : "")
  );
}
const energyNow = r => (r.day.energy && r.day.energy.length ? r.day.energy[r.day.energy.length - 1] : null);
const energyTop = r => (r.day.energy && r.day.energy.length ? Math.max(...r.day.energy) : null);
const energyLow = r => (r.day.energy && r.day.energy.length ? Math.min(...r.day.energy) : null);
const energyCard = d => {
  const V = bandDay(d).day.energy;
  if (!V || V.length < 2) return "";
  const w = cardGraphWidth(),
    h = 190;
  return healthCard(
    "energy",
    "Energy",
    V[V.length - 1],
    "",
    '<div class="h-in">' + graphSvg(w, h, hairlines(w, h, DAY_LINES) + energyLines(V, 48, w, h, "hec")) + axisWords(DAY_WORDS) + "</div>"
  );
};
addHealthPage("energy", {
  title: "Energy",
  day(d) {
    const V = bandDay(d).day.energy,
      w = pageGraphWidth() - 34,
      h = 300,
      y = v => h - (v / 100) * h,
      hi = Math.max(...V),
      lo = Math.min(...V.slice(V.indexOf(hi))),
      when = v => minuteClock(V.lastIndexOf(v) * 30);
    healthGlides.energyD = { xs: V.map((_, i) => (i + 0.5) / 48), head: i => headOf(minuteClock(i * 30), V[i]) };
    return {
      label: d === TODAY ? "Now" : "At the end of the day",
      value: String(V[V.length - 1]),
      html:
        '<div class="h-plot">' +
        glideBox("energyD", graphSvg(w, h, hairlines(w, h, DAY_LINES, [25, 50, 75, 100].map(y)) + energyLines(V, 48, w, h, "hep"))) +
        sideNumbers([25, 50, 75, 100], y) +
        axisWords(DAY_WORDS) +
        "</div>",
      below: fourNumbers([
        ["Highest", hi, "#ffe14a", when(hi)],
        ["Lowest", lo, "#35c3a0", when(lo)],
        ["Filled in the night", "+" + Math.max(0, hi - V[0])],
        ["Used", hi - V[V.length - 1]],
      ]),
    };
  },
  range(r) {
    // a week: a ladder for every day, from the lowest to the highest
    return measureRange("energy", r, {
      of: energyTop,
      show: v => String(Math.round(v)),
      label: "Highest",
      from: 0,
      to: 100,
      beside: ds => ["Lowest", Math.round(bandMean(ds, energyLow))],
      draw(P, F) {
        const lines = d => '<path d="' + d + '" fill="none" stroke="url(#' + F.key + ')" stroke-width="1.75" stroke-linecap="round"/>',
          defs = "<defs>" + upDownColour(F.key, F.h, ENERGY_STOPS(F.h)) + "</defs>";
        if (F.r === "W")
          return (
            defs +
            P.map((p, i) => {
              let d = "";
              for (let v = Math.ceil(bandMean(p.ds, energyLow) / 3) * 3; v <= p.v; v += 3)
                d += "M" + twoDigits(p.x - 11) + " " + twoDigits(F.y(v)) + "H" + twoDigits(p.x + 11);
              return lines(d).replace("<path", '<path data-i="' + i + '"');
            }).join("")
          );
        // many days: the level lines run on for as long as the days reached them
        const hi = calmed(
            P.map(p => p.v),
            F.r === "Y" ? 3 : 1
          ),
          lo = calmed(
            P.map(p => bandMean(p.ds, energyLow)),
            F.r === "Y" ? 3 : 1
          ),
          at = (L, x) => {
            let i = 1;
            while (i < P.length - 1 && P[i].x < x) i++;
            const f = between((x - P[i - 1].x) / (P[i].x - P[i - 1].x || 1), 0, 1);
            return L[i - 1] + (L[i] - L[i - 1]) * ((1 - Math.cos(Math.PI * f)) / 2);
          },
          x1 = F.end * F.w;
        let d = "";
        for (let v = 3; v < 100; v += 3) {
          let from = null;
          for (let x = 1; x <= x1 + 1; x += 1) {
            const inside = x <= x1 && at(lo, x) <= v && at(hi, x) >= v;
            if (inside && from == null) from = x;
            else if (!inside && from != null) {
              if (x - from > 4) d += "M" + twoDigits(from + 1) + " " + twoDigits(F.y(v)) + "H" + twoDigits(x - 2);
              from = null;
            }
          }
        }
        return defs + lines(d);
      },
    });
  },
});
