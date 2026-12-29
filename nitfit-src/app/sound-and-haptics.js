// Sounds, the light tap under the finger, and keeping the screen on. NitFit never stops his music: its sounds mix with it.

// A light tap. iPhone: only a real finger tap on a label with a switch in it plays it (addHapticLabels() below puts one into everything he can tap).
// Up to iOS 26.4 a click from code worked too, that is this one, for moments that are not a tap (a card picked up). Newer ones stay silent there.
let quietTap = -99, // when he last tapped something that opens or picks: no buzz for that
  hapticSwitch = null,
  lastHapticTap = 0;
function haptic() {
  if (!setOn("vibe", true) || performance.now() - quietTap < 60) return;
  try {
    if (navigator.vibrate) return navigator.vibrate(8);
    if (Date.now() - lastHapticTap < 250) return; // his tap has just played one
    // the iPhone has no vibrate: flipping a hidden switch gives the same small tap
    if (!hapticSwitch) {
      hapticSwitch = document.createElement("label");
      hapticSwitch.setAttribute("aria-hidden", "true");
      hapticSwitch.style.cssText = "position:absolute;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none;overflow:hidden";
      hapticSwitch.className = "hp0";
      hapticSwitch.innerHTML = '<input type="checkbox" switch tabindex="-1">';
      document.body.appendChild(hapticSwitch);
    }
    hapticSwitch.click();
  } catch (_) {}
}

let audioContext = null,
  wakeLock = null;
function ensureAudio() {
  try {
    if (!audioContext) audioContext = new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === "suspended") audioContext.resume();
  } catch (_) {}
}
async function wakeOn() {
  try {
    if ("wakeLock" in navigator && !wakeLock) wakeLock = await navigator.wakeLock.request("screen");
  } catch (_) {}
}
function wakeOff() {
  try {
    if (wakeLock) wakeLock.release();
  } catch (_) {}
  wakeLock = null;
}

// Sound: NitFit never stops his music. Its own sounds mix with it, and the sound part sleeps in between
try {
  if (navigator.audioSession) navigator.audioSession.type = "ambient";
} catch (_) {}
let soundAwakeUntil = 0; // a long sound (the Trump card) keeps the sound part awake
const keepSoundAwake = sec => (soundAwakeUntil = Date.now() + sec * 1000);
setInterval(() => {
  try {
    if (audioContext && audioContext.state === "running" && Date.now() > soundAwakeUntil) audioContext.suspend();
  } catch (_) {}
}, 2500);

// the rest timer is gone; an old one may still be saved on the phone
try {
  localStorage.removeItem("nitfit:rest");
} catch (_) {}

// Rest timer: a draining day-colour line in the bar, a loud chime when it ends
let audioUnlocked = false;
function unlockAudio() {
  if (audioUnlocked) return;
  audioUnlocked = true;
  try {
    if (navigator.audioSession) navigator.audioSession.type = "ambient";
  } catch (_) {}
  try {
    ensureAudio();
    if (!audioContext) return;
    const b = audioContext.createBuffer(1, 1, 22050),
      src = audioContext.createBufferSource();
    src.buffer = b;
    src.connect(audioContext.destination);
    src.start(0);
  } catch (_) {}
}
document.addEventListener("touchend", unlockAudio, { once: true, passive: true });
document.addEventListener("click", unlockAudio, { once: true });
function beep() {
  try {
    if (navigator.audioSession) navigator.audioSession.type = "ambient";
    unlockAudio();
    ensureAudio();
    if (!audioContext) return;
    const now = audioContext.currentTime,
      vol = S.settings.vol == null ? 1 : S.settings.vol;
    if (!vol) return;
    // three bright notes, loud enough to hear in earbuds over gym music
    [
      [0, 1318.5],
      [0.12, 1760],
      [0.24, 2093],
    ].forEach(([dt, f]) => {
      [1, 2].forEach(h => {
        const o = audioContext.createOscillator(),
          g = audioContext.createGain();
        o.type = "sine";
        o.frequency.value = f * h;
        const pk = (h === 1 ? 0.55 : 0.12) * vol;
        g.gain.setValueAtTime(0.0001, now + dt);
        g.gain.exponentialRampToValueAtTime(pk, now + dt + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dt + 0.55);
        o.connect(g).connect(audioContext.destination);
        o.start(now + dt);
        o.stop(now + dt + 0.6);
      });
    });
  } catch (_) {}
}

// the small tock of a wheel, one for every number it passes. Made once, then only played
let tockSound = null;
function wheelTock() {
  try {
    ensureAudio();
    const vol = S.settings.vol == null ? 1 : S.settings.vol;
    if (!audioContext || !vol) return;
    if (!tockSound || tockSound.sampleRate !== audioContext.sampleRate) {
      const rate = audioContext.sampleRate,
        n = Math.round(rate * 0.022);
      tockSound = audioContext.createBuffer(1, n, rate);
      const d = tockSound.getChannelData(0);
      for (let i = 0; i < n; i++) {
        const t = i / rate;
        d[i] =
          Math.min(1, t * 9000) *
          (Math.sin(t * 6.2832 * 2350) * Math.exp(-t * 420) + 0.5 * Math.sin(t * 6.2832 * 1180) * Math.exp(-t * 300)) *
          0.5;
      }
    }
    const src = audioContext.createBufferSource(),
      g = audioContext.createGain();
    src.buffer = tockSound;
    g.gain.value = 0.34 * vol;
    src.connect(g).connect(audioContext.destination);
    src.start();
  } catch (_) {}
}

// the countdown sounds like Apple Fitness: a short beep on 3, 2 and 1, then a higher, longer one at Go.
// It follows the volume set in the workout settings and plays alongside music.
function countdownTone(go) {
  if (!setOn("cdBeep", true)) return;
  try {
    ensureAudio();
    if (!audioContext) return;
    const vol = S.settings.vol == null ? 1 : S.settings.vol;
    if (!vol) return;
    const now = audioContext.currentTime,
      f = go ? 1567.98 : 1046.5,
      len = go ? 0.42 : 0.16;
    [1, 2].forEach(h => {
      const o = audioContext.createOscillator(),
        g = audioContext.createGain();
      o.type = "sine";
      o.frequency.value = f * h;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime((h === 1 ? 0.5 : 0.08) * vol, now + 0.008);
      g.gain.setValueAtTime((h === 1 ? 0.5 : 0.08) * vol, now + len * 0.45);
      g.gain.exponentialRampToValueAtTime(0.0001, now + len);
      o.connect(g).connect(audioContext.destination);
      o.start(now);
      o.stop(now + len + 0.02);
    });
  } catch (_) {}
}

// A light tap where an iPhone app has one: a switch he turns on or off, and a set he ticks. Opening a page, a card, a menu or a sheet is silent.
// (Rulers, wheels and long holds call haptic() themselves.)
const BUZZ = ".ck,[role=switch]"; // the on/off switches tick by themselves (app/glass-switch.js)
// An iPhone web app has no vibration of its own. It plays one only when a real finger taps a <label> that holds an <input switch>, a click
// from code stays silent on iOS 26.5 and later. So these get such a label, empty and see-through, over its whole size.
// How a tap runs: the finger hits the label; we hold that click back, the iPhone flips the switch in it (that plays the tap), and right after
// that the button gets its normal click. So the button works in any case, also where nothing can be felt.
// Off with Settings, Vibration (html.hpoff: the labels are out of the way). Only on phones that know the switch.
const hapticsWork = "switch" in HTMLInputElement.prototype || /[?&]hp=1/.test(location.search);
// When a glide (app/glide.js) has done the work of this very touch: the click that still follows is not one more tap. A new finger clears it,
// so a tap is never lost
let glideTook = 0;
window.addEventListener("pointerdown", () => (glideTook = 0), true);
let ownClick = false; // a click sent from here, not by the phone
const clickFor = (b, e, p) => {
  ownClick = true;
  try {
    b.dispatchEvent(
      new MouseEvent("click", { bubbles: true, cancelable: true, view: window, detail: e.detail || 1, clientX: p.x, clientY: p.y })
    );
  } finally {
    ownClick = false;
  }
};
function addHapticLabels(root) {
  if (!root.querySelectorAll) return;
  const L = root.matches && root.matches("[data-a]") ? [root] : [];
  root.querySelectorAll("[data-a]").forEach(e => L.push(e));
  L.forEach(e => {
    const t = e.tagName;
    if (
      e.dataset.a === "n4wtype" ||
      t === "INPUT" ||
      t === "SELECT" ||
      t === "TEXTAREA" ||
      t === "LABEL" ||
      t === "IMG" ||
      e.namespaceURI !== "http://www.w3.org/1999/xhtml"
    )
      return;
    if (!e.matches(BUZZ)) return;
    const h = e.classList.contains("e6-c") ? e.firstElementChild || e : e,
      c = h.lastElementChild;
    if ((c && c.className === "hp") || h.querySelector(":scope > .hp")) return;
    if (e.querySelector("input,textarea,select,[contenteditable]")) return; // a row he types in stays a row he types in
    const l = document.createElement("label");
    l.className = "hp";
    l.setAttribute("aria-hidden", "true");
    l.innerHTML = '<input type="checkbox" switch tabindex="-1">';
    e.classList.add("hph");
    h.insertBefore(l, (h !== e && h.querySelector(":scope > .e6-x")) || null);
  }); // in edit mode the minus stays on top of its card's label
}
if (hapticsWork) {
  const de = document.documentElement,
    on = () => de.classList.toggle("hpoff", !!S && !setOn("vibe", true));
  new MutationObserver(M => {
    for (const m of M)
      if (m.target.nodeType === 1 && m.target.className !== "hp") {
        if (m.target.matches("[data-a]")) addHapticLabels(m.target);
        for (const n of m.addedNodes)
          if (n.nodeType === 1 && n.className !== "hp")
            addHapticLabels(n.parentElement && n.parentElement.matches("[data-a]") ? n.parentElement : n);
      }
  }).observe(document.body, { childList: true, subtree: true });
  addHapticLabels(document.body);
  on();
  {
    const _t = ACT.setTog;
    ACT.setTog = function () {
      const r = _t.apply(this, arguments);
      on();
      return r;
    };
  }
  {
    const _r = render;
    render = function () {
      const r = _r.apply(this, arguments);
      on();
      return r;
    };
  }
  window.addEventListener(
    "click",
    e => {
      const t = e.target;
      if (!t || !t.closest) return;
      if (t.closest("[data-a]") && !t.closest(BUZZ)) quietTap = performance.now();
      if (t.tagName === "INPUT" && t.parentNode && /^hp0?$/.test(t.parentNode.className)) {
        e.stopImmediatePropagation();
        return;
      } // the switch itself: nothing else may hear it
      if (t.className === "hp0") {
        e.stopImmediatePropagation();
        return;
      }
      if (t.className !== "hp") return;
      let b = t.parentNode;
      e.stopImmediatePropagation();
      if (!b || Date.now() - glideTook < 400) return;
      // a button that lies under the label of the card around it: the tap was meant for the button
      if (b.querySelector("[data-a]"))
        for (const x of document.elementsFromPoint(e.clientX, e.clientY)) {
          const q = x.closest("[data-a]");
          if (q && q !== b && b.contains(q)) {
            b = q;
            break;
          }
          if (q === b && x.className !== "hp") break;
        }
      lastHapticTap = Date.now();
      // a label can never answer for a place outside its own button
      {
        const r = b.getBoundingClientRect(),
          X = e.clientX,
          Y = e.clientY;
        if (e.detail && (X < r.left - 2 || X > r.right + 2 || Y < r.top - 2 || Y > r.bottom + 2)) {
          const q = document
            .elementsFromPoint(X, Y)
            .filter(x => x.className !== "hp")
            .map(x => x.closest("[data-a]"))
            .find(Boolean);
          if (!q) return;
          b = q;
        }
      }
      setTimeout(() => b.isConnected && clickFor(b, e, { x: e.clientX, y: e.clientY }), 0);
    },
    true
  );
}
