// Live bots: any tool that can send a web request can put a bot in Fleet, in the office, and a question in Queue.
// Every phone and every sender uses the same fixed address on ntfy.sh (a free outside service), so nothing has to be
// copied from one place to another for a bot to show up.
// A message is JSON: {"bot": "Writer", "state": "working", "doing": "drafting a post"}. state is working, idle or asleep.
// "id" is optional and keeps two bots with the same name apart. {"bot": "Writer", "gone": true} removes one.
// {"bot": "Writer", "ask": "Post this?", "detail": "the text", "state": "waiting"} puts a question in Queue, and the
// app answers it on the same address: {"bot": "Writer", "decision": "approved", "ask": "Post this?"}.
const Live = (() => {
  const TOPIC = 'bots-nit-7f3a91c4'; // the same address everywhere: this is what lets a bot appear without copying anything
  const RELAY = 'https://bots-relay.nitpaudel.workers.dev'; // the small relay in front of the feed: a web page cannot publish to ntfy itself, so answers go through here
  const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const keep = (k, v) => { save(k, v); try { if (typeof Safe === 'object' && Safe && Safe.set) Safe.set(k, v); } catch (e) {} }; // the quick copy, then the one that survives a hard close
  const HALF = 30 * 60e3, MANY = 40, ASKS = 200, cut = (v, n) => String(v == null ? '' : v).trim().slice(0, n);
  const TYPES = ['working', 'idle', 'asleep'];
  let set = read('bots.live') || { on: true }, seen = read('bots.liveSeen') || {}, asks = read('bots.liveQueue') || [], source = null, state = 'off', changed = () => {};
  const url = () => 'https://ntfy.sh/' + TOPIC;
  const clock = at => { const d = new Date(at); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };

  function take(raw) { // one message from outside: trusted for nothing, so everything is checked and cut to size
    let m, b; try { m = JSON.parse(raw); b = JSON.parse(m.message); } catch (e) { return; }
    if (!b || typeof b !== 'object' || !cut(b.bot, 40)) return;
    if (b.decision) return; // the app's own answer coming back down the line is never a status
    const name = cut(b.bot, 40), at = Math.min(Date.now(), (+m.time || 0) * 1000), id = 'live-' + cut(b.id || b.bot, 60);
    if (b.clear === true) { // a bot taking a question back: {"bot":"Writer","clear":true}
      const left = asks.filter(x => x.bot.toLowerCase() !== name.toLowerCase());
      if (left.length !== asks.length) { asks = left; keep('bots.liveQueue', asks); changed(); }
      return;
    }
    if (cut(b.ask, 200)) asked({ id, bot: name, ask: cut(b.ask, 200), detail: cut(b.detail, 4000), at: clock(at) });
    const old = seen[id]; if (old && old.at > at) return; // an older message than the one already known
    if (b.gone === true) delete seen[id];
    else {
      if (!old && Object.keys(seen).length >= MANY) return; // the room is full: drop the newest stranger, never an old bot
      const s = cut(b.state, 12).toLowerCase();
      seen[id] = { name, state: s === 'waiting' ? 'idle' : TYPES.includes(s) ? s : 'working', doing: b.doing == null ? (old ? old.doing : '') : cut(b.doing, 120), at };
    }
    save('bots.liveSeen', seen); changed();
  }
  function asked(q) { // the same question asked twice is still one question, so a reconnect never piles up copies
    if (asks.some(x => x.id === q.id && x.ask === q.ask && x.detail === q.detail)) return;
    asks = [q, ...asks].slice(0, ASKS); keep('bots.liveQueue', asks); changed();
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
    get on() { return set.on; }, get state() { return state; }, url, topic: TOPIC,
    // Quiet for half an hour: shown asleep, and it stays on screen. Only {"gone": true} takes a bot away.
    bots() { if (!set.on) return []; const now = Date.now(); return Object.entries(seen).map(([id, b]) => ({ id, name: b.name, state: now - b.at > HALF ? 'asleep' : b.state, doing: now - b.at > HALF ? '' : b.doing, today: [], live: true })); },
    queue() { return asks; }, // questions that came in over the feed, answered like the ones in bots.json
    start(fn) { changed = fn; open(); document.addEventListener('visibilitychange', () => { if (!document.hidden && set.on && (!source || source.readyState === 2)) open(); }); addEventListener('online', open); },
    turn(on) { set = { on }; keep('bots.live', set); open(); },
    reread() { const was = set.on; set = { on: read('bots.live') ? !!read('bots.live').on : was }; open(); },
    // The answer to a question goes back to the bot that asked, through the relay (the feed refuses a
    // publish that comes from a web page). Only the name, the verdict and the question go back.
    async answer(bot, verdict, ask) {
      const body = JSON.stringify({ bot: cut(bot, 40), decision: verdict, ask: cut(ask, 200) });
      try { const res = await fetch(RELAY, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body }); return res.ok; }
      catch (e) { return false; }
    },
    get last() { return Object.values(seen).reduce((a, b) => b.at > (a ? a.at : 0) ? b : a, null); }, // the newest message
  };
})();
