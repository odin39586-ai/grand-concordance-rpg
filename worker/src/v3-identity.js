export const V3_CAMPAIGNS = Object.freeze({
  light: Object.freeze({
    label: "Light",
    purpose: "Protect the Seven Realms",
    branches: Object.freeze(["Terrafort Legion", "Naval Defence", "Aerial Defence"])
  }),
  dark: Object.freeze({
    label: "Dark",
    purpose: "Conquer the Seven Realms",
    branches: Object.freeze(["Dreadmarch Covenant", "Abyssal Dominion", "Ebonwing Host"])
  })
});

const RESERVED_TERMS = new Set(["founder", "admin", "administrator", "staff", "moderator", "support"]);
const compact = value => String(value ?? "").normalize("NFKC").toLowerCase().replace(/[^a-z0-9]/g, "");

export function normalizeV3Username(value) {
  return String(value ?? "").normalize("NFKC").trim();
}

export function validateV3Username(value, options = {}) {
  const username = normalizeV3Username(value);
  if (!/^(?=.{3,24}$)(?!.*_.*_)[A-Za-z0-9]+(?:_[A-Za-z0-9]+)?$/.test(username) || username.length < 3 || username.length > 24) {
    return { valid: false, error: "Username must be 3–24 characters, use letters and numbers, and contain at most one underscore between characters." };
  }
  const normalized = compact(username);
  const isVerifiedFounder = options.verifiedEmail === "odin39586@gmail.com" && username === "OJ_Founder";
  if (!isVerifiedFounder && [...RESERVED_TERMS].some(term => normalized.includes(term))) {
    return { valid: false, error: "That username is reserved and cannot be used." };
  }
  return { valid: true, username };
}

export function validateV3CampaignSelection(campaign, branch) {
  const key = String(campaign ?? "").trim().toLowerCase();
  const selectedBranch = String(branch ?? "").trim();
  const definition = V3_CAMPAIGNS[key];
  if (!definition) return { valid: false, error: "Choose either the Light or Dark campaign." };
  if (!definition.branches.includes(selectedBranch)) return { valid: false, error: "Choose a starting branch belonging to your selected campaign." };
  return { valid: true, campaign: key, branch: selectedBranch };
}

export function buildV3IdentityState(row = null) {
  if (!row) return { selected: false, campaign: null, branch: null, stage: "campaign-selection", selectedAt: null };
  return {
    selected: Boolean(row.campaign && row.branch),
    campaign: row.campaign || null,
    branch: row.branch || null,
    stage: row.onboarding_stage || (row.branch ? "commander-introduction" : "campaign-selection"),
    selectedAt: row.selected_at == null ? null : Number(row.selected_at)
  };
}

export function isV3FounderIdentity(user, adminEmail) {
  return Boolean(
    user?.username === "OJ_Founder" &&
    user?.email &&
    adminEmail &&
    String(user.email).trim().toLowerCase() === String(adminEmail).trim().toLowerCase()
  );
}

const ONBOARDING_STAGES = Object.freeze(["commander-introduction", "welcome-letter", "commander-tour", "academy"]);

export function validateV3OnboardingTransition(currentStage, nextStage) {
  const current = ONBOARDING_STAGES.indexOf(String(currentStage || ""));
  const next = ONBOARDING_STAGES.indexOf(String(nextStage || ""));
  if (current < 0 || next < 0) return { valid: false, error: "That onboarding step is not available." };
  if (next <= current) return { valid: false, error: "Onboarding steps cannot be repeated or moved backwards." };
  if (next === current + 1 || (next === ONBOARDING_STAGES.length - 1 && current >= 1)) return { valid: true, stage: ONBOARDING_STAGES[next] };
  return { valid: false, error: "Complete the previous onboarding step first." };
}

/** A founder email code is usable only while unexpired, verified and within its attempt budget. */
export function isV3EmailVerificationValid(row, now = Date.now(), suppliedTokenHash = "") {
  return Boolean(
    row &&
    row.verified_at != null &&
    Number(row.expires_at) > Number(now) &&
    Number(row.attempts) < 5 &&
    typeof row.verification_token_hash === "string" &&
    row.verification_token_hash.length > 0 &&
    typeof suppliedTokenHash === "string" &&
    suppliedTokenHash.length > 0 &&
    row.verification_token_hash === suppliedTokenHash
  );
}
