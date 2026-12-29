// The Trump card, the drawing: puts one moment of the story (workout/trump-story.js) on a canvas with the graphics chip.
// If the chip is not there, workout/trump-paint-2d.js draws the same moment.
// SPEED: everything slow (pictures, programs, the muscles of today) happens before he opens the page, in small steps, see trumpStudio()
// in workout/trump-card.js. While he holds, a picture is only a few plain shapes.

const trumpHex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
// the light, middle and dark colour of a day and its white. on: an element that has the colours of that day
function trumpColours(on) {
  const c = getComputedStyle(on),
    [a, b, d] = ["--trump-a", "--trump-b", "--trump-c"].map(k => trumpHex(c.getPropertyValue(k).trim()));
  return { a, b, c: d, w: a.map(v => 0.42 + 0.58 * v) };
}

// The pictures: the body as fine lines, front and back, and the shape of every muscle that is trained today
const trumpPictures = {};
const trumpPicture = src =>
  (trumpPictures[src] =
    trumpPictures[src] ||
    new Promise(done => {
      const im = new Image();
      im.crossOrigin = "anonymous"; // the dots of the picture are read, so it must be allowed also on a test address
      im.onload = () =>
        im.decode
          ? im.decode().then(
              () => done(im),
              () => done(im)
            )
          : done(im);
      im.onerror = () => {
        delete trumpPictures[src];
        done(null);
      };
      im.src = src;
    }));
const TRUMP_LINES = ["front", "back"].map(v => "pictures/body/lines-" + v + ".webp"),
  TRUMP_GRAIN_LINES = "pictures/body/lines-grains.webp", // both bodies side by side and small: where the grains of dust begin
  TRUMP_MASK = [300, 614];
const trumpBody = { muscle: {}, small: null, lines: null };
// lines: the body in fine lines, front and back. muscle: the shape of every muscle that is needed, 300 x 614. masks: from trumpCast
async function loadTrumpBody(masks) {
  const [w, h] = TRUMP_MASK,
    B = trumpBody,
    all = await Promise.all(TRUMP_LINES.concat(TRUMP_GRAIN_LINES).map(trumpPicture)),
    need = {};
  if (all.some(im => !im)) throw new Error("no body");
  B.lines = all.slice(0, 2);
  masks.forEach(q => q && q.m.forEach(([m]) => B.muscle[q.side + m] || (need[q.side + m] = bodyMaskSrc(q.side ? "back" : "front", m))));
  const names = Object.keys(need),
    ims = await Promise.all(names.map(k => trumpPicture(need[k])));
  let x = null;
  const read = (im, sx, iw, ih, cw, ch, from) => {
    x = x || document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    x.canvas.width = cw;
    x.canvas.height = ch;
    x.drawImage(im, sx, 0, iw, ih, 0, 0, cw, ch);
    const d = x.getImageData(0, 0, cw, ch).data,
      out = new Uint8Array(cw * ch);
    for (let i = 0; i < out.length; i++) out[i] = d[i * 4 + from];
    return out;
  };
  for (let i = 0; i < names.length; i++) {
    if (!ims[i]) continue;
    B.muscle[names[i]] = read(ims[i], 0, ims[i].width, ims[i].height, w, h, 3);
    if (i % 3 === 2) await trumpBreath();
  }
  if (!B.small) {
    const one = side => read(all[2], 600 * side, 600, 1229, 600, 1229, 0),
      front = one(0);
    await trumpBreath();
    B.small = [front, one(1)];
  }
  return B;
}
// between two steps of the work the phone draws a picture, so nothing ever stands still
const trumpBreath = () => new Promise(go => (document.hidden ? setTimeout(go, 20) : requestAnimationFrame(() => setTimeout(go, 0))));

// how strongly every place of the body is lit. q: { side, m: [[muscle, how strong]] }
function trumpMask(body, q) {
  const out = new Uint8Array(TRUMP_MASK[0] * TRUMP_MASK[1]);
  if (q)
    q.m.forEach(([m, k]) => {
      const a = body.muscle[q.side + m];
      if (a) for (let i = 0; i < out.length; i++) if (a[i]) out[i] = 255 - ((255 - out[i]) * (255 - a[i] * k)) / 255;
    });
  return out;
}
// always the same grains for the same exercise
function trumpRandom(seed) {
  let a = seed * 7919 + 17;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// The dust of one exercise is made of its own lines: most grains start on the muscle. at: which part of the body, seed: a number of its own
// half: 0 a blade, .6 the big body behind the glass (only the muscle), .5 a whole used card
function trumpGrains(lines, mask, at, seed, count, half) {
  const big = half === 0.6,
    rnd = trumpRandom(seed + (big ? 50 : 1)),
    hw = half || TRUMP_HALF,
    hh = big ? 0.95 : 0.7,
    out = new Float32Array(count * 8),
    [mw] = TRUMP_MASK;
  let n = 0,
    tries = count * 40;
  while (n < count && tries-- > 0) {
    const x = (rnd() * 2 - 1) * hw,
      y = (rnd() * 2 - 1) * hh,
      bx = (at[0] + x * at[2]) | 0,
      by = (at[1] - y * at[2]) | 0,
      inside = bx >= 0 && bx < 600 && by >= 0 && by < 1229,
      l = inside ? lines[by * 600 + bx] / 200 : 0,
      m = inside && mask ? mask[Math.min(TRUMP_MASK[1] - 1, by >> 1) * mw + (bx >> 1)] / 255 : 0,
      rim = Math.max(0, 1 - Math.min(hw - Math.abs(x), hh - Math.abs(y)) / 0.008),
      much = big ? l * m : l * m * 1.3 + l * 0.12 + rim * 0.3 + 0.045;
    if (rnd() > much) continue;
    const o = n++ * 8;
    out[o] = x + (rnd() - 0.5) / 600;
    out[o + 1] = y + (rnd() - 0.5) / 600;
    out[o + 2] = ((hh - y) / (2 * hh)) * 0.72 + ((x + hw) / (2 * hw)) * 0.28 + rnd() * 0.09;
    out[o + 3] = big ? 0.9 : Math.min(1.1, much * 1.2 + 0.1);
    out[o + 4] = rnd();
    out[o + 5] = rnd();
    out[o + 6] = rnd();
    out[o + 7] = (0.0007 + rnd() * 0.001) * (rnd() > 0.96 ? 1.9 : 1) * (big ? 1.2 : 1);
  }
  return out.subarray(0, n * 8);
}
// the "30" in the corner of the card, like on a playing card
function trumpMarkPicture(minutes, large) {
  const cv = document.createElement("canvas"),
    x = cv.getContext("2d");
  cv.width = 500;
  cv.height = 700;
  x.fillStyle = "#000";
  x.fillRect(0, 0, 500, 700);
  x.fillStyle = "#fff";
  x.font = (large ? "600 64px" : "500 34px") + " -apple-system, 'SF Pro Text', Inter, system-ui, sans-serif";
  x.textBaseline = "middle";
  x.fillText(minutes, large ? 36 : 37, large ? 67 : 48);
  return cv;
}

// Makes a painter: jobs are the slow steps, one a picture, before it can draw. cast(cast, minutes) says who is in the story and the
// number on the card, colours(col) the light, size(w, h) the dots, paint(scene, clock) draws, end() gives the memory back
function trumpGlassPainter(cv, body) {
  const gl = cv.getContext("webgl2", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "high-performance",
  });
  if (!gl) return null;
  const P = {};
  let col = null,
    broken = false;
  // all programs are handed over at once: the phone makes them side by side while the pictures are uploaded
  for (const name of Object.keys(TRUMP_GL)) {
    const p = gl.createProgram();
    TRUMP_GL[name].forEach((text, i) => {
      const s = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER);
      gl.shaderSource(s, text);
      gl.compileShader(s);
      gl.attachShader(p, s);
    });
    gl.bindAttribLocation(p, 0, name === "dust" ? "p0" : "a");
    if (name === "dust") gl.bindAttribLocation(p, 1, "p1");
    gl.linkProgram(p);
    P[name] = { p, u: {} };
  }
  let now = null;
  const use = name => {
      now = P[name];
      gl.useProgram(now.p);
    },
    at = k => (k in now.u ? now.u[k] : (now.u[k] = gl.getUniformLocation(now.p, k))),
    f1 = (k, v) => gl.uniform1f(at(k), v),
    f2 = (k, a, b) => gl.uniform2f(at(k), a, b),
    v3 = (k, v) => gl.uniform3f(at(k), v[0], v[1], v[2]),
    i1 = (k, v) => gl.uniform1i(at(k), v),
    // which muscle picture: four lie in one, as its four colours
    pick = (k, ch, much) => gl.uniform4f(at(k), ...[0, 1, 2, 3].map(c => (c === ch % 4 ? much : 0)));

  // the pictures go to the chip once
  const wide = gl.getExtension("EXT_texture_filter_anisotropic"),
    texture = (unit, wrap, set, small) => {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      set();
      if (small) gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, small ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
      // a blade seen from the side stays sharp
      if (small && wide) gl.texParameterf(gl.TEXTURE_2D, wide.TEXTURE_MAX_ANISOTROPY_EXT, 4);
      return t;
    },
    [mw, mh] = TRUMP_MASK,
    maskTex = [],
    maskKey = [],
    masks = [];
  const setMasks = c => {
    for (let n = 0; n < 4; n++) {
      const key = JSON.stringify([0, 1, 2, 3].map(k => c.masks[n * 4 + k] || 0));
      if (maskKey[n] === key) continue;
      maskKey[n] = key;
      const d = new Uint8Array(mw * mh * 4);
      for (let k = 0; k < 4; k++) {
        const m = (masks[n * 4 + k] = trumpMask(body, c.masks[n * 4 + k]));
        if (c.masks[n * 4 + k]) for (let i = 0; i < m.length; i++) d[i * 4 + k] = m[i];
      }
      if (maskTex[n]) gl.deleteTexture(maskTex[n]);
      maskTex[n] = texture(2 + n, gl.CLAMP_TO_EDGE, () =>
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, mw, mh, 0, gl.RGBA, gl.UNSIGNED_BYTE, d)
      );
    }
  };
  let markTex = null,
    marked = "",
    large = false; // in the hand the number is large
  const mark = (minutes, how) => {
    if (how != null) large = how;
    if (marked === minutes + "/" + large) return;
    marked = minutes + "/" + large;
    if (markTex) gl.deleteTexture(markTex);
    markTex = texture(
      7,
      gl.CLAMP_TO_EDGE,
      () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, trumpMarkPicture(minutes, large)),
      true
    );
  };
  const buffer = (data, parts) => {
    const v = gl.createVertexArray(),
      b = gl.createBuffer(),
      all = parts.reduce((a, n) => a + n, 0);
    gl.bindVertexArray(v);
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    parts.reduce((o, n, i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, n, gl.FLOAT, false, all * 4, o * 4);
      return o + n;
    }, 0);
    return { v, n: data.length / all };
  };
  let who = null,
    soon = [];
  const quad = buffer(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), [2]),
    grains = {},
    // the same exercise keeps its dust when he picks another time
    grainsOf = d => {
      const e = d.used || who.ex[d.ch],
        k = (d.used ? JSON.stringify([e.side, e.m]) : e.id + d.ch) + (d.big ? " big" : "");
      return (grains[k] =
        grains[k] ||
        buffer(
          trumpGrains(body.small[e.side], masks[d.ch], e.at, d.ch, d.big ? 3500 : d.used ? 8000 : 6000, d.big ? 0.6 : d.used ? 0.5 : 0),
          [4, 4]
        ));
    },
    rnd = trumpRandom(5),
    airData = new Float32Array(90 * 8);
  for (let i = 0; i < 90; i++)
    airData.set([rnd() * 3 - 1.5, rnd() * 3.2 - 1.6, rnd() * 4 - 1.3, Math.pow(rnd(), 3) * 0.9, rnd(), rnd(), rnd(), 0.0011], i * 8);
  const air = buffer(airData, [4, 4]);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const cast = (c, minutes) => {
    who = c;
    setMasks(c);
    mark(minutes);
    // the grains are worked out while he still picks, one exercise a picture, so the first dust does not wait
    soon = c.ex.flatMap((e, i) => (e.n ? [] : [() => grainsOf({ ch: i, big: 0 }), () => grainsOf({ ch: i, big: 1 })]));
  };
  const eye = c => {
    v3("uEye", c.eye);
    gl.uniformMatrix3fv(at("uM"), false, [...c.r, -c.u[0], -c.u[1], -c.u[2], ...c.f]);
    f1("uF", c.F);
    f1("uCy", c.cy);
    f2("uR", cv.width, cv.height);
  };
  const colours = c => {
    v3("uA", c.a);
    v3("uB", c.b);
    v3("uC", c.c);
    v3("uW", c.w);
  };
  const flesh = c => {
    colours(c);
    // the lines where no muscle is lit: grey with a little of the day
    v3(
      "uCalm",
      c.c.map((v, i) => 0.3 * v + 0.7 * 0.95 * (0.65 * c.w[i] + 0.35 * [0.86, 0.88, 0.96][i]))
    );
  };
  const strip = () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

  function paint(S, clock) {
    const C = S.cam,
      W = cv.width,
      K = W / 886,
      soft = z => Math.abs(1 / C.focus - 1 / Math.max(z, 0.08)) * C.ap * C.F;
    gl.viewport(0, 0, W, cv.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindVertexArray(quad.v);
    if (S.page < 1) {
      use("room");
      colours(col);
      f2("uR", W, cv.height);
      f1("uCy", C.cy);
      f1("uPage", S.page);
      gl.uniform4f(at("uGl"), S.glow.x, S.glow.y, S.glow.r, S.glow.k);
      strip();
    }
    if (S.big) {
      const b = S.big;
      use("big");
      eye(C);
      flesh(col);
      i1("uL0", b.sides[0]);
      i1("uL1", b.sides[1]);
      i1("uM0", 2 + (b.ch[0] >> 2));
      i1("uM1", 2 + (b.ch[1] >> 2));
      pick("uCh", b.ch[0], b.lit[0]);
      pick("uCh1", b.ch[1], b.lit[1]);
      v3("uPos", b.pos);
      f1("uScale", b.scale);
      v3("uCrop", b.crop);
      f1("uSame", b.sides[0] === b.sides[1] ? 1 : 0);
      f1("uMix", b.mix);
      f1("uAl", b.a);
      strip();
    }
    const dustOf = (d, base) => {
      const g = base || grainsOf(d);
      gl.bindVertexArray(g.v);
      use("dust");
      eye(C);
      colours(d.col || col);
      v3("uPos", d.pos);
      gl.uniformMatrix3fv(at("uRm"), false, d.rm);
      f1("uScale", d.scale);
      f1("uGone", d.gone);
      f1("uFo", C.focus);
      f1("uAp", C.ap);
      f1("uAmp", d.a);
      f1("uAir", base ? 1 : 0);
      f1("uTime", clock);
      f1("uK", K);
      v3("uWind", d.wind);
      gl.drawArrays(gl.POINTS, 0, g.n);
    };
    S.dust.forEach(d => d.big && dustOf(d));
    S.sheets.forEach(q => {
      if (q.a < 0.004) return;
      gl.bindVertexArray(quad.v);
      use("glass");
      eye(C);
      flesh(q.col || col);
      i1("uL", q.side);
      i1("uM0", 2 + (q.ch >> 2));
      i1("uN", 6);
      pick("uCh", q.ch, 1);
      const R = q.rm,
        v = trumpSub(q.pos, C.eye),
        toward = v[0] * R[6] + v[1] * R[7] + v[2] * R[8],
        lx = v[0] * R[0] + v[1] * R[1] + v[2] * R[2],
        la = 2.1 + 0.25 * Math.sin(clock * 0.7) + R[6] * 0.9;
      v3("uPos", q.pos);
      gl.uniformMatrix3fv(at("uRm"), false, R);
      f1("uHw", q.hw);
      f1("uHh", 0.7);
      f1("uRad", q.r);
      f1("uTh", 0.05);
      f1("uScale", q.scale);
      f1("uSg", toward > 0 ? 1 : -1);
      f1("uSoft", q.fine ? 0 : Math.min(3, Math.log2(1 + 1.4 * soft(trumpDepth(C, q.pos)))));
      f1("uX", q.x);
      f1("uCard", q.card);
      f1("uSeed", q.seed);
      f1("uHot", q.hot);
      f1("uDim", q.dim);
      f1("uEdge", q.edge);
      f1("uDark", q.dark);
      f1("uAl", q.a);
      f1("uGone", q.gone);
      f2("uLd", Math.cos(la), Math.sin(la));
      f1("uFlash", q.flash);
      f1("uMag", q.mag);
      f1("uTurn", q.turn);
      f1("uFlip", q.flip);
      f1("uLook", R[6] * 1.1 + R[7] * 0.7);
      f1("uSheen", q.sheen);
      f1("uLit", q.lit || 0);
      v3("uBd", q.body || [0, 0, 0]);
      v3("uCrop", q.crop);
      // first the narrow side that looks at him, then the face
      f1("uSide", lx > 0 ? -1 : 1);
      strip();
      f1("uSide", 0);
      strip();
      const d = S.dust.find(d => !d.big && d.key === q.key);
      if (d) dustOf(d);
    });
    S.marks.forEach(m => {
      gl.bindVertexArray(quad.v);
      use("mark");
      eye(C);
      i1("uT", 7);
      v3("uPos", m.pos);
      gl.uniformMatrix3fv(at("uRm"), false, m.rm);
      f1("uScale", m.scale);
      f1("uFlip", m.flip);
      f1("uPart", m.part);
      f1("uSpot", m.spot || 0);
      v3("uBd", m.body || [0, 0, 0]);
      f1("uAl", m.a);
      strip();
    });
    if (S.page < 1)
      dustOf({ pos: [0, 0, 0], rm: [1, 0, 0, 0, 1, 0, 0, 0, 1], scale: 1, gone: 0, a: 0.5 * (1 - S.page), wind: [0, 0, 0] }, air);
  }
  return {
    canvas: cv,
    paint,
    cast,
    number: mark,
    colours: c => (col = c),
    jobs: [
      () => texture(6, gl.REPEAT, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 256, 256, 0, gl.RED, gl.UNSIGNED_BYTE, trumpClouds())),
      ...[0, 1].map(
        i => () => texture(i, gl.CLAMP_TO_EDGE, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, body.lines[i]), true)
      ),
      () => {
        broken = Object.keys(P).some(name => !gl.getProgramParameter(P[name].p, gl.LINK_STATUS));
      },
    ],
    more: () => (soon.length ? soon.shift()() || true : false),
    works: () => !broken && !gl.isContextLost(),
    size: (w, h) => {
      if (cv.width === w && cv.height === h) return;
      cv.width = w;
      cv.height = h;
    },
    end: () => {
      const x = gl.getExtension("WEBGL_lose_context");
      if (x) x.loseContext();
    },
  };
}
// soft clouds that repeat, so the dust does not begin along a straight line
function trumpClouds() {
  const n = 256,
    rnd = trumpRandom(3),
    out = new Uint8Array(n * n),
    sum = new Float32Array(n * n);
  [
    [8, 0.5],
    [16, 0.28],
    [32, 0.15],
    [64, 0.07],
  ].forEach(([k, amp]) => {
    const g = Array.from({ length: k * k }, rnd);
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const u = (x / n) * k,
          v = (y / n) * k,
          i = u | 0,
          j = v | 0,
          a = trumpStep01(0, 1, u - i),
          b = trumpStep01(0, 1, v - j),
          q = (p, r) => g[(r % k) * k + (p % k)];
        sum[y * n + x] += amp * ((q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b);
      }
  });
  for (let i = 0; i < out.length; i++) out[i] = Math.max(0, Math.min(255, (sum[i] - 0.2) * 425));
  return out;
}
