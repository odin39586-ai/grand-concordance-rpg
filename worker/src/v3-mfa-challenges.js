const encoder = new TextEncoder();
const CHALLENGE_BYTES = 32;
const DEFAULT_TTL_MS = 5 * 60 * 1000;
const MAX_ATTEMPTS = 5;

function toBase64Url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}
function fromBase64Url(value) {
  const text = String(value || "");
  if (!/^[A-Za-z0-9_-]{43}$/.test(text)) return null;
  try {
    const padded = text.replace(/-/g, "+").replace(/_/g, "/") + "=";
    const bytes = Uint8Array.from(atob(padded), char => char.charCodeAt(0));
    return bytes.length === CHALLENGE_BYTES && toBase64Url(bytes) === text ? bytes : null;
  } catch {
    return null;
  }
}
async function hashChallengeToken(token) {
  const bytes = fromBase64Url(token);
  if (!bytes) return null;
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return toBase64Url(new Uint8Array(digest));
}

export async function createV3MfaLoginChallenge(DB, {
  userId, ipHash = null, now = Date.now(), ttlMs = DEFAULT_TTL_MS,
  random = crypto.getRandomValues.bind(crypto)
} = {}) {
  const account = String(userId || "");
  const timestamp = Number(now);
  const lifetime = Number(ttlMs);
  if (!account || account.length > 128 || !Number.isSafeInteger(timestamp) || timestamp < 0 ||
      !Number.isSafeInteger(lifetime) || lifetime < 60_000 || lifetime > 10 * 60_000) {
    throw new Error("Invalid MFA challenge parameters.");
  }
  if (ipHash !== null && (typeof ipHash !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(ipHash))) {
    throw new Error("Invalid MFA challenge network context.");
  }
  const token = toBase64Url(random(new Uint8Array(CHALLENGE_BYTES)));
  const challengeHash = await hashChallengeToken(token);
  const expiresAt = timestamp + lifetime;
  await DB.prepare(
    "INSERT INTO v3_mfa_login_challenges(challenge_hash,user_id,expires_at,attempts,last_ip_hash,created_at,consumed_at) VALUES(?,?,?,0,?,?,NULL)"
  ).bind(challengeHash, account, expiresAt, ipHash, timestamp).run();
  return { token, expiresAt };
}

export async function getV3MfaLoginChallenge(DB, token, now = Date.now()) {
  const timestamp = Number(now);
  const hash = await hashChallengeToken(token);
  if (!hash || !Number.isSafeInteger(timestamp) || timestamp < 0) return null;
  const row = await DB.prepare(
    "SELECT user_id,expires_at,attempts,last_ip_hash,consumed_at FROM v3_mfa_login_challenges WHERE challenge_hash=?"
  ).bind(hash).first();
  if (!row || row.consumed_at !== null && row.consumed_at !== undefined ||
      Number(row.expires_at) <= timestamp || Number(row.attempts) >= MAX_ATTEMPTS) return null;
  return {
    userId: row.user_id,
    expiresAt: Number(row.expires_at),
    attempts: Number(row.attempts),
    lastIpHash: row.last_ip_hash || null
  };
}

export async function recordV3MfaLoginFailure(DB, token, now = Date.now()) {
  const timestamp = Number(now);
  const hash = await hashChallengeToken(token);
  if (!hash || !Number.isSafeInteger(timestamp) || timestamp < 0) return false;
  const result = await DB.prepare(
    "UPDATE v3_mfa_login_challenges SET attempts=attempts+1,consumed_at=CASE WHEN attempts+1>=? THEN ? ELSE consumed_at END WHERE challenge_hash=? AND consumed_at IS NULL AND expires_at>? AND attempts<?"
  ).bind(MAX_ATTEMPTS, timestamp, hash, timestamp, MAX_ATTEMPTS).run();
  return Number(result?.meta?.changes || 0) === 1;
}

export async function consumeV3MfaLoginChallenge(DB, token, now = Date.now()) {
  const timestamp = Number(now);
  const hash = await hashChallengeToken(token);
  if (!hash || !Number.isSafeInteger(timestamp) || timestamp < 0) return false;
  const result = await DB.prepare(
    "UPDATE v3_mfa_login_challenges SET consumed_at=? WHERE challenge_hash=? AND consumed_at IS NULL AND expires_at>? AND attempts<?"
  ).bind(timestamp, hash, timestamp, MAX_ATTEMPTS).run();
  return Number(result?.meta?.changes || 0) === 1;
}

export async function advanceV3MfaTotpStep(DB, userId, acceptedStep, now = Date.now()) {
  const account = String(userId || "");
  const step = Number(acceptedStep);
  const timestamp = Number(now);
  if (!account || account.length > 128 || !Number.isSafeInteger(step) || step < 0 ||
      !Number.isSafeInteger(timestamp) || timestamp < 0) return false;
  const result = await DB.prepare(
    "UPDATE v3_user_mfa SET last_totp_step=?,updated_at=? WHERE user_id=? AND enabled_at IS NOT NULL AND last_totp_step<?"
  ).bind(step, timestamp, account, step).run();
  return Number(result?.meta?.changes || 0) === 1;
}
