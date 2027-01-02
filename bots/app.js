// Bots: shows what is in bots.json, plus bots that report in live (live.js). The only made-up bots are the simulated ones
// in the office, and they say so. Settings switches them off.
'use strict';
const $ = id => document.getElementById(id), main = $('main');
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
let data = { bots: [], queue: [] }, file = data, shown = null;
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
  shown = key; file = tidy(raw); merge(); drawQueue(); redraw();
}
// Live bots join the ones in the file. One with the same name updates that bot instead of appearing twice
function merge() {
  const live = Live.bots(), same = (a, b) => a.name.toLowerCase() === b.name.toLowerCase();
  data = { queue: file.queue, bots: file.bots.map(b => { const l = live.find(x => same(x, b)); return l ? { ...b, state: l.state, doing: l.doing || b.doing, live: true } : b; }).concat(live.filter(l => !file.bots.some(b => same(l, b)))) };
}
function redraw() { drawFleet(); shareWithOffice(); route(); }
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

async function copyText(words) {
  try { await navigator.clipboard.writeText(words); return true; } catch (e) { // older browsers
    const t = el('textarea', 'sr'); t.value = words; document.body.append(t); t.select(); const ok = document.execCommand('copy'); t.remove(); return ok;
  }
}
$('copy').onclick = async () => flash($('copy'), await copyText(plainList()) ? 'Copied' : 'Could not copy');

/* ---------------- queue ---------------- */
function drawQueue() {
  const list = $('queue-list'); list.replaceChildren();
  if (!data.queue.length) list.append(data.bots.length ? empty('asleep', 'Nothing waiting', 'When a bot needs a yes or no, it shows up here') : noBots());
  sliders.forEach(s => s.stop()); sliders.clear(); watch.disconnect();
  for (const q of data.queue) {
    const bot = data.bots.find(b => b.name.toLowerCase() === q.bot.toLowerCase() || b.id === q.bot), card = el('article', 'card');
    const paint = focus => {
      const d = decisions()[keyOf(q)], pic = face(bot ? bot.state : 'working'); unglass(card); card.classList.toggle('done', !!d);
      if (d) { // answered: folded up to one grey line
        const undo = button('', 'Undo', () => { decide(q, null); fold(card, () => paint(keys)); }); undo.setAttribute('aria-label', 'Undo: ' + q.ask);
        card.replaceChildren(el('div', 'fold', pic, el('div', '', el('strong', '', q.ask || q.detail), el('div', 'result', icon('', '20 20', d.verdict === 'approved' ? 'M4 10.5l4 4 8-9' : 'M5 5l10 10M15 5L5 15'), d.verdict === 'approved' ? 'Approved' : 'Denied')), undo));
        if (focus) undo.focus({ preventScroll: true }); return;
      }
      const s = slider(), g = GlassBar(s, { slide: true, open: part => { decide(q, part.dataset.say); fold(card, () => paint(keys)); } }); sliders.set(s, g);
      card.replaceChildren(...[el('div', 'who', pic, el('strong', '', q.bot), q.at ? el('time', '', q.at) : null), q.ask ? el('h2', 'ask', q.ask) : null].filter(Boolean));
      if (q.detail) {
        const box = el('div', 'detail cut', el('p', '', q.detail)); card.append(box);
        box.append(button('more', 'Read all', e => { box.classList.remove('cut'); e.target.remove(); }));
      }
      card.append(s); g.start(); watch.observe(s); trim(); if (focus) s.querySelector('[data-say=approved]').focus({ preventScroll: true });
    };
    list.append(card); paint();
  }
  countQueue(); trim();
}
// Deny and Approve: slide the glass to one side. A tap on the word, or the keyboard, does the same
const sliders = new Map(); let keys = false; // keys: the last thing used was the keyboard
addEventListener('keydown', () => { keys = true; }, true); addEventListener('pointerdown', () => { keys = false; }, true);
function slider() {
  const stop = (word, say) => { const b = button('stop', '', null); b.append(el('span', 'tlb', word)); b.dataset.say = say; return b; }, tic = el('span', 'tic'); tic.append(icon('', '24 24', 'M9 7l-5 5 5 5M15 7l5 5-5 5'));
  const p = tic.querySelector('path'); for (const [k, v] of Object.entries({ fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })) p.setAttribute(k, v);
  const s = el('div', 'slide lg', el('div', 'tcap', el('div', 'tbg'), el('div', 'pill'), stop('Deny', 'denied'), el('span', 'stop grip on', tic), stop('Approve', 'approved'))); return s;
}
const unglass = card => { const s = card.querySelector('.slide'); if (s && sliders.has(s)) { watch.unobserve(s); sliders.get(s).stop(); sliders.delete(s); } };
// moving glass only for the sliders on the screen
const watch = new IntersectionObserver(list => list.forEach(e => { const g = sliders.get(e.target); if (g) e.isIntersecting ? g.wake() : g.sleep(); }));
function fold(card, change) { // the card closes up, or opens again, from the height it has now
  const from = card.offsetHeight; change(); if (still.matches) return; const to = card.offsetHeight;
  card.style.overflow = 'hidden'; card.animate([{ height: from + 'px' }, { height: to + 'px' }], { duration: 380, easing: 'cubic-bezier(.22, .8, .24, 1)' }).onfinish = () => { card.style.overflow = ''; };
  if (card.firstChild) card.firstChild.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 });
}
// Long drafts are cut to eight lines; short ones do not need the "Read all" button
function trim() { document.querySelectorAll('.detail.cut').forEach(b => { const p = b.firstChild; if (p.clientHeight) b.lastChild.hidden = p.scrollHeight <= p.clientHeight + 2; }); }
function countQueue() {
  const done = decisions(), n = data.queue.filter(q => !done[keyOf(q)]).length;
  $('badge').textContent = n > 99 ? '99+' : n; $('badge').hidden = !n; document.querySelector('[data-tab=queue]').setAttribute('aria-label', n ? `Queue, ${n} waiting` : 'Queue');
  $('queue-sub').textContent = n ? `${n} waiting for you` : data.queue.length ? 'All answered' : '';
  $('copy').disabled = !Object.keys(done).length;
}

/* ---------------- fleet and history ---------------- */
const stateLine = b => el('div', 'state', el('i', 'dot ' + (STATES[b.state] ? b.state : '')), (STATES[b.state] || b.state || 'No state') + (b.live ? ', live' : ''));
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
let frame = null;
const officeWin = () => { try { return frame && frame.contentWindow.office; } catch (e) { return null; } };
// Simulated bots fill the office up to fifty. Most work, a few rest, a few sleep
const SIM = 'Atlas Nova Pixel Echo Juno Orbit Sage Comet Milo Ember Quill Vega Onyx Piper Flint Luna Rune Cobalt Maple Zephyr Indigo Basil Nimbus Scout Opal Dash Willow Argo Poppy Slate Cleo Falcon Hazel Jet Koda Lyra Mica Nico Otto Pearl Quest Remy Sol Tango Uma Vista Wren Xena Yuki Ziggy'.split(' ');
const simOn = () => store.get('bots.sim') !== false;
function shareWithOffice() {
  const real = data.bots.map(b => ({ id: b.id, name: b.name, doing: b.doing, state: STATES[b.state] ? b.state : 'other' })), need = simOn() ? Math.max(0, 50 - real.length) : 0;
  window.officeBots = real.concat(SIM.slice(0, need).map((name, i) => ({ id: 'sim-' + i, name, demo: true, state: i % 8 === 5 ? 'asleep' : i % 11 === 7 ? 'idle' : 'working' }))); store.set('bots.view', window.officeBots);
  const o = officeWin(); if (o) o.sync(); // bots come, go and change place while the office stays open
}
// how far the office's own buttons must stay from the edges of the phone
function officeEdges() { const o = officeWin(); if (!o || !o.edges) return; const t = $('tabs').getBoundingClientRect(), f = frame.getBoundingClientRect(); o.edges(parseFloat(getComputedStyle($('probe')).paddingTop) || 0, Math.max(0, f.bottom - t.bottom)); }
window.officeInside = on => document.body.classList.toggle('walking', on);
window.officeTap = id => openBot(id, 'office');
let tries = 0;
const officeSays = (words, again) => { $('office-say').textContent = words; $('office-again').hidden = !again; };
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
  $('office').append(f);
}
// The phone took the picture away (low memory), or it came out blank: start again by itself, twice at most, then ask
window.officeLost = () => {
  if (frame) frame.remove(); frame = null; window.officeInside(false); $('office').classList.remove('ready'); if ($('office').hidden) return;
  if (++tries < 3) setTimeout(() => { if (!$('office').hidden) openOffice(); }, 300); else officeSays('The office could not open', true);
};
$('office-again').onclick = () => { tries = 1; openOffice(); };

/* ---------------- settings ---------------- */
const flip = (id, on) => $(id).setAttribute('aria-checked', on);
$('sim').onclick = () => { store.set('bots.sim', !simOn()); flip('sim', simOn()); shareWithOffice(); };
$('live').onclick = () => { Live.turn(!Live.on); drawSettings(); };
$('live-new').onclick = () => { Live.renew(); drawSettings(); flash($('live-new'), 'Address changed'); };
$('live-test').onclick = () => Live.test().then(() => flash($('live-test'), 'Sent'), () => flash($('live-test'), 'Could not send'));
function flash(b, words) { const was = b.dataset.was || (b.dataset.was = b.textContent); b.textContent = words; $('say').textContent = words; clearTimeout(b.t); b.t = setTimeout(() => { b.textContent = was; }, 1800); }
function drawLive() {
  flip('live', Live.on); $('live-tools').hidden = !Live.on; const n = Live.bots().length;
  $('live-say').textContent = { off: 'Off', wait: 'Connecting', on: n ? `Connected, ${n} ${n === 1 ? 'bot' : 'bots'}` : 'Connected, no bots yet', lost: 'No connection, trying again' }[Live.state];
}
// What to paste where. Each text already holds the private address
function setups() {
  const at = Live.url(), curl = body => `curl -s -m 5 -d '${body}' ${at} >/dev/null 2>&1 || true`;
  const sub = state => `i=$(cat); f(){ printf '%s' "$i" | sed -n "s/.*\\"$1\\" *: *\\"\\([A-Za-z0-9_: -]*\\)\\".*/\\1/p" | head -1; }; curl -s -m 5 -d "{\\"bot\\":\\"$(f agent_type)\\",\\"id\\":\\"$(f agent_id)\\",\\"state\\":\\"${state}\\"}" ${at} >/dev/null 2>&1 || true`;
  const hook = command => [{ hooks: [{ type: 'command', command }] }];
  const hooks = JSON.stringify({ hooks: { UserPromptSubmit: hook(curl('{"bot":"Claude Code","state":"working"}')), Stop: hook(curl('{"bot":"Claude Code","state":"idle"}')), SubagentStart: hook(sub('working')), SubagentStop: hook(sub('idle')) } }, null, 2);
  const line = curl('{"bot":"Writer","state":"working","doing":"drafting a post"}').replace(' >/dev/null 2>&1 || true', '');
  return [
    ['Claude Code and its sub agents', 'Paste this into Claude Code on your computer. It adds the setup for you. Only names and states are sent, never your prompts or code. It needs a Mac or Linux', 'Please merge these hooks into ~/.claude/settings.json. Keep everything that is already there.\n\n' + hooks],
    ['My own bots', 'Have your bot send this when it starts, and again with idle or asleep when it stops. Use the same name as in bots.json to update that bot', line],
    ['Hark', 'If Hark can send a web request (often called a webhook), use this address and this message', `Address: ${at}\nMethod: POST\nMessage: {"bot":"Hark","state":"working","doing":"what it is doing"}`],
    ['Other agents and AI assistants', 'Paste this into the instructions of any assistant that is able to send web requests', `When you start a task, send an HTTP POST to ${at} with the body {"bot":"YOUR NAME","state":"working","doing":"a few words about the task"}. When you finish, send the same with "state":"idle". Never put passwords, personal details or file contents in it.`],
  ];
}
function drawSettings() {
  flip('sim', simOn()); drawLive(); const open = [...$('connect').children].map(d => d.open);
  $('connect').replaceChildren(...setups().map(([name, how, words], i) => {
    const s = el('summary', '', name, icon('chev', '8 14', 'M1 1l6 6-6 6')), d = el('details', '', s);
    if (Live.on) { const b = button('glass small', 'Copy', async () => flash(b, await copyText(words) ? 'Copied' : 'Could not copy')); d.append(el('div', 'how', el('p', '', how), el('pre', '', words), b)); }
    else d.append(el('div', 'how', el('p', '', 'Switch on Live connection first. That makes your private address')));
    d.open = !!open[i]; return d;
  }));
}

/* ---------------- moving between screens ---------------- */
// Addresses: #queue  #fleet  #office  #settings  #history/<bot>  #fleet/<bot> (a bot opened from Fleet or the office)
const SCREENS = ['queue', 'fleet', 'office', 'history', 'settings']; let screen = '', from = 'fleet'; const scrolls = {};
const go = hash => { history.replaceState(history.state, '', '#' + hash); route(); };
function openBot(id, source) { from = source || 'fleet'; history.pushState({ from }, '', '#fleet/' + encodeURIComponent(id)); route(); } // so the phone's own back swipe works
function goBack() { if (history.state && history.state.from) history.back(); else go(from); }
addEventListener('popstate', () => route(true));

function route(back) {
  const cut = location.hash.indexOf('/'), name = location.hash.slice(1, cut < 0 ? undefined : cut) || 'queue'; let id = '';
  if (cut > 0) try { id = decodeURIComponent(location.hash.slice(cut + 1)); } catch (e) {}
  if (history.state && history.state.from) from = history.state.from;
  const inFleet = name === 'fleet' && id, next = inFleet ? 'history' : SCREENS.includes(name) ? name : 'queue', tab = name === 'office' || inFleet ? 'fleet' : next;
  if (next === 'history') drawHistory(id || store.get('bots.last'), inFleet ? from : '');
  const place = next + (inFleet ? '/' : '');
  if (place !== screen) {
    scrolls[screen] = main.scrollTop;
    for (const s of SCREENS) { $(s).hidden = s !== next; $(s).classList.remove('in', 'push'); }
    if (screen) { void $(next).offsetWidth; $(next).classList.add(inFleet && !back ? 'push' : 'in'); }
    screen = place; main.scrollTop = (next === 'history' ? 0 : scrolls[place] || 0);
    const view = next === 'fleet' || next === 'office'; $('switch').hidden = !view;
    $('switch').querySelectorAll('button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.go === next); b.classList.toggle('on', b.dataset.go === next); }); if (view) viewSwitch.place();
    if (next === 'settings') drawSettings(); if (next === 'office') openOffice(); else { const o = officeWin(); if (o) o.paused = true; } // no battery used while it is out of sight
    trim();
  }
  tabs.forEach(t => { const on = t.dataset.tab === tab; t.classList.toggle('on', on); if (on) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current'); });
  tabBar.place();
}
const viewSwitch = GlassBar($('switch'), { open: b => go(b.dataset.go) }), tabBar = GlassBar($('tabs'), { open: b => openTab(b.dataset.tab) });

/* ---------------- bottom bar (glass.js draws and moves it) ---------------- */
const tabs = [...document.querySelectorAll('#tabs button')], still = matchMedia('(prefers-reduced-motion: reduce)');
function openTab(t) { if (screen === t) main.scrollTo({ top: 0, behavior: still.matches ? 'auto' : 'smooth' }); history.replaceState(null, '', '#' + t); route(); }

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
route(); load(); tabBar.start(); viewSwitch.start(); drawSettings(); let before = '';
const liveNews = () => { drawLive(); merge(); const now = JSON.stringify(data.bots); if (now !== before) { before = now; redraw(); } }; // only redraw when a bot really changed
Live.start(liveNews); setInterval(liveNews, 60000);
setInterval(() => { if (!document.hidden) load(); }, 60000); // look for changes once a minute, and when the app is opened again
document.addEventListener('visibilitychange', () => { if (!document.hidden) load(); });
addEventListener('online', load); addEventListener('resize', trim);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('service-worker.js').catch(() => {});
