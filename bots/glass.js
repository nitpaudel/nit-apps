// Liquid Glass for everything that slides: the bottom bar, the Bots / Office switch and the Deny / Approve slider.
// The glass itself is copied from NitFit (nitfit-src/app/tab-bar.js and liquid-glass.js).
// Rest: a see-through bar with a pill on the chosen part. Touch: the pill becomes a clear lens that magnifies and
// bends what is under it and follows the finger. Let go: it flies to the nearest part and settles.
// The lens stops at the two ends, so it never slides out past them.
// Use: const bar = GlassBar(element, { open: part => ... }); bar.start(); bar.place() when the choice changed; bar.stop().
// The element holds .tcap > .tbg, .pill and the parts (.stop), one of them marked .on. slide: true is for the slider.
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
  function init(c) {
    cv = c;
    gl = cv.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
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
    t = t || gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(p => gl.texParameteri(gl.TEXTURE_2D, p, gl.LINEAR));
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(p => gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE));
    return t;
  }
  function clr() {
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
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
    const cx = Math.max(hw, Math.min(D.W - hw, S.x));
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
    if (!D.rows) return false;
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
        init(m.cv);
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
      } else if (m.t === "free") {
        S = null;
        CAF(raf);
        const x = gl && gl.getExtension("WEBGL_lose_context");
        if (x) x.loseContext();
        D = null;
      } else if (m.t === "slow") self.LGSLOW = m.v;
    } catch (err) {
      post({ t: "error", e: String(err) });
    }
  };
}


const glassIconCache = {};
const GlassBar = (root, { open: openTab, slide = false }) => {
const capEl = root.querySelector(".tcap"), pillEl = root.querySelector(".pill");
const tabButtons = () => [...capEl.querySelectorAll(".stop")];
const tabGlass = { ok: false, ready: false, run: false, M: 16 };
let tabDrag = null, swallowTabClick = false, pillX = null, dead = false, timer = 0;

function movePill(b, jump) {
  const pill = pillEl;
  if (!pill || !b) return;
  if (jump) pill.style.transition = "none";
  pill.style.setProperty("--x", b.offsetLeft + "px");
  pill.style.width = b.offsetWidth + "px";
  if (jump) {
    pill.offsetWidth;
    pill.style.transition = "";
  }
}

function placeTabPill(noAnim) {
  const on = capEl.querySelector(".stop.on"),
    pill = pillEl;
  if (!pill) return;
  pill.style.opacity = on ? "" : 0;
  if (!on) {
    pillX = null;
    return;
  }
  const c = on.offsetLeft + on.offsetWidth / 2,
    moved = pillX != null && Math.abs(pillX - c) > 2;
  pillX = c;
  if (noAnim || !moved) return movePill(on, true);
  pill.classList.remove("move");
  void pill.offsetWidth;
  pill.classList.add("move");
  movePill(on);
}

function start() {
  const cap = capEl;
  placeTabPill(true);
  if (!slide) wake(); // sliders are woken when they come on the screen
  const local = e => e.clientX - cap.getBoundingClientRect().left, mid = b => b.offsetLeft + b.offsetWidth / 2;
  const nearest = x => tabButtons().reduce((a, b) => (Math.abs(mid(b) - x) < Math.abs(mid(a) - x) ? b : a));
  const show = x => { // where the glass is now. Without the lens (old phone, or not ready yet) the plain pill moves instead
    if (tabDrag.glass) return tellTabGlass({ t: "move", x });
    const w = pillEl.offsetWidth; pillEl.style.transition = "none"; pillEl.style.setProperty("--x", Math.max(4, Math.min(cap.offsetWidth - w - 4, x - w / 2)) + "px");
  };
  cap.addEventListener("pointerdown", e => {
    swallowTabClick = false; // a new finger: its tap counts
    if (e.button || tabDrag || (!tabGlass.ready && !slide)) return; // no glass yet: a plain tap still works
    const bs = tabButtons(), on = bs.findIndex(b => b.classList.contains("on")), x = local(e), home = on >= 0 ? mid(bs[on]) : x;
    // the bar's lens comes to the finger; the slider's piece stays under it and moves exactly as far as the finger does
    tabDrag = { id: e.pointerId, x: slide ? home : x, x0: x, home, far: 0, seen: [[e.timeStamp, x]], glass: tabGlass.ready };
    try { cap.setPointerCapture(e.pointerId); } catch (_) {}
    if (!tabDrag.glass) return;
    tabGlass.run = true;
    clearTimeout(tabGlass.safe);
    tabGlass.rid = (tabGlass.rid || 0) + 1;
    tellTabGlass({ t: "down", x: tabDrag.x, from: home, on, id: tabGlass.rid });
  });
  cap.addEventListener("pointermove", e => {
    const D = tabDrag; if (!D || D.id !== e.pointerId) return;
    const x = local(e); D.far = Math.max(D.far, Math.abs(x - D.x0)); D.seen.push([e.timeStamp, x]); if (D.seen.length > 6) D.seen.shift();
    D.x = slide ? D.home + x - D.x0 : x;
    show(D.x);
  });
  const end = e => {
    const D = tabDrag;
    if (!D || D.id !== e.pointerId) return;
    tabDrag = null;
    const up = e.type === "pointerup", bs = tabButtons(), on = bs.find(b => b.classList.contains("on")) || bs[0], first = D.seen[0], t = e.timeStamp - first[0];
    const flick = slide && t > 0 && t < 160 ? (local(e) - first[1]) / t * 90 : 0; // a quick flick carries on a little
    const b = !up ? on : nearest(slide ? (D.far < 8 ? D.x0 : D.x + flick) : D.x);
    if (D.glass) { tellTabGlass({ t: "up", idx: bs.indexOf(b) }); landTabGlass(); } else { pillEl.style.transition = ""; movePill(b); }
    if (!up) return;
    swallowTabClick = true; // the finger already chose
    setTimeout(() => (swallowTabClick = false), 350);
    if (slide && b !== on) { tabButtons().forEach(s => s.classList.toggle("on", s === b)); if (navigator.vibrate) navigator.vibrate(8); setTimeout(() => openTab(b), 330); } // let the piece arrive first
    else if (!slide) openTab(b);
  };
  ["pointerup", "pointercancel", "lostpointercapture"].forEach(t => cap.addEventListener(t, end));
  cap.addEventListener("click", e => {
    const b = e.target.closest("button.stop");
    if (swallowTabClick && e.detail) { swallowTabClick = false; return; }
    if (b) openTab(b);
  });
  document.addEventListener("visibilitychange", hide);
  addEventListener("resize", reseat);
}
function hide() { // never leave the glass stuck
  tabDrag = null;
  if (!tabGlass.run) return;
  tellTabGlass({ t: "stop" });
  endTabGlass();
}
const reseat = () => placeTabPill(true);
const rebuild = () => buildTabGlass();
// A phone allows only a few pieces of moving glass at once: sleep() gives the graphics memory back, wake() asks for it again.
// Asleep, everything still works, with a plain pill.
function wake() { if (!dead && tabGlass.cv) return; dead = false; initTabGlass(); clearInterval(timer); timer = setInterval(checkTabGlass, 1500); }
function sleep() {
  hide(); dead = true; tabGlassBuild++; clearInterval(timer); clearTimeout(tabGlass.safe);
  document.removeEventListener("visibilitychange", look); removeEventListener("resize", rebuild); if (tabGlass.watch) tabGlass.watch.disconnect();
  tellTabGlass({ t: "free" }); if (tabGlass.worker) { const w = tabGlass.worker; w.onmessage = null; setTimeout(() => w.terminate(), 200); } if (tabGlass.cv) tabGlass.cv.remove();
  tabGlass.cv = tabGlass.worker = tabGlass.local = tabGlass.watch = null; tabGlass.ok = tabGlass.ready = tabGlass.bound = false; tabGlass.sig = ""; root.classList.remove("lgon");
}
function stop() { sleep(); document.removeEventListener("visibilitychange", hide); removeEventListener("resize", reseat); }
function look() {
  if (document.visibilityState === "visible")
    setTimeout(() => {
      if (tabGlass.run || dead) return;
      if (tabGlassSignature() !== tabGlass.sig) buildTabGlass();
      else tellTabGlass({ t: "look" });
    }, 400);
}

function tabGlassSignature() {
  const cap = capEl;
  if (!cap) return "";
  return (
    tabButtons()
      .map(b => {
        const i = b.querySelector(".tic"),
          l = b.querySelector(".tlb");
        return [b.offsetLeft, b.offsetWidth, i && i.offsetTop, i && i.offsetLeft, l && l.offsetTop, l && l.offsetHeight].join(",");
      })
      .join("|") +
    "|" +
    cap.offsetWidth +
    "x" +
    cap.offsetHeight
  );
}

function checkTabGlass() {
  if (!tabGlass.ok || tabGlass.run || !tabGlass.ready || document.hidden) return;
  if (tabGlassSignature() !== tabGlass.sig) buildTabGlass();
}

function tellTabGlass(m, transfer) {
  if (tabGlass.worker) tabGlass.worker.postMessage(m, transfer || []);
  else if (tabGlass.local) tabGlass.local(m);
}

function onTabGlassMessage(m) {
  const T = root;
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
    if (tabGlass.worker && !tabGlass.noWorker) { // this browser can't draw in the background: draw on the page instead
      tabGlass.noWorker = true;
      endTabGlass();
      return renewTabGlass();
    }
    console.error("glass", m.e);
    tabGlass.ok = tabGlass.ready = false;
    T.classList.remove("lgon");
    tabGlass.run = false;
  }
}

function endTabGlass() {
  clearTimeout(tabGlass.safe);
  tabGlass.run = false;
  placeTabPill(true);
  root.classList.remove("lgon");
}

function landTabGlass() {
  clearTimeout(tabGlass.safe);
  tabGlass.safe = setTimeout(() => {
    if (!tabGlass.run) return;
    tellTabGlass({ t: "stop" });
    endTabGlass();
  }, 1600);
}

function renewTabGlass() {
  tabGlass.ok = tabGlass.ready = false;
  if (tabGlass.worker) tabGlass.worker.terminate();
  tabGlass.cv.remove();
  tabGlass.cv = tabGlass.worker = tabGlass.local = null;
  tabGlass.renewed = (tabGlass.renewed || 0) + 1;
  if (tabGlass.renewed < 6) setTimeout(initTabGlass, 500);
}

function initTabGlass() {
  const cap = capEl;
  if (!cap || tabGlass.cv || dead) return;
  try {
    const cv = document.createElement("canvas");
    cv.className = "lgl";
    cap.appendChild(cv);
    tabGlass.cv = cv;
    let done = false;
    if (!tabGlass.noWorker && cv.transferControlToOffscreen && typeof Worker === "function") {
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
    addEventListener("resize", rebuild);
    if (window.ResizeObserver)
      (tabGlass.watch = new ResizeObserver(() => {
        if (!tabGlass.run && cap.offsetWidth && (!tabGlass.ready || tabGlassSignature() !== tabGlass.sig)) buildTabGlass();
      })).observe(cap); // the bar goes away under every page; coming back at the same size it needs no new pictures
    document.addEventListener("visibilitychange", look);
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
  if (!tabGlass.ok || tabGlass.run || dead) return;
  const my = ++tabGlassBuild,
    look = tabGlassSignature();
  tabGlass.ready = false;
  if (!capEl.offsetWidth) return; // hidden under a page: it is drawn when it comes back
  try {
    await document.fonts.ready;
  } catch (_) {}
  const cap = capEl,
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
  const cs = getComputedStyle(root),
    acc = cs.getPropertyValue("--gacc").trim() || "#fff";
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
      if (btns[i].classList.contains("grip") && !(rest && i === onIdx)) continue; // the arrows belong to the resting piece
      const b = btns[i],
        svg = b.querySelector(inLens || i === onIdx ? ".tic .f" : ".tic .o") || b.querySelector(".tic svg"),
        color = inLens || (rest && i === onIdx) ? acc : txt;
      if (svg) {
        const r = rel(svg), im = await loadGlassIcon(svg, color, Math.round(r.w * dpr));
        x.drawImage(im, r.x, r.y, r.w, r.h);
      }
      const l = b.querySelector(".tlb");
      if (!l) continue;
      const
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
  if (my !== tabGlassBuild || dead) return;
  if (tabGlassSignature() !== look) return void buildTabGlass(); // the bar changed or went away while it was drawn
  tabGlass.sig = look;
  const pcs = pillEl ? getComputedStyle(pillEl).backgroundColor : "rgba(8,8,10,.62)";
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
    rows: [".tic", ".tlb"].map(q => btns[0].querySelector(q)).filter(Boolean).map(rel).map(r => r.y + r.h / 2), // through the icons and through the words
  };
  Object.assign(tabGlass, d);
  tellTabGlass({ t: "tex", d, A, R, B }, A.concat(R, [B]));
}

return { start, stop, wake, sleep, place: () => { if (!tabGlass.run) placeTabPill(); }, state: tabGlass };
};
