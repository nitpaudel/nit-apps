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
      for (let k = from; k < to; k += 12) P.push(k);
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
      burnCoil(D.kcal, D.active, usualKcal(d), 158, "hcc") +
      "</div>"
  );
};
addHealthPage("kcal", {
  title: "Calories",
  day(d) {
    const D = bandDay(d).day,
      u = usualKcal(d);
    return {
      label: d === TODAY ? "Burned so far" : "Burned",
      value: settingNumber(D.kcal),
      side: D.active != null && ["By moving", '<span style="color:' + FIRE + '">' + settingNumber(D.active) + "</span>"],
      html: '<div class="h-plot h-round">' + burnCoil(D.kcal, D.active, u, Math.min(300, pageGraphWidth()), "hcp") + "</div>",
      below: simpleRows([
        D.active != null && ["By just being alive", settingNumber(D.kcal - D.active)],
        u && ["Usual whole day", settingNumber(Math.round(u))],
      ]),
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
          '<defs><linearGradient id="' +
          F.key +
          '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0a0"/><stop offset=".45" stop-color="' +
          FIRE +
          '"/><stop offset=".72" stop-color="#ffc04a"/><stop offset="1" stop-color="#e8304a"/></linearGradient>' +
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
              lean = half * 0.5 * Math.sin(i * 2.1 + 0.8),
              flame = (size, more) => {
                const q = (x, k) => twoDigits(p.x + x * size) + " " + twoDigits(foot - 2 - (H - 2) * k * size);
                return (
                  '<path d="M' +
                  [q(0, 0) + "C" + q(-half * 1.75, 0.1), q(-half * 0.95, 0.52), q(lean, 1)].join(" ") +
                  "C" +
                  [q(lean * 0.4 + half * 0.35, 0.62), q(half * 1.8, 0.3), q(0, 0)].join(" ") +
                  'Z" fill="' +
                  FIRE +
                  '" fill-opacity=".07" stroke="url(#' +
                  F.key +
                  ')" stroke-width="1.5" stroke-linejoin="round" ' +
                  more +
                  "/>"
                );
              };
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
