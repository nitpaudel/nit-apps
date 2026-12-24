// The backup to his own private GitHub repository. Off until he pastes a key in Settings. Also: importing and exporting the log
// as a file.

const GITHUB_API = "https://api.github.com/repos/";
const repoName = () => KV.repo || "nitpaudel/nitfit-data";
const githubHeaders = () => ({ Authorization: "Bearer " + KV.token, Accept: "application/vnd.github+json" });
const toB64 = s => {
  const b = new TextEncoder().encode(s);
  let x = "";
  for (let i = 0; i < b.length; i += 0x8000) x += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
  return btoa(x);
};
const fromB64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, "")), c => c.charCodeAt(0)));
const githubError = r =>
  Object.assign(
    new Error(
      r.status === 401
        ? "Your key stopped working. Paste a new one in Settings."
        : r.status === 403
          ? "GitHub said no. The key needs Contents: Read and write on nitfit-data."
          : r.status === 404
            ? "Can't find nitfit-data. Check the key was given access to it."
            : "GitHub error " + r.status
    ),
    { status: r.status }
  );
async function githubGet(path) {
  const r = await fetch(GITHUB_API + repoName() + "/contents/" + path, { headers: githubHeaders(), cache: "no-store" });
  if (r.status === 404) return null;
  if (!r.ok) throw githubError(r);
  const j = await r.json();
  if (Array.isArray(j)) return { list: j };
  if (j.size > 0 && !j.content) throw new Error("A data file got too big to read. Tell Claude.");
  return { text: j.content ? fromB64(j.content) : "", sha: j.sha };
}
async function githubPut(path, text, sha, message) {
  const body = { message, content: toB64(text) };
  if (sha) body.sha = sha;
  const r = await fetch(GITHUB_API + repoName() + "/contents/" + path, {
    method: "PUT",
    headers: Object.assign({ "Content-Type": "application/json" }, githubHeaders()),
    body: JSON.stringify(body),
  });
  if (!r.ok) throw githubError(r);
}
const wait = ms => new Promise(r => setTimeout(r, ms));
const monthPath = m => "log/" + m.slice(0, 4) + "/" + m + ".jsonl";
let syncing = false,
  syncAgain = false,
  syncTimer = null,
  syncPulled = 0;
function syncSoon() {
  if (!KV.token) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => syncNow(), 4000);
}
async function syncMonth(m) {
  for (let attempt = 0; ; attempt++) {
    const f = await githubGet(monthPath(m)),
      remote = [],
      keep = [];
    for (const line of (f ? f.text : "").split("\n")) {
      if (!line.trim()) continue;
      try {
        const o = JSON.parse(line);
        if (o && o.id) remote.push(o);
        else keep.push(line);
      } catch (_) {
        keep.push(line);
      }
    }
    const fresh = remote.filter(o => !eventIds.has(o.id));
    if (fresh.length) {
      await idbDo("events", "readwrite", s => {
        fresh.forEach(o => s.put(o));
      });
      fresh.forEach(o => {
        EV.push(o);
        eventIds.add(o.id);
      });
      syncPulled += fresh.length;
    }
    const rid = new Set(remote.map(o => o.id)),
      mine = EV.filter(e => e.d && e.d.slice(0, 7) === m && !rid.has(e.id) && !(e.p && e.p.src === "seed")); // the year of history made on the phone never goes to the backup
    if (!mine.length) return;
    const merged = remote.concat(mine).sort(evSort),
      mid = new Set(merged.map(o => o.id));
    if (merged.length < remote.length || remote.some(o => !mid.has(o.id)))
      throw new Error("Safety stop: saving would have removed data. Nothing was changed. Tell Claude.");
    try {
      await githubPut(
        monthPath(m),
        keep.concat(merged.map(o => JSON.stringify(o))).join("\n") + "\n",
        f && f.sha,
        "nitfit: " + m + " +" + mine.length
      );
      return;
    } catch (e) {
      if ((e.status === 409 || e.status === 422) && attempt < 5) {
        await wait(400 * (attempt + 1));
        continue;
      }
      throw e;
    }
  }
}
async function listMonths() {
  const out = [],
    top = await githubGet("log");
  if (!top || !top.list) return out;
  for (const y of top.list.filter(x => x.type === "dir")) {
    const l = await githubGet("log/" + y.name);
    if (l && l.list)
      l.list.forEach(x => {
        const m = /^(\d{4}-\d{2})\.jsonl$/.exec(x.name);
        if (m) out.push(m[1]);
      });
  }
  return out;
}
const buildExport = () => ({ app: "NitFit", schema: 1, exported: new Date().toISOString(), events: EV.slice().sort(evSort) });
async function monthlyBackup() {
  const m = today().slice(0, 7);
  if (KV.backupMonth === m || !EV.length) return;
  const path = "backup/export-" + m + ".json";
  const ex = buildExport();
  ex.events = ex.events.filter(e => !(e.p && e.p.src === "seed"));
  if (!(await githubGet(path))) await githubPut(path, JSON.stringify(ex), null, "nitfit: monthly backup " + m);
  await kvSet("backupMonth", m);
}
async function syncNow(full) {
  if (!KV.token) return false;
  if (syncing) {
    syncAgain = true;
    return false;
  }
  syncing = true;
  syncPulled = 0;
  syncPaint();
  let okAll = true;
  try {
    const t = today(),
      months = new Set((KV.dirty || []).concat([t.slice(0, 7), addDays(t, -31).slice(0, 7)]));
    if (full) (await listMonths()).forEach(m => months.add(m));
    for (const m of Array.from(months).sort()) {
      const seq = dirtySeq[m] || 0;
      await syncMonth(m);
      if ((dirtySeq[m] || 0) === seq)
        await kvSet(
          "dirty",
          (KV.dirty || []).filter(x => x !== m)
        );
      else syncAgain = true;
    }
    await kvSet("lastSync", Date.now());
    await kvSet("syncErr", "");
    try {
      await monthlyBackup();
    } catch (_) {}
  } catch (e) {
    okAll = false;
    await kvSet(
      "syncErr",
      navigator.onLine === false || e instanceof TypeError
        ? "Offline. It will save when you are back online."
        : e.message || "Could not reach GitHub."
    );
  }
  syncing = false;
  if (syncPulled) {
    rebuild();
    render();
  }
  syncPaint();
  if (syncAgain) {
    syncAgain = false;
    setTimeout(() => syncNow(), 300);
  }
  return okAll;
}
async function connectKey(token) {
  token = (token || "").trim();
  if (!token) throw new Error("Paste the key first.");
  const r = await fetch(GITHUB_API + repoName(), {
    headers: { Authorization: "Bearer " + token, Accept: "application/vnd.github+json" },
    cache: "no-store",
  });
  if (r.status === 401) throw new Error("That key did not work. Copy it again from GitHub.");
  if (r.status === 404)
    throw new Error("The key can't see nitfit-data. When you make the key, pick Only select repositories, then nitfit-data.");
  if (!r.ok) throw new Error("GitHub said " + r.status + ". Try again.");
  const info = await r.json();
  if (!info.private) throw new Error("nitfit-data is public. Make it private first.");
  await kvSet("token", token);
  EV.forEach(e => {
    if (e.d) markDirty(e.d.slice(0, 7));
  });
  const ok = await syncNow(true);
  if (!ok) {
    const msg = KV.syncErr;
    if (/Contents|said no/.test(msg)) {
      await kvSet("token", "");
    }
    throw new Error(msg);
  }
}
function syncStatus() {
  // {color, text}
  if (storageBroken) return { c: "red", t: storageBroken };
  if (!KV.token) return { c: "red", t: "Not backed up" };
  if (KV.syncErr) return { c: /Offline/.test(KV.syncErr) ? "amber" : "red", t: KV.syncErr };
  if (syncing) return { c: "amber", t: "Saving..." };
  if ((KV.dirty || []).length) return { c: "amber", t: "Waiting to save" };
  if (!KV.lastSync) return { c: "amber", t: "Not saved yet" };
  const s = Math.round((Date.now() - KV.lastSync) / 1000);
  return {
    c: s > 86400 ? "red" : "green",
    t:
      "Saved " +
      (s < 60
        ? "just now"
        : s < 3600
          ? Math.round(s / 60) + " min ago"
          : s < 86400
            ? Math.round(s / 3600) + " h ago"
            : Math.round(s / 86400) + " days ago"),
  };
}
async function importExport(obj) {
  if (!obj || !Array.isArray(obj.events)) throw new Error("That is not a NitFit backup file.");
  const fresh = obj.events.filter(o => o && o.id && o.type && !eventIds.has(o.id));
  if (fresh.length) {
    await idbDo("events", "readwrite", s => {
      fresh.forEach(o => s.put(o));
    });
    fresh.forEach(o => {
      EV.push(o);
      eventIds.add(o.id);
      if (o.d) markDirty(o.d.slice(0, 7));
    });
    rebuild();
    syncSoon();
  }
  return fresh.length;
}

ACT.backup = () => {
  const st = syncStatus();
  let h =
    '<div class="kv"><span>Status</span><b>' +
    esc(st.t) +
    '</b></div><div class="kv"><span>Private repo</span><b>' +
    esc(repoName()) +
    "</b></div>";
  if (KV.token)
    h +=
      '<button class="big" style="margin-top:14px" data-a="syncNow">Back up now</button><button class="big soft" style="margin-top:10px" data-a="newKey">Change key</button>';
  else h += keySteps();
  openSheet("Backup", "Saves to GitHub automatically", h, { name: "backup" });
};
function keySteps() {
  return (
    '<ol class="ol" style="margin-top:12px"><li>Open <a href="https://github.com/settings/personal-access-tokens/new" target="_blank">github.com/settings/personal-access-tokens/new</a></li><li>Name: <b>NitFit backup</b>. Expiration: <b>No expiration</b>.</li><li>Repository access: <b>Only select repositories</b>, then <b>nitfit-data</b>.</li><li>Permissions: <b>Contents</b>, set to <b>Read and write</b>. Tap <b>Generate token</b> and copy it.</li></ol>' +
    '<input class="field" id="keyIn" placeholder="Paste the key here" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="big" style="margin-top:10px" data-a="connect">Connect</button><p class="hint" id="keyErr"></p>'
  );
}
ACT.newKey = () => openSheet("Change key", "", keySteps());
ACT.connect = async el => {
  const err = $("#keyErr");
  el.textContent = "Connecting...";
  err.textContent = "";
  try {
    await connectKey($("#keyIn").value);
    toast("Backed up");
    closeSheet();
    render();
  } catch (e) {
    err.textContent = e.message;
    err.classList.add("err");
    el.textContent = "Connect";
  }
};
ACT.syncNow = async () => {
  toast("Backing up...");
  const ok = await syncNow(true);
  toast(ok ? "Backed up" : KV.syncErr || "Could not back up");
  if (openSheetName === "backup") ACT.backup();
};
function syncPaint() {}
ACT.exportFile = () => {
  const blob = new Blob([JSON.stringify(buildExport())], { type: "application/json" }),
    a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "nitfit-" + today() + ".json";
  document.body.appendChild(a);
  a.click();
  a.remove();
};
ACT.importFile = () => $("#importIn").click();
