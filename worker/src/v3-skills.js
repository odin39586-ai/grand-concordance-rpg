// Version 3 personal, lineage and world progression rules.
// Skill points are granted by meaningful, server-verified milestones rather than repeatable combat farming.
export const V3_SKILL_TREES = Object.freeze({
  personal: Object.freeze(["combat","survival","magic","craft","leadership"]),
  world: Object.freeze(["exploration","realm-restoration","settlement","trade","concordance"])
});
export const V3_SKILL_POINT_REWARDS = Object.freeze({
  academyMilestone: 1, firstQuestClear: 1, chapterFinale: 2, realmDiscovery: 1,
  hiddenSiteSolved: 1, namedBossFirstClear: 2, professionMilestone: 1,
  settlementMilestone: 1, realmRestorationMilestone: 2, companionBondMilestone: 1
});
export const V3_REPEATABLE_REWARD_POLICY = Object.freeze({
  firstClearPaysFull: true, repeatClearSkillPoints: 0,
  repeatClearStillPays: ["mastery-xp","crafting-materials-with-diminishing-returns","practice-progress"],
  variedActivityBonus: true, dailyHardLock: false
});
export const V3_BASE_MOVE_TEMPLATES = Object.freeze({
  humanoid: ["guarded-strike","evasive-step","focused-breath"],
  dragon: ["claw-rend","wingbeat-guard","resonant-breath"],
  winged: ["talon-dive","feather-ward","aerial-surge"],
  quadruped: ["fang-lunge","pack-guard","scent-trail"],
  serpentine: ["coil-sweep","scale-guard","venom-or-element-spit"],
  insectoid: ["mandible-jab","carapace-guard","burrow-lunge"],
  aquatic: ["current-shear","fin-ward","undertow-pulse"],
  golem: ["stonefist-crush","rune-shell","seismic-pulse"],
  spirit: ["phase-touch","veil-step","soul-lantern"],
  colossal: ["ground-quake","stonehide-guard","heavy-charge"],
  spectral: ["phase-touch","veil-step","soul-lantern"]
});
const lineageSkillRows = [
 ["human-hybrid",["adaptive-arc","dualsigil-guard"],"hybrid-prismatic-counter","Turn a guarded stance into a shifting two-element counter."],
 ["human-mage",["aether-lattice","mana-thread"],"mage-astral-convergence","Bind two spell patterns into one precise arcane cast."],
 ["human-knight",["oathwall-stance","valor-cleave"],"knight-unbroken-oath","Convert a perfectly timed guard into a disciplined riposte."],
 ["human-ranger",["farstride-shot","windmark-trail"],"ranger-horizon-piercer","Release a long-range shot guided by a marked wind path."],
 ["human-scholar",["rune-index","memory-sigil"],"scholar-living-archive","Recall a studied weakness and expose an enemy opening."],
 ["elven-ranger",["moonleaf-arrow","sylvan-trail"],"elven-ranger-moonlit-volley","Release a swift moonlit volley that marks a distant target and reveals its path."],
 ["elven-mage",["starbough-channel","silverleaf-sigil"],"elven-mage-astral-bloom","Shape a starbough spell into a radiant bloom that exposes enemy weaknesses."],
 ["elven-healer",["heartroot-mend","sanctuary-pollen"],"elven-healer-grove-of-renewal","Call a living grove that restores allies and steadies their resolve."],
 ["aetherwing-dragon",["starcrest-breath","aetherwing-spiral"],"aetherwing-celestial-tempest","Unleash a spiralling starfire breath along the dragon's flight path."],
 ["ember-dragon",["cinderheart-roar","magma-claw"],"ember-dragon-caldera-burst","Release a focused volcanic eruption through the dragon's foreclaws."],
 ["frost-dragon",["rimefang-exhale","glacier-scale"],"frost-dragon-whiteout","Create a blinding frost gale that slows advancing enemies."],
 ["verdant-dragon",["worldroot-breath","thornwing-sweep"],"verdant-dragon-rootbind","Raise living roots to bind and disrupt a marked enemy."],
 ["storm-dragon",["thundercrest-dive","ion-breath"],"storm-dragon-tempest-circuit","Chain lightning between enemies struck by the storm breath."],
 ["phoenix",["dawnrebirth-flare","sunfeather-ward"],"phoenix-solar-rekindling","Restore a portion of allied vitality with a radiant rebirth flare."],
 ["moon-phoenix",["lunar-ember-drift","crescent-plume"],"moon-phoenix-eclipse-wing","Fold into moonlight and return with a sweeping crescent strike."],
 ["griffon",["royal-talon-pounce","highwind-guard"],"griffon-crownfall-dive","Dive from above with a talon strike that breaks enemy guard."],
 ["hippogriff",["ridgewind-charge","skyhoof-feint"],"hippogriff-gale-run","Dash through a formation and leave a protective wind wake."],
 ["kitsune",["ninefold-foxfire","mirage-step"],"kitsune-ninefold-mirage","Create a foxfire double that draws enemy attention."],
 ["fox",["starlit-pawstep","astral-fang"],"fox-starpath-crossing","Trace a constellation path that reveals nearby hidden clues."],
 ["wolf",["duskpack-howl","umbra-pounce"],"wolf-nightfall-coordination","Mark a target for a coordinated companion follow-up."],
 ["dire-wolf",["direfang-rend","alpha-breaker-howl"],"dire-wolf-alpha-onslaught","Lead a powerful pack assault against a weakened foe."],
 ["moon-stag",["silverhoof-leap","moonantler-ward"],"moon-stag-lunar-sanctuary","Create a restorative moonlit ward around nearby allies."],
 ["crystal-elk",["prism-antler-resonance","geode-charge"],"crystal-elk-shardstorm","Send a controlled fan of resonant crystal shards forward."],
 ["thunder-roc",["thunderpinion-dive","stormtalon-grip"],"thunder-roc-skybreaker","Strike from the clouds with a thunderous talon impact."],
 ["basilisk",["stonegaze-pulse","venom-coil"],"basilisk-petrifying-gaze","Build a brief petrifying pressure against a telegraphed foe."],
 ["wyvern",["razortail-sweep","cliffwind-swoop"],"wyvern-tail-tempest","Whip the tail through a wide arc while maintaining flight."],
 ["drake",["stonejaw-crush","burrowfire-burst"],"drake-earthshatter","Drive a compact shockwave into the ground beneath an enemy."],
 ["serpent-wyrm",["worldcoil-bind","echo-scale"],"serpent-wyrm-ancient-coil","Wrap a target in resonant coils and interrupt its next action."],
 ["leviathan",["abyssal-current","tidal-maw"],"leviathan-maelstrom-call","Summon a controlled current that pulls enemies out of formation."],
 ["siren",["tide-songbind","gillglass-ward"],"siren-chorus-of-depths","Weave a resonant song that steadies allies and disrupts foes."],
 ["naga",["serpentguard-coil","venom-trident"],"naga-tempest-thrust","Drive a coil-braced thrust through a guarded target."],
 ["faerie",["glimmerstep","star-mote-lantern"],"faerie-starfall-weave","Scatter guiding motes that reveal hidden paths and weak points."],
 ["dryad",["rootwhisper","barkskin-bloom"],"dryad-ancient-grove","Raise a living grove that protects allies and slows foes."],
 ["golem",["runic-core-pulse","granite-fist"],"golem-mountain-heart","Release stored core energy through a heavy stone strike."],
 ["stoneborn-giant",["titan-stomp","basalt-guard"],"stoneborn-worldbreaker","Deliver a deliberate ground shock that destabilizes enemy lines."],
 ["unicorn",["radiant-horn","gracebound-charge"],"unicorn-purifying-light","Focus a cleansing beam through the unicorn's natural horn."],
 ["pegasus",["cloudwing-guard","skyward-gallop"],"pegasus-heavenward-flight","Carry an ally through a swift aerial repositioning manoeuvre."],
 ["manticore",["venom-tail-flick","spineburst-pounce"],"manticore-venom-crown","Mark a foe with a venomous tail strike and retreat beyond reach."]
];
export const V3_LINEAGE_SKILL_KITS = Object.freeze(Object.fromEntries(lineageSkillRows.map(([id,moves,skillId,description])=>[id,Object.freeze({moves:Object.freeze(moves),skill:Object.freeze({id:skillId,description})})])));

export const V3_UNLOCKABLE_MOVE_CATALOG = Object.freeze([
  {id:"counterflow",tree:"combat",cost:2,requires:["guarded-strike"],description:"Counter after a timed guard."},
  {id:"spellweave",tree:"magic",cost:2,requires:["focused-breath"],description:"Weave a second resonant effect into a cast."},
  {id:"field-medic",tree:"survival",cost:2,requires:[],description:"Improve recovery between encounters."},
  {id:"pack-tactics",tree:"leadership",cost:3,requires:[],description:"Coordinate companion follow-up actions."},
  {id:"relic-sense",tree:"exploration",cost:2,requires:[],world:true,description:"Reveal clues to hidden realm sites."},
  {id:"restoration-hand",tree:"realm-restoration",cost:3,requires:[],world:true,description:"Improve the impact of verified restoration work."},
  {id:"settlement-planner",tree:"settlement",cost:2,requires:[],world:true,description:"Unlock additional settlement project choices."},
  {id:"trade-routes",tree:"trade",cost:2,requires:[],world:true,description:"Improve lawful trade-route efficiency."},
  {id:"concordant-aura",tree:"concordance",cost:4,requires:[],world:true,description:"Strengthen cooperative realm contributions."},
  ...Object.entries(V3_LINEAGE_SKILL_KITS).map(([lineage,kit])=>({id:kit.skill.id,tree:"lineage",cost:3,requires:[kit.moves[0]],description:kit.skill.description,lineage}))
]);
export function getV3BaseMoves({speciesFamily="humanoid",lineage="human-hybrid",lineageMoves=[]}={}) {
  const family=V3_BASE_MOVE_TEMPLATES[speciesFamily] ? speciesFamily : "humanoid";
  const key=String(lineage||"human-hybrid").toLowerCase().replaceAll(" ","-");
  const unique=V3_LINEAGE_SKILL_KITS[key]?.moves||[];
  return [...V3_BASE_MOVE_TEMPLATES[family],...unique,...lineageMoves].filter((v,i,a)=>a.indexOf(v)===i);
}
export function validateV3SkillUnlock({moveId,availablePoints=0,unlockedMoves=[],characterMoves=[],lineage="human-hybrid"}={}) {
  const move=V3_UNLOCKABLE_MOVE_CATALOG.find(x=>x.id===moveId);
  if(!move)return {ok:false,error:"Unknown skill."};
  const availableMoves=new Set([...characterMoves,...unlockedMoves]);
  const lineageId=String(lineage||"human-hybrid").toLowerCase().replaceAll(" ","-");
  if(move.lineage&&move.lineage!==lineageId)return {ok:false,error:"This technique belongs to a different character lineage."};
  if(move.requires.some(id=>!availableMoves.has(id)))return {ok:false,error:"Required move has not been unlocked."};
  if(unlockedMoves.includes(moveId))return {ok:false,error:"This skill is already unlocked."};
  if(Math.max(0,Math.floor(Number(availablePoints)||0))<move.cost)return {ok:false,error:"Not enough skill points.",cost:move.cost};
  return {ok:true,moveId:move.id,cost:move.cost,tree:move.tree,world:Boolean(move.world)};
}
export function validateV3SkillPointAward({source,sourceId,alreadyClaimed=false,activityVariety=0}={}) {
  const amount=V3_SKILL_POINT_REWARDS[source];
  if(!amount)return {ok:false,error:"This activity is not an approved skill-point milestone."};
  if(!sourceId||String(sourceId).length>120)return {ok:false,error:"A verified milestone reference is required."};
  if(alreadyClaimed)return {ok:false,error:"This milestone has already awarded its skill points."};
  const bonus=Math.max(0,Math.min(1,Math.floor(Number(activityVariety)||0)));
  return {ok:true,amount:amount+bonus,source,sourceId:String(sourceId)};
}
export function buildV3BattleSummary({battleId,startedAt,endedAt,outcome="victory",participants=[],enemies=[],rewards={},companionsEncountered=[],discoveries=[],objectives=[],performance={},movement=[],combatTelemetry=[],unlocks=[],injuries=[],notes=[]}={}) {
  if(!battleId||!Number.isFinite(Number(startedAt))||!Number.isFinite(Number(endedAt))||Number(endedAt)<Number(startedAt))return {ok:false,error:"Battle report timing or identity is invalid."};
  const safeList=(items,max=40)=>Array.isArray(items)?items.slice(0,max).map(x=>typeof x==="string"?x:String(x?.name||x?.id||"Unknown")):[];
  const safeMovement=Array.isArray(movement)?movement.filter(item=>item&&typeof item==="object").slice(0,8).map(item=>({playerId:String(item?.playerId||"").slice(0,96),steps:Math.max(0,Math.min(1000000,Math.floor(Number(item?.steps)||0))),distance:Math.max(0,Math.min(1000000,Number(item?.distance)||0)),sprintSeconds:Math.max(0,Math.min(86400,Number(item?.sprintSeconds)||0)),movingSeconds:Math.max(0,Math.min(86400,Number(item?.movingSeconds)||0))})):[];
  const allowedCombatEvents=new Set(["party-attack","party-ability","party-guard","party-evade-ready","party-rally","party-heal","party-revive","party-cleanse","party-joined","enemy-hit","party-evade","enemy-telegraph","enemy-support"]);
  const safeCombatTelemetry=Array.isArray(combatTelemetry)?combatTelemetry.filter(event=>event&&allowedCombatEvents.has(String(event.type))).slice(-80).map(event=>({type:String(event.type),round:Math.max(0,Math.min(10000,Math.floor(Number(event.round)||0))),actorId:String(event.actorId||"").slice(0,96),targetId:String(event.targetId||"").slice(0,96),amount:Math.max(0,Math.min(9999,Math.floor(Number(event.amount)||0))),text:String(event.text||"").replace(/[<>\\u0000-\\u001f]/g,"").slice(0,240)})):[];
  const derivedDamageDealt=safeCombatTelemetry.filter(event=>event.type==="party-attack"||event.type==="party-ability").reduce((sum,event)=>sum+event.amount,0);
  const derivedDamageTaken=safeCombatTelemetry.filter(event=>event.type==="enemy-hit").reduce((sum,event)=>sum+event.amount,0);
  const derivedHealing=safeCombatTelemetry.filter(event=>event.type==="party-heal"||event.type==="party-revive").reduce((sum,event)=>sum+event.amount,0);
  const safeCounts={};
  for(const [key,value] of Object.entries(rewards||{}).slice(0,40)){
    const n=Number(value);
    if(Number.isFinite(n)&&n!==0)safeCounts[String(key).slice(0,60)]=Math.max(-999999,Math.min(999999,Math.trunc(n)));
  }
  return {ok:true,report:{
    battleId:String(battleId).slice(0,120),startedAt:Number(startedAt),endedAt:Number(endedAt),
    durationSeconds:Math.floor((Number(endedAt)-Number(startedAt))/1000),outcome,
    participants:safeList(participants),enemies:safeList(enemies),rewards:safeCounts,
    companionsEncountered:safeList(companionsEncountered),discoveries:safeList(discoveries),movement:safeMovement,
    objectives:safeList(objectives),performance:{rating:String(performance.rating||"unrated"),turns:Math.max(0,Math.floor(Number(performance.turns)||safeCombatTelemetry.filter(event=>event.type.startsWith("party-")).length)),damageDealt:Math.max(0,Math.floor(Number(performance.damageDealt)||derivedDamageDealt)),damageTaken:Math.max(0,Math.floor(Number(performance.damageTaken)||derivedDamageTaken)),healing:Math.max(0,Math.floor(Number(performance.healing)||derivedHealing))},combatTelemetry:safeCombatTelemetry,
    unlocks:safeList(unlocks),injuries:safeList(injuries),notes:safeList(notes)
  }};
}
