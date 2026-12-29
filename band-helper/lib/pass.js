// THE PASS. The helper keeps nothing: no list of people, no keys, no numbers. When someone connects, their key is locked with a secret that only
// the helper knows, and the locked piece (the pass) goes back to their phone. The phone sends it along each time and the helper opens it.
// The pass without the helper is useless, and so is the helper without a pass.
const TEXT = new TextEncoder();
const LABEL = TEXT.encode("nitfit-band-1");
const LONGEST = 370 * 86400000; // a key lives a year at most

const toText = bytes => Buffer.from(bytes).toString("base64url");
const toBytes = text => new Uint8Array(Buffer.from(text, "base64url"));

async function lock(secret) {
  const raw = Buffer.from(secret || "", "base64");
  if (raw.length !== 32) throw new Error("PASS_SECRET must be 32 random bytes in base64");
  return crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
}

// what: { key, token, until (when the token ends), since (when he connected) }
export async function makePass(what, secret) {
  const iv = crypto.getRandomValues(new Uint8Array(12)),
    shut = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv, additionalData: LABEL },
      await lock(secret),
      TEXT.encode(JSON.stringify(what))
    );
  return "1." + toText(iv) + "." + toText(shut);
}

// what was in it, or null when it isn't ours, was changed or is too old
export async function openPass(pass, secret, now = Date.now()) {
  const m = typeof pass === "string" && pass.length < 20000 && /^1\.([\w-]{16})\.([\w-]+)$/.exec(pass),
    key = await lock(secret);
  if (!m) return null;
  try {
    const open = await crypto.subtle.decrypt({ name: "AES-GCM", iv: toBytes(m[1]), additionalData: LABEL }, key, toBytes(m[2])),
      what = JSON.parse(new TextDecoder().decode(open));
    return now - what.since < LONGEST ? what : null;
  } catch (_) {
    return null;
  }
}
