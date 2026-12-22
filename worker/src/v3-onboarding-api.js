import {
  V3_ONBOARDING_STAGES, V3_STARTER_ARCHETYPES, getV3StarterArchetype, validateV3StarterCharacter,
  validateV3AccountBanner, validateV3StarterCompanion
} from "./v3-onboarding.js";

const json = (data, status, headers) => new Response(JSON.stringify(data), {
  status, headers: { "Content-Type": "application/json; charset=utf-8", ...headers }
});
const parse = value => { try { return JSON.parse(value || "{}"); } catch { return {}; } };
const STEP_ORDER = Object.freeze(["main-character", "account-banner", "starter-companion"]);
const nextStage = stage => {
  const index = STEP_ORDER.indexOf(stage);
  return index < 0 ? "main-character" : STEP_ORDER[index + 1] || "faction-selection";
};

export async function handleV3OnboardingProfile(request, env, url, user, headers) {
  if (url.pathname !== "/api/v3/onboarding/profile") return null;
  const row = await env.DB.prepare(
    "SELECT profile_json,stage,created_at,updated_at FROM v3_onboarding_profiles WHERE user_id=?"
  ).bind(user.id).first();
  const profile = parse(row?.profile_json);
  if (request.method === "GET") {
    const main = profile.mainCharacter;
    const archetype = main?.archetype ? getV3StarterArchetype(main.archetype) : null;
    const normalizedProfile = archetype ? {
      ...profile,
      mainCharacter: {
        ...main,
        archetype: archetype.id,
        archetypeLabel: archetype.label,
        kind: archetype.kind,
        lineage: archetype.lineage,
        variant: archetype.variant,
        speciesId: archetype.speciesId || null,
        rigFamily: archetype.rigFamily,
        role: archetype.role,
        stats: [...archetype.stats]
      }
    } : profile;
    return json({
      profile: row ? {
        ...normalizedProfile,
        stage: row.stage,
        nextStage: row.stage,
        createdAt: Number(row.created_at),
        updatedAt: Number(row.updated_at)
      } : null,
      archetypes: V3_STARTER_ARCHETYPES
    }, 200, headers);
  }
  if (request.method !== "POST") return json({ error: "Method not allowed." }, 405, headers);

  let body;
  try { body = await request.json(); } catch { return json({ error: "Invalid onboarding profile." }, 400, headers); }
  const step = String(body?.step || "");
  if (!STEP_ORDER.includes(step)) return json({ error: "That opening setup step is not available." }, 400, headers);
  const currentStage = row?.stage || "main-character";
  if (!STEP_ORDER.includes(currentStage)) {
    return json({ error: "Your first-time character setup is already complete and cannot be changed here." }, 409, headers);
  }
  const currentIndex = STEP_ORDER.indexOf(currentStage);
  const targetIndex = STEP_ORDER.indexOf(step);
  if (row && targetIndex > currentIndex + 1) {
    return json({ error: "Complete the previous character setup step first.", profile: { ...profile, stage: currentStage, nextStage: currentStage } }, 409, headers);
  }
  if (row && targetIndex < currentIndex) {
    return json({ error: "Earlier character setup steps are locked after you continue.", profile: { ...profile, stage: currentStage, nextStage: nextStage(currentStage) } }, 409, headers);
  }

  let validated;
  if (step === "main-character") validated = validateV3StarterCharacter(body.data);
  else if (step === "account-banner") {
    if (!profile.mainCharacter) return json({ error: "Create your main character before designing the account banner." }, 409, headers);
    validated = validateV3AccountBanner(body.data);
  } else {
    if (!profile.mainCharacter || !profile.accountBanner) return json({ error: "Finish your main character and account banner first." }, 409, headers);
    validated = validateV3StarterCompanion(body.data);
  }
  if (!validated.valid) return json({ error: validated.error }, 400, headers);

  const updated = {
    ...profile,
    ...(step === "main-character" ? { mainCharacter: validated.character } : {}),
    ...(step === "account-banner" ? { accountBanner: validated.banner } : {}),
    ...(step === "starter-companion" ? { starterCompanion: validated.companion } : {})
  };
  const stage = nextStage(step);
  const now = Date.now();
  const previousJson = row?.profile_json || "{}";
  const previousStage = row?.stage || "main-character";
  if (!row) {
    await env.DB.prepare(
      "INSERT OR IGNORE INTO v3_onboarding_profiles(user_id,profile_json,stage,created_at,updated_at) VALUES(?,'{}','main-character',?,?)"
    ).bind(user.id, now, now).run();
  }
  const saved = await env.DB.prepare(
    "UPDATE v3_onboarding_profiles SET profile_json=?,stage=?,updated_at=? WHERE user_id=? AND stage=? AND profile_json=?"
  ).bind(JSON.stringify(updated), stage, now, user.id, previousStage, previousJson).run();
  if (!saved?.meta?.changes) {
    return json({ error: "Your character setup changed in another session. Refresh to continue safely." }, 409, headers);
  }

  return json({
    ok: true,
    savedStep: step,
    profile: { ...updated, stage, nextStage: stage, updatedAt: now }
  }, 200, headers);
}
