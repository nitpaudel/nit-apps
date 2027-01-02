// Live bots: any tool that can send a web request can put a bot in Fleet and in the office.
// The phone listens to a private address on ntfy.sh (a free outside service) that only exists once it is switched on in Settings.
// A message is JSON: {"bot": "Writer", "state": "working", "doing": "drafting a post"}. state is working, idle or asleep.
// "id" is optional and keeps two bots with the same name apart. {"bot": "Writer", "gone": true} removes one.
const Live = (() => {
  const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const HALF = 30 * 60e3, DAY = 12 * 3600e3, cut = (v, n) => String(v == null ? '' : v).trim().slice(0, n);
  let asked = null; // the check that is under way
  let set = read('bots.live') || { on: false, topic: '' }, seen = read('bots.liveSeen') || {}, source = null, state = 'off', changed = () => {};
  const newTopic = () => 'bots-' + [...crypto.getRandomValues(new Uint8Array(15))].map(n => n.toString(16).padStart(2, '0')).join('');
  const url = () => 'https://ntfy.sh/' + set.topic;

  function take(raw) { // one message from outside: trusted for nothing, so everything is checked and cut to size
    let m, b; try { m = JSON.parse(raw); b = JSON.parse(m.message); } catch (e) { return; }
    if (b && b.check) { if (asked && asked.code === b.check) asked.ok(); return; } // our own check, never shown as a bot
    if (!b || typeof b !== 'object' || !cut(b.bot, 40)) return; const id = 'live-' + cut(b.id || b.bot, 60), at = Math.min(Date.now(), (+m.time || 0) * 1000), old = seen[id];
    if (old && old.at > at) return; if (b.gone === true) delete seen[id];
    else { if (!old && Object.keys(seen).length >= 40) return; const s = cut(b.state, 12).toLowerCase(); seen[id] = { name: cut(b.bot, 40), state: ['working', 'idle', 'asleep'].includes(s) ? s : 'working', doing: cut(b.doing, 120), at }; }
    save('bots.liveSeen', seen); changed();
  }
  function open() {
    close(); if (!set.on) return say('off'); say('wait');
    try { source = new EventSource(url() + '/sse?since=12h'); } catch (e) { return say('lost'); }
    source.onopen = () => say('on'); source.onmessage = e => take(e.data);
    source.onerror = () => { say('lost'); if (source && source.readyState === 2) { source = null; setTimeout(() => { if (set.on && !source && !document.hidden) open(); }, 15000); } }; // it tries again by itself
  }
  const close = () => { if (source) source.close(); source = null; };
  const say = s => { state = s; changed(); };
  return {
    get on() { return set.on; }, get state() { return state; }, url,
    // quiet for half an hour: shown asleep. Quiet for twelve hours: gone.
    bots() { if (!set.on) return []; const now = Date.now(); return Object.entries(seen).filter(([, b]) => now - b.at < DAY).map(([id, b]) => ({ id, name: b.name, state: now - b.at > HALF ? 'asleep' : b.state, doing: now - b.at > HALF ? '' : b.doing, today: [], live: true })); },
    start(fn) { changed = fn; open(); document.addEventListener('visibilitychange', () => { if (!document.hidden && set.on && (!source || source.readyState === 2)) open(); }); addEventListener('online', open); },
    turn(on) { set = { on, topic: set.topic || newTopic() }; Safe.set('bots.live', set); if (!on) { seen = {}; save('bots.liveSeen', seen); } open(); },
    reread() { set = read('bots.live') || set; open(); },
    renew() { set.topic = newTopic(); Safe.set('bots.live', set); seen = {}; save('bots.liveSeen', seen); open(); },
    // sends one message out and waits until it really comes back in
    test: () => new Promise((ok, no) => { asked = { code: newTopic(), ok }; setTimeout(no, 10000); fetch(url(), { method: 'POST', body: JSON.stringify({ check: asked.code }) }).then(r => { if (!r.ok) no(); }, no); }),
  };
})();
