// Bots: shows what is in bots.json. Nothing here makes up bots or items.
'use strict';
const $ = id => document.getElementById(id);
const store = { // localStorage that never throws (private mode, full storage)
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
};
// Small element maker. Text is always added as text, so anything typed in bots.json is safe to show.
function el(tag, cls, ...kids) { const n = document.createElement(tag); if (cls) n.className = cls; n.append(...kids.filter(k => k != null)); return n; }
function button(cls, text, fn) { const b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; }
function icon(cls, box, path) { const t = document.createElement('template'); t.innerHTML = `<svg class="${cls}" viewBox="0 0 ${box}" aria-hidden="true"><path d="${path}"/></svg>`; return t.content.firstChild; }

// The bot from the app icon. Its eyes show the state: open, half shut, or closed.
function face(state) {
  const eye = { working: [27, 36], idle: [40, 20] }[state];
  const eyes = state === 'asleep' ? '<path d="M20 50q7 6 14 0M47 50q8 6.500 16 0" fill="none" stroke="#111113" stroke-width="4.500" stroke-linecap="round"/>'
    : `<g fill="#0c0c0e" transform="rotate(4 40 45)"><rect x="19" y="${(eye || [33, 26])[0]}" width="12.500" height="${(eye || [33, 26])[1]}" rx="6.200"/><rect x="47" y="${(eye || [33, 26])[0]}" width="15" height="${(eye || [33, 26])[1]}" rx="7.500"/></g>`;
  const t = document.createElement('template');
  t.innerHTML = `<svg class="face" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="49" fill="url(#g-ball)"/><ellipse cx="50" cy="19" rx="36" ry="15" fill="url(#g-gloss)"/><circle cx="50" cy="50" r="48.200" fill="none" stroke="url(#g-rim)" stroke-width="1.600"/>${eyes}</svg>`;
  return t.content.firstChild;
}

/* ---------------- data ---------------- */
let data = { bots: [], queue: [] }, shown = null;
const text = v => v == null ? '' : String(v).trim();
const STATES = { working: 'Working', idle: 'Idle', asleep: 'Asleep' };

// Tidy what was typed by hand: missing parts become empty, states may be in any case, ids are made unique.
function tidy(raw) {
  const seen = new Set(), list = v => Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : [];
  const bots = list(raw && raw.bots).map(b => {
    let id = text(b.id) || text(b.name); while (seen.has(id)) id += '-2'; seen.add(id);
    return { id, name: text(b.name) || id, state: text(b.state).toLowerCase(), doing: text(b.doing), today: (Array.isArray(b.today) ? b.today : []).map(text).filter(Boolean) };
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
    const res = await fetch('bots.json?t=' + Date.now(), { cache: 'no-store' }); // always the newest file
    if (res.ok) {
      const body = (await res.text()).trim();
      if (body) try { raw = JSON.parse(body); good = true; } catch (e) { note = 'typo'; }
    } else if (res.status !== 404) note = 'offline';
  } catch (e) { note = 'offline'; }
  if (good) store.set('bots.copy', { at: Date.now(), raw });
  else if (note) { // no internet, or a typing mistake in the file: use the last good copy
    const copy = store.get('bots.copy'); raw = copy && copy.raw;
    note = note === 'typo' ? 'bots.json has a typing mistake' + (copy ? ', so this is the last good copy' : '') : copy ? 'Offline. This copy was saved ' + stamp(copy.at) : 'Offline';
  }
  document.querySelectorAll('.note').forEach(n => { n.textContent = note; n.hidden = !note; });
  const key = JSON.stringify(raw); if (key === shown) return; // nothing new, leave the screen alone
  shown = key; data = tidy(raw); drawQueue(); drawFleet(); shareWithOffice(); route();
}
const stamp = t => new Date(t).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

/* ---------------- decisions ---------------- */
// A decision belongs to the exact question, so using "q1" again for something new asks again.
const keyOf = q => JSON.stringify([q.id, q.bot, q.ask, q.detail]);
const decisions = () => store.get('bots.decisions') || {};
function decide(q, verdict) {
  const all = decisions(); if (verdict) all[keyOf(q)] = { ...q, verdict, on: Date.now() }; else delete all[keyOf(q)];
  store.set('bots.decisions', all); countQueue();
  $('say').textContent = verdict ? `${q.ask} ${verdict}` : 'Decision undone';
}
// Every decision ever made, oldest first, one per line
const plainList = () => Object.values(decisions()).sort((a, b) => a.on - b.on)
  .map(d => `${d.verdict.toUpperCase()}: ${[d.bot, d.ask, d.id, d.at && 'asked ' + d.at, 'decided ' + stamp(d.on)].filter(Boolean).join(' | ')}`).join('\n');

$('copy').onclick = async () => {
  const list = plainList(); let ok = true;
  try { await navigator.clipboard.writeText(list); } catch (e) { // older browsers
    const t = el('textarea', 'sr'); t.value = list; document.body.append(t); t.select(); ok = document.execCommand('copy'); t.remove();
  }
  $('copy').textContent = ok ? 'Copied' : 'Could not copy'; $('say').textContent = $('copy').textContent;
  clearTimeout(load.copied); load.copied = setTimeout(() => { $('copy').textContent = 'Copy decisions'; }, 1600);
};

/* ---------------- queue ---------------- */
function drawQueue() {
  const list = $('queue-list'); list.replaceChildren();
  if (!data.queue.length) list.append(data.bots.length ? empty('asleep', 'Nothing waiting', 'When a bot needs a yes or no, it shows up here') : noBots());
  for (const q of data.queue) {
    const bot = data.bots.find(b => b.name.toLowerCase() === q.bot.toLowerCase() || b.id === q.bot);
    const time = q.at ? el('time', '', q.at) : null;
    const card = el('article', 'card', el('div', 'who', face(bot ? bot.state : 'working'), el('strong', '', q.bot), time), q.ask ? el('h2', 'ask', q.ask) : null);
    if (q.detail) {
      const box = el('div', 'detail cut', el('p', '', q.detail)); card.append(box);
      box.append(button('more', 'Read all', e => { box.classList.remove('cut'); e.target.remove(); }));
    }
    let foot = el('div'); card.append(foot);
    const paint = () => {
      const d = decisions()[keyOf(q)]; card.classList.toggle('done', !!d); let next;
      if (d) next = el('div', 'result', icon('', '20 20', d.verdict === 'approved' ? 'M4 10.500l4 4 8-9' : 'M5 5l10 10M15 5L5 15'), el('span', '', d.verdict === 'approved' ? 'Approved' : 'Denied'), button('', 'Undo', () => { decide(q, null); paint(); }));
      else next = el('div', 'acts', button('deny', 'Deny', () => { decide(q, 'denied'); paint(); }), button('approve', 'Approve', () => { decide(q, 'approved'); paint(); }));
      const had = foot.contains(document.activeElement); foot.replaceWith(next); foot = next; if (had) next.querySelector('button').focus({ preventScroll: true });
    };
    paint(); list.append(card);
  }
  countQueue(); trim();
}
// Long drafts are cut to eight lines; short ones do not need the "Read all" button
function trim() { document.querySelectorAll('.detail.cut').forEach(b => { const p = b.firstChild; if (p.clientHeight) b.lastChild.hidden = p.scrollHeight <= p.clientHeight + 2; }); }
function countQueue() {
  const done = decisions(), n = data.queue.filter(q => !done[keyOf(q)]).length;
  $('badge').textContent = n > 99 ? '99+' : n; $('badge').hidden = !n;
  $('queue-sub').textContent = n ? `${n} waiting for you` : data.queue.length ? 'All answered' : '';
  $('copy').disabled = !Object.keys(done).length;
}

/* ---------------- fleet and history ---------------- */
const stateLine = b => el('div', 'state', el('i', 'dot ' + (STATES[b.state] ? b.state : '')), STATES[b.state] || b.state || 'No state');
const empty = (state, title, line) => el('div', 'empty', face(state), el('h2', '', title), line ? el('p', '', line) : null);
const noBots = () => empty('asleep', 'No bots yet', 'Add one to bots.json and it shows up here');

function drawFleet() {
  const list = $('fleet-list'), none = !data.bots.length; list.replaceChildren(); list.className = none ? '' : 'grid';
  if (none) list.append(noBots());
  for (const b of data.bots) {
    const c = button('bot', face(b.state), () => openBot(b.id));
    c.append(el('div', '', el('strong', '', b.name), stateLine(b), b.doing ? el('p', '', b.doing) : null), icon('chev', '8 14', 'M1 1l6 6-6 6')); list.append(c);
  }
  $('fleet-sub').textContent = Object.keys(STATES).map(s => [data.bots.filter(b => b.state === s).length, s]).filter(c => c[0]).map(c => c.join(' ')).join(', ');
}

function drawHistory(id, from) {
  const body = $('history-body'), b = data.bots.find(x => x.id === id) || data.bots[0];
  const note = document.querySelector('.note').cloneNode(true); note.style.margin = '0 0 20px';
  if (!b) { body.replaceChildren(el('header', 'head', el('h1', '', 'History')), note, noBots()); return; }
  store.set('bots.last', b.id);
  const names = el('div', 'names', ...data.bots.map(x => { const n = button('', x.name, () => go((from ? 'fleet/' : 'history/') + encodeURIComponent(x.id))); n.setAttribute('aria-current', x === b); return n; }));
  const log = b.today.length ? el('ol', 'log', ...b.today.map(line => {
    const m = line.match(/^(\d{1,2}:\d\d(?:\s*[ap]m)?)\s+(.+)$/is); return m ? el('li', '', el('time', '', m[1]), el('span', '', m[2])) : el('li', '', line); // the time gets its own column
  })) : el('p', 'quiet', 'Nothing logged today');
  let back = null; if (from) { back = button('back', icon('', '10 18', 'M9 1L1 9l8 8'), goBack); back.append(from === 'office' ? 'Office' : 'Fleet'); }
  body.replaceChildren(...[back, data.bots.length > 1 ? names : null, note,
    el('header', 'hero', face(b.state), el('div', '', el('h1', '', b.name), stateLine(b), b.doing ? el('p', '', b.doing) : null)), el('h2', '', 'Today'), log].filter(Boolean));
  const on = names.querySelector('[aria-current=true]'); if (on) names.scrollLeft = on.offsetLeft - names.offsetLeft - 20;
}

/* ---------------- the 3D office (office.html) ---------------- */
let frame = null, roster = '';
const officeWin = () => { try { return frame && frame.contentWindow.office; } catch (e) { return null; } };
function shareWithOffice() {
  window.officeBots = data.bots.map(b => ({ id: b.id, name: b.name, state: STATES[b.state] ? b.state : 'other' })); store.set('bots.view', window.officeBots);
  const now = JSON.stringify(data.bots.map(b => [b.id, b.name])), o = officeWin();
  if (frame && now !== roster) { frame.remove(); frame = null; $('office').classList.remove('ready'); if (!$('office').hidden) openOffice(); } // bots added or removed: rebuild
  else if (o) o.sync(); // only states changed: the robots walk to their new places
  roster = now;
}
window.officeTap = id => openBot(id, 'office');
function openOffice() {
  const o = officeWin(); if (o) { o.paused = false; return; }
  if (frame) return;
  frame = el('iframe'); frame.title = '3D office'; frame.src = 'office.html';
  frame.onload = () => { const w = frame && frame.contentWindow; if (!w) return; w.onBotClick = window.officeTap; w.onRoomClick = () => {}; $('office').classList.add('ready'); if (w.office) { w.office.sync(); w.office.paused = $('office').hidden; } };
  $('office').append(frame);
}

/* ---------------- moving between screens ---------------- */
// Addresses: #queue  #fleet  #office  #history/<bot>  #fleet/<bot> (a bot opened from Fleet or the office)
let screen = '', from = 'fleet'; const scrolls = {};
const go = hash => { history.replaceState(history.state, '', '#' + hash); route(); };
function openBot(id, source) { from = source || 'fleet'; history.pushState({ from }, '', '#fleet/' + encodeURIComponent(id)); route(); } // so the phone's own back swipe works
function goBack() { if (history.state && history.state.from) history.back(); else go(from); }
addEventListener('popstate', () => route(true));

function route(back) {
  const cut = location.hash.indexOf('/'), name = location.hash.slice(1, cut < 0 ? undefined : cut) || 'queue'; let id = '';
  if (cut > 0) try { id = decodeURIComponent(location.hash.slice(cut + 1)); } catch (e) {}
  if (history.state && history.state.from) from = history.state.from;
  const inFleet = name === 'fleet' && id, next = inFleet ? 'history' : ['queue', 'fleet', 'office', 'history'].includes(name) ? name : 'queue', tab = name === 'office' || inFleet ? 'fleet' : next;
  if (next === 'history') drawHistory(id || store.get('bots.last'), inFleet ? from : '');
  const place = next + (inFleet ? '/' : '');
  if (place !== screen) {
    scrolls[screen] = scrollY;
    for (const s of ['queue', 'fleet', 'office', 'history']) { $(s).hidden = s !== next; $(s).classList.remove('in', 'push'); }
    if (screen) { void $(next).offsetWidth; $(next).classList.add(inFleet && !back ? 'push' : 'in'); }
    screen = place; scrollTo(0, next === 'history' ? 0 : scrolls[place] || 0);
    const view = next === 'fleet' || next === 'office'; $('switch').hidden = !view; $('switch').classList.toggle('right', next === 'office');
    $('switch').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.go === next));
    if (next === 'office') openOffice(); else { const o = officeWin(); if (o) o.paused = true; } // no battery used while it is out of sight
    trim();
  }
  tabs.forEach((t, i) => { const on = t.dataset.tab === tab; if (on) { t.setAttribute('aria-current', 'page'); moveLens(i); } else t.removeAttribute('aria-current'); });
}
$('switch').onclick = e => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); };

/* ---------------- bottom bar: tap, or slide a finger along it ---------------- */
const bar = $('tabs'), lens = bar.querySelector('.lens'), tabs = [...bar.querySelectorAll('button')], still = matchMedia('(prefers-reduced-motion: reduce)');
let x = null, speed = 0, goal = 0, ticking = 0, drag = null, slid = false;
const place = v => { x = v; lens.style.transform = `translateX(${v * 100}%)`; };
function moveLens(i) { goal = i; if (drag && drag.on) return; if (x === null || still.matches) { place(i); return; } if (!ticking) { ticking = performance.now(); requestAnimationFrame(step); } }
function step(now) { // a spring: always starts from where the lens is now, so it can be redirected at any moment
  if (drag && drag.on) { ticking = 0; return; }
  let dt = Math.min(.032, Math.max(0, (now - ticking) / 1000)); ticking = now; const w = 2 * Math.PI / .36;
  for (const h = .004; dt > 0; dt -= h) { const s = Math.min(h, dt); speed += (-w * w * (x - goal) - 2 * .9 * w * speed) * s; x += speed * s; }
  if (Math.abs(x - goal) < .001 && Math.abs(speed) < .01) { speed = 0; ticking = 0; place(goal); } else { place(x); requestAnimationFrame(step); }
}
const pull = v => v < 0 ? v * .25 : v > 2 ? 2 + (v - 2) * .25 : v; // soft resistance past either end
bar.addEventListener('pointerdown', e => { if (e.button) return; slid = false; drag = { id: e.pointerId, x: e.clientX, from: x, on: false, last: e.clientX, t: e.timeStamp }; });
addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return; const w = lens.offsetWidth, dx = e.clientX - drag.x;
  if (!drag.on) { if (Math.abs(dx) < 8) return; drag.on = true; drag.from = x; drag.x = e.clientX; bar.setPointerCapture(e.pointerId); return; }
  const gap = e.timeStamp - drag.t; if (gap > 0) speed = (e.clientX - drag.last) / w / gap * 1000; drag.last = e.clientX; drag.t = e.timeStamp; place(pull(drag.from + dx / w));
});
const drop = e => { if (!drag || e.pointerId !== drag.id) return; const on = drag.on; if (e.timeStamp - drag.t > 80) speed = 0; drag = null; if (!on) return; slid = true; setTimeout(() => { slid = false; }, 50);
  const i = e.type === 'pointercancel' ? goal : Math.max(0, Math.min(2, Math.round(x + speed * .08))); speed = Math.max(-8, Math.min(8, speed)); if (i === goal) moveLens(i); else pick(i); };
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
function pick(i) { const t = tabs[i].dataset.tab; if (tabs[i].getAttribute('aria-current') && screen === t) scrollTo({ top: 0, behavior: still.matches ? 'auto' : 'smooth' }); history.replaceState(null, '', '#' + t); route(); }
tabs.forEach((t, i) => { t.onclick = () => { if (!slid) pick(i); }; });

/* ---------------- start ---------------- */
document.addEventListener('touchstart', () => {}, { passive: true }); // lets :active work on iPhone
route(); load();
setInterval(() => { if (!document.hidden) load(); }, 60000); // look for changes once a minute, and when the app is opened again
document.addEventListener('visibilitychange', () => { if (!document.hidden) load(); });
addEventListener('online', load); addEventListener('resize', trim);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('service-worker.js').catch(() => {});
