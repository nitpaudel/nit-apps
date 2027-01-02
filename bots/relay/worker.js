// Bots relay: the bots app cannot publish to ntfy.sh itself (ntfy refuses anything a web page sends with an
// Origin, Referer or Sec-Fetch-Site header), so the app posts its decision here. This Worker
//   1. keeps the answer in KV so the bot that asked can collect it:  GET /answer?bot=Writer
//   2. tries to republish it to the feed as well, best effort (ntfy rate-limits Cloudflare's shared addresses,
//      so this often comes back 429 and the KV answer is the one that counts).
// One route, no secrets, free plan.
const FEED = 'https://ntfy.sh/bots-nit-7f3a91c4';
const APP = 'https://nitpaudel.github.io';
const LIMIT = 12;        // posts allowed per address per minute
const WINDOW = 60e3;
const KEEP = 7 * 24 * 3600; // an answer is kept a week
const hits = new Map();  // this Worker instance only: a light guard on the feed budget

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

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const url = new URL(request.url);

    // A bot collecting its answer: GET /answer?bot=Writer
    if (request.method === 'GET') {
      const bot = String(url.searchParams.get('bot') || '').trim().slice(0, 40);
      if (!bot) return say({ ok: false, error: 'add ?bot=Name' }, 400);
      const held = await env.ANSWERS.get('answer:' + bot.toLowerCase());
      if (!held) return say({ ok: false, error: 'no answer yet', bot }, 404);
      return say({ ok: true, answer: JSON.parse(held) });
    }
    if (request.method !== 'POST') return say({ ok: false, error: 'post only' }, 405);

    const ip = request.headers.get('cf-connecting-ip') || 'unknown';
    const now = Date.now();
    const mine = (hits.get(ip) || []).filter(t => now - t < WINDOW);
    if (mine.length >= LIMIT) return say({ ok: false, error: 'too many, slow down' }, 429);
    mine.push(now);
    hits.set(ip, mine);
    if (hits.size > 500) hits.clear(); // keeps the list from growing forever

    let body;
    try { body = JSON.parse(await request.text()); } catch (e) { return say({ ok: false, error: 'bad json' }, 400); }
    if (!body || typeof body !== 'object') return say({ ok: false, error: 'bad body' }, 400);

    const bot = String(body.bot || '').trim().slice(0, 40);
    const decision = String(body.decision || '').trim().toLowerCase();
    const ask = String(body.ask || '').trim().slice(0, 200);
    if (!bot) return say({ ok: false, error: 'bot needed' }, 400);
    if (decision !== 'approved' && decision !== 'denied') return say({ ok: false, error: 'decision must be approved or denied' }, 400);

    const out = { bot, decision, ask, at: new Date(now).toISOString() };
    await env.ANSWERS.put('answer:' + bot.toLowerCase(), JSON.stringify(out), { expirationTtl: KEEP });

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
