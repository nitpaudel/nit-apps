// Live bots: any tool that can send a web request can put a bot in Fleet, in the office, and a question in Queue.
// Every phone and every sender uses the same fixed address on ntfy.sh (a free outside service), so nothing has to be
// copied from one place to another for a bot to show up.
// A message is JSON: {"bot": "Writer", "state": "working", "doing": "drafting a post"}. state is working, done, idle or asleep.
// "done" is a bot that finished: it stays on screen saying what it delivered, never idle.
// "id" is optional and keeps two bots with the same name apart. {"bot": "Writer", "gone": true} removes one.
// {"bot": "Writer", "ask": "Post this?", "detail": "the text", "state": "waiting"} puts a question in Queue, and the
// app answers it on the same address: {"bot": "Writer", "decision": "approved", "ask": "Post this?"}.
// The feed is the live channel and the only one that is instant: every message is drawn in the tick it arrives, with
// nothing held back. A phone that was closed or reinstalled missed the feed, so the same messages also go to the
// One bot can also keep a short log of what it is doing, a line at a time: {"bot": "Writer", "line": "opened the draft"}.
// The relay keeps the last sixty lines, GET /state?bot=Writer hands them back, and the room screen reads them while it
// is open. That is the difference between a status line and watching the work.
// relay's own copy (POST https://bots-relay.nitpaudel.workers.dev/state), and the app reads that copy (GET /state).
// The copy is the starting picture, never a delay: it is read every second while the app is on screen, so a bot that
// only posts to the relay (a Nubo bot does) still shows up in about a second, and a message from the feed wins the
// moment it lands, whatever the copy says.
//
// A stream that looks open is not always alive: a phone that slept, a wifi change, or a proxy can leave a socket that
// never says another word. So the stream is watched: silence for PING means it is dead, and it is opened again at
// once. While it is down the little dot at the top right turns into Reconnect, so the screen never pretends the feed
// is live when it is not.
const Live = (() => {
  const TOPIC = 'bots-nit-7f3a91c4'; // the same address everywhere: this is what lets a bot appear without copying anything
  const RELAY = 'https://bots-relay.nitpaudel.workers.dev'; // the small relay in front of the feed: a web page cannot publish to ntfy itself, so answers and state go through here
  const NOFEED = /[?&]nofeed=1/.test(location.search); // diagnostics only: open on the relay's copy alone, with no stream at all
  const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const keep = (k, v) => { save(k, v); try { if (typeof Safe === 'object' && Safe && Safe.set) Safe.set(k, v); } catch (e) {} }; // the quick copy, then the one that survives a hard close
  const HALF = 30 * 60e3, MANY = 200, ASKS = 200, cut = (v, n) => String(v == null ? '' : v).trim().slice(0, n);
  const STALE = 7 * 24 * 3600e3; // a bot that has said nothing for a week is taken out, so a new bot always has a place
  const TYPES = ['working', 'done', 'idle', 'asleep'];
  const PING = 90000; // the feed speaks at least every 45 seconds: this much silence means the stream is dead, however open it looks
  const EVERY = 1000; // the relay's copy is read this often while the app is on screen: a bot that only posts there shows up in about a second
  const SOON = [400, 800, 1600, 3000, 6000]; // the wait before opening the stream again, longer each time it fails
  let set = read('bots.live') || { on: true }, seen = read('bots.liveSeen') || {}, asks = read('bots.liveQueue') || [], log = read('bots.log') || [], source = null, state = 'off', changed = () => {};
  if (!Array.isArray(log)) log = [];
  let beat = 0, tries = 0, retryTimer = 0, pollTimer = 0, pollEvery = 0, lastId = '';
  if (!seen || typeof seen !== 'object' || Array.isArray(seen)) seen = {};
  const keyOf = name => 'name:' + name.trim().toLowerCase();
  // A bot that lives in Nubo signs its name: {"bot":"nubo:Dan","state":"working","doing":"..."}. The relay keeps the
  // name exactly as it was posted, so that one word is all the app needs to show the bot as his Nubo bot instead of one
  // of mine, and the name on the card stays plain.
  const isNubo = name => /^nubo:/i.test(String(name || ''));
  const bare = name => String(name || '').replace(/^nubo:/i, '').trim() || String(name || '');
  const fromName = name => (isNubo(name) ? 'nubo' : '');
  const ignoredNames = new Set(['cors probe', 'direct probe', 'nubo test', 'zed', 'claude - relay-check', 'claude - claude', 'claude - general-purpose', 'chris - relay',
    'lat relay a1', 'lat relay b', 'lat relay c1', 'lat relay c2', 'lat relay c3', 'lat relay d1', 'lat relay e1', 'lat relay e2', 'lat relay e3',
    'skills check 1', 'skills check 2', 'skills check 3', 'skills check 4', 'install test', 'sub second', 'walk inside', 'office labels',
    'package check', 'repo wiring', 'history', 'nubo bots', 'claude plugins']); // exact development probes and one-off build cards only; unknown names stay eligible
  const ignoredIds = new Set(['nubo-test', 'claude-verify01', 'claude-s-1', 'claude-a7f3c2', 'agent-01MBATTD40W9C5JTXT0CXV2W4A']);
  // the same junk under a new number: "Lat relay F4", "latency relay 2", "relay probe"... never a real bot's name
  const PROBE = /^(?:lat|latency)[ -]?relay(?:[ -]|\d|$)|^relay[ -]?(?:probe|latency|check)|^(?:lat|latency)[ -]?probe/;
  const isProbe = name => PROBE.test(String(name || '').trim().toLowerCase());
  const ignored = (name, ids = []) => isProbe(name) || ignoredNames.has(String(name || '').trim().toLowerCase()) || ids.some(id => ignoredIds.has(String(id)));
  if (!Array.isArray(asks)) asks = [];
  asks = asks.filter(q => q && typeof q === 'object' && !ignored(q.bot, [q.id]));
  save('bots.liveQueue', asks);
  function normalizeSeen() {
    const next = {};
    for (const [key, b] of Object.entries(seen)) {
      if (!b || typeof b !== 'object') continue;
      const raw = cut(b.raw, 40) || cut(b.name, 40), name = bare(raw); if (!name) continue; // an entry saved before the nubo: word existed is read again the same way
      if (Date.now() - (+b.at || 0) > STALE) continue; // not heard from in a week: out of the room, so the room never fills up with old names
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

  // One bot's log: the last sixty lines it reported, oldest first, kept on the phone so the room opens on something
  // even with no signal. The relay's copy is the truth; this is only what it said last time.
  const LOGS = 'bots.logs', LINES = 60, ROOMS = 40;
  let logs = read(LOGS);
  if (!logs || typeof logs !== 'object' || Array.isArray(logs)) logs = {};
  const logOf = name => Array.isArray(logs[keyOf(name)]) ? logs[keyOf(name)] : [];
  const lineKey = l => String(l && l.at) + '|' + String(l && l.text);
  function mergeLog(name, lines) {
    if (!name || !Array.isArray(lines) || !lines.length) return false;
    const key = keyOf(name), held = logOf(name).slice(), seen = new Set(held.map(lineKey));
    let any = false;
    for (const l of lines) {
      if (!l || typeof l !== 'object' || !cut(l.text, 400)) continue;
      const when = iso(l.at), item = { at: new Date(when || Date.now()).toISOString(), text: cut(l.text, 400) };
      if (seen.has(lineKey(item))) continue;
      seen.add(lineKey(item)); held.push(item); any = true;
    }
    if (!any) return false;
    held.sort((a, b) => (+new Date(a.at) || 0) - (+new Date(b.at) || 0));
    logs[key] = held.slice(-LINES);
    const keys = Object.keys(logs);
    if (keys.length > ROOMS) for (const k of keys.slice(0, keys.length - ROOMS)) if (k !== key) delete logs[k]; // the phone holds a room each for the bots it looked at, not every bot ever
    keep(LOGS, logs);
    return true;
  }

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

  // The history: what each bot finished, newest first, the last 200 of it. It is the relay's own record (GET /history),
  // so it is read when History is opened and now and then after that, never once a second like the picture: it is a
  // record of the past, and a phone keeps the last copy it read, so History still says something real with no signal.
  let logAt = 0;
  async function refreshLog(force) {
    if (!force && Date.now() - logAt < 20000) return false;
    logAt = Date.now();
    try {
      const res = await fetch(RELAY + '/history', { cache: 'no-store', signal: typeof AbortSignal === 'object' && AbortSignal.timeout ? AbortSignal.timeout(6000) : undefined });
      if (!res.ok) return false;
      const body = await res.json(), list = (Array.isArray(body.events) ? body.events : [])
        .filter(e => e && cut(e.bot, 40) && cut(e.what, 200) && iso(e.at))
        .map(e => { const signed = cut(e.bot, 40); return { bot: bare(signed), raw: signed, source: fromName(signed), what: cut(e.what, 200), detail: cut(e.detail, 4000), state: TYPES.includes(cut(e.state, 12).toLowerCase()) ? cut(e.state, 12).toLowerCase() : 'idle', at: iso(e.at) }; })
        .sort((a, b) => b.at - a.at).slice(0, 200);
      if (!list.length) return false;
      const same = JSON.stringify(list) === JSON.stringify(log);
      log = list; keep('bots.log', log); if (!same) changed();
      return true;
    } catch (e) { return false; }
  }

  // One bot and its log, for the room screen. Same rules as refresh(): a slow or missing relay is never a reason to
  // wait, the phone's own copy is shown and the next poll tries again.
  async function room(name) {
    const held = logOf(name);
    try {
      const res = await fetch(RELAY + '/state?bot=' + encodeURIComponent(cut(name, 40)), { cache: 'no-store', signal: typeof AbortSignal === 'object' && AbortSignal.timeout ? AbortSignal.timeout(6000) : undefined });
      if (!res.ok) return { ok: false, lines: held };
      const body = await res.json();
      const any = mergeLog(name, body && body.log);
      if (body && body.bot) seed({ bots: [body.bot], queue: [] }); // its state and status line, the same as the fleet
      return { ok: true, lines: logOf(name), changed: any, bot: body && body.bot };
    } catch (e) { return { ok: false, lines: held }; }
  }

  function take(raw) { // one message from outside: trusted for nothing, so everything is checked and cut to size
    let m, b; try { m = JSON.parse(raw); b = JSON.parse(m.message); } catch (e) { return; }
    if (m && m.id) lastId = cut(m.id, 60); // where to carry on from if the stream drops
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
      // a bot that says what it finished is done, even when it leaves the state word out
      seen[nameKey] = { name, raw: signed, source, ids, state: s === 'waiting' ? 'idle' : TYPES.includes(s) ? s : cut(b.done, 200) ? 'done' : 'working', doing: b.doing == null ? (old ? old.doing : '') : cut(b.doing, 120), at };
    }
    keep('bots.liveSeen', seen); changed();
  }
  function asked(q) { // the same question asked twice is still one question, so a reconnect never piles up copies
    if (asks.some(x => x.id === q.id && x.ask === q.ask && x.detail === q.detail)) return;
    asks = [q, ...asks].slice(0, ASKS); keep('bots.liveQueue', asks); changed();
  }
  // The state the rest of the app reads: off, wait (opening), on (live), lost (down, trying again). It is the truth
  // about the connection, never a guess, so the screen can say it plainly.
  function poll() { // the relay's copy, once a second while the app is on screen
    if (!set.on && !NOFEED) { clearInterval(pollTimer); pollTimer = 0; pollEvery = 0; return; }
    if (pollTimer && pollEvery === EVERY) return;
    clearInterval(pollTimer); pollEvery = EVERY;
    pollTimer = setInterval(() => { if (!document.hidden) refresh(); }, EVERY);
  }
  const say = s => { if (s !== state) { state = s; poll(); } changed(); };

  function connect() {
    const since = lastId || '12h'; // carry on from the last message seen; a fresh phone starts with the feed's own day
    let stream;
    try { stream = new EventSource(url() + '/sse?since=' + since); } catch (e) { source = null; say('lost'); later(); return; }
    source = stream; beat = Date.now();
    stream.onopen = () => { if (source !== stream) return; beat = Date.now(); tries = 0; say('on'); };
    stream.onmessage = e => { if (source !== stream) return; beat = Date.now(); take(e.data); }; // drawn here, in this tick
    stream.addEventListener('keepalive', () => { if (source === stream) beat = Date.now(); }); // the feed's own heartbeat
    stream.onerror = () => {
      if (source !== stream) return;
      if (stream.readyState === 2) { stream.close(); source = null; say('lost'); later(); } // closed: open it again ourselves, sooner than the browser would
      else if (stream.readyState === 0) say('wait'); // the browser is already opening it again
    };
  }
  function later() { clearTimeout(retryTimer); const wait = SOON[Math.min(tries++, SOON.length - 1)]; retryTimer = setTimeout(() => { if (set.on) connect(); }, wait); }
  const close = () => { clearTimeout(retryTimer); if (source) source.close(); source = null; };
  // A stream that says nothing is dead even when it still looks open. Checked every few seconds, so a phone that slept
  // through a message is listening again within seconds instead of showing an old picture.
  function watch() {
    if (!set.on || NOFEED || !source) return;
    if (Date.now() - beat > PING) { close(); say('lost'); tries = 0; connect(); }
  }
  function open() {
    close();
    if (!set.on || NOFEED) return say('off');
    say('wait');
    refresh(); // the relay's copy first, so the screen is never empty while the stream comes up
    refreshLog(); // and the history, so History is full the first time it is opened
    connect();
  }
  return {
    get on() { return set.on; }, get state() { return state; }, url, relay: RELAY + '/state', topic: TOPIC, refresh, refreshLog, seed, room, log: logOf,
    // Quiet for half an hour: shown asleep, and it stays on screen. Only {"gone": true} takes a bot away.
    bots() { if (!set.on) return []; const now = Date.now(); return Object.entries(seen).filter(([, b]) => !ignored(b.name, b.ids)).map(([id, b]) => ({ id, name: b.name, raw: b.raw || b.name, source: b.source || '', state: now - b.at > HALF ? 'asleep' : b.state, doing: now - b.at > HALF ? '' : b.doing, today: [], live: true })); },
    queue() { return asks; }, // questions that came in over the feed, answered like the ones in bots.json
    history() { return log; }, // what the bots finished, newest first: the relay's record, kept on the phone
    ignoredName(name) { return isProbe(name) || ignoredNames.has(String(name || '').trim().toLowerCase()); },
    start(fn) {
      changed = fn; open();
      // Back from the background, or back online: open the stream again at once rather than trusting a socket the
      // phone may have left behind, and read the relay's copy so nothing that happened meanwhile is missing.
      document.addEventListener('visibilitychange', () => { if (!document.hidden && set.on) { tries = 0; open(); } });
      addEventListener('online', () => { if (set.on) { tries = 0; open(); } });
      addEventListener('offline', () => say('lost'));
      setInterval(watch, 5000);
    },
    turn(on) { set = { on }; keep('bots.live', set); open(); },
    reread() { const was = set.on; set = { on: read('bots.live') ? !!read('bots.live').on : was }; open(); },
    reconnect() { tries = 0; open(); }, // what the Reconnect on the screen calls when the feed is down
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
