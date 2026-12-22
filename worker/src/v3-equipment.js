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
  human:"humanoid", hybrid:"humanoid", mage:"humanoid", knight:"humanoid", ranger:"humanoid", scholar:"humanoid", "elven-ranger":"humanoid", "elven-mage":"humanoid", "elven-healer":"humanoid", "human-berserker":"humanoid", "human-bowman":"humanoid", "human-sorcerer":"humanoid",
  dragon:"dragon", "aetherwing-dragon":"dragon", "ember-dragon":"dragon", "frost-dragon":"dragon", "verdant-dragon":"dragon", "storm-dragon":"dragon", wyvern:"dragon", drake:"dragon", "serpent-wyrm":"serpentine",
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

const item = (id,name,slot,family,attachment,kind,rig,visual,lineageId = null) => Object.freeze({
  id,name,slot,speciesFamily:family,lineageId,attachment,kind,rig,visual,
  compatibleFamilies:Object.freeze([family])
});

const V3_BASE_SPECIES_EQUIPMENT = Object.freeze([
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

const V3_LINEAGE_ATTACHMENT = Object.freeze({
  humanoid:{weapon:"hands",armor:"torso",tool:"hands",rig:"biped-humanoid",weaponKind:"lineage-forged-weapon",armorKind:"tailored-armor",toolKind:"field-tool"},
  dragon:{weapon:"claws",armor:"chest",tool:"tail",rig:"quadruped-dragon",weaponKind:"claw-or-breath-weapon",armorKind:"dragon-scale-armor",toolKind:"dragon-mounted-gathering-tool"},
  winged:{weapon:"talons",armor:"wings",tool:"talons",rig:"winged-biped",weaponKind:"talon-mounted-weapon",armorKind:"wing-and-feather-armor",toolKind:"talon-gathering-tool"},
  quadruped:{weapon:"head",armor:"chest",tool:"forelegs",rig:"quadruped-beast",weaponKind:"fang-or-horn-weapon",armorKind:"quadruped-barding",toolKind:"paw-mounted-tool"},
  serpentine:{weapon:"upper-coil",armor:"upper-coil",tool:"lower-coil",rig:"serpentine-coil",weaponKind:"coil-mounted-weapon",armorKind:"flexible-scale-armor",toolKind:"coil-braced-tool"},
  aquatic:{weapon:"fins",armor:"torso",tool:"tail",rig:"aquatic-finned",weaponKind:"fin-or-jaw-weapon",armorKind:"aquatic-armor",toolKind:"aquatic-tail-tool"},
  insectoid:{weapon:"forelimbs",armor:"carapace",tool:"forelimbs",rig:"insectoid-many-limbs",weaponKind:"integrated-chitin-weapon",armorKind:"chitin-armor",toolKind:"limb-mounted-tool"},
  golem:{weapon:"arms",armor:"core",tool:"arms",rig:"construct-stone",weaponKind:"integrated-construct-weapon",armorKind:"core-plating",toolKind:"construct-tool"},
  spirit:{weapon:"focus-orbit",armor:"aura",tool:"focus-orbit",rig:"ethereal-form",weaponKind:"orbiting-spirit-focus",armorKind:"woven-aura-armor",toolKind:"bound-arcane-tool"}
});

export const V3_LINEAGE_KIT_DEFINITIONS = Object.freeze([
  ["human-hybrid","Hybrid","humanoid","concordant edge, adaptive half-plate and multi-purpose field pick"],
  ["human-mage","Mage","humanoid","aether staff, mana-thread mantle and crystal seam extractor"],
  ["human-knight","Knight","humanoid","oathsteel longsword, bastion plate and reinforced mining pick"],
  ["human-ranger","Ranger","humanoid","thornwood bow, pathfinder leathers and folding survey axe"],
  ["human-scholar","Scholar","humanoid","sigil folio focus, archive robes and relic-site spade"],
  ["elven-ranger","Elven Ranger","humanoid","moonleaf recurve bow, living-bark pathfinder leathers and vine-wrapped survey axe"],
  ["elven-mage","Elven Mage","humanoid","starbough spellstaff, silverleaf mana mantle and crystal-root extractor"],
  ["elven-healer","Elven Healer","humanoid","heartroot healing focus, softwoven sanctuary mantle and life-sap gathering staff"],
  ["aetherwing-dragon","Aetherwing Dragon","dragon","starfire claw runes, aether scale mantle and tail-braced sky-ore breaker"],
  ["ember-dragon","Ember Dragon","dragon","magma fang channels, cinder scale carapace and emberclaw extractor"],
  ["frost-dragon","Frost Dragon","dragon","glacier talon blades, rimeguard scales and frost-bore tail tool"],
  ["verdant-dragon","Verdant Dragon","dragon","thornvine claw lattice, living bark-scales and root-splitting tail auger"],
  ["storm-dragon","Storm Dragon","dragon","tempest breath focus, lightning-conductor wing guards and stormglass claw drill"],
  ["phoenix","Celestial Phoenix","winged","sunfeather talon lance, rebirth-feather mantle and dawnlight talon harvester"],
  ["moon-phoenix","Moon Phoenix","winged","crescent plume blades, lunar wing veil and moonshard talon pick"],
  ["griffon","Griffin","winged","griffin beak crest, eagle-wing lamellar and talon-mounted quarry hook"],
  ["hippogriff","Hippogriff","winged","highwind talon glaive, saddle-free feather barding and ridge talon extractor"],
  ["kitsune","Kitsune","quadruped","nine-tail spirit fangs, foxfire neck mantle and tail-guided herb cutter"],
  ["fox","Celestial Fox","quadruped","starlit fang charms, constellation pelt ward and paw-mounted crystal scoop"],
  ["wolf","Shadow Wolf","quadruped","nightfang jaw runes, dusk-mane guard and claw-root ore diggers"],
  ["dire-wolf","Dire Wolf","quadruped","ironbite fang caps, war-wolf shoulder barding and forepaw timber rippers"],
  ["moon-stag","Moon Stag","quadruped","lunar antler crown, moonbark chest barding and hoof-braced earth spade"],
  ["crystal-elk","Crystal Elk","quadruped","prism antler blades, geode hide plating and crystal-root extractor"],
  ["thunder-roc","Thunder Roc","winged","storm talon harpoon, thunder-feather wing guards and sky-iron talon drill"],
  ["basilisk","Basilisk","serpentine","petrifying brow crest, basalt coil lattice and burrow coil excavator"],
  ["wyvern","Wyvern","dragon","razor tail scythe, flight membrane guards and cliff-face tail drill"],
  ["drake","Drake","dragon","stonejaw claw blades, compact drake scale harness and burrow claw pick"],
  ["serpent-wyrm","Serpent Wyrm","serpentine","wyrmcoil arc spear, deepcoil scale weave and spiral trench auger"],
  ["leviathan","Leviathan","aquatic","abyssal jaw lance, pressure-shell fin armor and trench-tail mineral shear"],
  ["siren","Siren","aquatic","resonance fin blades, tide-song gill mantle and coral-harvest sonic focus"],
  ["naga","Naga","serpentine","serpentguard coil spear, naga scale lattice and lower-coil excavation blade"],
  ["faerie","Faerie","spirit","prism orbit focus, moon-mote aura mantle and pixie dustbound relic probe"],
  ["dryad","Dryad","spirit","thornbloom orbiting briar, living bark aura and root-song soil shaper"],
  ["golem","Golem","golem","granite forearm maul, runic heartforge core and stoneheart mining fist"],
  ["stoneborn-giant","Stoneborn Giant","golem","colossus arm ram, titan-core slab armor and mountain-breaker construct drill"],
  ["unicorn","Unicorn","quadruped","radiant horn lance, starhide barding and horn-guided gem extractor"],
  ["pegasus","Pegasus","winged","windborne talon sabre, cloudfeather wing mail and skyroot talon harvester"],
  ["manticore","Manticore","quadruped","venom-tail striker, spined shoulder mantle and tail-stinger ore probe"]
]);

const V3_LINEAGE_EQUIPMENT = V3_LINEAGE_KIT_DEFINITIONS.flatMap(([lineageId,displayName,family,theme]) => {
  const fit = V3_LINEAGE_ATTACHMENT[family];
  const rig = fit.rig;
  return [
    item(lineageId+"-signature-weapon",displayName+" Signature Weapon","weapon",family,fit.weapon,fit.weaponKind,rig,theme+"; weapon form uniquely authored for this lineage",lineageId),
    item(lineageId+"-signature-armor",displayName+" Signature Armor","armor",family,fit.armor,fit.armorKind,rig,theme+"; armor silhouette and articulation uniquely authored for this lineage",lineageId),
    item(lineageId+"-signature-tool",displayName+" Signature Gathering Tool","tool",family,fit.tool,fit.toolKind,rig,theme+"; gathering tool mounting and animation uniquely authored for this lineage",lineageId)
  ];
});

const V3_MASTERWORK_EQUIPMENT = V3_LINEAGE_KIT_DEFINITIONS.flatMap(([lineageId,displayName,family]) => {
  const fit = V3_LINEAGE_ATTACHMENT[family];
  return ["weapon","armor","tool"].map(slot => item(
    lineageId+"-masterwork-"+slot,
    displayName+" Masterwork "+slot[0].toUpperCase()+slot.slice(1),
    slot,
    family,
    fit[slot],
    "lineage-masterwork-"+slot,
    fit.rig,
    "A crafted masterwork "+slot+" with lineage-specific anatomy, attachment geometry and animation clearances.",
    lineageId
  ));
});

export const V3_SPECIES_EQUIPMENT = Object.freeze([...V3_BASE_SPECIES_EQUIPMENT,...V3_LINEAGE_EQUIPMENT,...V3_MASTERWORK_EQUIPMENT]);

export function getV3LineageId(character = {}) {
  const aliases = {
    dragon:"aetherwing-dragon",griffin:"griffon","celestial-phoenix":"phoenix","celestial-fox":"fox","shadow-wolf":"wolf",
    human:"human-hybrid",hybrid:"human-hybrid",mage:"human-mage",knight:"human-knight",ranger:"human-ranger",scholar:"human-scholar",
    "human-berserker":"human-knight","human-bowman":"human-ranger","human-sorcerer":"human-mage",
    "elven-ranger":"elven-ranger","elven-mage":"elven-mage","elven-healer":"elven-healer"
  };
  const known = new Set(V3_LINEAGE_KIT_DEFINITIONS.map(([id])=>id));
  const candidates = [character.archetype,character.species,character.lineage,character.variant].filter(value=>value!=null&&String(value).trim());
  for (const value of candidates) {
    const raw=String(value).toLowerCase().replaceAll(" ","-");
    const mapped=aliases[raw]||raw;
    if (known.has(mapped)) {
      if (["dragon","human"].includes(raw) && candidates.length>1) continue;
      if (["hybrid","mage","knight","ranger","scholar"].includes(raw) && String(character.kind||"").toLowerCase().includes("creature")) continue;
      return mapped;
    }
  }
  return String(character.kind||"").toLowerCase().includes("creature") ? "unlisted-creature" : "human-hybrid";
}

export function getV3LineageSignatureKit(character = {}) {
  const lineageId = getV3LineageId(character);
  return V3_SPECIES_EQUIPMENT.filter(entry => entry.lineageId === lineageId && entry.id.includes("-signature-"));
}

export function getV3EquipmentForCharacter(character = {}, slot = null) {
  const family = getV3SpeciesFamily(character);
  const lineageId = getV3LineageId(character);
  return V3_SPECIES_EQUIPMENT.filter(entry =>
    entry.speciesFamily === family &&
    (!entry.lineageId || entry.lineageId === lineageId) &&
    (!slot || entry.slot === slot)
  );
}

export function validateV3EquipmentFit({ character = {}, equipmentId = "", expectedSlot = null } = {}) {
  const family = getV3SpeciesFamily(character);
  const lineageId = getV3LineageId(character);
  const entry = V3_SPECIES_EQUIPMENT.find(candidate => candidate.id === String(equipmentId));
  if (!entry) return { ok:false, error:"Unknown species-specific equipment." };
  if (entry.speciesFamily !== family || !entry.compatibleFamilies.includes(family) || (entry.lineageId && entry.lineageId !== lineageId)) {
    return { ok:false, error:"This equipment is not anatomically compatible with the selected character lineage.", characterFamily:family, equipmentFamily:entry.speciesFamily, characterLineage:lineageId, equipmentLineage:entry.lineageId };
  }
  if (expectedSlot && entry.slot !== expectedSlot) return { ok:false, error:"This equipment belongs in a different equipment slot." };
  const anatomy = V3_SPECIES_FAMILIES[family];
  if (!anatomy?.attachments.includes(entry.attachment)) return { ok:false, error:"The equipment attachment does not exist on this character rig." };
  return { ok:true, equipment:entry, speciesFamily:family, lineageId, rig:anatomy.rig };
}
