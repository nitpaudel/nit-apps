// Apple's Liquid Glass, drawn on a canvas in a worker: first for the tab bar (tabGlass), then for every D W M 6M Y switch (switchGlass).

// The glass is drawn by the graphics chip on its own worker thread, so it keeps moving even while a page
// is being drawn. It starts the moment a finger touches the bar. While it runs, one canvas draws the whole
// row: the plain row outside the bubble, and inside it a magnified, tinted copy that bends at the rim.
const tabGlass = { ok: false, ready: false, run: false, M: 16 };

// glassEngine runs in the worker (or on the page if workers can't draw). It only talks through messages.
function glassEngine(post) {
  const VS =
    "attribute vec2 a;varying vec2 vP;uniform vec2 uCan;void main(){vP=(a*.5+.5)*uCan;vP.y=uCan.y-vP.y;gl_Position=vec4(a,0.,1.);}";
  const FS =
    "precision highp float;varying vec2 vP;uniform sampler2D tA,tB;uniform vec2 uCan,uBar;uniform vec4 uLens,uTint,uPill;" +
    "uniform float uM,uMag,uRef,uBand,uRim,uDpr,uSh,uPA,uCA,uCh;" +
    "void main(){vec2 q=vP-vec2(uM);vec2 dl=q-uLens.xy;float hw=uLens.z,hh=uLens.w;" +
    "float sx=max(abs(dl.x)-(hw-hh),0.);vec2 e=vec2(sx*sign(dl.x),dl.y);float le=length(e);float d=le-hh;vec2 n=e/max(le,1e-3);" +
    "float ins=clamp(.5-d*uDpr,0.,1.);vec4 outc=texture2D(tA,vP/uCan);" +
    "float t=clamp(-d/(hh*.55),0.,1.);float k=(1.-t);k=k*k;" +
    "vec2 src=uLens.xy+dl/uMag-n*k*uRef;vec4 con=texture2D(tB,(src+vec2(uM))/uCan);" +
    "if(uCh>0.){vec2 o=n*k*uRef*uCh;vec4 cr=texture2D(tB,(src-o+vec2(uM))/uCan);vec4 cb=texture2D(tB,(src+o+vec2(uM))/uCan);con=vec4(cr.r,con.g,cb.b,max(max(cr.a,con.a),cb.a));}con*=uCA;" +
    "vec2 bc=uBar*.5;float bsx=max(abs(q.x-bc.x)-(bc.x-bc.y),0.);float bd=length(vec2(bsx,q.y-bc.y))-bc.y;" +
    "vec4 col=uPill*uPA;vec4 tc=uTint*clamp(.5+bd*uDpr,0.,1.);col=tc+col*(1.-tc.a);col=con+col*(1.-con.a);" +
    "float band=(1.-smoothstep(1.2,7.,-d))*smoothstep(0.,1.2,-d)*smoothstep(.45,.92,abs(n.y))*uBand;" +
    "col=vec4(col.rgb*(1.-band),col.a+band*(1.-col.a));" +
    "float rim=(1.-smoothstep(0.,1.6,-d))*(.28+.55*max(0.,dot(n,vec2(-.45,-.89)))+.3*max(0.,dot(n,vec2(.45,.89))))*uRim;" +
    "col=vec4(vec3(rim)+col.rgb*(1.-rim),rim+col.a*(1.-rim));" +
    "float ds=length(vec2(sx,dl.y-3.))-hh;float sh=(1.-ins)*exp(-max(ds,0.)/5.)*.22*uSh;" +
    "vec4 bl=outc+vec4(0.,0.,0.,sh)*(1.-outc.a);gl_FragColor=col*ins+bl*(1.-ins);}";
  let gl,
    U,
    cv,
    D,
    TA = [],
    TR = [],
    TB,
    S = null,
    raf = 0,
    shown = false;
  const now = () => performance.now();
  const RAF = typeof requestAnimationFrame === "function" ? requestAnimationFrame.bind(self) : f => setTimeout(() => f(now()), 16);
  const CAF = typeof cancelAnimationFrame === "function" ? cancelAnimationFrame.bind(self) : clearTimeout;
  let SW = null; // testing only (?lgsoft): the same glass drawn by the processor when a browser has no WebGL
  function init(c, soft) {
    cv = c;
    gl = cv.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
    if (!gl && soft) {
      SW = cv.getContext("2d");
      return;
    }
    if (!gl) throw new Error("no webgl");
    const sh = (t, s) => {
      const o = gl.createShader(t);
      gl.shaderSource(o, s);
      gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o));
      return o;
    };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error("link");
    gl.useProgram(pr);
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const al = gl.getAttribLocation(pr, "a");
    gl.enableVertexAttribArray(al);
    gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
    U = {};
    [
      "tA",
      "tB",
      "uCan",
      "uBar",
      "uLens",
      "uTint",
      "uPill",
      "uM",
      "uMag",
      "uRef",
      "uBand",
      "uRim",
      "uDpr",
      "uSh",
      "uPA",
      "uCA",
      "uCh",
    ].forEach(k => (U[k] = gl.getUniformLocation(pr, k)));
    gl.uniform1i(U.tA, 0);
    gl.uniform1i(U.tB, 1);
  }
  function tex(img, t) {
    if (SW) {
      const c = new OffscreenCanvas(img.width, img.height),
        x = c.getContext("2d");
      x.drawImage(img, 0, 0);
      const d = x.getImageData(0, 0, img.width, img.height).data,
        f = new Float32Array(d.length);
      for (let i = 0; i < d.length; i += 4) {
        const a = d[i + 3] / 255;
        f[i] = (d[i] / 255) * a;
        f[i + 1] = (d[i + 1] / 255) * a;
        f[i + 2] = (d[i + 2] / 255) * a;
        f[i + 3] = a;
      }
      return { w: img.width, h: img.height, f };
    }
    t = t || gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(p => gl.texParameteri(gl.TEXTURE_2D, p, gl.LINEAR));
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(p => gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE));
    return t;
  }
  function clr() {
    if (SW) SW.clearRect(0, 0, cv.width, cv.height);
    else {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
  }
  // the fragment shader above, line for line, run on the processor (testing only)
  function softDraw(TX, P) {
    const { cx, hw, hh, A } = P;
    const W = cv.width,
      H = cv.height,
      img = SW.createImageData(W, H),
      o = img.data,
      dpr = D.dpr,
      M = D.M,
      CW = D.CW,
      CH = D.CH;
    const ss = (a, b, x) => {
      const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
      return t * t * (3 - 2 * t);
    };
    const smp = (T, u, v, out) => {
      const X = u * T.w - 0.5,
        Y = v * T.h - 0.5,
        x0 = Math.floor(X),
        y0 = Math.floor(Y),
        fx = X - x0,
        fy = Y - y0;
      for (let c = 0; c < 4; c++) out[c] = 0;
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 2; i++) {
          const xx = Math.max(0, Math.min(T.w - 1, x0 + i)),
            yy = Math.max(0, Math.min(T.h - 1, y0 + j)),
            w = (i ? fx : 1 - fx) * (j ? fy : 1 - fy),
            k = (yy * T.w + xx) * 4;
          for (let c = 0; c < 4; c++) out[c] += T.f[k + c] * w;
        }
    };
    const t0 = D.tint,
      pc = D.pill,
      tint = [t0[0] * t0[3], t0[1] * t0[3], t0[2] * t0[3], t0[3] * A],
      pil = [pc[0] * pc[3], pc[1] * pc[3], pc[2] * pc[3], pc[3]];
    const PA = P.PA,
      mag = P.mag,
      ref = P.ref,
      bandK = P.band,
      rimK = P.rim,
      shK = P.sh,
      ca = P.ca,
      ch = P.ch,
      ly = D.H / 2,
      cr = [0, 0, 0, 0],
      cb = [0, 0, 0, 0];
    const oc = [0, 0, 0, 0],
      cc = [0, 0, 0, 0],
      bx = D.W / 2,
      by = D.H / 2;
    for (let py = 0; py < H; py++)
      for (let px = 0; px < W; px++) {
        const vx = (px + 0.5) / dpr,
          vy = (py + 0.5) / dpr,
          qx = vx - M,
          qy = vy - M,
          dx = qx - cx,
          dy = qy - ly;
        const sx = Math.max(Math.abs(dx) - (hw - hh), 0),
          ex = sx * Math.sign(dx),
          ey = dy,
          le = Math.hypot(ex, ey),
          d = le - hh,
          nx = ex / Math.max(le, 1e-3),
          ny = ey / Math.max(le, 1e-3);
        const ins = Math.max(0, Math.min(1, 0.5 - d * dpr));
        smp(TX, vx / CW, vy / CH, oc);
        const ds = Math.hypot(sx, dy - 3) - hh,
          sh = (1 - ins) * Math.exp(-Math.max(ds, 0) / 5) * 0.22 * shK;
        let r = oc[0],
          g = oc[1],
          b = oc[2],
          a = oc[3] + sh * (1 - oc[3]);
        if (ins > 0) {
          const tt = Math.max(0, Math.min(1, -d / (hh * 0.55))),
            k = (1 - tt) * (1 - tt);
          const sxp = cx + dx / mag - nx * k * ref + M,
            syp = ly + dy / mag - ny * k * ref + M;
          smp(TB, sxp / CW, syp / CH, cc);
          if (ch > 0) {
            const ox = nx * k * ref * ch,
              oy = ny * k * ref * ch;
            smp(TB, (sxp - ox) / CW, (syp - oy) / CH, cr);
            smp(TB, (sxp + ox) / CW, (syp + oy) / CH, cb);
            cc[0] = cr[0];
            cc[2] = cb[2];
            cc[3] = Math.max(cr[3], cc[3], cb[3]);
          }
          for (let c = 0; c < 4; c++) cc[c] *= ca;
          const bsx = Math.max(Math.abs(qx - bx) - (bx - by), 0),
            bd = Math.hypot(bsx, qy - by) - by,
            tf = Math.max(0, Math.min(1, 0.5 + bd * dpr));
          let c0 = pil[0] * PA,
            c1 = pil[1] * PA,
            c2 = pil[2] * PA,
            c3 = pil[3] * PA;
          const t3 = tint[3] * tf;
          c0 = tint[0] * tf + c0 * (1 - t3);
          c1 = tint[1] * tf + c1 * (1 - t3);
          c2 = tint[2] * tf + c2 * (1 - t3);
          c3 = t3 + c3 * (1 - t3);
          c0 = cc[0] + c0 * (1 - cc[3]);
          c1 = cc[1] + c1 * (1 - cc[3]);
          c2 = cc[2] + c2 * (1 - cc[3]);
          c3 = cc[3] + c3 * (1 - cc[3]);
          const band = (1 - ss(1.2, 7, -d)) * ss(0, 1.2, -d) * ss(0.45, 0.92, Math.abs(ny)) * bandK;
          c0 *= 1 - band;
          c1 *= 1 - band;
          c2 *= 1 - band;
          c3 = c3 + band * (1 - c3);
          const rim =
            (1 - ss(0, 1.6, -d)) * (0.28 + 0.55 * Math.max(0, -0.45 * nx - 0.89 * ny) + 0.3 * Math.max(0, 0.45 * nx + 0.89 * ny)) * rimK;
          c0 = rim + c0 * (1 - rim);
          c1 = rim + c1 * (1 - rim);
          c2 = rim + c2 * (1 - rim);
          c3 = rim + c3 * (1 - rim);
          r = c0 * ins + r * (1 - ins);
          g = c1 * ins + g * (1 - ins);
          b = c2 * ins + b * (1 - ins);
          a = c3 * ins + a * (1 - ins);
        }
        const i4 = (py * W + px) * 4;
        if (a > 0) {
          o[i4] = (r / a) * 255;
          o[i4 + 1] = (g / a) * 255;
          o[i4 + 2] = (b / a) * 255;
          o[i4 + 3] = a * 255;
        }
      }
    SW.putImageData(img, 0, 0);
  }
  function spring(key, target, k, z, dt) {
    const v = S[key + "v"],
      x = S[key],
      c = 2 * Math.sqrt(k) * z,
      a = -k * (x - target) - c * v;
    S[key + "v"] = v + a * dt;
    S[key] = x + S[key + "v"] * dt;
  }
  // the shape of the glass at this moment, used by both the graphics chip and the test drawing
  function shape() {
    const lens = { hw: D.tabW * (D.lw || 0.52), hh: D.H * (D.lh || 0.55) },
      pill = { hw: D.tabW / 2, hh: D.pillH / 2 };
    const p = Math.max(0, Math.min(1.15, S.s)),
      A = Math.max(0, Math.min(1, p)),
      sp = Math.abs(S.xv),
      q = S.q || 1;
    const hw = (pill.hw + (lens.hw - pill.hw) * p) * q,
      hh = (pill.hh + (lens.hh - pill.hh) * p) * (q < 1 ? 1 + (1 - q) * 0.35 : 1 - (q - 1) * 0.25);
    const cx = Math.max(hw - 6, Math.min(D.W - hw + 6, S.x));
    const pa = D.paHi
      ? (t => 1 - t * t * (3 - 2 * t))(Math.max(0, Math.min(1, (A - D.paLo) / (D.paHi - D.paLo))))
      : Math.max(0, 1 - A * 2.2);
    return {
      cx,
      hw,
      hh,
      A,
      PA: pa,
      mag: 1 + (D.mag == null ? 0.16 : D.mag) * A,
      ref: (8 * A + Math.min(9, sp * 0.004)) * (D.refK || 1),
      band: 0.42 * A,
      rim: Math.min(1, (D.rimLo ? Math.max(0, A - D.rimLo) / (1 - D.rimLo) : A) * 1.35) * (D.rimK || 1),
      sh: A * (D.shK || 1),
      ca: D.dim ? 1 - D.dim * Math.max(0, Math.min(1, (1 - q) / 0.15)) : 1,
      ch: (D.chroma || 0) * A,
    };
  }
  function draw() {
    const P = shape(),
      TX = (S.end ? TR : TA)[S.on] || TA[0];
    if (SW) return softDraw(TX, P);
    gl.viewport(0, 0, cv.width, cv.height);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, TX);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, TB);
    gl.uniform2f(U.uCan, D.CW, D.CH);
    gl.uniform2f(U.uBar, D.W, D.H);
    gl.uniform1f(U.uM, D.M);
    gl.uniform1f(U.uDpr, D.dpr);
    gl.uniform4f(U.uLens, P.cx, D.H / 2, P.hw, P.hh);
    const t = D.tint,
      pc = D.pill;
    gl.uniform4f(U.uTint, t[0] * t[3], t[1] * t[3], t[2] * t[3], t[3] * P.A);
    gl.uniform4f(U.uPill, pc[0] * pc[3], pc[1] * pc[3], pc[2] * pc[3], pc[3]);
    gl.uniform1f(U.uPA, P.PA);
    gl.uniform1f(U.uMag, P.mag);
    gl.uniform1f(U.uRef, P.ref);
    gl.uniform1f(U.uBand, P.band);
    gl.uniform1f(U.uRim, P.rim);
    gl.uniform1f(U.uSh, P.sh);
    gl.uniform1f(U.uCA, P.ca);
    gl.uniform1f(U.uCh, P.ch);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  // Are the icons and words really in the glass? The iPhone can throw its pictures away (another app needed the memory, or the bar was hidden
  // while they were made), and then the glass must not take the place of the real ones. So new pictures are drawn once and looked at before
  // anybody sees them, and again each time he comes back to the app
  function isBlank() {
    if (SW || !D.rows) return false;
    if (gl.isContextLost()) return true;
    const w = cv.width,
      px = new Uint8Array(w * 4);
    return [0, 1].some(end => {
      S = { x: D.centers[0], xv: 0, s: 0, q: 1, on: 0, end: !end };
      draw();
      S = null;
      return !D.rows.every(y => {
        gl.readPixels(0, cv.height - 1 - Math.round(y * D.dpr), w, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
        return px.some((v, i) => v > 110 && i % 4 < 3);
      });
    });
  }
  // the motion, measured frame by frame from Apple Fitness (iOS 26) and used by the tab bar and every switch.
  // A move is a critically damped spring (about 0.42 s to settle, quick start then a long soft slow down). The thumb
  // turns into clear glass while it travels, turns solid again in the last part of the trip, lands about 15% narrower
  // and then slowly relaxes to its full width.
  const LGM = { holdK: 520, flyK: 272, sK: 600, qK: 420, relaxK: 110, swell: 0.07, land: 0.85, vRef: 1600 };
  function loop() {
    if (!S) return;
    const tn = now(),
      DT = Math.min(0.034, Math.max(0.004, (tn - S.t) / 1000)) * (self.LGSLOW || 1);
    S.t = tn;
    const nSub = Math.max(1, Math.ceil(DT / 0.004)),
      dt = DT / nSub; // small steps, so the springs move the same at 60 and 120 frames a second
    for (let i = 0; i < nSub && S; i++) if (step(dt)) return;
    if (!S) return;
    draw();
    if (!shown) {
      if (gl && gl.isContextLost()) {
        S = null;
        return post({ t: "blank" });
      }
      shown = true;
      post({ t: "shown", id: S.id });
    }
    raf = RAF(loop);
  }
  function step(dt) {
    const vn = Math.min(1, Math.abs(S.xv) / LGM.vRef),
      segW = D.tabW;
    if (S.mode === "hold") {
      spring("x", S.tx, Math.abs(S.tx - S.x) > segW * 0.6 ? LGM.flyK : LGM.holdK, 1, dt);
      spring("s", 1, 500, 0.85, dt);
      spring("q", 1 + LGM.swell * vn, LGM.qK, 1, dt);
    } else if (S.mode === "pop") {
      spring("s", 1, 500, 0.85, dt);
      spring("q", 1, LGM.qK, 1, dt);
      if (now() - S.pt > 170 / (self.LGSLOW || 1)) {
        S.mode = "end";
        S.end = true;
        S.on = S.to;
      }
    } else if (S.mode === "fly") {
      spring("x", S.tx, LGM.flyK, 1, dt);
      const d = Math.abs(S.x - S.tx),
        far = S.d0 >= segW * 0.35,
        u = 1 - d / Math.max(S.d0, 1);
      spring("s", far ? Math.max(0, Math.min(1, (0.9 - u) / 0.3)) : 0, LGM.sK, 1, dt);
      spring("q", far && u > 0.88 ? LGM.land : 1 + LGM.swell * vn, LGM.qK, 1, dt);
      if (d < 0.8 && Math.abs(S.xv) < 25) {
        S.mode = "end";
        S.end = true;
        S.on = S.to;
      }
    } else if (S.mode === "end") {
      spring("x", S.tx, LGM.flyK, 1, dt);
      spring("s", -0.02, LGM.sK, 1, dt);
      spring("q", 1, LGM.relaxK, 1, dt);
      if (S.s <= 0.01 && Math.abs(S.q - 1) < 0.004 && Math.abs(S.qv) < 0.05 && Math.abs(S.x - S.tx) < 0.4) {
        S.s = 0;
        S.q = 1;
        S.x = S.tx;
        draw();
        const id = S.id;
        S = null;
        post({ t: "done", id });
        return true;
      }
    }
    return false;
  }
  function begin(x, on) {
    if (!S) {
      S = { x, xv: 0, s: 0, sv: 0, q: 1, qv: 0, tx: x, mode: "hold", on: Math.max(0, on), to: on, end: false, t: now() };
      shown = false;
      CAF(raf);
      raf = RAF(loop);
    } else {
      S.mode = "hold";
      S.end = false;
    }
  }
  return m => {
    try {
      if (m.t === "init") {
        init(m.cv, m.soft);
        return;
      }
      if (m.t === "tex") {
        D = m.d;
        if (cv.width !== D.pw || cv.height !== D.ph) {
          cv.width = D.pw;
          cv.height = D.ph;
        }
        TA = m.A.map((b, i) => tex(b, TA[i]));
        TR = m.R.map((b, i) => tex(b, TR[i]));
        TB = tex(m.B, TB);
        m.A.concat(m.R, [m.B]).forEach(b => b.close && b.close());
        S = null;
        CAF(raf);
        const blank = isBlank();
        clr();
        post({ t: blank ? "blank" : "ready" });
        return;
      }
      if (!D) return;
      if (m.t === "look" && !S) {
        if (isBlank()) post({ t: "blank" });
        else clr();
      }
      if (m.t === "down") {
        begin(m.from, m.on);
        if (m.re) S.on = Math.max(0, m.on);
        S.tx = m.x;
        if (S.id !== m.id) {
          S.id = m.id;
          shown = false;
        }
      } else if (m.t === "move") {
        if (S && S.mode === "hold") S.tx = m.x;
      } else if (m.t === "up") {
        if (S) {
          S.mode = "fly";
          S.tx = D.centers[m.idx];
          S.to = m.idx;
          S.d0 = Math.abs(S.x - S.tx);
        }
      } else if (m.t === "fly") {
        begin(D.centers[m.from], m.from);
        S.mode = m.from === m.to ? "pop" : "fly";
        S.pt = now();
        S.tx = D.centers[m.to];
        S.to = m.to;
        S.d0 = Math.abs(S.x - S.tx);
        if (S.id !== m.id) {
          S.id = m.id;
          shown = false;
        }
      } else if (m.t === "clear") {
        if (!S) clr();
      } else if (m.t === "stop") {
        S = null;
        CAF(raf);
        clr();
      } else if (m.t === "slow") self.LGSLOW = m.v;
    } catch (err) {
      post({ t: "error", e: String(err) });
    }
  };
}

// where the row sits right now, relative to the glass canvas; if it moved since the glass was drawn, redraw first
function tabGlassSignature() {
  const cap = $("#tabs .tcap");
  if (!cap) return "";
  return (
    tabButtons()
      .map(b => {
        const i = b.querySelector(".tic"),
          l = b.querySelector(".tlb");
        return [b.offsetLeft, b.offsetWidth, i.offsetTop, i.offsetLeft, l.offsetTop, l.offsetHeight, b.dataset.look].join(",");
      })
      .join("|") +
    "|" +
    cap.offsetWidth +
    "x" +
    cap.offsetHeight
  );
}
function tabGlassInPlace() {
  return !!tabGlass.ready;
}
function checkTabGlass() {
  if (!tabGlass.ok || tabGlass.run || !tabGlass.ready || document.hidden || $("#tabs").hidden) return;
  if (tabGlassSignature() !== tabGlass.sig) buildTabGlass();
}
setInterval(checkTabGlass, 1500);
function tellTabGlass(m, transfer) {
  if (tabGlass.worker) tabGlass.worker.postMessage(m, transfer || []);
  else if (tabGlass.local) tabGlass.local(m);
}
function onTabGlassMessage(m) {
  const T = $("#tabs");
  if (m.t === "ready") tabGlass.ready = true;
  else if (m.t === "shown") {
    if (tabGlass.run && m.id === tabGlass.rid) T.classList.add("lgon");
  } else if (m.t === "done") {
    if (m.id !== tabGlass.rid) return;
    tabGlass.renewed = 0; // it works
    endTabGlass();
    requestAnimationFrame(() => tellTabGlass({ t: "clear" }));
  } else if (m.t === "blank") {
    endTabGlass();
    renewTabGlass();
  } else if (m.t === "error") {
    console.error("glass", m.e);
    tabGlass.ok = tabGlass.ready = false;
    T.classList.remove("lgon");
    tabGlass.run = false;
  }
}
// the real icons, words and pill show again, on the open tab
function endTabGlass() {
  clearTimeout(tabGlass.safe);
  tabGlass.run = false;
  placeTabPill(true);
  $("#tabs").classList.remove("lgon");
}
// a glass that doesn't say in time that it has landed is put away
function landTabGlass() {
  clearTimeout(tabGlass.safe);
  tabGlass.safe = setTimeout(() => {
    if (!tabGlass.run) return;
    tellTabGlass({ t: "stop" });
    endTabGlass();
  }, 1600);
}
// a new glass with new pictures. Until it is ready, the plain bar answers the finger
function renewTabGlass() {
  tabGlass.ok = tabGlass.ready = false;
  if (tabGlass.worker) tabGlass.worker.terminate();
  tabGlass.cv.remove();
  tabGlass.cv = tabGlass.worker = tabGlass.local = null;
  tabGlass.renewed = (tabGlass.renewed || 0) + 1;
  if (tabGlass.renewed < 6) setTimeout(initTabGlass, 500);
}
function initTabGlass() {
  const cap = $("#tabs .tcap");
  if (!cap || tabGlass.cv) return;
  try {
    const cv = document.createElement("canvas");
    cv.className = "lgl";
    cap.appendChild(cv);
    tabGlass.cv = cv;
    let done = false;
    if (cv.transferControlToOffscreen && typeof Worker === "function" && !/[?&]noworker/.test(location.search)) {
      try {
        const src = "self.LGSLOW=1;const h=(" + glassEngine.toString() + ")(m=>postMessage(m));onmessage=e=>h(e.data);";
        const w = new Worker(URL.createObjectURL(new Blob([src], { type: "text/javascript" })));
        const off = cv.transferControlToOffscreen();
        w.onmessage = e => onTabGlassMessage(e.data);
        w.onerror = e => {
          console.error(e);
        };
        w.postMessage({ t: "init", cv: off }, [off]);
        tabGlass.worker = w;
        tabGlass.mode = "worker";
        done = true;
      } catch (err) {
        console.error(err);
      }
    }
    if (!done) {
      const h = glassEngine(m => setTimeout(() => onTabGlassMessage(m), 0));
      h({ t: "init", cv });
      tabGlass.local = h;
      tabGlass.mode = "page";
    }
    tabGlass.ok = true;
    buildTabGlass();
    if (tabGlass.bound) return;
    tabGlass.bound = true;
    window.addEventListener("resize", () => buildTabGlass());
    if (window.ResizeObserver)
      new ResizeObserver(() => {
        if (!tabGlass.run && cap.offsetWidth && (!tabGlass.ready || tabGlassSignature() !== tabGlass.sig)) buildTabGlass();
      }).observe(cap); // the bar goes away under every page; coming back at the same size it needs no new pictures
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible")
        setTimeout(() => {
          if (tabGlass.run) return;
          if (tabGlassSignature() !== tabGlass.sig) buildTabGlass();
          else tellTabGlass({ t: "look" });
        }, 400);
    });
    [600, 1800].forEach(t =>
      setTimeout(() => {
        if (!tabGlass.run && tabGlassSignature() !== tabGlass.sig) buildTabGlass();
      }, t)
    );
  } catch (err) {
    console.error(err);
    tabGlass.ok = false;
  }
}
const glassIconCache = {};
function loadGlassIcon(svg, color, px) {
  const c = svg.cloneNode(true);
  c.removeAttribute("class");
  c.setAttribute("color", color);
  c.setAttribute("width", px);
  c.setAttribute("height", px);
  const s = new XMLSerializer().serializeToString(c);
  if (glassIconCache[s]) return glassIconCache[s];
  const im = new Image();
  im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
  return (glassIconCache[s] = im.decode().then(() => im));
}
let tabGlassBuild = 0;
async function buildTabGlass() {
  if (!tabGlass.ok || tabGlass.run) return;
  const my = ++tabGlassBuild,
    look = tabGlassSignature();
  tabGlass.ready = false;
  if (!$("#tabs .tcap").offsetWidth) return; // hidden under a page: it is drawn when it comes back
  try {
    await document.fonts.ready;
  } catch (_) {}
  const cap = $("#tabs .tcap"),
    M = tabGlass.M,
    W0 = cap.offsetWidth,
    H0 = cap.offsetHeight;
  tabGlass.cv.style.cssText = "left:" + -M + "px;top:" + -M + "px;width:" + (W0 + 2 * M) + "px;height:" + (H0 + 2 * M) + "px";
  const cvr = tabGlass.cv.getBoundingClientRect(),
    sc = cvr.width / (W0 + 2 * M) || 1,
    cr = { left: cvr.left + M * sc, top: cvr.top + M * sc };
  const W = W0,
    H = H0,
    dpr = Math.min(3, devicePixelRatio || 1),
    CW = W + 2 * M,
    CH = H + 2 * M;
  const cs = getComputedStyle($("#tabs")),
    acc = cs.getPropertyValue("--gacc").trim() || "#3E9BFF";
  const btns = tabButtons(),
    txt = cs.getPropertyValue("--gltext").trim() || "#f5f5f7";
  const rel = el => {
    const r = el.getBoundingClientRect();
    return { x: (r.left - cr.left) / sc + M, y: (r.top - cr.top) / sc + M, w: r.width / sc, h: r.height / sc };
  };
  const draw = async (inLens, onIdx, rest) => {
    const c = document.createElement("canvas");
    c.width = Math.round(CW * dpr);
    c.height = Math.round(CH * dpr);
    const x = c.getContext("2d");
    x.scale(dpr, dpr);
    for (let i = 0; i < btns.length; i++) {
      const b = btns[i],
        svg = b.querySelector(inLens || i === onIdx ? ".tic .f" : ".tic .o") || b.querySelector(".tic svg"),
        color = inLens || (rest && i === onIdx) ? acc : txt;
      const r = rel(svg),
        im = await loadGlassIcon(svg, color, Math.round(r.w * dpr));
      x.drawImage(im, r.x, r.y, r.w, r.h);
      const l = b.querySelector(".tlb"),
        lr = rel(l),
        ls = getComputedStyle(l);
      x.font = ls.fontWeight + " " + ls.fontSize + " " + ls.fontFamily;
      if ("letterSpacing" in x) x.letterSpacing = ls.letterSpacing;
      x.textAlign = "center";
      x.fillStyle = color;
      const mk = document.createElement("span");
      mk.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
      l.appendChild(mk);
      const base = (mk.getBoundingClientRect().top - cr.top) / sc + M;
      mk.remove();
      if (!inLens) {
        x.shadowColor = "rgba(0,0,0,.35)";
        x.shadowBlur = 8 * dpr;
      }
      x.fillText(l.textContent, lr.x + lr.w / 2, base);
      x.shadowColor = "transparent";
      x.shadowBlur = 0;
    }
    return createImageBitmap(c);
  };
  const A = [],
    R = [];
  for (let i = 0; i < btns.length; i++) {
    A.push(await draw(false, i));
    R.push(await draw(false, i, true));
  }
  const B = await draw(true, -1);
  if (my !== tabGlassBuild) return;
  if (tabGlassSignature() !== look) return void buildTabGlass(); // the bar changed or went away while it was drawn
  tabGlass.sig = look;
  const pillEl = $("#tabs .pill"),
    pcs = pillEl ? getComputedStyle(pillEl).backgroundColor : "rgba(8,8,10,.62)";
  const num = s => (s.match(/[\d.]+/g) || [0, 0, 0, 1]).map(Number),
    pv = num(pcs);
  const d = {
    W,
    H,
    CW,
    CH,
    M,
    dpr,
    pw: Math.round(CW * dpr),
    ph: Math.round(CH * dpr),
    tabW: btns[0].offsetWidth,
    pillH: pillEl ? pillEl.offsetHeight : 50,
    tint: (v => [v[0] / 255, v[1] / 255, v[2] / 255, v.length > 3 ? v[3] : 1])(num(cs.getPropertyValue("--gl"))),
    pill: [pv[0] / 255, pv[1] / 255, pv[2] / 255, pv.length > 3 ? pv[3] : 1],
    centers: btns.map(b => b.offsetLeft + b.offsetWidth / 2),
    rows: [".tic", ".tlb"].map(q => rel(btns[0].querySelector(q))).map(r => r.y + r.h / 2), // through the icons and through the words
  };
  Object.assign(tabGlass, d);
  tellTabGlass({ t: "tex", d, A, R, B }, A.concat(R, [B]));
}

// the same Liquid Glass on every D W M 6M Y switch
// The switch uses the tab bar's own glass (glassEngine above): the same lens, the same springs, the same stretch
// when it moves fast, drawn by the graphics chip on its own worker thread so it keeps moving while the
// graph under it redraws. One glass canvas serves every switch: it moves into the switch on the open page.
// Touch: the thumb swells into a clear lens at once and follows the finger. Let go (or tap): it flies to the
// segment and settles back into the thumb. The picked label is blue (--gacc, the tab bar's blue).
const switchGlass = { ok: false, ready: false, run: false, rid: 0, b: 0, M: 20, owner: null, sig: "", eat: 0, G: null };
const switchButtons = seg => [...seg.querySelectorAll(":scope > button")];
const switchGlassDebug = t => {
  if (/[?&]lgdbg/.test(location.search)) document.title = "LG " + t;
}; // testing only
function tellSwitchGlass(m, tr) {
  if (switchGlass.w) switchGlass.w.postMessage(m, tr || []);
  else if (switchGlass.local) switchGlass.local(m);
}
function initSwitchGlass() {
  if (switchGlass.cv) return switchGlass.ok;
  const cv = document.createElement("canvas");
  cv.className = "lgs";
  cv.setAttribute("aria-hidden", "true");
  switchGlass.cv = cv;
  try {
    let done = false;
    if (cv.transferControlToOffscreen && typeof Worker === "function" && !/[?&]noworker/.test(location.search)) {
      try {
        const src = "self.LGSLOW=1;const h=(" + glassEngine.toString() + ")(m=>postMessage(m));onmessage=e=>h(e.data);";
        const w = new Worker(URL.createObjectURL(new Blob([src], { type: "text/javascript" })));
        const off = cv.transferControlToOffscreen();
        w.onmessage = e => onSwitchGlassMessage(e.data);
        w.onerror = e => {
          console.error(e);
        };
        w.postMessage({ t: "init", cv: off, soft: /[?&]lgsoft/.test(location.search) }, [off]);
        switchGlass.w = w;
        done = true;
      } catch (err) {
        console.error(err);
      }
    }
    if (!done) {
      const h = glassEngine(m => setTimeout(() => onSwitchGlassMessage(m), 0));
      h({ t: "init", cv, soft: /[?&]lgsoft/.test(location.search) });
      switchGlass.local = h;
    }
    switchGlass.ok = true;
  } catch (err) {
    console.error(err);
    switchGlass.ok = false;
    switchGlassDebug("initfail " + err);
  }
  return switchGlass.ok;
}
function onSwitchGlassMessage(m) {
  const seg = switchGlass.owner;
  switchGlassDebug(m.t + (m.e ? ":" + m.e : "") + " " + (switchGlass.w ? "w" : "p"));
  if (m.t === "ready") {
    switchGlass.ready = true;
    switchGlass.key = switchGlass.nkey;
    if (seg) seg.classList.add("lgr");
  } else if (m.t === "shown") {
    if (switchGlass.run && m.id === switchGlass.rid && seg) seg.classList.add("lgon");
  } else if (m.t === "done") {
    if (m.id !== switchGlass.rid) return;
    endSwitchGlass();
  } else if (m.t === "blank") {
    // its pictures are gone: the plain switch takes over, and a new glass is made
    switchGlass.ok = switchGlass.ready = switchGlass.run = false;
    switchGlass.key = "";
    if (seg) seg.classList.remove("lgr", "lgon");
    if (switchGlass.w) switchGlass.w.terminate();
    switchGlass.cv.remove();
    switchGlass.cv = switchGlass.w = switchGlass.local = switchGlass.owner = null;
    switchGlass.renewed = (switchGlass.renewed || 0) + 1;
    if (switchGlass.renewed < 6 && switchGlass.later) switchGlass.later(500);
  } else if (m.t === "error") {
    console.error("glass switch", m.e);
    switchGlass.ok = switchGlass.ready = false;
    endSwitchGlass();
    if (seg) seg.classList.remove("lgr");
  }
}

// the glass is put away: the real thumb and labels show again, already on the picked segment
function endSwitchGlass() {
  switchGlass.run = false;
  clearTimeout(switchGlass.safe);
  const seg = switchGlass.owner;
  if (seg) seg.classList.remove("lgon");
  if (switchGlass.later) switchGlass.later(200); // anything that moved while the glass was up gets drawn again
  requestAnimationFrame(() => {
    if (!switchGlass.run) tellSwitchGlass({ t: "clear" });
  });
}

// where the labels sit right now; if this changes, the glass pictures are drawn again
function switchGlassSignature(seg) {
  return (
    switchButtons(seg)
      .map(b => b.offsetLeft + "," + b.offsetWidth + "," + b.offsetTop + "," + b.textContent)
      .join("|") +
    "|" +
    seg.offsetWidth +
    "x" +
    seg.offsetHeight
  );
}
async function buildSwitchGlass(seg) {
  if (!seg || !initSwitchGlass() || switchGlass.run) return;
  const my = ++switchGlass.b;
  switchGlass.ready = false;
  if (switchGlass.owner && switchGlass.owner !== seg) switchGlass.owner.classList.remove("lgr", "lgon");
  switchGlass.owner = seg;
  seg.classList.remove("lgr");
  try {
    await document.fonts.ready;
  } catch (_) {}
  if (my !== switchGlass.b || !seg.isConnected || switchGlass.run) return;
  const M = switchGlass.M,
    W = seg.offsetWidth,
    H = seg.offsetHeight,
    btns = switchButtons(seg),
    th = seg.querySelector(".n4-th");
  if (!W || !H || !btns.length) return;
  const cv = switchGlass.cv;
  if (cv.parentNode !== seg) seg.appendChild(cv);
  cv.style.cssText = "left:" + -M + "px;top:" + -M + "px;width:" + (W + 2 * M) + "px;height:" + (H + 2 * M) + "px";
  const cvr = cv.getBoundingClientRect(),
    sc = cvr.width / (W + 2 * M) || 1,
    cr = { left: cvr.left + M * sc, top: cvr.top + M * sc };
  const dpr = Math.min(3, devicePixelRatio || 1),
    CW = W + 2 * M,
    CH = H + 2 * M;
  const off = btns.find(b => !b.classList.contains("on")) || btns[0],
    txt = getComputedStyle(off).color || "#fff";
  // the switch of the next page mostly looks the same (D W M 6M Y). Then the pictures that are there already are used again
  switchGlass.nkey = [
    switchGlassSignature(seg),
    dpr,
    txt,
    getComputedStyle(seg).backgroundColor,
    th && getComputedStyle(th).backgroundColor,
    th && th.offsetHeight,
    getComputedStyle(off).font,
  ].join("~");
  if (switchGlass.key === switchGlass.nkey) {
    switchGlass.centers = btns.map(b => b.offsetLeft + b.offsetWidth / 2);
    switchGlass.sig = switchGlassSignature(seg);
    switchGlass.ready = true;
    seg.classList.add("lgr");
    return;
  }
  switchGlass.key = "";
  // each label's middle, read from the text itself, so the drawn copy sits exactly where the real one does
  const spots = btns.map(b => {
    const rg = document.createRange();
    rg.selectNodeContents(b);
    const r = rg.getBoundingClientRect(),
      cs = getComputedStyle(b);
    return {
      x: (r.left + r.width / 2 - cr.left) / sc + M,
      y: (r.top + r.height / 2 - cr.top) / sc + M,
      t: b.textContent.trim(),
      fs: cs.fontSize,
      ff: cs.fontFamily,
      ls: cs.letterSpacing,
    };
  });
  const draw = (mode, onIdx) => {
    // Apple's labels stay white everywhere; the picked one (and any inside the lens) is a little bolder
    const c = document.createElement("canvas");
    c.width = Math.round(CW * dpr);
    c.height = Math.round(CH * dpr);
    const x = c.getContext("2d");
    x.scale(dpr, dpr);
    x.textAlign = "center";
    x.textBaseline = "alphabetic";
    spots.forEach((p, i) => {
      const bold = mode === "b" || i === onIdx;
      x.font = (bold ? 600 : 500) + " " + p.fs + " " + p.ff;
      if ("letterSpacing" in x && p.ls && p.ls !== "normal") x.letterSpacing = p.ls;
      x.fillStyle = txt;
      const mt = x.measureText(p.t),
        A = mt.fontBoundingBoxAscent,
        D = mt.fontBoundingBoxDescent;
      const base = A != null && D != null ? p.y + (A - D) / 2 : p.y + parseFloat(p.fs) * 0.35;
      x.fillText(p.t, p.x, base);
    });
    return createImageBitmap(c);
  };
  const A = [],
    R = [];
  for (let i = 0; i < btns.length; i++) {
    A.push(await draw("a", i));
    R.push(await draw("r", i));
  }
  const B = await draw("b", -1);
  if (my !== switchGlass.b || !seg.isConnected || switchGlass.run) {
    A.concat(R, [B]).forEach(b => b.close && b.close());
    return;
  }
  const num = s => (String(s).match(/[\d.]+/g) || [0, 0, 0, 1]).map(Number),
    pv = num(th ? getComputedStyle(th).backgroundColor : "rgb(92,92,97)");
  const d = {
    W,
    H,
    CW,
    CH,
    M,
    dpr,
    pw: Math.round(CW * dpr),
    ph: Math.round(CH * dpr),
    tabW: btns[0].offsetWidth,
    pillH: th ? th.offsetHeight : H - 4,
    // sizes measured from Apple Fitness: the lens is about 19% wider than the thumb and 19% taller than the bar,
    // nothing inside it is made bigger, the rim is soft, edges split light into a faint rainbow, the landing label dims
    lw: 0.595,
    lh: 0.595,
    refK: 0.55,
    mag: 0,
    rimK: 0.4,
    rimLo: 0.45,
    shK: 0.6,
    dim: 0.35,
    chroma: 0.12,
    paLo: 0.35,
    paHi: 0.85,
    tint: (v => [v[0] / 255, v[1] / 255, v[2] / 255, 0.9])(num(getComputedStyle(seg).backgroundColor)),
    pill: [pv[0] / 255, pv[1] / 255, pv[2] / 255, pv.length > 3 ? pv[3] : 1],
    centers: btns.map(b => b.offsetLeft + b.offsetWidth / 2),
  };
  d.rows = [spots[0].y];
  switchGlass.centers = d.centers;
  switchGlass.sig = switchGlassSignature(seg);
  tellSwitchGlass({ t: "tex", d, A, R, B }, A.concat(R, [B]));
  const sl = /[?&]lgslow=([\d.]+)/.exec(location.search);
  if (sl) tellSwitchGlass({ t: "slow", v: +sl[1] }); // testing only: slow motion
}
function attachSwitchGlass(seg) {
  if (seg._lgs) return;
  seg._lgs = 1;
  if (window.ResizeObserver)
    new ResizeObserver(() => {
      if (seg === switchGlass.owner && switchGlass.later) switchGlass.later(120);
    }).observe(seg); // the switch changed size: draw the glass again
  const scale = () => seg.getBoundingClientRect().width / seg.offsetWidth || 1;
  const local = e => (e.clientX - seg.getBoundingClientRect().left) / scale();
  const near = x => {
    let best = 0,
      d = 1e9;
    switchButtons(seg).forEach((b, i) => {
      const k = Math.abs(b.offsetLeft + b.offsetWidth / 2 - x);
      if (k < d) {
        d = k;
        best = i;
      }
    });
    return best;
  };
  seg.addEventListener("pointerdown", e => {
    if (e.button > 0 || switchGlass.G) return;
    if (!switchGlass.ready || switchGlass.owner !== seg || switchGlassSignature(seg) !== switchGlass.sig) {
      if (!switchGlass.run) buildSwitchGlass(seg);
      return;
    } // the plain switch answers this one
    const on = Math.max(
        0,
        switchButtons(seg).findIndex(b => b.classList.contains("on"))
      ),
      x = local(e);
    switchGlass.G = { id: e.pointerId, x0: e.clientX, x, hover: near(x), on };
    try {
      seg.setPointerCapture(e.pointerId);
    } catch (_) {}
    switchGlass.run = true;
    switchGlass.rid++;
    clearTimeout(switchGlass.safe);
    tellSwitchGlass({ t: "down", x, from: switchGlass.centers[on], on, re: 1, id: switchGlass.rid });
    haptic();
  });
  seg.addEventListener("pointermove", e => {
    const G = switchGlass.G;
    if (!G || G.id !== e.pointerId) return;
    G.x = local(e);
    tellSwitchGlass({ t: "move", x: G.x });
    const h = near(G.x);
    if (h !== G.hover) {
      if (Math.abs(e.clientX - G.x0) > 6) haptic();
      G.hover = h;
    }
    e.preventDefault();
  });
  const end = e => {
    const G = switchGlass.G;
    if (!G || G.id !== e.pointerId) return;
    switchGlass.G = null;
    const cancel = e.type === "pointercancel",
      idx = cancel ? G.on : near(G.x),
      b = switchButtons(seg)[idx];
    switchGlass.eat = Date.now() + 450;
    tellSwitchGlass({ t: "up", idx });
    const rid = switchGlass.rid;
    switchGlass.safe = setTimeout(() => {
      if (switchGlass.run && switchGlass.rid === rid) {
        tellSwitchGlass({ t: "stop" });
        endSwitchGlass();
      }
    }, 1600);
    if (!cancel && idx !== G.on && b && ACT[b.dataset.a]) {
      try {
        ACT[b.dataset.a](b);
      } catch (err) {
        console.error(err);
      }
    }
  };
  seg.addEventListener("pointerup", end);
  seg.addEventListener("pointercancel", end);
  seg.addEventListener("lostpointercapture", e => {
    if (switchGlass.G && switchGlass.G.id === e.pointerId) end({ type: "pointerup", pointerId: e.pointerId });
  });
  // the tap was already handled on lift, so the click that follows does nothing
  seg.addEventListener(
    "click",
    e => {
      if (Date.now() < switchGlass.eat) {
        e.stopPropagation();
        e.preventDefault();
      }
    },
    true
  );
}

// find the switch on the open page, hook it up, and draw its glass pictures
function findSwitch() {
  const pg = $("#page"),
    seg = pg && pg.classList.contains("on") ? pg.querySelector(".n4-seg") : null;
  switchGlassDebug("scan " + !!seg);
  if (!seg) return;
  attachSwitchGlass(seg);
  if (!switchGlass.run && (switchGlass.owner !== seg || !switchGlass.ready || switchGlassSignature(seg) !== switchGlass.sig))
    buildSwitchGlass(seg);
}
(function lgsBoot() {
  const pg = document.getElementById("page");
  if (!pg) return setTimeout(lgsBoot, 300);
  let q = 0;
  const later = (switchGlass.later = ms => {
    clearTimeout(q);
    q = setTimeout(findSwitch, ms);
  });
  new MutationObserver(() => later(switchGlass.key ? 60 : 520)).observe(pg, {
    childList: true,
    attributes: true,
    attributeFilter: ["class"],
  }); // the first pictures are drawn when the page has stopped sliding
  if (window.ResizeObserver) new ResizeObserver(() => later(120)).observe(pg);
  addEventListener("resize", () => later(150));
  document.addEventListener("visibilitychange", () => {
    if (switchGlass.run || switchGlass.G) {
      switchGlass.G = null;
      tellSwitchGlass({ t: "stop" });
      endSwitchGlass();
    }
    if (document.visibilityState === "visible") {
      if (switchGlass.ready) tellSwitchGlass({ t: "look" });
      later(400);
    }
  });
  later(300);
})();
