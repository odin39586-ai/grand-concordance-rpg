export const V3_CHARACTER_EVOLUTION_STAGES = Object.freeze([
  Object.freeze({ stage: 1, key: "awakening-form", label: "First Evolution" }),
  Object.freeze({ stage: 2, key: "ascendant-form", label: "Second Evolution" }),
  Object.freeze({ stage: 3, key: "apex-form", label: "Final Evolution" })
]);

export const V3_MAIN_CHARACTER_LIMIT = 3;
export const V3_STANDARD_PARTY_LIMIT = 4;
export const V3_WORLD_EVENT_PARTY_LIMIT = 6;

export function normalizeV3CharacterProgress(value = {}) {
  const role = value.role === "main" ? "main" : "companion";
  const stage = Math.max(0, Math.min(3, Math.floor(Number(value.evolutionStage) || 0)));
  const rarity = Math.max(1, Math.min(7, Math.floor(Number(value.rarity) || 1)));
  return Object.freeze({ role, evolutionStage: stage, rarity, awakened: Boolean(value.awakened), lineage: String(value.lineage || "human").slice(0, 48) });
}

export function getV3EvolutionRequirement(stage) {
  const next = Math.floor(Number(stage)) + 1;
  return V3_CHARACTER_EVOLUTION_STAGES.find(item => item.stage === next) || null;
}

export function validateV3Evolution({ progress, materials = {}, questComplete = false, bossDefeated = false }) {
  const current = normalizeV3CharacterProgress(progress);
  const next = getV3EvolutionRequirement(current.evolutionStage);
  if (!next) return { ok: false, error: "This character has completed all three evolution stages." };
  if (current.awakened) return { ok: false, error: "An awakened character cannot evolve again." };
  if (!questComplete || !bossDefeated) return { ok: false, error: "Complete the character's evolution quest and defeat its guardian first." };
  const required = { "evolution-seal": next.stage, "realm-essence": next.stage * 3 };
  for (const [id, amount] of Object.entries(required)) if (Math.max(0, Number(materials[id]) || 0) < amount) return { ok: false, error: "Missing required evolution materials.", required };
  return { ok: true, nextStage: next.stage, required };
}

export function validateV3Awakening({ progress, uniqueMaterialOwned = false, awakeningQuestComplete = false, finalBossDefeated = false }) {
  const current = normalizeV3CharacterProgress(progress);
  if (current.role !== "main") return { ok: false, error: "Only one of the player's main characters may awaken; companions are not eligible." };
  if (current.evolutionStage !== 3) return { ok: false, error: "Complete all three character evolutions before awakening." };
  if (current.rarity !== 7) return { ok: false, error: "Character Awakening requires a 7-star main character." };
  if (current.awakened) return { ok: false, error: "This character has already awakened." };
  if (!uniqueMaterialOwned || !awakeningQuestComplete || !finalBossDefeated) return { ok: false, error: "The character-specific awakening material, quest and final boss achievement are all required." };
  return { ok: true, consumesUniqueMaterial: true, awakened: true };
}

export function validateV3MainCharacterRoster(characters = []) {
  const list = Array.isArray(characters) ? characters : [];
  const mains = list.filter(item => item?.role === "main");
  if (mains.length > V3_MAIN_CHARACTER_LIMIT) return { ok: false, error: "An account may own up to three main characters." };
  if (mains.length < 1) return { ok: false, error: "At least one main character must remain on the account." };
  return { ok: true, mainCount: mains.length };
}

export function validateV3BattleParty(characters = [], mode = "standard") {
  const party = Array.isArray(characters) ? characters : [];
  const limit = mode === "world-event" ? V3_WORLD_EVENT_PARTY_LIMIT : V3_STANDARD_PARTY_LIMIT;
  if (party.length < 1 || party.length > limit) return { ok: false, error: "The selected party size is not valid for this encounter.", limit };
  if (!party.some(item => item?.role === "main")) return { ok: false, error: "A main character must lead every battle party." };
  return { ok: true, limit, count: party.length };
}
const EVOLUTION_APPEARANCE = Object.freeze({
  humanoid:[["Oathbound Regalia","Branch sigils illuminate the armor seams and a lineage crest appears."],["Ascendant Mantle","Aether-threaded mantle, radiant eyes and reinforced signature armor emerge."],["Concordant Paragon","A unique crown, luminous markings and a fully transformed silhouette appear."],["Awakened Sovereign","A personal constellation aura and an awakened crest crown the final form."]],
  dragon:[["Runic Scale Bloom","New crest horns and glowing runes spread across the neck and foreclaws."],["Stormwing Ascendant","Wing membranes gain luminous veins; the tail and chest scales develop layered armor."],["Elder Wyrm Apex","A distinct crown of horns, expanded wing silhouette and radiant scale ridges emerge."],["Worldfire Awakened","A halo of elemental runes surrounds the horns and breath focus; the wings gain an astral edge."]],
  winged:[["First Dawn Plumage","Distinctive crest feathers and luminous talon markings emerge."],["Tempest Flight Form","Wing span accents, shoulder plumage and a radiant tail-feather fan appear."],["Celestial Aerie Apex","A unique crown plume and layered flight mantle transform the silhouette."],["Starflight Awakened","A constellation of orbiting feathers and an awakened flight aura appear."]],
  quadruped:[["Runebound Pelt","A lineage crest and luminous markings appear along the brow and shoulders."],["Moonstride Form","A flowing mane, reinforced shoulder mantle and brighter eye-shine transform the profile."],["Primal Guardian Apex","A unique antler, horn or mane crown and radiant flank markings emerge."],["Elderheart Awakened","A living constellation traces the spine and the creature's natural crest shines."]],
  serpentine:[["Coil Sigil Bloom","A crest and glowing scale-runes form along the upper coil."],["Tidecoil Ascendant","Layered fin or hood structures emerge with articulated scale ridges."],["Worldserpent Apex","A unique crown crest and radiant markings transform the full coil silhouette."],["Abyssal Awakened","An orbiting current halo and luminous scale constellations appear."]],
  aquatic:[["Currentborn Fins","Distinctive fin crests and glowing gill markings emerge."],["Abyssal Mantle","Layered fin armor and a luminous current-trail transform the swimming profile."],["Leviathan Apex","A unique crown fin and radiant tail structure create an unmistakable silhouette."],["Deepstar Awakened","A constellation-like current halo surrounds the fins and tail."]],
  insectoid:[["Chitin Bloom","A new crest and luminous seams appear across the carapace."],["Prismatic Carapace","Layered plates and articulated wing or limb accents transform the outline."],["Brood Sovereign Apex","A unique crown crest and radiant segmented armor emerge."],["Eonwing Awakened","A shimmering aura traces every articulated plate without obscuring limb motion."]],
  golem:[["Living Rune Veins","New rune channels illuminate the core and forearms."],["Heartforge Ascendant","Interlocking core plates and luminous shoulder formations reshape the construct."],["Worldstone Apex","A unique crown and expanded stone mantle transform the construct's silhouette."],["Primordial Awakened","A contained star-core and orbiting stone sigils mark the awakened form."]],
  spirit:[["Lumen Veil","A distinct crown-light and brighter aura pattern define the spirit's outline."],["Ethereal Ascendant","Layered spectral ribbons and orbiting focus fragments transform the flowing form."],["Astral Warden Apex","A unique halo and radiant spectral mantle create a recognizable final silhouette."],["Eternity Awakened","A personal constellation aura and multiple orbiting lights surround the spirit."]]
});
export function getV3EvolutionAppearance({lineage="human",speciesFamily="humanoid",evolutionStage=0,awakened=false}={}) {
  const family=Object.hasOwn(EVOLUTION_APPEARANCE,speciesFamily)?speciesFamily:"humanoid";
  const stage=Math.max(0,Math.min(3,Math.floor(Number(evolutionStage)||0)));
  const index=awakened?3:Math.max(0,stage-1);
  const [form,detail]=stage===0&&!awakened?["Base Lineage Form","The character's original lineage silhouette and anatomy-specific equipment fit."]:EVOLUTION_APPEARANCE[family][index];
  return Object.freeze({lineage:String(lineage).slice(0,48),speciesFamily:family,evolutionStage:stage,awakened:Boolean(awakened),form,detail,visualKey:family+"-"+(awakened?"awakened":stage)});
}

export function getV3AwakeningMaterialId(lineage="human") {
  const slug=String(lineage||"human").toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,48)||"human";
  return "awakening-core-"+slug;
}
