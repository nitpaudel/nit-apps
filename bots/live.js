// Live bots: any tool that can send a web request can put a bot in Fleet, in the office, and a question in Queue.
// Every phone and every sender uses the same fixed address on ntfy.sh (a free outside service), so nothing has to be
// copied from one place to another for a bot to show up.
// A message is JSON: {"bot": "Writer", "state": "working", "doing": "drafting a post"}. state is working, idle or asleep.
// "id" is optional and keeps two bots with the same name apart. {"bot": "Writer", "gone": true} removes one.
// {"bot": "Writer", "ask": "Post this?", "detail": "the text", "state": "waiting"} puts a question in Queue, and the
// app answers it on the same address: {"bot": "Writer", "decision": "approved", "ask": "Post this?"}.
// The feed is only live, though: a phone that was closed or reinstalled missed it. So the same messages also go to the
// relay's own copy (POST https://bots-relay.nitpaudel.workers.dev/state), and the app reads that copy (GET /state) when
// it opens. The feed stays the live channel; the relay's copy is what the app starts from.
const Live = (() => {
  const TOPIC = 'bots-nit-7f3a91c4'; // the same address everywhere: this is what lets a bot appear without copying anything
  const RELAY = 'https://bots-relay.nitpaudel.workers.dev'; // the small relay in front of the feed: a web page cannot publish to ntfy itself, so answers and state go through here
  const NOFEED = /[?&]nofeed=1/.test(location.search); // diagnostics only: open on the relay's copy alone, with no stream at all
  const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const keep = (k, v) => { save(k, v); try { if (typeof Safe === 'object' && Safe && Safe.set) Safe.set(k, v); } catch (e) {} }; // the quick copy, then the one that survives a hard close
  const HALF = 30 * 60e3, MANY = 40, ASKS = 200, cut = (v, n) => String(v == null ? '' : v).trim().slice(0, n);
  const TYPES = ['working', 'idle', 'asleep'];
  let set = read('bots.live') || { on: true }, seen = read('bots.liveSeen') || {}, asks = read('bots.liveQueue') || [], source = null, state = 'off', changed = () => {};
  if (!seen || typeof seen !== 'object' || Array.isArray(seen)) seen = {};
  const keyOf = name => 'name:' + name.trim().toLowerCase();
  // A bot that lives in Nubo signs its name: {"bot":"nubo:Dan","state":"working","doing":"..."}. The relay keeps the
  // name exactly as it was posted, so that one word is all the app needs to show the bot as his Nubo bot instead of one
  // of mine, and the name on the card stays plain.
  const isNubo = name => /^nubo:/i.test(String(name || ''));
  const bare = name => String(name || '').replace(/^nubo:/i, '').trim() || String(name || '');
  const fromName = name => (isNubo(name) ? 'nubo' : '');
  const ignoredNames = new Set(['cors probe', 'direct probe', 'nubo test', 'claude - relay-check', 'claude - claude', 'claude - general-purpose', 'chris - relay']); // exact development probes only; unknown names stay eligible
  const ignoredIds = new Set(['nubo-test', 'claude-verify01', 'claude-s-1', 'claude-a7f3c2', 'agent-01MBATTD40W9C5JTXT0CXV2W4A']);
  const ignored = (name, ids = []) => ignoredNames.has(String(name || '').trim().toLowerCase()) || ids.some(id => ignoredIds.has(String(id)));
  if (!Array.isArray(asks)) asks = [];
  asks = asks.filter(q => q && typeof q === 'object' && !ignored(q.bot, [q.id]));
  save('bots.liveQueue', asks);
  function normalizeSeen() {
    const next = {};
    for (const [key, b] of Object.entries(seen)) {
      if (!b || typeof b !== 'object') continue;
      const raw = cut(b.raw, 40) || cut(b.name, 40), name = bare(raw); if (!name) continue; // an entry saved before the nubo: word existed is read again the same way
      const k = keyOf(raw), old = next[k];
      const hints = [...(old && Array.isArray(old.ids) ? old.ids : []), ...(Array.isArray(b.ids) ? b.ids.map(x => cut(x, 60)) : [])];
      const legacy = key.startsWith('live-') ? key.slice(5) : '';
      if (legacy && legacy.toLowerCase() !== name.toLowerCase()) hints.push(legacy);
      const ids = [...new Set(hints.filter(Boolean))];
      if (ignored(name, ids)) continue;
      if (!old || (+b.at || 0) >= (+old.at || 0)) next[k] = { ...old, ...b, name, raw, source: fromName(raw), ids };
      else old.ids = ids;
    }
    seen = next; save('bots.liveSeen', seen);
  }
  normalizeSeen();
  const url = () => 'https://ntfy.sh/' + TOPIC;
  const clock = at => { const d = new Date(at); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const iso = v => { const t = new Date(v || 0).getTime(); return t > 0 ? t : 0; };

  // What the relay already knows: every bot's last state and the questions still waiting. The feed only carries what
  // happened while the app was listening, so this is what the app starts from; anything newer from the feed wins.
  function seed(pic) {
    if (!pic || typeof pic !== 'object') return false;
    let any = false;
    for (const b of Array.isArray(pic.bots) ? pic.bots : []) {
      const raw = cut(b && b.name, 40), name = bare(raw), source = fromName(raw), ids = Array.isArray(b && b.ids) ? b.ids.map(x => cut(x, 60)) : [];
      if (!raw || ignored(name, ids)) continue;
      const when = Math.min(Date.now(), iso(b.at)), key = keyOf(raw), old = seen[key];
      if (!when || (old && old.at >= when)) continue;
      const s = cut(b.state, 12).toLowerCase();
      seen[key] = { name, raw, source, ids: [...new Set([...(old && Array.isArray(old.ids) ? old.ids : []), ...ids])], state: s === 'waiting' ? 'idle' : TYPES.includes(s) ? s : 'working', doing: cut(b.doing, 120), at: when };
      any = true;
    }
    for (const q of Array.isArray(pic.queue) ? pic.queue : []) {
      const raw = cut(q && q.bot, 40), name = bare(raw), source = fromName(raw), ask = cut(q && q.ask, 200), when = iso(q.at);
      if (!raw || !ask || !when || ignored(name)) continue;
      const id = keyOf(raw), detail = cut(q.detail, 4000);
      if (asks.some(x => x.id === id && x.ask === ask && x.detail === detail)) continue;
      asks = [{ id, bot: name, raw, source, ask, detail, at: clock(when) }, ...asks].slice(0, ASKS); any = true;
    }
    if (any) { keep('bots.liveSeen', seen); keep('bots.liveQueue', asks); }
    return any;
  }
  // The relay is a second place the same messages land, so a phone that missed the feed still opens on the truth.
  // It is never a reason to wait: a slow or missing relay is skipped and the feed does the rest.
  async function refresh() {
    try {
      const res = await fetch(RELAY + '/state', { cache: 'no-store', signal: typeof AbortSignal === 'object' && AbortSignal.timeout ? AbortSignal.timeout(6000) : undefined });
      if (!res.ok) return false;
      const any = seed(await res.json());
      if (any) changed();
      return any;
    } catch (e) { return false; }
  }

  function take(raw) { // one message from outside: trusted for nothing, so everything is checked and cut to size
    let m, b; try { m = JSON.parse(raw); b = JSON.parse(m.message); } catch (e) { return; }
    const signed = cut(b && b.bot, 40), name = bare(signed), source = fromName(signed), idHint = cut(b && b.id, 60); // signed: the name as the bot posted it, nubo: and all
    if (!b || typeof b !== 'object' || (!signed && !(b.gone === true && idHint))) return;
    if (ignored(name, idHint ? [idHint] : [])) return;
    if (b.decision) return; // the app's own answer coming back down the line is never a status
    const at = Math.min(Date.now(), (+m.time || 0) * 1000), nameKey = signed ? keyOf(signed) : '';
    if (b.clear === true) { // a bot taking a question back: {"bot":"Writer","clear":true}
      const left = asks.filter(x => x.bot.toLowerCase() !== name.toLowerCase());
      if (left.length !== asks.length) { asks = left; keep('bots.liveQueue', asks); changed(); }
      return;
    }
    if (cut(b.ask, 200) && name) asked({ id: nameKey, bot: name, raw: signed, source, ask: cut(b.ask, 200), detail: cut(b.detail, 4000), at: clock(at) });
    const matches = Object.entries(seen).filter(([key, old]) => (nameKey && key === nameKey) || (idHint && Array.isArray(old.ids) && old.ids.includes(idHint)));
    const old = matches.reduce((best, [, entry]) => !best || (+entry.at || 0) > (+best.at || 0) ? entry : best, null);
    if (old && old.at > at) return; // an older message than the one already known
    if (b.gone === true) {
      for (const [key] of matches) delete seen[key];
    } else {
      if (!signed) return;
      if (!matches.length && Object.keys(seen).length >= MANY) return; // the room is full: drop the newest stranger, never an old bot
      for (const [key] of matches) if (key !== nameKey) delete seen[key];
      const ids = [...new Set([...matches.flatMap(([, entry]) => Array.isArray(entry.ids) ? entry.ids : []), ...(idHint ? [idHint] : [])])];
      const s = cut(b.state, 12).toLowerCase();
      seen[nameKey] = { name, raw: signed, source, ids, state: s === 'waiting' ? 'idle' : TYPES.includes(s) ? s : 'working', doing: b.doing == null ? (old ? old.doing : '') : cut(b.doing, 120), at };
    }
    keep('bots.liveSeen', seen); changed();
  }
  function asked(q) { // the same question asked twice is still one question, so a reconnect never piles up copies
    if (asks.some(x => x.id === q.id && x.ask === q.ask && x.detail === q.detail)) return;
    asks = [q, ...asks].slice(0, ASKS); keep('bots.liveQueue', asks); changed();
  }
  function open() {
    close(); if (!set.on || NOFEED) return say('off'); say('wait');
    const connect = (since, fallback) => {
      let stream; try { stream = new EventSource(url() + '/sse?since=' + since); } catch (e) {
        if (fallback) return connect('all', false);
        say('lost'); setTimeout(() => { if (set.on && !source && !document.hidden) open(); }, 15000); return;
      }
      source = stream; let received = false;
      stream.onopen = () => say('on');
      stream.onmessage = e => { if (source !== stream) return; received = true; take(e.data); };
      stream.onerror = () => {
        say('lost');
        if (source === stream && stream.readyState === 2) {
          if (fallback && !received && !Object.keys(seen).length && !asks.length && set.on) { stream.close(); source = null; return connect('all', false); }
          source = null; setTimeout(() => { if (set.on && !source && !document.hidden) open(); }, 15000);
        }
      }; // retry a failed replay, then try again if the feed itself is down
      if (fallback) setTimeout(() => {
        if (source === stream && !received && !Object.keys(seen).length && !asks.length && set.on) { stream.close(); source = null; connect('all', false); }
      }, 3000);
    };
    connect('12h', true);
  }
  const close = () => { if (source) source.close(); source = null; };
  const say = s => { state = s; changed(); };
  return {
    get on() { return set.on; }, get state() { return state; }, url, relay: RELAY + '/state', topic: TOPIC, refresh, seed,
    // Quiet for half an hour: shown asleep, and it stays on screen. Only {"gone": true} takes a bot away.
    bots() { if (!set.on) return []; const now = Date.now(); return Object.entries(seen).filter(([, b]) => !ignored(b.name, b.ids)).map(([id, b]) => ({ id, name: b.name, raw: b.raw || b.name, source: b.source || '', state: now - b.at > HALF ? 'asleep' : b.state, doing: now - b.at > HALF ? '' : b.doing, today: [], live: true })); },
    queue() { return asks; }, // questions that came in over the feed, answered like the ones in bots.json
    ignoredName(name) { return ignoredNames.has(String(name || '').trim().toLowerCase()); },
    start(fn) { changed = fn; open(); document.addEventListener('visibilitychange', () => { if (!document.hidden && set.on) { refresh(); if (!source || source.readyState === 2) open(); } }); addEventListener('online', () => { refresh(); open(); }); setInterval(() => { if (!document.hidden) refresh(); }, 300000); },
    turn(on) { set = { on }; keep('bots.live', set); open(); },
    reread() { const was = set.on; set = { on: read('bots.live') ? !!read('bots.live').on : was }; open(); },
    // The answer to a question goes back to the bot that asked, through the relay (the feed refuses a
    // publish that comes from a web page). Only the name, the verdict and the question go back.
    async answer(bot, verdict, ask) { // bot is the name as the bot signed it, "nubo:Dan" included, so it can collect the answer
      const body = JSON.stringify({ bot: cut(bot, 40), decision: verdict, ask: cut(ask, 200) });
      try { const res = await fetch(RELAY, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body }); return res.ok; }
      catch (e) { return false; }
    },
    get last() { return Object.values(seen).reduce((a, b) => b.at > (a ? a.at : 0) ? b : a, null); }, // the newest message
  };
})();
