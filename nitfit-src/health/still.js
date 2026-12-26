// Sitting still: a line that lies flat while he sits, and hops in every hour he moves. The more he moved, the higher the hop.

const stillOf = r => r.day.still;
const HOP = "#c4f25a",
  FLAT = "#8b93a7";
const MOVED = 250; // steps in an hour that count as moving
const movedHours = r => (r.day.hours ? r.day.hours.filter(s => s >= MOVED).length : null);
// V: how high each piece hops, 0 is flat. all: how many pieces the whole width has
// awake: [from, to] in pieces, only there the flat line is drawn
function hops(V, all, w, h, tick, awake) {
  const s = w / all,
    y = h - 2;
  let flat = "",
    up = "",
    i = 0;
  while (i < V.length) {
    let e = i + 1;
    if (!V[i]) {
      while (e < V.length && !V[e]) e++;
      const a = Math.max(i, awake ? awake[0] : 0),
        b = Math.min(e, awake ? awake[1] : all);
      if ((b - a) * s > 5) flat += "M" + twoDigits(a * s + 2) + " " + y + "H" + twoDigits(b * s - 2);
    } else {
      // hours in a row are one long hop
      while (!tick && e < V.length && V[e]) e++;
      const a = i * s,
        b = e * s,
        H = y - (4 / 3) * Math.max(...V.slice(i, e)) * (h - 8),
        lean = (b - a) * 0.16;
      up +=
        "<path" +
        (tick ? ' data-i="' + i + '"' : "") +
        ' d="M' +
        [a + 1, y].map(twoDigits).join(" ") +
        "C" +
        [a + lean, H, b - lean, H, b - 1, y].map(twoDigits).join(" ") +
        '"/>';
    }
    i = e;
  }
  return (
    (V.length < all
      ? '<path d="M' + twoDigits(V.length * s + 2) + " " + y + "H" + w + '" stroke="rgba(235,235,245,.13)" stroke-width="1"/>'
      : "") +
    '<path d="' +
    flat +
    '" stroke="' +
    FLAT +
    '" stroke-width="2" stroke-linecap="round"/><g fill="' +
    HOP +
    '" fill-opacity=".07" stroke="' +
    HOP +
    '" stroke-width="2" stroke-linecap="round">' +
    up +
    "</g>"
  );
}
const hopsOfDay = (r, d) => {
  const past = Math.ceil(dayPart(d) * 24);
  return r.day.hours.slice(0, past).map(s => (s >= MOVED ? between(0.24 + 0.76 * Math.sqrt(s / 3200), 0, 1) : 0));
};
// from when he got up until he went to bed again, or until now
const awakeHours = (r, d) => {
  const n = d < TODAY && bandDay(shiftDay(d, 1)),
    bed = n && n.night.bed != null ? n.night.bed : 24;
  return [(r.night.up || 0) % 24, Math.min(d === TODAY ? dayPart(d) * 24 : 24, bed)];
};
const stillCard = d => {
  const r = bandDay(d);
  if (r.day.still == null || !r.day.hours) return "";
  const w = cardGraphWidth();
  return healthCard(
    "still",
    "Sitting still",
    hoursMinutesHtml(r.day.still),
    "",
    '<div class="h-in">' + graphSvg(w, 78, hops(hopsOfDay(r, d), 24, w, 78, false, awakeHours(r, d))) + axisWords(DAY_WORDS) + "</div>"
  );
};
addHealthPage("still", {
  title: "Sitting still",
  day(d) {
    const r = bandDay(d),
      w = pageGraphWidth(),
      V = hopsOfDay(r, d),
      up = awakeHours(r, d);
    healthGlides.stillD = {
      xs: V.map((_, i) => (i + 0.5) / 24),
      head: i =>
        i + 1 <= up[0] || i >= up[1]
          ? headOf(minuteClock(i * 60) + " to " + minuteClock(i * 60 + 60), "Asleep")
          : headOf(minuteClock(i * 60) + " to " + minuteClock(i * 60 + 60), settingNumber(r.day.hours[i]), "steps"),
    };
    return {
      label: "Sitting still",
      value: hoursMinutesHtml(r.day.still),
      side: [
        "Moved in",
        '<span style="color:' + HOP + '">' + movedHours(r) + smallUnit(movedHours(r) === 1 ? "hour" : "hours") + "</span>",
      ],
      html:
        '<div class="h-plot h-whole h-low">' +
        glideBox("stillD", graphSvg(w, 170, hops(V, 24, w, 170, false, awakeHours(r, d)))) +
        axisWords(DAY_WORDS) +
        "</div>",
      below: "",
    };
  },
  range(r) {
    return measureRange("still", r, {
      of: stillOf,
      show: v => hoursMinutesHtml(v),
      label: "Average a day",
      mark: false,
      grid: false,
      h: 190,
      months: "Y",
      grows: true,
      beside: ds => {
        const m = bandMean(ds, movedHours);
        return m == null ? null : ["Moved in", '<span style="color:' + HOP + '">' + Math.round(m) + smallUnit("hours") + "</span>"];
      },
      draw(P, F) {
        const M = P.map(p => bandMean(p.ds, movedHours) || 0),
          a = Math.min(...M),
          b = Math.max(...M);
        return hops(
          M.map(m => 0.3 + 0.7 * between((m - a) / (b - a || 1), 0, 1)),
          Math.max(P.length, Math.round(P.length / (F.end || 1))),
          F.w,
          F.h,
          true
        );
      },
    });
  },
});
