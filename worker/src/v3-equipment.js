/**
 * Species-aware equipment contracts for Version 3.
 * Equipment is authored for a creature's anatomy and rig, never just a shared
 * human item with its scale changed. These definitions are data foundations;
 * final 3D meshes, textures, rigs and animation clips are a separate art task.
 */
export const V3_SPECIES_FAMILIES = Object.freeze({
  humanoid: Object.freeze({ rig: "biped-humanoid", silhouette: "upright-two-arm-two-leg", attachments: ["head","torso","hands","waist","feet","back"] }),
  dragon: Object.freeze({ rig: "quadruped-dragon", silhouette: "four-limbs-wings-tail-horns", attachments: ["horns","neck","throat","chest","forelegs","hindlegs","wings","tail","claws"] }),
  winged: Object.freeze({ rig: "winged-biped", silhouette: "biped-feathered-wings-talons", attachments: ["head","torso","talons","wings","tail-feathers"] }),
  quadruped: Object.freeze({ rig: "quadruped-beast", silhouette: "four-legged-mane-tail", attachments: ["head","neck","chest","forelegs","hindlegs","back","tail"] }),
  serpentine: Object.freeze({ rig: "serpentine-coil", silhouette: "long-coiled-body-no-legs", attachments: ["brow","neck","upper-coil","lower-coil","tail","fins"] }),
  aquatic: Object.freeze({ rig: "aquatic-finned", silhouette: "aquatic-body-fins-tail", attachments: ["brow","gill-guards","torso","fins","tail"] }),
  insectoid: Object.freeze({ rig: "insectoid-many-limbs", silhouette: "chitin-carapace-many-limbs", attachments: ["crest","carapace","forelimbs","hindlimbs","wings","abdomen"] }),
  golem: Object.freeze({ rig: "construct-stone", silhouette: "heavy-constructed-body", attachments: ["crown","core","shoulders","arms","legs","back"] }),
  spirit: Object.freeze({ rig: "ethereal-form", silhouette: "non-corporeal-flowing-form", attachments: ["crown","core","aura","focus-orbit"] })
});

const lineageFamily = {
  human:"humanoid", hybrid:"humanoid", mage:"humanoid", knight:"humanoid", ranger:"humanoid", scholar:"humanoid",
  dragon:"dragon", "aetherwing-dragon":"dragon", "ember-dragon":"dragon", "frost-dragon":"dragon", "verdant-dragon":"dragon", "storm-dragon":"dragon", wyvern:"dragon", drake:"dragon", "serpent-wyrm":"dragon",
  phoenix:"winged", "celestial-phoenix":"winged", "moon-phoenix":"winged", griffin:"winged", griffon:"winged", hippogriff:"winged", "thunder-roc":"winged", pegasus:"winged",
  kitsune:"quadruped", fox:"quadruped", "celestial-fox":"quadruped", wolf:"quadruped", "shadow-wolf":"quadruped", "dire-wolf":"quadruped", "moon-stag":"quadruped", "crystal-elk":"quadruped", unicorn:"quadruped", manticore:"quadruped",
  basilisk:"serpentine", naga:"serpentine", leviathan:"aquatic", siren:"aquatic",
  faerie:"spirit", dryad:"spirit", golem:"golem", "stoneborn-giant":"golem"
};

export function getV3SpeciesFamily(character = {}) {
  const explicit = String(character.speciesFamily || "").toLowerCase();
  if (Object.hasOwn(V3_SPECIES_FAMILIES, explicit)) return explicit;
  const lineage = String(character.species || character.lineage || character.variant || "human").toLowerCase().replaceAll(" ","-");
  if (lineageFamily[lineage]) return lineageFamily[lineage];
  return String(character.kind || "").toLowerCase().includes("creature") ? "unknown" : "humanoid";
}

const item = (id,name,slot,family,attachment,kind,rig,visual) => Object.freeze({
  id,name,slot,speciesFamily:family,attachment,kind,rig,visual,
  compatibleFamilies:Object.freeze([family])
});

export const V3_SPECIES_EQUIPMENT = Object.freeze([
  item("human-wardens-longblade","Warden's Longblade","weapon","humanoid","hands","sword","biped-humanoid","single-hand steel blade with branch crest"),
  item("human-aetherweave-plate","Aetherweave Plate","armor","humanoid","torso","chest-armor","biped-humanoid","articulated breastplate, pauldrons and fitted greaves"),
  item("human-surveyors-pick","Surveyor's Pick","tool","humanoid","hands","mining-tool","biped-humanoid","two-hand pickaxe with human grip and harness"),
  item("dragon-emberclaw-runes","Emberclaw Runes","weapon","dragon","claws","claw-rune","quadruped-dragon","glowing runic etching across foreclaws; no handheld sword"),
  item("dragon-stormbreath-focus","Stormbreath Focus","weapon","dragon","throat","breath-focus","quadruped-dragon","floating throat-ring amplifying breath attack"),
  item("dragon-elder-scale-mantle","Elder Scale Mantle","armor","dragon","chest","scale-armor","quadruped-dragon","layered chest scales, shoulder ridges and protected belly"),
  item("dragon-tempest-wing-guards","Tempest Wing Guards","armor","dragon","wings","wing-armor","quadruped-dragon","segmented wing-edge guards with full articulation"),
  item("dragon-crown-of-the-first-flame","Crown of the First Flame","armor","dragon","horns","horn-regalia","quadruped-dragon","horn-root circlet fitted around dragon skull"),
  item("dragon-tail-braced-orebreaker","Tail-Braced Orebreaker","tool","dragon","tail","tail-tool","quadruped-dragon","tail-mounted mining head stabilized by tail brace"),
  item("dragon-clawstone-extractor","Clawstone Extractor","tool","dragon","claws","claw-tool","quadruped-dragon","reinforced talon caps for digging and mineral extraction"),
  item("phoenix-sunfeather-lance","Sunfeather Lance","weapon","winged","talons","talon-lance","winged-biped","lightweight lance secured to talon harness"),
  item("phoenix-cinderwing-mail","Cinderwing Mail","armor","winged","wings","feather-armor","winged-biped","layered fireproof feather plates"),
  item("wolf-moonfang-collars","Moonfang Ward","armor","quadruped","neck","neck-guard","quadruped-beast","flexible neck and shoulder barding"),
  item("wolf-runebite-fangs","Runebite Fangs","weapon","quadruped","head","fang-rune","quadruped-beast","enchanted jaw and fang runes"),
  item("serpent-tidecoil-spear","Tidecoil Spear","weapon","serpentine","upper-coil","coil-spear","serpentine-coil","coiled-body mounted thrusting spear"),
  item("serpent-scale-lattice","Scale Lattice","armor","serpentine","upper-coil","scale-armor","serpentine-coil","overlapping flexible armor along upper coils"),
  item("leviathan-abyssal-fins","Abyssal Fin Guards","armor","aquatic","fins","fin-armor","aquatic-finned","flexible reinforced fin guards"),
  item("golem-heartforge-maul","Heartforge Maul","weapon","golem","arms","construct-maul","construct-stone","integrated stone forearm maul"),
  item("golem-rune-vein-plating","Rune-vein Plating","armor","golem","core","core-armor","construct-stone","interlocking plates fitted to stone torso and core"),
  item("insectoid-chitin-lance","Chitin Lance","weapon","insectoid","forelimbs","carapace-lance","insectoid-many-limbs","integrated forelimb blade with segmented joint clearance"),
  item("insectoid-mantis-carapace","Mantis Carapace","armor","insectoid","carapace","chitin-armor","insectoid-many-limbs","overlapping chitin plates preserving abdomen and limb articulation"),
  item("insectoid-mandible-excavator","Mandible Excavator","tool","insectoid","forelimbs","mandible-tool","insectoid-many-limbs","paired digging blades secured to forelimb sockets"),
  item("faerie-star-orbit-focus","Star-orbit Focus","weapon","spirit","focus-orbit","arcane-focus","ethereal-form","orbiting crystal focus; no physical grip"),
  item("faerie-moonveil-aura","Moonveil Mantle","armor","spirit","aura","aura-armor","ethereal-form","woven luminous aura with no rigid human plates")
]);

export function getV3EquipmentForCharacter(character = {}, slot = null) {
  const family = getV3SpeciesFamily(character);
  return V3_SPECIES_EQUIPMENT.filter(entry => entry.speciesFamily === family && (!slot || entry.slot === slot));
}

export function validateV3EquipmentFit({ character = {}, equipmentId = "", expectedSlot = null } = {}) {
  const family = getV3SpeciesFamily(character);
  const entry = V3_SPECIES_EQUIPMENT.find(candidate => candidate.id === String(equipmentId));
  if (!entry) return { ok:false, error:"Unknown species-specific equipment." };
  if (entry.speciesFamily !== family || !entry.compatibleFamilies.includes(family)) {
    return { ok:false, error:"This equipment is not anatomically compatible with the selected character species.", characterFamily:family, equipmentFamily:entry.speciesFamily };
  }
  if (expectedSlot && entry.slot !== expectedSlot) return { ok:false, error:"This equipment belongs in a different equipment slot." };
  const anatomy = V3_SPECIES_FAMILIES[family];
  if (!anatomy.attachments.includes(entry.attachment)) return { ok:false, error:"The equipment attachment does not exist on this character rig." };
  return { ok:true, equipment:entry, speciesFamily:family, rig:anatomy.rig };
}
