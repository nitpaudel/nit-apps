// Bots relay: the bots app cannot publish to ntfy.sh itself (ntfy refuses anything a web page sends with an
// Origin, Referer or Sec-Fetch-Site header), so the app posts its decision here. This Worker
//   1. keeps the answer in KV so the bot that asked can collect it:  GET /answer?bot=Writer
//   2. keeps the whole current picture in KV as well: POST /state takes the same messages the bots put on the
//      feed ({"bot":"Writer","state":"working","doing":"..."} or {"bot":"Writer","ask":"...","detail":"..."}),
//      and GET /state hands the picture back, so a phone that missed the feed still opens on the truth.
//   3. tries to republish an answer to the feed as well, best effort (ntfy rate-limits Cloudflare's shared
//      addresses, so this often comes back 429 and the KV answer is the one that counts).
//   4. keeps the history: what each bot finished, newest first, the last 200 kept and the oldest dropped, so the
//      app's History tab shows what really happened. GET /history hands it back.
//   5. keeps a short rolling log for each bot, so one bot's room can show the work as it happens: POST /state with
//      {"bot":"Writer","line":"opened the draft"} appends a line (or {"lines":[...]} for a few), GET /state?bot=Writer
//      hands that bot back with its log, and GET /log?bot=Writer&line=... is the same thing for a tool that can only
//      make a GET. The history above is what a bot finished; this is what it is doing now.
// No secrets, free plan. One KV namespace (ANSWERS):
//   answer:<bot>            the bot's latest answer
//   state:bot:<bot>         one bot's last state        (one key each, so a burst of bots never fights over a key)
//   state:q:<bot>:<ask>     one question still waiting
//   state:picture           the same picture in one key, which is what GET /state reads first (a KV list can lag a
//                           minute behind a write; the single key does not)
//   state:log               the finished work, newest first, at most EVENTS of them in one key
//   state:lines:<bot>       one bot's rolling log: the last LINES_KEEP lines it said it was doing, oldest first
const FEED = 'https://ntfy.sh/bots-nit-7f3a91c4';
const APP = 'https://nitpaudel.github.io';
const LIMIT = 12;            // answers allowed per address per minute
const STATE_LIMIT = 60;      // state posts allowed per address per minute (a repost of a whole queue is one call)
const WINDOW = 60e3;
const KEEP = 7 * 24 * 3600;  // an answer is kept a week
const HOLD = 30 * 24 * 3600; // a bot's last state, and a question still waiting, are kept a month
const MANY = 200;            // the most bots, and the most questions, the picture will hold
const PIC = 'state:picture';
const LOG = 'state:log';
const EVENTS = 200;          // the most history kept: past this, the oldest finished work is dropped
const LINES_KEEP = 60;       // the most lines one bot's live log holds; the oldest fall off the top
const LINES_MAX = 400;       // the longest one line may be
const LINES_BATCH = 20;      // the most lines one post may add
const hits = new Map();      // this Worker instance only: a light guard on the feed budget

const cors = {
  'Access-Control-Allow-Origin': APP,
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type',
  'Access-Control-Max-Age': '86400',
  Vary: 'Origin',
};
const say = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
});

const cut = (v, n) => String(v == null ? '' : v).trim().slice(0, n);
const TYPES = ['working', 'done', 'idle', 'asleep']; // done: a bot that finished, kept as it is so the app can say so
const NOTHING = new Set(['done', 'finished', 'complete', 'completed', 'idle', 'asleep', 'working', 'ok', 'ready', 'stopped', 'waiting', 'none']); // a bot saying only this did not say what it did
const stateOf = s => { const t = cut(s, 12).toLowerCase(); return t === 'waiting' ? 'idle' : TYPES.includes(t) ? t : 'working'; };
const botKey = name => 'state:bot:' + cut(name, 40).toLowerCase();
const linesKey = name => 'state:lines:' + cut(name, 40).toLowerCase();
const askPrefix = name => 'state:q:' + cut(name, 40).toLowerCase() + ':';
const askKey = (name, ask) => askPrefix(name) + cut(ask, 200);
const iso = v => { const t = new Date(v || 0).getTime(); return t > 0 ? new Date(t).toISOString() : ''; };

// The picture in one key: what GET /state answers from. Read and written whole, so it never lags like a KV list can.
async function loadPic(env) {
  try {
    const v = await env.ANSWERS.get(PIC);
    const p = v ? JSON.parse(v) : null;
    if (p && typeof p === 'object') return { bots: p.bots && typeof p.bots === 'object' ? p.bots : {}, queue: p.queue && typeof p.queue === 'object' ? p.queue : {} };
  } catch (e) {}
  return { bots: {}, queue: {} };
}
async function savePic(env, pic) {
  // KV takes one write a second on a key: a burst of bots can be refused once, so try twice
  for (let i = 0; i < 2; i++) {
    try { await env.ANSWERS.put(PIC, JSON.stringify(pic)); return true; }
    catch (e) { if (i === 0) await new Promise(r => setTimeout(r, 1100)); }
  }
  return false;
}

// The history in one key: what each bot finished, newest first. Read and written whole, like the picture.
async function loadLog(env) {
  try {
    const v = await env.ANSWERS.get(LOG);
    const l = v ? JSON.parse(v) : null;
    if (Array.isArray(l)) return l.filter(e => e && cut(e.bot, 40) && cut(e.what, 200)).slice(0, EVENTS);
  } catch (e) {}
  return [];
}
async function saveLog(env, log) {
  // KV takes one write a second on a key, and a burst of bots is exactly when that bites: try a few times
  for (let i = 0; i < 3; i++) {
    try { await env.ANSWERS.put(LOG, JSON.stringify(log)); return true; }
    catch (e) { await new Promise(r => setTimeout(r, 600)); }
  }
  return false;
}
const eventOf = (bot, what, detail, at, state) => ({ id: at + '-' + Math.random().toString(36).slice(2, 8), bot, what: cut(what, 200), detail: cut(detail, 4000), state, at });
// Newest first, capped at EVENTS. A write that lands on top of another one can lose an event; the cap and the
// newest-first order mean what is lost is never the newest.
async function addEvents(env, events) {
  if (!events.length) return 0;
  const log = await loadLog(env);
  const fresh = events.filter(e => !log.some(x => x.bot === e.bot && x.what === e.what && x.at === e.at));
  if (!fresh.length) return 0;
  await saveLog(env, [...fresh, ...log].slice(0, EVENTS));
  return fresh.length;
}

// One bot's rolling log, oldest first: what it said it was doing, a line at a time. Never more than LINES_KEEP.
async function loadLines(env, name) {
  try {
    const v = await env.ANSWERS.get(linesKey(name));
    const a = v ? JSON.parse(v) : null;
    if (Array.isArray(a)) return a.filter(x => x && typeof x === 'object' && x.text).slice(-LINES_KEEP);
  } catch (e) {}
  return [];
}
// Appends lines and keeps the newest LINES_KEEP. One bot posting twice at the same moment can lose a line (read,
// then write), which is the right trade for a log that only has to read well.
async function addLines(env, name, lines, at) {
  const fresh = lines.map(l => cut(l, LINES_MAX)).filter(Boolean).slice(0, LINES_BATCH);
  if (!fresh.length) return { kept: 0, missed: 0 };
  const held = await loadLines(env, name), last = held[held.length - 1], out = [];
  for (const text of fresh) {
    if (last && last.text === text && Math.abs(+new Date(at) - +new Date(last.at)) < 3000) continue; // the same line sent twice is one line
    out.push({ at, text });
  }
  if (!out.length) return { kept: 0, missed: 0 };
  try { await env.ANSWERS.put(linesKey(name), JSON.stringify(held.concat(out).slice(-LINES_KEEP)), { expirationTtl: HOLD }); return { kept: out.length, missed: 0 }; }
  catch (e) { return { kept: 0, missed: out.length }; }
}
// One bot and everything it has been doing: what the app opens when you tap it.
async function oneBot(env, name) {
  const pic = await loadPic(env);
  return { ok: true, at: new Date().toISOString(), bot: pic.bots[cut(name, 40).toLowerCase()] || null, log: await loadLines(env, name) };
}

// Everything the server knows, newest question first. One key, so it is what was last written and never a list
// that lags behind a write.
async function picture(env) {
  const pic = await loadPic(env);
  const bots = Object.values(pic.bots).filter(b => b && b.name).slice(0, MANY).sort((a, b) => String(a.name).localeCompare(String(b.name)));
  const queue = Object.values(pic.queue).filter(q => q && q.ask).slice(0, MANY).sort((a, b) => (+new Date(b.at || 0)) - (+new Date(a.at || 0)));
  return { ok: true, at: new Date().toISOString(), bots, queue };
}

// One message from a bot, the same shape it puts on the feed
async function take(env, body, at) {
  const name = cut(body.bot, 40);
  if (!name) return null;
  const ask = cut(body.ask, 200), done = cut(body.done, 200), events = [];
  const pic = await loadPic(env), before = pic.bots[name.toLowerCase()] || null;
  if (body.clear === true) { // the bot takes its question back
    let cleared = 0;
    try {
      const held = await env.ANSWERS.list({ prefix: askPrefix(name) });
      for (const k of held.keys) { await env.ANSWERS.delete(k.name); delete pic.queue[k.name]; cleared++; }
    } catch (e) {}
    for (const k of Object.keys(pic.queue)) if (k.startsWith(askPrefix(name))) { delete pic.queue[k]; cleared++; }
    await savePic(env, pic);
    return { cleared };
  }
  const wrote = { kept: 0, missed: 0 };
  const put = async (key, value) => {
    try { await env.ANSWERS.put(key, value, { expirationTtl: HOLD }); wrote.kept++; } catch (e) { wrote.missed++; }
  };
  if (ask) {
    const item = { id: name.toLowerCase(), bot: name, ask, detail: cut(body.detail, 4000), at };
    pic.queue[askKey(name, ask)] = item;
    await put(askKey(name, ask), JSON.stringify(item));
  }
  // What it is doing right now, one line at a time: {"line": "..."} or {"lines": ["...", "..."]}
  const lines = [];
  if (Array.isArray(body.lines)) for (const l of body.lines.slice(0, LINES_BATCH)) lines.push(cut(l, LINES_MAX));
  const one = cut(body.line != null ? body.line : body.log, LINES_MAX);
  if (one) lines.push(one);
  const fresh = lines.filter(Boolean);
  if (fresh.length) { const wroteLines = await addLines(env, name, fresh, at); wrote.kept += wroteLines.kept; wrote.missed += wroteLines.missed; }
  if (ask || body.state != null || body.doing != null || done || fresh.length) {
    const rec = { name, state: stateOf(body.state == null ? (ask ? 'waiting' : done ? 'done' : 'working') : body.state), doing: cut(body.doing != null ? body.doing : done ? done : fresh.length ? fresh[fresh.length - 1] : '', 120), at };
    pic.bots[name.toLowerCase()] = rec;
    await put(botKey(name), JSON.stringify(rec));
    // History is what a bot did. {"bot":"Writer","done":"drafted five posts","detail":"..."} says it outright; so does
    // a bot saying something in doing that it was not saying before, which is the same news in the shape the older
    // bots already send. A repeat of the same line is a refresh, not new work, and a bare "done" carries nothing.
    const words = done || rec.doing, said = words.trim().toLowerCase();
    if (words && !NOTHING.has(said) && (done || !before || before.doing !== rec.doing)) events.push(eventOf(name, words, body.detail, at, rec.state));
  }
  if (!wrote.kept && !wrote.missed) return null;
  await savePic(env, pic);
  if (events.length) wrote.events = await addEvents(env, events);
  return wrote;
}

// A whole picture in one call: the bots listed replace every bot, the queue listed replaces every question
async function replace(env, body, at) {
  const bots = (Array.isArray(body.bots) ? body.bots : []).filter(b => b && cut(b.name, 40)).slice(0, MANY)
    .map(b => ({ name: cut(b.name, 40), state: stateOf(b.state), doing: cut(b.doing, 120), at: iso(b.at) || at }));
  const queue = (Array.isArray(body.queue) ? body.queue : []).filter(q => q && cut(q.bot, 40) && cut(q.ask, 200)).slice(0, MANY)
    .map(q => ({ id: cut(q.bot, 40).toLowerCase(), bot: cut(q.bot, 40), ask: cut(q.ask, 200), detail: cut(q.detail, 4000), at: iso(q.at) || at }));
  const out = {};
  const put = async (key, value) => { try { await env.ANSWERS.put(key, value, { expirationTtl: HOLD }); return 1; } catch (e) { return 0; } };
  if (Array.isArray(body.bots)) {
    const keep = new Set(bots.map(b => botKey(b.name)));
    try { const held = await env.ANSWERS.list({ prefix: 'state:bot:', limit: 1000 }); for (const k of held.keys) if (!keep.has(k.name)) await env.ANSWERS.delete(k.name); } catch (e) {}
    let kept = 0; for (const b of bots) kept += await put(botKey(b.name), JSON.stringify(b));
    out.bots = { kept, missed: bots.length - kept };
  }
  if (Array.isArray(body.queue)) {
    const keep = new Set(queue.map(q => askKey(q.bot, q.ask)));
    try { const held = await env.ANSWERS.list({ prefix: 'state:q:', limit: 1000 }); for (const k of held.keys) if (!keep.has(k.name)) await env.ANSWERS.delete(k.name); } catch (e) {}
    let kept = 0; for (const q of queue) kept += await put(askKey(q.bot, q.ask), JSON.stringify(q));
    out.queue = { kept, missed: queue.length - kept };
  }
  const pic = await loadPic(env);
  if (Array.isArray(body.bots)) { pic.bots = {}; for (const b of bots) pic.bots[b.name.toLowerCase()] = b; }
  if (Array.isArray(body.queue)) { pic.queue = {}; for (const q of queue) pic.queue[askKey(q.bot, q.ask)] = q; }
  out.picture = await savePic(env, pic);
  return out;
}

// One address may post so often per minute; the map is this Worker instance only, which is enough of a guard.
// The two kinds of post are counted apart: a bot reporting its work all minute must never use up the app's
// allowance to answer a question.
function over(env, request, limit, kind) {
  const key = (request.headers.get('cf-connecting-ip') || 'unknown') + '|' + kind;
  const now = Date.now();
  const mine = (hits.get(key) || []).filter(t => now - t < WINDOW);
  if (mine.length >= limit) return true;
  mine.push(now);
  hits.set(key, mine);
  if (hits.size > 500) hits.clear(); // keeps the list from growing forever
  return false;
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const url = new URL(request.url);

    if (request.method === 'GET') {
      // The whole picture: every bot's last state and the questions still waiting.
      // One bot, with its rolling log: GET /state?bot=Writer, which is what its room in the app reads.
      if (url.pathname === '/state') {
        const who = String(url.searchParams.get('bot') || '').trim().slice(0, 40);
        return say(who ? await oneBot(env, who) : await picture(env));
      }
      // A line of work, from a tool that can only make a GET: /log?bot=Writer&line=opened%20the%20draft
      if (url.pathname === '/log') {
        if (over(env, request, STATE_LIMIT, 'state')) return say({ ok: false, error: 'too many, slow down' }, 429);
        const who = String(url.searchParams.get('bot') || '').trim().slice(0, 40), line = cut(url.searchParams.get('line'), LINES_MAX);
        if (!who || !line) return say({ ok: false, error: 'add ?bot=Name&line=what+it+is+doing' }, 400);
        const at = new Date().toISOString(), state = url.searchParams.get('state');
        const took = await take(env, { bot: who, line, state: state == null ? undefined : state }, at);
        if (!took) return say({ ok: false, error: 'nothing kept' }, 500);
        return say({ ok: true, at, took, log: (await loadLines(env, who)).slice(-5) });
      }
      // What the bots finished, newest first, the last EVENTS of them
      if (url.pathname === '/history') {
        const events = await loadLog(env);
        return say({ ok: true, at: new Date().toISOString(), count: events.length, events });
      }
      // A bot collecting its answer: GET /answer?bot=Writer
      const bot = String(url.searchParams.get('bot') || '').trim().slice(0, 40);
      if (!bot) return say({ ok: false, error: 'add ?bot=Name, or use /state' }, 400);
      const held = await env.ANSWERS.get('answer:' + bot.toLowerCase());
      if (!held) return say({ ok: false, error: 'no answer yet', bot }, 404);
      return say({ ok: true, answer: JSON.parse(held) });
    }
    if (request.method !== 'POST') return say({ ok: false, error: 'post only' }, 405);

    const state = url.pathname === '/state' || url.pathname === '/log';
    if (over(env, request, state ? STATE_LIMIT : LIMIT, state ? 'state' : 'answer')) return say({ ok: false, error: 'too many, slow down' }, 429);
    const now = Date.now();

    let body;
    try { body = JSON.parse(await request.text()); } catch (e) { return say({ ok: false, error: 'bad json' }, 400); }
    if (!body || typeof body !== 'object') return say({ ok: false, error: 'bad body' }, 400);
    const at = new Date(now).toISOString();

    // The picture: what the bots post on the feed, kept here too
    if (state) {
      const whole = Array.isArray(body.bots) || Array.isArray(body.queue);
      const wrote = whole ? await replace(env, body, at) : await take(env, body, at);
      if (!wrote) return say({ ok: false, error: 'send {bot,state,doing}, {bot,ask,detail}, {bots:[...]} or {queue:[...]}' }, 400);
      return say({ ok: true, at, wrote, picture: await picture(env) });
    }

    const bot = String(body.bot || '').trim().slice(0, 40);
    const decision = String(body.decision || '').trim().toLowerCase();
    const ask = String(body.ask || '').trim().slice(0, 200);
    if (!bot) return say({ ok: false, error: 'bot needed' }, 400);
    if (decision !== 'approved' && decision !== 'denied') return say({ ok: false, error: 'decision must be approved or denied' }, 400);

    const out = { bot, decision, ask, at };
    await env.ANSWERS.put('answer:' + bot.toLowerCase(), JSON.stringify(out), { expirationTtl: KEEP });
    if (ask) { // answered, so it is no longer waiting: drop it from the picture
      const wanted = askKey(bot, ask);
      try { await env.ANSWERS.delete(wanted); } catch (e) {}
      try {
        const held = await env.ANSWERS.list({ prefix: askPrefix(bot) });
        for (const k of held.keys) if (k.name === wanted) await env.ANSWERS.delete(k.name);
      } catch (e) {}
      const pic = await loadPic(env);
      if (pic.queue[wanted]) { delete pic.queue[wanted]; await savePic(env, pic); }
    }

    // Best effort: put it on the feed too, so the topic carries the answer. ntfy rate-limits Cloudflare's
    // shared addresses, so a 429 here is normal and not a failure of the answer.
    let feed = 0;
    for (let i = 0; i < 2 && feed !== 200; i++) {
      try {
        const res = await fetch(FEED, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
          body: JSON.stringify({ bot, decision, ask }),
        });
        feed = res.status;
      } catch (e) { feed = -1; }
    }
    return say({ ok: true, held: out, feed });
  },
};
