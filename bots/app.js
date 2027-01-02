// Bots: shows what is in bots.json, plus bots that really report in (live.js). Nothing here makes up bots.
'use strict';
const $ = id => document.getElementById(id), main = $('main');
const store = { // localStorage that never throws (private mode, full storage)
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
};
// Browsers write localStorage to the disk a little late, so closing the app right after a tap could lose it.
// What must never be lost is therefore also written to a small database at once, and read back when the app opens.
const Safe = (() => {
  const open = new Promise((ok, no) => { const r = indexedDB.open('bots-safe', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = no; }); open.catch(() => {});
  const stamps = () => store.get('bots.stamps') || {};
  const put = (k, v, at) => open.then(db => { const t = db.transaction('kv', 'readwrite', { durability: 'strict' }); t.objectStore('kv').put({ v, at }, k); }).catch(() => {});
  return {
    set(k, v) { const at = Date.now(); store.set(k, v); store.set('bots.stamps', { ...stamps(), [k]: at }); put(k, v, at); },
    // brings back whatever the quick copy lost; says whether anything changed
    restore: keys => open.then(db => Promise.all(keys.map(k => new Promise(ok => { const r = db.transaction('kv').objectStore('kv').get(k); r.onerror = () => ok(false); r.onsuccess = () => {
      const kept = r.result, mine = stamps()[k] || 0; if (kept && kept.at > mine) { store.set(k, kept.v); store.set('bots.stamps', { ...stamps(), [k]: kept.at }); return ok(true); }
      if (!kept && store.get(k)) put(k, store.get(k), mine || 1); ok(false); }; })))).then(l => l.some(Boolean)).catch(() => false),
  };
})();
// Small element maker. Text is always added as text, so anything typed in bots.json is safe to show.
function el(tag, cls, ...kids) { const n = document.createElement(tag); if (cls) n.className = cls; n.append(...kids.filter(k => k != null)); return n; }
function button(cls, text, fn) { const b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; }
function icon(cls, box, path) { const t = document.createElement('template'); t.innerHTML = `<svg class="${cls}" viewBox="0 0 ${box}" aria-hidden="true"><path d="${path}"/></svg>`; return t.content.firstChild; }

// The bot from the app icon. Its eyes show the state: open, half shut, or closed.
function face(state) {
  const eye = { working: [27, 36], idle: [40, 20] }[state];
  const eyes = state === 'asleep' ? '<path d="M20 50q7 6 14 0M47 50q8 6.500 16 0" fill="none" stroke="#111113" stroke-width="4.500" stroke-linecap="round"/>'
    : state === 'done' ? '<path d="M20 56q7-10 14 0M47 56q8-10 16 0" fill="none" stroke="#111113" stroke-width="4.500" stroke-linecap="round"/>' // finished: content eyes, a happy squint
    : `<g fill="#0c0c0e" transform="rotate(4 40 45)"><rect x="19" y="${(eye || [33, 26])[0]}" width="12.500" height="${(eye || [33, 26])[1]}" rx="6.200"/><rect x="47" y="${(eye || [33, 26])[0]}" width="15" height="${(eye || [33, 26])[1]}" rx="7.500"/></g>`;
  const t = document.createElement('template');
  t.innerHTML = `<svg class="face" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="49" fill="url(#g-ball)"/><ellipse cx="50" cy="19" rx="36" ry="15" fill="url(#g-gloss)"/><circle cx="50" cy="50" r="48.200" fill="none" stroke="url(#g-rim)" stroke-width="1.600"/>${eyes}</svg>`;
  return t.content.firstChild;
}

/* ---------------- data ---------------- */
let data = { bots: [], queue: [], history: [] }, file = data, shown = null;
const text = v => v == null ? '' : String(v).trim();
const STATES = { working: 'Working', done: 'Done', idle: 'Idle', asleep: 'Asleep' };

// Tidy what was typed by hand: missing parts become empty, states may be in any case, ids are made unique.
function tidy(raw) {
  const seen = new Set(), list = v => Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : [];
  const bots = list(raw && raw.bots).map(b => {
    let id = text(b.id) || text(b.name); while (seen.has(id)) id += '-2'; seen.add(id);
    return { id, name: text(b.name) || id, source: text(b.source).toLowerCase(), job: text(b.job).slice(0, 20), state: text(b.state).toLowerCase(), doing: text(b.doing).slice(0, 120), today: (Array.isArray(b.today) ? b.today : []).map(text).filter(Boolean) };
  }).filter(b => b.id);
  const queue = list(raw && raw.queue).map(q => ({ id: text(q.id), bot: text(q.bot), ask: text(q.ask), detail: text(q.detail), at: text(q.at) })).filter(q => q.ask || q.detail);
  // newest first; when two times match or cannot be read, the one lower in the file is newer
  return { bots, queue: queue.map((q, i) => ({ q, i, t: when(q.at) })).sort((a, b) => b.t - a.t || b.i - a.i).map(o => o.q) };
}
// "9:10", "10:20", "2:05 pm" and "2027-01-02 10:20" all sort correctly
function when(at) {
  const d = at.match(/(\d{4})-(\d\d?)-(\d\d?)/), m = at.match(/(\d{1,2}):(\d\d)(?::\d\d)?\s*([ap]m)?/i);
  let h = m ? +m[1] : 0; if (m && m[3]) h = h % 12 + (/p/i.test(m[3]) ? 12 : 0);
  return (d ? Date.UTC(+d[1], d[2] - 1, +d[3]) / 6e4 : 0) + h * 60 + (m ? +m[2] : 0);
}

async function load() {
  let raw = null, note = '', good = false;
  try {
    const res = await fetch('bots.json?t=' + Date.now(), { cache: 'no-store', signal: AbortSignal.timeout ? AbortSignal.timeout(8000) : undefined }); // always the newest file
    if (res.ok) {
      const body = (await res.text()).trim();
      if (body) try { raw = JSON.parse(body); good = true; } catch (e) { note = 'typo'; }
    } else if (res.status === 404) store.set('bots.copy', null); // the file is gone, so its bots are too
    else note = 'offline';
  } catch (e) { note = 'offline'; }
  if (good) store.set('bots.copy', { at: Date.now(), raw });
  else if (note) { // no internet, or a typing mistake in the file: use the last good copy
    const copy = store.get('bots.copy'); raw = copy && copy.raw;
    note = note === 'typo' ? 'bots.json has a typing mistake' + (copy ? ', so this is the last good copy' : '') : copy ? 'Offline. This copy was saved ' + stamp(copy.at) : 'Offline';
  }
  document.querySelectorAll('.note').forEach(n => { n.textContent = note; n.hidden = !note; });
  show(raw);
}
function show(raw) {
  const key = JSON.stringify(raw); if (key === shown) return; // nothing new, leave the screen alone
  shown = key; file = tidy(raw); merge(); drawQueue(); redraw();
}
function merge() {
  // a Nubo bot and one of mine can carry the same name, so the key carries which side it came from
  const byName = new Map(), keyOf = b => (b.source === 'nubo' ? 'nubo:' : '') + b.name.trim().toLowerCase();
  for (const b of file.bots) {
    const key = keyOf(b), old = byName.get(key);
    byName.set(key, old ? { ...old, ...b, today: [...new Set([...old.today, ...b.today])] } : b);
  }
  for (const l of Live.bots()) {
    if (Live.ignoredName(l.name)) continue;
    const key = keyOf(l), b = byName.get(key);
    byName.set(key, b ? { ...b, state: l.state, doing: l.doing || b.doing, live: true } : l);
  }
  data = { queue: [...Live.queue().filter(q => !Live.ignoredName(q.bot)).map(q => ({ ...q, live: true })), ...file.queue], bots: [...byName.values()], history: [...Live.history(), ...file.bots.flatMap(handLogged)].sort((a, b) => b.at - a.at) };
}
function redraw() { drawFleet(); drawMates(); shareWithOffice(); route(); if (screen === 'room/' && !room.id && room.want) drawRoom(room.want, room.from); }
const stamp = t => new Date(t).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

/* ---------------- decisions ---------------- */
// A decision belongs to the exact question, so using "q1" again for something new asks again.
const keyOf = q => JSON.stringify([q.id, q.bot, q.ask, q.detail]);
const decisions = () => store.get('bots.decisions') || {}, answerTo = q => decisions()[keyOf(q)];
function decide(q, verdict) {
  const all = decisions(); if (verdict) all[keyOf(q)] = { ...q, verdict, on: Date.now() }; else delete all[keyOf(q)];
  Safe.set('bots.decisions', all); countQueue();
  if (verdict) tell(q, verdict);
  $('say').textContent = verdict ? `${q.ask} ${verdict}` : 'Decision undone';
}
// The bot that asked hears the answer on the same address it asked on, so it can carry on by itself.
// Only the bot's name, the decision and the question go back, nothing else: anyone with the address can read it.
// ntfy.sh refuses a publish that comes from a web page, so the answer goes through the small relay instead,
// which republishes it: the topic gets {"bot":"Writer","decision":"approved","ask":"..."}.
function tell(q, verdict) {
  if (!q.live || !q.ask) return;
  Live.answer(q.raw || q.bot, verdict, q.ask); // the name the bot signed, "nubo:Dan" and all, so it can collect the answer
}
// Every decision ever made, oldest first, one per line
const plainList = () => Object.values(decisions()).sort((a, b) => a.on - b.on)
  .map(d => `${d.verdict.toUpperCase()}: ${[d.bot, d.ask, d.id, d.at && 'asked ' + d.at, 'decided ' + stamp(d.on)].filter(Boolean).join(' | ')}`).join('\n');

async function copyText(words) {
  try { await navigator.clipboard.writeText(words); return true; } catch (e) { // older browsers
    const t = el('textarea', 'sr'); t.value = words; document.body.append(t); t.select(); const ok = document.execCommand('copy'); t.remove(); return ok;
  }
}
$('copy').onclick = async () => flash($('copy'), await copyText(plainList()) ? 'Copied' : 'Could not copy');

/* ---------------- queue ---------------- */
// Things from the same bot lie on one pile, like notifications on an iPhone: the newest in front, a tap opens the pile
const openPiles = new Set();
function pile(key, name, count, front, all) { // front() makes what is seen when closed, all() every card, newest first
  const box = el('div', 'pile');
  const draw = () => {
    box.querySelectorAll('.choice').forEach(dropGlass); const open = openPiles.has(key) && count() > 1; box.classList.toggle('open', open);
    if (open) { const less = button('glass small', 'Show less', () => turn(false)); less.setAttribute('aria-label', 'Show less from ' + name); box.replaceChildren(el('div', 'pilehead', el('h2', '', name), less), ...all()); }
    else {
      const top = front(), n = top.behind; box.replaceChildren(...top.cards);
      if (n > 0) {
        const c = top.cards[0], more = button('more-of', c.classList.contains('done') ? '+' + n : n + ' more', () => turn(true)); more.setAttribute('aria-label', `Show ${n} more from ${name}`); more.setAttribute('aria-expanded', false); more.append(icon('chev', '14 8', 'M1 1l6 6 6-6'));
        const who = c.querySelector('.who, .fold'); who.insertBefore(more, who.querySelector('time') || who.lastChild);
        c.classList.add('tap'); c.addEventListener('click', e => { if (!e.target.closest('button, .choice') && !String(getSelection())) turn(true); });
        c.after(...[1, 2].slice(0, n).map(i => el('div', 'under u' + i)));
      }
    }
    trim();
  };
  const turn = on => {
    const cards = () => [...box.querySelectorAll('.card')], ease = 'cubic-bezier(.22, .9, .24, 1)', move = !still.matches;
    const place = (c, i, top) => `translateY(${top - c.offsetTop + Math.min(i, 2) * 9}px) scale(${1 - Math.min(i, 2) * .05})`;
    const change = () => { if (on) openPiles.add(key); else openPiles.delete(key); const h = box.offsetHeight; draw(); if (move) { box.animate([{ height: h + 'px' }, { height: box.offsetHeight + 'px' }], { duration: 420, easing: ease }); } const b = box.querySelector(on ? '.pilehead button' : '.more-of'); if (b && keys) b.focus({ preventScroll: true }); };
    if (on) { change(); if (move) cards().forEach((c, i) => c.animate([{ transform: place(c, i, 0), opacity: i > 2 ? 0 : 1 }, { transform: 'none', opacity: 1 }], { duration: 420 + Math.min(i, 5) * 30, easing: ease })); }
    else {
      if (box.getBoundingClientRect().top < 0) main.scrollTop += box.getBoundingClientRect().top - 80; // stay with the pile that closes
      if (!move) return change(); const top = box.querySelector('.card').offsetTop;
      Promise.all(cards().map((c, i) => { c.style.zIndex = 50 - i; return c.animate([{ transform: 'none', opacity: 1 }, { transform: place(c, i, top), opacity: i > 2 ? 0 : 1 }], { duration: 240, easing: 'cubic-bezier(.4, 0, .3, 1)', fill: 'forwards' }).finished; })).then(change, change);
    }
  };
  box.draw = draw; draw(); return box;
}
function groups(list, name) { const m = new Map(); for (const x of list) { const k = name(x).toLowerCase() || 'alone ' + m.size; if (!m.has(k)) m.set(k, []); m.get(k).push(x); } return m; }

function drawQueue() {
  const list = $('queue-list'); list.replaceChildren(); choices.forEach(g => g.stop()); choices.clear(); watch.disconnect();
  if (!data.queue.length) list.append(data.bots.length ? empty('asleep', 'Nothing waiting', 'When a bot needs a yes or no, it shows up here') : noBots());
  for (const [key, qs] of groups(data.queue, q => q.bot)) {
    if (qs.length === 1) { list.append(question(qs[0])); continue; }
    const again = () => { const h = box.offsetHeight; box.draw(); if (still.matches) return; box.animate([{ height: h + 'px' }, { height: box.offsetHeight + 'px' }], { duration: 380, easing: 'cubic-bezier(.22, .8, .24, 1)' }); box.firstChild.animate([{ transform: 'translateY(14px) scale(.95)', opacity: .3 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.22, .9, .24, 1)' }); };
    const box = pile('q:' + key, qs[0].bot, () => qs.length, () => { // closed: the newest open question with the rest under it, and the last answer so it can be undone
      const wait = qs.filter(q => !answerTo(q)), done = qs.filter(answerTo).sort((a, b) => answerTo(b).on - answerTo(a).on);
      return wait.length ? { cards: [question(wait[0], again), ...done.slice(0, 1).map(q => question(q, again))], behind: wait.length - 1 } : { cards: [question(done[0], again)], behind: done.length - 1 };
    }, () => qs.map(q => question(q)));
    list.append(box);
  }
  countQueue(); trim();
}
function question(q, again) { // one question; again: the pile it lies on, drawn anew after an answer
  const bot = data.bots.find(b => b.name.toLowerCase() === q.bot.toLowerCase() || b.id === q.bot), card = el('article', 'card');
  const paint = focus => {
    const d = answerTo(q), pic = face(bot ? bot.state : 'working'); unglass(card); card.classList.toggle('done', !!d); const then = () => again ? again() : fold(card, () => paint(keys));
    if (d) { // answered: folded up to one grey line
      const undo = button('undo', 'Undo', () => { decide(q, null); then(); }); undo.setAttribute('aria-label', 'Undo: ' + q.ask);
      card.replaceChildren(el('div', 'fold', pic, el('div', '', el('strong', '', q.ask || q.detail), el('div', 'result', icon('', '20 20', d.verdict === 'approved' ? 'M4 10.5l4 4 8-9' : 'M5 5l10 10M15 5L5 15'), d.verdict === 'approved' ? 'Approved' : 'Denied')), undo));
      if (focus) undo.focus({ preventScroll: true }); return;
    }
    const s = choice(say => { decide(q, say); then(); });
    card.replaceChildren(...[el('div', 'who', pic, el('strong', '', q.bot, tag(q)), q.at ? el('time', '', q.at) : null), q.ask ? el('h2', 'ask', q.ask) : null].filter(Boolean));
    if (q.detail) {
      const box = el('div', 'detail cut', el('p', '', q.detail)); card.append(box);
      box.append(button('more', 'Read all', e => { box.classList.remove('cut'); e.target.remove(); }));
    }
    card.append(s); requestAnimationFrame(() => { if (s.isConnected) { choices.get(s).start(); watch.observe(s); } }); trim(); if (focus) s.querySelector('[data-say=approved]').focus({ preventScroll: true });
  };
  paint(); return card;
}
// Deny and Approve: the same moving glass as the bottom bar. It rests on Approve, so one tap there says yes; a tap on Deny sends it over and says no
const choices = new Map(); let keys = false; // keys: the last thing used was the keyboard
addEventListener('keydown', () => { keys = true; }, true); addEventListener('pointerdown', () => { keys = false; }, true);
function choice(done) {
  const stop = (word, say) => { const b = button('stop', '', null); b.append(el('span', 'tlb', word)); b.dataset.say = say; return b; }, no = stop('Deny', 'denied'), yes = stop('Approve', 'approved'); yes.classList.add('on');
  const s = el('div', 'choice lg', el('div', 'tcap', el('div', 'tbg'), el('div', 'pill'), no, yes)); let told = false;
  const g = GlassBar(s, { lazy: true, open: b => {
    if (told) return; told = true; no.classList.toggle('on', b === no); yes.classList.toggle('on', b === yes); g.place(); if (navigator.vibrate) navigator.vibrate(8);
    setTimeout(() => done(b.dataset.say), still.matches ? 0 : b === no ? 380 : 180); // let the glass arrive first
  } });
  choices.set(s, g); return s;
}
const dropGlass = s => { if (choices.has(s)) { watch.unobserve(s); choices.get(s).stop(); choices.delete(s); } }, unglass = card => card.querySelectorAll('.choice').forEach(dropGlass);
const watch = new IntersectionObserver(list => list.forEach(e => { const g = choices.get(e.target); if (g) if (e.isIntersecting) { g.wake(); g.place(); } else g.sleep(); })); // moving glass only for what is on the screen
function fold(card, change) { // the card closes up, or opens again, from the height it has now
  const from = card.offsetHeight; change(); if (still.matches) return; const to = card.offsetHeight;
  card.style.overflow = 'hidden'; card.animate([{ height: from + 'px' }, { height: to + 'px' }], { duration: 380, easing: 'cubic-bezier(.22, .8, .24, 1)' }).onfinish = () => { card.style.overflow = ''; };
  if (card.firstChild) card.firstChild.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 });
}
// Long drafts are cut to eight lines; short ones do not need the "Read all" button
function trim() { document.querySelectorAll('.detail.cut').forEach(b => { const p = b.firstChild; if (p.clientHeight) b.lastChild.hidden = p.scrollHeight <= p.clientHeight + 2; }); }
function countQueue() {
  const n = data.queue.filter(q => !answerTo(q)).length;
  $('badge').textContent = n > 99 ? '99+' : n; $('badge').hidden = !n; document.querySelector('[data-tab=queue]').setAttribute('aria-label', n ? `Queue, ${n} waiting` : 'Queue');
  $('queue-sub').textContent = n ? `${n} waiting for you` : data.queue.length ? 'All answered' : '';
  $('copy').disabled = !Object.keys(decisions()).length;
}

/* ---------------- fleet and history ---------------- */
const stateLine = b => el('div', 'state', el('i', 'dot ' + (STATES[b.state] ? b.state : '')), (STATES[b.state] || (b.state ? b.state[0].toUpperCase() + b.state.slice(1) : 'No state')) + (b.live ? ', live' : ''));
const tag = b => b.source === 'nubo' ? el('span', 'tag', 'Nubo') : null; // whose bot it is, on the card itself
const empty = (state, title, line) => el('div', 'empty', face(state), el('h2', '', title), line ? el('p', '', line) : null);
const noBots = () => empty('asleep', 'No bots yet', 'Add one to bots.json and it shows up here');

function drawFleet() {
  const list = $('fleet-list'), none = !data.bots.length; list.replaceChildren(); list.className = none ? '' : 'grid';
  if (none) list.append(noBots());
  for (const b of data.bots) {
    const c = button('bot', face(b.state), () => openBot(b.id));
    c.append(el('div', '', el('strong', '', b.name, tag(b)), stateLine(b), b.doing ? el('p', '', b.doing) : null), icon('chev', '8 14', 'M1 1l6 6-6 6')); list.append(c);
  }
  $('fleet-sub').textContent = Object.keys(STATES).map(s => [data.bots.filter(b => b.state === s).length, s]).filter(c => c[0]).map(c => c.join(' ')).join(', ');
}

const splitLine = line => { const m = line.match(/^(\d{1,2}:\d\d(?:\s*[ap]m)?)\s+(.+)$/is); return m ? [m[1], m[2]] : ['', line]; }; // the time gets its own place
let drawnHistory = '';
/* History: what the bots finished, newest first, one group for each day. A line says which bot did it, what it did
   and when; the ones that kept the whole thing open up under a tap. */
const two = n => String(n).padStart(2, '0');
const atClock = at => { const d = new Date(at); return two(d.getHours()) + ':' + two(d.getMinutes()); };
const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
function dayName(at) {
  const d = new Date(at), now = new Date();
  if (sameDay(d, now)) return 'Today';
  if (sameDay(d, new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1))) return 'Yesterday';
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
}
// Lines typed by hand in bots.json ("9:10 drafted a post") still show, dated today, beside what the relay recorded
function handLogged(b) {
  return b.today.map(line => {
    const [at, words] = splitLine(line), m = at.match(/^(\d{1,2}):(\d\d)(?:\s*([ap]m))?$/i), d = new Date();
    if (m) d.setHours(+m[1] % 12 + (/p/i.test(m[3] || '') ? 12 : 0), +m[2], 0, 0);
    return { bot: b.name, raw: b.raw || b.name, source: b.source || '', what: words, detail: '', at: d.getTime(), state: b.state };
  });
}
function didCard(e) { // one finished thing; a tap opens the whole of it
  const card = el('article', 'card did'), box = e.detail ? el('div', 'detail clipped', el('p', '', e.detail)) : null;
  card.append(el('div', 'who', face(e.state), el('strong', '', e.bot, tag(e)), el('time', '', atClock(e.at))), el('p', '', e.what));
  if (!box) return card;
  card.append(box);
  const open = () => { box.classList.remove('clipped'); card.classList.remove('tap'); more.remove(); card.removeEventListener('click', tap); };
  const more = button('more', 'Read all', open), tap = ev => { if (!ev.target.closest('button') && !String(getSelection())) open(); };
  card.append(more); card.classList.add('tap'); card.addEventListener('click', tap);
  // one that already fits needs no Read all: the whole of it is on the screen
  requestAnimationFrame(() => { const p = box.firstChild; if (p && p.clientHeight && p.scrollHeight <= p.clientHeight + 2) open(); });
  return card;
}
function daysEl(events, tag2) {
  if (!events.length) return empty('asleep', 'Nothing finished yet', tag2 === 'all' ? 'What your bots finish shows up here, newest first' : 'Nothing from this bot yet');
  const days = [];
  for (const e of events) { const name = dayName(e.at), last = days[days.length - 1]; if (last && last.name === name) last.items.push(e); else days.push({ name, items: [e] }); }
  return el('div', 'days', ...days.map(d => el('section', '', el('h2', 'day', d.name), el('div', 'cards', ...d.items.map(didCard)))));
}
function drawDays(note) { // the whole history, every bot, newest first
  const events = data.history || [], key = JSON.stringify([note.textContent, note.hidden, events.map(e => [e.bot, e.what, e.detail, e.at, e.state])]); if (key === drawnHistory) return; drawnHistory = key;
  $('history-body').replaceChildren(note, daysEl(events, 'all'));
}
function drawHistory(id, from) {
  const body = $('history-body'), b = data.bots.find(x => x.id === id) || data.bots[0];
  const note = document.querySelector('.note').cloneNode(true); note.style.margin = '0 0 20px';
  $('history-head').hidden = !!from; // History has its own heading, with Settings; a bot opened from Fleet has a way back
  if (!from) return drawDays(note);
  if (!b) { drawnHistory = ''; body.replaceChildren(note, noBots()); return; }
  const names = el('div', 'names', ...data.bots.map(x => { const n = button('', x.name, () => go('fleet/' + encodeURIComponent(x.id))); n.setAttribute('aria-current', x === b); return n; }));
  let back = null; if (from) { back = button('back', icon('', '10 18', 'M9 1L1 9l8 8'), goBack); back.append(from === 'office' ? 'Office' : 'Fleet'); }
  drawnHistory = '';
  const mine = (data.history || []).filter(e => e.bot.toLowerCase() === b.name.toLowerCase());
  body.replaceChildren(...[back, data.bots.length > 1 ? names : null, note,
    el('header', 'hero', face(b.state), el('div', '', el('h1', 'name', b.name, tag(b)), stateLine(b), b.doing ? el('p', '', b.doing) : null)), daysEl(mine, 'bot')].filter(Boolean));
  const on = names.querySelector('[aria-current=true]'); if (on) names.scrollLeft = on.offsetLeft - names.offsetLeft - 20;
}

/* ---------------- one bot's room: what it is doing, line by line ---------------- */
// Tapping a bot opens its room. The relay keeps the last sixty lines each bot reported, so the room is the work
// itself, not a summary of it: newest line at the bottom, a time on each, and it keeps reading while it is open.
const room = { id: '', name: '', timer: 0, drawn: '', want: '', from: 'fleet' };
const atDay = at => { const d = new Date(at); return isNaN(d) ? '' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); };
const isToday = at => { const d = new Date(at); return !isNaN(d) && d.toDateString() === new Date().toDateString(); };
// The room the office put this bot in, when the office has been opened. Its own little bit of the building.
function roomWhere(id) { const o = officeWin(); try { return o && o.roomOf ? o.roomOf(id) || '' : ''; } catch (e) { return ''; } }
const stopRoom = () => { clearInterval(room.timer); room.timer = 0; };

function drawRoom(id, from) {
  const body = $('room-body'), back = button('back', icon('', '10 18', 'M9 1L1 9l8 8'), () => go(from === 'office' ? 'office' : 'fleet'));
  back.append(from === 'office' ? 'Office' : 'Fleet');
  const b = data.bots.find(x => x.id === id) || data.bots.find(x => String(x.name).toLowerCase() === String(id).toLowerCase());
  room.want = id; room.from = from;
  if (!b) { // the bots may still be on their way in: redraw() asks again as soon as one arrives
    stopRoom(); room.id = ''; body.replaceChildren(back, empty('asleep', 'Looking for that bot', 'Its room fills in as soon as it reports in')); return;
  }
  const pic = face(b.state), st = el('div', 'state'), doing = el('p', 'doing'), show = bot => {
    const s = STATES[bot.state] ? bot.state : '';
    st.replaceChildren(el('i', 'dot ' + s), (STATES[s] || s || 'No state') + (bot.live ? ', live' : ''));
    const last = (Live.log(bot.name).slice(-1)[0] || {}).text || '';
    doing.textContent = bot.doing || ''; doing.hidden = !bot.doing || bot.doing === last; // the log already shows this line
  };
  show(b);
  const where = el('span', 'where', roomWhere(b.id)); where.hidden = !where.textContent;
  const mark = el('i', 'pulse'), label = el('span', '', 'Live');
  const top = el('div', 'room-top', mark, label, where);
  const list = el('ol', 'lines'), quiet = el('p', 'quiet', 'No lines yet. The moment this bot says what it is doing, it shows up here.');
  const card = el('div', 'room-card', top, list, quiet);
  body.replaceChildren(back, el('header', 'hero', pic, el('div', '', el('h1', 'name', b.name), st, doing)), card);
  room.id = b.id; room.name = b.name; room.drawn = '';
  const paint = lines => {
    const key = lines.map(l => l.at + l.text).join('\n'); if (key === room.drawn) return; room.drawn = key;
    const near = !list.childElementCount || main.scrollHeight - main.scrollTop - main.clientHeight < 160; // follow the work unless he has scrolled up to read
    list.replaceChildren(...lines.map(l => el('li', '', el('time', '', isToday(l.at) ? atClock(new Date(l.at)) : atDay(l.at) + ' ' + atClock(new Date(l.at))), el('span', '', l.text))));
    list.hidden = !lines.length; quiet.hidden = !!lines.length;
    if (near) main.scrollTop = main.scrollHeight;
  };
  paint(Live.log(b.name));
  // read once now, then keep reading while this room is the screen on show and the app is awake
  const tick = async () => {
    if (document.hidden || screen !== 'room/') return;
    const r = await Live.room(b.name);
    if (screen !== 'room/' || room.id !== b.id) return;
    paint(r.lines); if (r.bot) show({ ...b, ...r.bot, live: true });
    mark.classList.toggle('off', !r.ok);
  };
  stopRoom(); room.timer = setInterval(tick, 4000); tick();
}

/* ---------------- the 3D office (office.html) ---------------- */
let frame = null;
const officeWin = () => { try { return frame && frame.contentWindow.office; } catch (e) { return null; } };
function shareWithOffice() {
  // a bot with no word from it yet waits by the pool rather than sitting at a desk as if it were working
  window.officeBots = data.bots.map(b => ({ id: b.id, name: b.name, job: b.job || '', doing: b.doing, state: STATES[b.state] ? b.state : 'idle' }));
  const o = officeWin(); if (o) o.sync(); // bots come, go and change place while the office stays open
}
// how far the office's own buttons must stay from the edges of the phone
function officeEdges() { const o = officeWin(); if (!o || !o.edges) return; const t = $('tabs').getBoundingClientRect(), f = frame.getBoundingClientRect(); o.edges(parseFloat(getComputedStyle($('probe')).paddingTop) || 0, Math.max(0, f.bottom - t.bottom)); }
window.officeInside = on => document.body.classList.toggle('walking', on);
window.officeTap = id => openBot(id, 'office');
let tries = 0;
const officeSays = (words, again) => { $('office-say').textContent = words; $('office-again').hidden = !again; $('office-bar').hidden = !!again; drawMates(); };
// the card that stands there until the picture is really ready
function drawMates() { $('office-names').replaceChildren(...(data.bots.length ? data.bots.slice(0, 5).map(b => el('div', 'mate', face(b.state), el('div', '', el('strong', '', b.name), stateLine(b)))) : [el('p', 'mate', 'No bots yet')])); }
function openOffice() {
  const o = officeWin(); if (o) { o.paused = false; return; }
  if (frame) return;
  officeSays('Opening the office');
  const f = frame = el('iframe'); f.title = '3D office'; f.src = 'office.html' + (tries ? '?quality=lite' : '');
  f.onload = () => {
    if (f !== frame) return; const w = f.contentWindow, o = w.office; w.onBotClick = window.officeTap; w.onRoomClick = () => {}; window.officeInside(false);
    if (!o || o.isBlank()) return window.officeLost(); // only shown once there is really something to see
    if (!o.edges && navigator.serviceWorker) navigator.serviceWorker.addEventListener('controllerchange', () => { tries = 0; window.officeLost(); }, { once: true }); // an older saved office, right after an update: swap it once the new one is here
    o.sync(); officeEdges(); o.paused = $('office').hidden; $('office').classList.add('ready');
  };
  requestAnimationFrame(() => setTimeout(() => { if (f === frame) $('office').append(f); }, 30)); // the card is painted first, then the building starts
}
// The phone took the picture away (low memory), or it came out blank: start again by itself, twice at most, then ask
window.officeLost = () => {
  if (frame) frame.remove(); frame = null; window.officeInside(false); $('office').classList.remove('ready'); if ($('office').hidden) return;
  if (++tries < 3) setTimeout(() => { if (!$('office').hidden) openOffice(); }, 300); else officeSays('The office could not open', true);
};
$('office-again').onclick = () => { tries = 1; openOffice(); };

/* ---------------- settings ---------------- */
const flip = (id, on) => $(id).setAttribute('aria-checked', on);
$('live').onclick = () => { Live.turn(!Live.on); drawSettings(); };
$('live-copy').onclick = async () => flash($('live-copy'), await copyText(Live.url()) ? 'Copied' : 'Could not copy');
$('gear').onclick = () => go('settings'); $('settings-back').onclick = () => go('history');
function flash(b, words) { const was = b.dataset.was || (b.dataset.was = b.textContent); b.textContent = words; $('say').textContent = words; clearTimeout(b.t); b.t = setTimeout(() => { b.textContent = was; }, 1800); }
function drawLive() {
  flip('live', Live.on); $('live-url').textContent = Live.url(); const last = Live.last, s = Live.state;
  $('live-say').textContent = {
    off: 'Off',
    wait: 'Opening the live feed',
    on: last ? `Live. Last message: ${last.name}, ${stamp(last.at)}` : 'Live, waiting for the first message',
    lost: 'Live feed down. Showing the server copy, which is read every second, and trying again',
  }[s] || s;
  drawPill(s);
}
// The dot at the top right is the connection itself: green while the feed streams, the word Reconnect the moment it
// drops. Tapping it while it is down opens the stream again at once; while it is fine it opens the settings behind it.
function drawPill(s) {
  const p = $('live-pill'); if (!p) return;
  const words = { on: 'Live', wait: 'Connecting', lost: 'Reconnect', off: 'Live off' }[s] || s;
  const label = { on: 'Live connection is on', wait: 'Opening the live feed', lost: 'Live feed down. Tap to reconnect', off: 'Live bots are off' }[s] || s;
  if (p.dataset.state !== s) p.dataset.state = s;
  const t = p.querySelector('span'); if (t.textContent !== words) t.textContent = words;
  if (p.getAttribute('aria-label') !== label) p.setAttribute('aria-label', label);
}
$('live-pill').onclick = () => { if (Live.state === 'lost' || Live.state === 'wait') Live.reconnect(); else go('settings'); };
// What to paste where. Each text already holds the private address
function setups() {
  const at = Live.url(), curl = body => `curl -s -m 5 -d '${body}' ${at} >/dev/null 2>&1 || true`;
  const sub = state => `i=$(cat); f(){ printf '%s' "$i" | sed -n "s/.*\\"$1\\" *: *\\"\\([A-Za-z0-9_: -]*\\)\\".*/\\1/p" | head -1; }; curl -s -m 5 -d "{\\"bot\\":\\"$(f agent_type)\\",\\"id\\":\\"$(f agent_id)\\",\\"state\\":\\"${state}\\"}" ${at} >/dev/null 2>&1 || true`;
  const hook = command => [{ hooks: [{ type: 'command', command }] }];
  const hooks = JSON.stringify({ hooks: { UserPromptSubmit: hook(curl('{"bot":"Claude Code","state":"working"}')), Stop: hook(curl('{"bot":"Claude Code","state":"idle"}')), SubagentStart: hook(sub('working')), SubagentStop: hook(sub('idle')) } }, null, 2);
  const line = curl('{"bot":"Writer","state":"working","doing":"drafting a post"}').replace(' >/dev/null 2>&1 || true', '');
  return [
    ['Claude Code and its sub agents', 'Paste this into Claude Code on your Mac or Linux computer. It adds the setup for you. Only names and states are sent, never your prompts or code. Claude Code on the web shares its 250 messages with other people, so some get lost there', 'Please merge these hooks into ~/.claude/settings.json. Keep everything that is already there.\n\n' + hooks],
    ['Nubo bots', 'One line in a Nubo bot\'s instructions makes it show up here as itself, marked Nubo. It runs in the bot\'s own terminal. Change Dan to the bot\'s name and nothing else. No apostrophes inside doing', `When you start a task, run this in the terminal first:\ncurl -s -m 5 -H 'content-type: application/json' -d '{"bot":"nubo:Dan","state":"working","doing":"a few words about the task"}' ${Live.relay}\n\nWhen you finish, run the same line with idle:\ncurl -s -m 5 -H 'content-type: application/json' -d '{"bot":"nubo:Dan","state":"idle","doing":"what you just finished"}' ${Live.relay}\n\nTo ask me something, add a question and wait for my answer:\ncurl -s -m 5 -H 'content-type: application/json' -d '{"bot":"nubo:Dan","ask":"Post this?","detail":"the words"}' ${Live.relay}\ncurl -s -m 5 "https://bots-relay.nitpaudel.workers.dev/answer?bot=nubo:Dan"`],
    ['One line at a time, in its room', 'This is what fills a bot\'s room: tap a bot in Fleet and you see its work as it happens, a line per step, newest at the bottom. The relay keeps the last sixty lines. Each line also becomes the status on the bot\'s card, so send one as it starts a step, not after', `POST ${Live.relay}\n\nBody: {"bot":"Writer","line":"opened the draft"}\n\nOr with nothing but a GET, which any tool can do:\n${Live.relay.replace(/\/state$/, '')}/log?bot=Writer&line=opened%20the%20draft`],
    ['Any other bot', 'Have it send this when it starts, and again with idle or asleep when it stops. With a name from bots.json it updates that bot', line],
  ];
}
function drawSettings() {
  drawLive(); const open = [...$('connect').children].map(d => d.open);
  $('connect').replaceChildren(...setups().map(([name, how, words], i) => {
    const s = el('summary', '', name, icon('chev', '8 14', 'M1 1l6 6-6 6')), d = el('details', '', s);
    const b = button('glass small', 'Copy', async () => flash(b, await copyText(words) ? 'Copied' : 'Could not copy'));
    d.append(el('div', 'how', el('p', '', how), el('pre', '', words), b));
    d.open = !!open[i]; return d;
  }));
}

/* ---------------- moving between screens ---------------- */
// Addresses: #queue  #fleet  #office  #settings (from the top of History)  #history/<bot>  #fleet/<bot> (a bot opened from Fleet or the office)
let fleetView = 'fleet'; // Fleet comes back the way it was left: the list or the office
const SCREENS = ['queue', 'fleet', 'office', 'room', 'history', 'settings']; let screen = '', from = 'fleet'; const scrolls = {};
const go = hash => { history.replaceState(history.state, '', '#' + hash); route(); };
function openBot(id, source) { from = source || 'fleet'; history.pushState({ from }, '', '#room/' + encodeURIComponent(id)); route(); } // so the phone's own back swipe works
function goBack() { if (history.state && history.state.from) history.back(); else go(from); }
addEventListener('popstate', () => route(true));

function route(back) {
  const cut = location.hash.indexOf('/'), name = location.hash.slice(1, cut < 0 ? undefined : cut) || 'queue'; let id = '';
  if (cut > 0) try { id = decodeURIComponent(location.hash.slice(cut + 1)); } catch (e) {}
  if (history.state && history.state.from) from = history.state.from;
  const inRoom = name === 'room' && id, next = inRoom ? 'room' : SCREENS.includes(name) ? name : 'queue', tab = name === 'office' || inRoom ? 'fleet' : next === 'settings' ? 'history' : next;
  if (next === 'history') { drawHistory(); Live.refreshLog(); } // the newest finished work, asked for when it is looked at
  const place = next + (inRoom ? '/' : '');
  if (place !== screen) {
    scrolls[screen] = main.scrollTop;
    for (const s of SCREENS) { $(s).hidden = s !== next; $(s).classList.remove('in', 'push'); }
    if (screen) { void $(next).offsetWidth; $(next).classList.add(inRoom && !back ? 'push' : 'in'); }
    screen = place; main.scrollTop = next === 'history' ? 0 : scrolls[place] || 0;
    if (next === 'room') drawRoom(id, from); else { stopRoom(); room.id = ''; room.want = ''; } // the room reads while it is on show, and stops the moment it is not
    const view = next === 'fleet' || next === 'office'; $('switch').hidden = !view;
    $('switch').querySelectorAll('button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.go === next); b.classList.toggle('on', b.dataset.go === next); }); if (view) viewSwitch.place();
    if (view) fleetView = next;
    if (next === 'queue') choices.forEach(g => g.place()); // drawn while it was out of sight
    if (next === 'settings') drawSettings(); if (next === 'office') openOffice(); else { const o = officeWin(); if (o) o.paused = true; } // no battery used while it is out of sight
    trim();
  }
  tabs.forEach(t => { const on = t.dataset.tab === tab; t.classList.toggle('on', on); if (on) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current'); });
  tabBar.place();
}
const viewSwitch = GlassBar($('switch'), { open: b => go(b.dataset.go) }), tabBar = GlassBar($('tabs'), { open: b => openTab(b.dataset.tab) });

/* ---------------- bottom bar (glass.js draws and moves it) ---------------- */
const tabs = [...document.querySelectorAll('#tabs button')], still = matchMedia('(prefers-reduced-motion: reduce)');
function openTab(t) { if (t === 'fleet' && !['fleet', 'office'].includes(screen)) t = fleetView; else if (t === 'fleet' && screen === 'office') return tabBar.place(); if (screen === t) main.scrollTo({ top: 0, behavior: still.matches ? 'auto' : 'smooth' }); history.replaceState(null, '', '#' + t); route(); }

// iPhone leaves an empty strip under a Home Screen app and says the screen is shorter than it is (same fix as NitFit)
function fixBottomGap() {
  const probe = $('probe'), alone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  const g = Math.round(Math.max(window.screen.height, probe.getBoundingClientRect().height) - Math.min(innerHeight, document.documentElement.clientHeight || innerHeight));
  const gap = alone && innerHeight > innerWidth && g > 10 && g < 80 ? g : 0;
  document.documentElement.style.setProperty('--vgap', gap + 'px'); document.documentElement.classList.toggle('gapfix', gap > 0); officeEdges();
}
fixBottomGap(); [50, 250, 700, 1500, 3000].forEach(t => setTimeout(fixBottomGap, t)); // the iPhone can report its size late
addEventListener('resize', () => setTimeout(fixBottomGap, 60)); addEventListener('pageshow', fixBottomGap);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { fixBottomGap(); setTimeout(fixBottomGap, 300); } });

/* ---------------- start ---------------- */
document.addEventListener('touchstart', () => {}, { passive: true }); // lets :active work on iPhone
if (/^#(office|settings)/.test(location.hash)) history.replaceState(null, '', '#fleet'); // the app always opens on a list; the office only loads when it is tapped
for (const k of ['bots.sim', 'bots.view', 'bots.last', 'bots.demo', 'bots.demoDecisions']) try { localStorage.removeItem(k); } catch (e) {}
merge(); drawQueue(); redraw(); const copy = store.get('bots.copy'); if (copy && copy.raw) show(copy.raw); const first = load(); // hydrate local live state immediately, then use the newest file
// The loading wheel goes as soon as there is something to see, but turns for a short moment so it never just flickers
Promise.resolve(copy && copy.raw ? 0 : first).catch(() => {}).then(() => setTimeout(() => { const s = $('start'); s.classList.add('done'); setTimeout(() => s.remove(), 300); }, Math.max(0, 600 - performance.now())));
Safe.restore(['bots.decisions', 'bots.live']).then(found => { if (found) { drawQueue(); Live.reread(); } });
tabBar.start(); viewSwitch.start(); drawSettings(); let before = '';
const liveNews = () => { drawLive(); merge(); const now = JSON.stringify([data.bots, data.queue]); if (now !== before) { before = now; drawQueue(); redraw(); } }; // only redraw when a bot or a question really changed
// The relay keeps its own copy of what the bots post, so a phone that missed the stream still opens on the truth.
// That copy is read first; the live feed catches up beside it, and if the relay is down this does nothing at all.
Live.refresh().then(liveNews);
Live.start(liveNews); setInterval(liveNews, 60000);
setInterval(() => { if (!document.hidden) load(); }, 60000); // look for changes once a minute, and when the app is opened again
document.addEventListener('visibilitychange', () => { if (!document.hidden) load(); });
addEventListener('online', load); addEventListener('resize', trim);
if ('serviceWorker' in navigator) {
  const sw = navigator.serviceWorker, had = !!sw.controller; let reloading = false;
  addEventListener('load', () => sw.register('service-worker.js').then(r => document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); })).catch(() => {}));
  sw.addEventListener('controllerchange', () => { if (had && !reloading) { reloading = true; location.reload(); } });
}
