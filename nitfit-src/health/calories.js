// Calories: a coil that burns. One turn is 500, the bright end is what moving burned. The dark coil ahead is a usual whole day.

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
// one flame: its foot is at x, y, H is its height. half: how wide it is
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
// the hours of a day: embers glow all day long, and in every hour he moved a flame stands on them, as high as what it burned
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
      // the three colours of the coil by name, then the hours in which he burned it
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
  // many days: a row of thin candles. The stick is what he burned at rest, the flame on it what moving burned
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
              // a small flame is slim, a big one fills its place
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
