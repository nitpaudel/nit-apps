// The Trump card, the drawing without the graphics chip: the same moment of the same story (workout/trump-story.js), drawn with plain
// shapes and pictures that are coloured once before. Same functions as trumpGlassPainter in workout/trump-paint.js.
function trumpFlatPainter(cv, body) {
  const x = cv.getContext("2d"),
    [mw, mh] = TRUMP_MASK,
    rgb = (c, k) => "rgba(" + c.map(v => Math.round(Math.min(1, v) * 255)).join() + "," + k.toFixed(3) + ")",
    mix = (a, b, k) => a.map((v, i) => v * (1 - k) + b[i] * k),
    pics = {},
    grains = {},
    lineData = {};
  let who = null,
    col = null,
    masks = [],
    number = 30;

  // a part of the body, w x h dots, already in the colours of the day. lit: which muscle picture shines, -1 none
  function tinted(key, side, box, w, h, lit, c, hot, dim) {
    if (pics[key]) return pics[key];
    const out = document.createElement("canvas"),
      src = lineData.x || (lineData.x = document.createElement("canvas").getContext("2d", { willReadFrequently: true })),
      calm = mix(c.c, mix(c.w, [0.86, 0.88, 0.96], 0.35), 0.7);
    src.canvas.width = out.width = w;
    src.canvas.height = out.height = h;
    const im = body.lines[side],
      kx = im.width / 600,
      ky = im.height / 1229;
    src.drawImage(im, box[0] * kx, box[1] * ky, box[2] * kx, box[3] * ky, 0, 0, w, h);
    const d = src.getImageData(0, 0, w, h),
      p = d.data;
    for (let y = 0, o = 0; y < h; y++)
      for (let i = 0; i < w; i++, o += 4) {
        const bx = ((box[0] + (box[2] * i) / w) * mw) / 600,
          by = ((box[1] + (box[3] * y) / h) * mh) / 1229,
          at = (by | 0) * mw + (bx | 0),
          inside = bx >= 0 && bx < mw && by >= 0 && by < mh;
        let m = 0;
        if (inside && lit >= 0 && masks[lit]) m = masks[lit][at] / 255;
        const l = inside ? Math.pow(Math.min(1.35, (p[o] / 255) * 1.28), 0.8) * 1.1 : 0,
          soft = (0.1 * l + 0.62 * Math.pow(l, 1.5)) * dim * (1 - m),
          s = trumpStep01(0.08, 0.58, l),
          v = trumpStep01(0.62, 1.08, l) * 0.55,
          strong = (l * 0.3 + 1.15 * Math.pow(l, 1.6)) * hot * m;
        for (let n = 0; n < 3; n++) {
          const light = calm[n] * soft + ((c.b[n] * 0.85 * (1 - s) + c.a[n] * s) * (1 - v) + v * c.w[n]) * strong;
          p[o + n] = 255 * (1 - Math.exp(-light * 1.38));
        }
        // only the lines cover something, between them it stays clear glass
        const top = Math.max(p[o], p[o + 1], p[o + 2], 1);
        for (let n = 0; n < 3; n++) p[o + n] *= 255 / top;
        p[o + 3] = top;
      }
    out.getContext("2d").putImageData(d, 0, 0);
    return (pics[key] = out);
  }
  const blade = i => {
    const e = who.ex[i],
      s = e.at[2];
    return tinted(
      "b" + e.id + i,
      e.side,
      [e.at[0] - TRUMP_HALF * s, e.at[1] - 0.7 * s, 2 * TRUMP_HALF * s, 1.4 * s],
      336,
      868,
      i,
      col,
      2.5,
      1.35
    );
  };
  const face = (key, side, at, lit, c) =>
    tinted(key + "s" + side, side, [at[0] - 0.5 * at[2], at[1] - 0.7 * at[2], at[2], 1.4 * at[2]], 620, 868, lit, c, 2.1, 1.5);
  const whole = (side, lit) => tinted("w" + side + "," + lit, side, [0, 0, 600, 1229], 900, 1844, lit, col, 1.45, 1);

  // the outline of a blade, seen from the front, as points
  function outline(s) {
    const pts = [],
      corner = (cx, cy, r, from) => {
        for (let i = 0; i <= 6; i++) {
          const a = ((from + i / 6) * Math.PI) / 2;
          pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
        }
      },
      l = s.card && s.x - s.hw < -0.49 ? 0.11 : s.r,
      r = s.card && s.x + s.hw > 0.49 ? 0.11 : s.r;
    corner(s.hw - r, 0.7 - r, r, 0);
    corner(-s.hw + l, 0.7 - l, l, 1);
    corner(-s.hw + l, -0.7 + l, l, 2);
    corner(s.hw - r, -0.7 + r, r, 3);
    if (!s.gone) return pts;
    // only what is not dust yet
    const K = s.gone * 1.5 - 0.1,
      e = p => ((0.7 - p[1]) / 1.4) * 0.72 + ((p[0] + s.hw) / (2 * s.hw)) * 0.28 - K,
      out = [];
    pts.forEach((p, i) => {
      const n = pts[(i + 1) % pts.length],
        a = e(p),
        b = e(n);
      if (a > 0) out.push(p);
      // cut: where the glass ends and the dust begins there is no edge
      if (a > 0 !== b > 0) out.push([p[0] + ((n[0] - p[0]) * a) / (a - b), p[1] + ((n[1] - p[1]) * a) / (a - b), a > 0]);
    });
    return out;
  }
  // cut: the point after which the outline has a gap
  const trace = (pts, cut) => {
    const n = pts.length,
      from = cut >= 0 ? cut + 1 : 0;
    x.beginPath();
    for (let i = 0; i < n; i++) {
      const p = pts[(from + i) % n];
      x[i ? "lineTo" : "moveTo"](p[0], p[1]);
    }
    if (!(cut >= 0)) x.closePath();
  };

  function paint(S, clock) {
    const C = S.cam,
      W = cv.width,
      H = cv.height,
      see = p => trumpOnScreen(C, W, H, p),
      k = W / 390;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalCompositeOperation = "source-over";
    x.globalAlpha = 1;
    x.clearRect(0, 0, W, H);
    // the small card of the finished workout: fine lines made this small need the better way of shrinking
    x.imageSmoothingQuality = S.sheets[0] && S.sheets[0].fine ? "high" : "low";
    if (S.page < 1) {
      const gx = W / 2 + S.glow.x * H,
        gy = H * (C.cy - S.glow.y),
        g = x.createRadialGradient(gx, gy, 0, gx, gy, S.glow.r * H * 1.25);
      g.addColorStop(0, rgb(mix(col.c, col.b, 0.35), 0.3 + 0.5 * S.glow.k * 0.5));
      g.addColorStop(0.5, rgb(mix(col.c, col.b, 0.2), 0.2));
      g.addColorStop(1, rgb(col.c, 0));
      x.globalAlpha = 1 - S.page;
      x.fillStyle = "#000";
      x.fillRect(0, 0, W, H);
      x.fillStyle = g;
      x.fillRect(0, 0, W, H);
    }
    x.globalCompositeOperation = "lighter";
    if (S.big) {
      const b = S.big,
        z = trumpDepth(C, b.pos),
        at = see(b.pos),
        s = (C.F * b.scale) / z / b.crop[2],
        put = (im, al) => {
          if (al < 0.004) return;
          x.globalAlpha = Math.min(1, al);
          x.drawImage(im, at[0] - b.crop[0] * s, at[1] - b.crop[1] * s, 600 * s, 1229 * s);
        };
      [0, 1].forEach(n => {
        const a = b.a * (n ? b.mix : 1 - b.mix);
        put(whole(b.sides[n], b.ch[n]), a * b.lit[n]);
        put(whole(b.sides[n], -1), a * (1 - b.lit[n]));
      });
      // it ends softly above the words
      const low = see([b.pos[0], b.pos[1] - 0.78 * b.scale, b.pos[2]])[1],
        high = see([b.pos[0], b.pos[1] - 0.34 * b.scale, b.pos[2]])[1],
        fade = x.createLinearGradient(0, high, 0, low);
      fade.addColorStop(0, "rgba(0,0,0,0)");
      fade.addColorStop(1, "#000");
      x.globalCompositeOperation = "source-over";
      x.globalAlpha = Math.min(1, b.a);
      x.fillStyle = fade;
      x.fillRect(0, high, W, H - high);
      x.globalCompositeOperation = "lighter";
    }
    S.dust.forEach(d => d.big && dustOf(d, see, C));
    S.sheets.forEach(s => {
      if (s.a < 0.01) return;
      const c0 = s.col || col,
        put = (p, z) => see(trumpApply(s.rm, [p[0], p[1], z]).map((v, i) => s.pos[i] + v * s.scale)),
        pts = outline(s);
      if (pts.length > 2) {
        const toward = trumpDot(trumpSub(s.pos, C.eye), s.rm.slice(6)) > 0 ? -0.025 : 0.025,
          near = pts.map(p => put(p, toward)),
          far = pts.map(p => put(p, -toward)),
          left = put([-s.hw, 0], toward)[0],
          right = put([s.hw, 0], toward)[0],
          light = Math.min(1, 0.5 * s.edge),
          cut = pts.findIndex(p => p[2]);
        x.globalCompositeOperation = "source-over";
        x.globalAlpha = s.a;
        trace(near);
        x.fillStyle = "rgba(0,0,0," + (s.dark * 0.92).toFixed(3) + ")";
        x.fill();
        x.globalCompositeOperation = "lighter";
        trace(far, cut);
        x.lineWidth = 0.8 * k * s.scale;
        x.strokeStyle = rgb(mix(c0.b, c0.a, 0.45), 0.42 * light);
        x.stroke();
        // the picture in the glass, in narrow strips so it turns in depth
        const im = s.col ? face(s.key, s.side, s.crop, s.ch, c0) : s.card ? face("c" + s.ch, s.side, s.crop, s.ch, c0) : blade(s.i),
          wide = Math.abs(right - left);
        if (s.dim > 0 && wide > 1.5 * k) {
          x.save();
          trace(near);
          x.clip();
          const strips = Math.max(1, Math.min(28, Math.ceil(wide / (9 * k)))),
            half = s.card || s.col ? 0.5 : TRUMP_HALF,
            place = u => ((s.flip * (s.x + u * s.mag + s.turn) + half) / (2 * half)) * im.width;
          x.globalAlpha = s.a * (s.fine ? 1 : Math.min(1, 0.35 + 0.33 * s.dim));
          for (let i = 0; i < strips; i++) {
            const u0 = -s.hw + (2 * s.hw * i) / strips,
              u1 = u0 + (2 * s.hw) / strips,
              a = put([u0, 0.7], toward),
              b = put([u1, 0.7], toward),
              e = put([(u0 + u1) / 2, -0.7], toward),
              m = put([(u0 + u1) / 2, 0.7], toward),
              f0 = place(u0),
              f1 = place(u1),
              x0 = Math.min(a[0], b[0]),
              sx = Math.max(0, Math.min(f0, f1)),
              sw = Math.min(im.width - sx, Math.abs(f1 - f0));
            if (sw > 0.2) x.drawImage(im, sx, 0, sw, im.height, x0, m[1], Math.abs(b[0] - a[0]) + 0.6, e[1] - m[1]);
          }
          x.restore();
        }
        trace(near);
        x.globalAlpha = s.a;
        x.fillStyle = rgb(c0.b, 0.035 + 0.3 * s.flash);
        x.fill();
        trace(near, cut);
        x.lineWidth = 3.4 * k * s.scale;
        x.strokeStyle = rgb(mix(c0.b, c0.a, 0.5), 0.2 * light);
        x.stroke();
        x.lineWidth = 1.05 * k * Math.max(0.4, s.scale);
        const tall = x.createLinearGradient(0, Math.min(...near.map(p => p[1])), 0, Math.max(...near.map(p => p[1]))),
          edge = mix(c0.a, c0.w, 0.5);
        tall.addColorStop(0, rgb(edge, light));
        tall.addColorStop(0.55, rgb(edge, 0.45 * light));
        tall.addColorStop(1, rgb(edge, 0.85 * light));
        x.strokeStyle = tall;
        x.stroke();
      }
      const d = S.dust.find(d => !d.big && d.key === s.key);
      if (d) dustOf(d, see, C);
    });
    S.marks.forEach(m => {
      const s = m.part ? -1 : 1,
        at = (px, py) => see(trumpApply(m.rm, [px * m.flip, py, 0]).map((v, i) => m.pos[i] + v * m.scale)),
        a = at(-0.426 * s, 0.604 * s),
        b = at(-0.326 * s, 0.604 * s),
        c = at(-0.426 * s, 0.504 * s);
      x.save();
      // the same slant the card has
      x.setTransform((b[0] - a[0]) / 50, (b[1] - a[1]) / 50, (c[0] - a[0]) / 50, (c[1] - a[1]) / 50, a[0], a[1]);
      x.globalAlpha = m.a * 0.85;
      x.fillStyle = "#fff";
      x.font = "500 34px -apple-system, 'SF Pro Text', Inter, system-ui, sans-serif";
      x.textBaseline = "middle";
      x.textAlign = "left";
      x.fillText(number, 0, 0);
      x.restore();
    });
  }
  function dustOf(d, see, C) {
    const e = d.used || who.ex[d.ch],
      key = (d.used ? "used" + JSON.stringify(e.m) : e.id + d.ch) + (d.big ? " big" : ""),
      g = (grains[key] =
        grains[key] || trumpGrains(body.small[e.side], masks[d.ch], e.at, d.ch, d.used ? 2600 : 1400, d.big ? 0.6 : d.used ? 0.5 : 0)),
      dot = (cv.width / 390) * 0.95,
      now = d.gone * 1.5 - 0.18,
      c0 = d.col || col;
    x.globalCompositeOperation = "lighter";
    x.fillStyle = rgb(mix(c0.a, c0.w, 0.35), 1);
    for (let o = 0; o < g.length; o += 8) {
      const u = (now - g[o + 2]) / 0.62;
      if (u <= 0 || u >= 1) continue;
      const s = Math.pow(u, 1.1),
        v = g[o + 4],
        r2 = g[o + 5],
        r3 = g[o + 6],
        a = Math.pow(1 - u, 1.4) * (0.2 + 0.9 * r3 * r3) * d.a * Math.min(1, u * 25);
      if (a < 0.03) continue;
      const px = (g[o] + d.wind[0] * s * (0.35 + 0.9 * v) + Math.sin(g[o + 1] * 7 + u * 5 + v * 2.2) * 0.075 * s) * d.scale,
        py = (g[o + 1] + d.wind[1] * s * (0.3 + 0.9 * r2) + Math.cos(g[o] * 8 + u * 4 + v * 2) * 0.075 * s) * d.scale,
        pz = d.wind[2] * s * (r3 * 1.3 - 0.3) * d.scale,
        p = see(trumpApply(d.rm, [px, py, pz]).map((v, i) => d.pos[i] + v));
      x.globalAlpha = Math.min(1, a);
      x.fillRect(p[0], p[1], dot * (0.7 + r3 * 0.7), dot * (0.7 + r3 * 0.7));
    }
  }
  let soon = [];
  return {
    canvas: cv,
    jobs: [],
    works: () => true,
    colours: c => {
      if (JSON.stringify(c) !== JSON.stringify(col)) Object.keys(pics).forEach(k => delete pics[k]);
      col = c;
    },
    // the pictures are coloured before he holds, one at a time
    more: () => (soon.length ? soon.shift()() || true : false),
    paint,
    number: m => (number = m),
    cast: (c, minutes) => {
      number = minutes;
      const key = JSON.stringify(c.masks.map(q => q || 0))
        .split("],[")
        .join();
      who = c;
      if (paint.key !== key) {
        masks = c.masks.map(q => (q ? trumpMask(body, q) : null));
        Object.keys(pics).forEach(k => delete pics[k]);
      }
      paint.key = key;
      if (!c.ex.length) return (soon = []);
      const card = ch => face("c" + ch, ch < TRUMP_ALL_BACK ? c.side : 1 - c.side, ch < TRUMP_ALL_BACK ? c.base : c.behind, ch, col);
      soon = [TRUMP_ALL, TRUMP_KEPT, TRUMP_KEPT_BACK, TRUMP_ALL_BACK]
        .map(ch => () => card(ch))
        .concat(
          c.ex.flatMap((e, i) => [() => blade(i), () => whole(e.side, i)]),
          () => whole(c.side, TRUMP_KEPT)
        );
    },
    size: (w, h) => {
      const k = Math.min(1, 620 / w);
      cv.width = Math.round(w * k);
      cv.height = Math.round(h * k);
    },
    end: () => (cv.width = cv.height = 1),
  };
}
