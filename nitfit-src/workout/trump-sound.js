// The sounds of the Trump card. All of them lie one after the other in one file, sounds/trump-2.mp3, TRUMP_SOUNDS says where.
// A changed file always gets a new name: the phone keeps the old one and would play the wrong places of it.
// They are made from noise and from the way plates of glass ring, there is no music in them, and they mix with his own music.
// What plays when is worked out before he holds (trumpSoundPlan). Picture and sound follow one clock that starts when his finger comes
// down, and every sound is handed to the phone a moment before its time: also when a picture comes late, the sound is where it belongs.

// where each sound begins in the file and how long it is, in seconds. low and air repeat without a seam
const TRUMP_SOUNDS = {
  press: [0.06, 0.5],
  tick0: [0.62, 0.55],
  tick1: [1.23, 0.55],
  tick2: [1.84, 0.55],
  turn0: [2.45, 1.9],
  turn1: [4.41, 1.9],
  turn2: [6.37, 1.9],
  turn3: [8.33, 1.9],
  land: [10.29, 0.9],
  dust0: [11.25, 2.3],
  dust1: [13.61, 2.3],
  shut0: [15.97, 0.8],
  shut1: [16.83, 0.8],
  shut2: [17.69, 0.8],
  shut3: [18.55, 0.8],
  lock: [19.41, 3.2],
  run: [22.67, 2.2],
  fly: [24.93, 1.7],
  back: [26.69, 1.5],
  low: [28.35, 6],
  air: [34.66, 6],
};
let trumpSoundFile = null, // the file as it came
  trumpSoundData = null, // ready to play
  trumpNow = null; // what plays at the moment

function fetchTrumpSound() {
  return (trumpSoundFile =
    trumpSoundFile ||
    fetch("sounds/trump-2.mp3")
      .then(r => (r.ok ? r.arrayBuffer() : null))
      .catch(() => null)
      .then(b => {
        if (!b) trumpSoundFile = null; // no internet: try again next time
        return b;
      }));
}
function loadTrumpSound() {
  fetchTrumpSound().then(b => {
    if (!b || trumpSoundData) return;
    ensureAudio();
    if (!audioContext) return;
    // the old way with two functions, every iPhone knows it. It empties the file, so it gets a copy
    audioContext.decodeAudioData(
      b.slice(0),
      d => (trumpSoundData = d),
      () => {}
    );
  });
}

// when, which sound, how loud, from which side (-1 left to 1 right)
function trumpSoundPlan(cast, T) {
  const out = [],
    N = T.N,
    keep = cast.keep,
    K = keep.length,
    c = T.close / 1.5,
    slow = Math.min(0.05, 0.3 / N) * T.open,
    add = (t, name, gain, pan) => out.push({ t, name, gain, pan: pan || 0 });
  // the card opens: one touch of glass for every blade that turns
  for (let i = 0; i < N; i++)
    add(0.05 + (0.16 * T.open + slow) * i * (4 / Math.max(4, N)), "tick" + (i % 3), 0.34 + 0.02 * i, -0.6 + (1.2 * i) / Math.max(1, N - 1));
  add(0.02, "turn0", 0.55, 0);
  add(T.at[0] - 0.12, "land", 0.75);
  for (let i = 0; i < N; i++) {
    const d = T.at[i + 1] - T.at[i],
      turn = Math.min(0.6, 0.9 / d) * d;
    if (i < N - 1) {
      // the ring of the turn comes when the next blade stands still
      add(T.at[i + 1] - turn * 0.5 - 0.5, "turn" + ((i + 1) % 4), 0.95, 0);
      add(T.at[i + 1] - turn * 0.18, "land", 0.6 + 0.05 * (i % 3), 0);
    }
    if (!cast.ex[i].n) add(T.at[i] + Math.min(0.34, Math.max(0, (d - 0.78) * 0.22)) + 0.04, "dust" + (i % 2), 0.95, 0.15);
  }
  // the closing: every blade that stays falls into its place, each a little heavier
  keep.forEach((e, j) => {
    const land = T.hold - 0.12 * c * (K - 1 - j) * Math.min(1, 5 / K);
    if (j < K - 1)
      add(land - 0.12 * c, "shut" + Math.min(3, Math.round((j * 3) / Math.max(1, K - 2))), 0.5 + (0.4 * j) / K, -0.6 + (1.2 * j) / K);
  });
  add(T.hold - 1.05 * c, "turn2", 0.7, 0);
  add(T.hold - 0.055, "lock", 1, 0);
  return out.sort((a, b) => a.t - b.t);
}
// the end, counted from the moment the card locks: it turns once around itself, then it flies to its place
const TRUMP_SOUNDS_END = [
  { t: 0.14, name: "run", gain: 0.85, pan: 0 },
  { t: 1.05 + TRUMP_LINGER, name: "fly", gain: 0.8, pan: 0 },
];
const TRUMP_BACK_LANDS = 0.56; // in the sound "back" the card is whole again after this many seconds

// when: the moment on the clock of the sound part, late: how much of the beginning is already over
function startTrumpSource(name, gain, pan, when, late, rate) {
  const at = TRUMP_SOUNDS[name],
    x = audioContext,
    src = x.createBufferSource(),
    g = x.createGain();
  src.buffer = trumpSoundData;
  if (rate) src.playbackRate.value = rate;
  g.gain.value = gain;
  src.connect(g);
  if (pan && x.createStereoPanner) {
    const p = x.createStereoPanner();
    p.pan.value = pan;
    g.connect(p).connect(trumpNow.out);
  } else g.connect(trumpNow.out);
  if (name === "low" || name === "air") {
    src.loop = true;
    src.loopStart = at[0];
    src.loopEnd = at[0] + at[1];
    src.start(0, at[0]);
  } else src.start(when || 0, at[0] + (late || 0), at[1] - (late || 0));
  trumpNow.all.push(src);
  return { src, g };
}
// the page is open: the sound part stays awake, so the first sound comes with his touch and not a moment later
function wakeTrumpSound() {
  if (audioContext && audioContext.state === "running") return keepSoundAwake(4);
  keepSoundAwake(4);
  ensureAudio();
}
function openTrumpSound() {
  stopTrumpSound(0.05);
  const vol = S.settings.vol == null ? 1 : S.settings.vol;
  if (!vol || !trumpSoundData) return false;
  try {
    ensureAudio();
    if (!audioContext) return false;
    const out = audioContext.createGain();
    out.gain.value = vol * 0.86; // the lock and the low tone together stay under the limit
    out.connect(audioContext.destination);
    // from: the moment the story begins on the clock of the sound part. wait: how long a sound needs to his ear
    trumpNow = {
      out,
      all: [],
      next: 0,
      plan: [],
      from: audioContext.currentTime,
      wait: Math.min(0.12, audioContext.outputLatency || audioContext.baseLatency || 0),
    };
    keepSoundAwake(4);
    return true;
  } catch (_) {
    trumpNow = null;
    return false;
  }
}
function stopTrumpSound(sec) {
  const N = trumpNow;
  trumpNow = null;
  if (!N) return;
  try {
    const t = audioContext.currentTime;
    N.out.gain.setValueAtTime(N.out.gain.value, t);
    N.out.gain.linearRampToValueAtTime(0, t + (sec || 0.02));
    N.all.forEach(s => s.stop(t + (sec || 0.02) + 0.02));
  } catch (_) {}
}
// he presses: the touch, and under everything a low tone and a wind that rise until the card closes. late: seconds since his finger came down
function trumpSoundHold(T, late) {
  if (!openTrumpSound()) return;
  try {
    const N = trumpNow,
      t = audioContext.currentTime,
      L = TRUMP_HOLD;
    N.from = t - late;
    N.plan = trumpSoundPlan(T.cast, T.times);
    startTrumpSource("press", 0.8);
    [
      ["low", 0.1, 0.34, 1, 1.5],
      ["air", 0.05, 0.42, 0.8, 1.7],
    ].forEach(([name, a, b, r0, r1]) => {
      const q = startTrumpSource(name, 0, 0, 0, 0, r0);
      q.g.gain.setValueAtTime(0, t);
      q.g.gain.linearRampToValueAtTime(a, t + Math.min(0.9, L * 0.1));
      q.g.gain.linearRampToValueAtTime(a + (b - a) * 0.35, t + L * 0.6);
      q.g.gain.linearRampToValueAtTime(b, t + L - 0.12);
      q.g.gain.linearRampToValueAtTime(0, t + L);
      q.src.playbackRate.setValueAtTime(r0, t);
      q.src.playbackRate.linearRampToValueAtTime(r0 + (r1 - r0) * 0.3, t + L * 0.65);
      q.src.playbackRate.linearRampToValueAtTime(r1, t + L);
    });
    playTrumpPlan(late);
  } catch (_) {}
}
// at: where the story is now. Everything that begins in the next moment is handed over with its exact time
function playTrumpPlan(at) {
  const N = trumpNow;
  if (!N) return;
  keepSoundAwake(4);
  try {
    const now = audioContext.currentTime;
    while (N.next < N.plan.length && N.plan[N.next].t <= at + 0.3) {
      const q = N.plan[N.next++],
        when = N.from + q.t - N.wait,
        late = now - when;
      // a sound that is much too late (the app stood still) stays away
      if (late < 0.25) startTrumpSource(q.name, q.gain, q.pan, Math.max(0, when), late > 0.03 ? late : 0);
    }
  } catch (_) {}
}
// the card locks. The two clocks are put together once more, the end may never drift
function trumpSoundLock() {
  const N = trumpNow;
  if (!N) return;
  N.plan = TRUMP_SOUNDS_END;
  N.next = 0;
  N.from = audioContext.currentTime;
  playTrumpPlan(0);
}
// he lets go: the blades fall back. sec: how long that takes, the last sound is the card that is whole again
function trumpSoundBack(T, sec) {
  if (!openTrumpSound()) return;
  try {
    startTrumpSource("back", Math.min(0.95, 0.5 + T.hold * 0.2), 0, 0, 0, TRUMP_BACK_LANDS / sec);
  } catch (_) {}
}
