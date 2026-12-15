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
  dragon: ["claw-rend","wingbeat-guard","elemental-breath"],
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
export const V3_UNLOCKABLE_MOVE_CATALOG = Object.freeze([
  {id:"counterflow",tree:"combat",cost:2,requires:["guarded-strike"],description:"Counter after a timed guard."},
  {id:"spellweave",tree:"magic",cost:2,requires:["focused-breath"],description:"Weave a second elemental effect into a cast."},
  {id:"field-medic",tree:"survival",cost:2,requires:[],description:"Improve recovery between encounters."},
  {id:"pack-tactics",tree:"leadership",cost:3,requires:[],description:"Coordinate companion follow-up actions."},
  {id:"relic-sense",tree:"exploration",cost:2,requires:[],world:true,description:"Reveal clues to hidden realm sites."},
  {id:"restoration-hand",tree:"realm-restoration",cost:3,requires:[],world:true,description:"Improve the impact of verified restoration work."},
  {id:"settlement-planner",tree:"settlement",cost:2,requires:[],world:true,description:"Unlock additional settlement project choices."},
  {id:"trade-routes",tree:"trade",cost:2,requires:[],world:true,description:"Improve lawful trade-route efficiency."},
  {id:"concordant-aura",tree:"concordance",cost:4,requires:[],world:true,description:"Strengthen cooperative realm contributions."}
]);
export function getV3BaseMoves({speciesFamily="humanoid",lineageMoves=[]}={}) {
  const family=V3_BASE_MOVE_TEMPLATES[speciesFamily] ? speciesFamily : "humanoid";
  return [...V3_BASE_MOVE_TEMPLATES[family],...lineageMoves].filter((v,i,a)=>a.indexOf(v)===i);
}
export function validateV3SkillUnlock({moveId,availablePoints=0,unlockedMoves=[],characterMoves=[]}={}) {
  const move=V3_UNLOCKABLE_MOVE_CATALOG.find(x=>x.id===moveId);
  if(!move)return {ok:false,error:"Unknown skill."};
  const availableMoves=new Set([...characterMoves,...unlockedMoves]);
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
export function buildV3BattleSummary({battleId,startedAt,endedAt,outcome="victory",participants=[],enemies=[],rewards={},companionsEncountered=[],discoveries=[],objectives=[],performance={},unlocks=[],injuries=[],notes=[]}={}) {
  if(!battleId||!Number.isFinite(Number(startedAt))||!Number.isFinite(Number(endedAt))||Number(endedAt)<Number(startedAt))return {ok:false,error:"Battle report timing or identity is invalid."};
  const safeList=(items,max=40)=>Array.isArray(items)?items.slice(0,max).map(x=>typeof x==="string"?x:String(x?.name||x?.id||"Unknown")):[];
  const safeCounts={};
  for(const [key,value] of Object.entries(rewards||{}).slice(0,40)){
    const n=Number(value);
    if(Number.isFinite(n)&&n!==0)safeCounts[String(key).slice(0,60)]=Math.max(-999999,Math.min(999999,Math.trunc(n)));
  }
  return {ok:true,report:{
    battleId:String(battleId).slice(0,120),startedAt:Number(startedAt),endedAt:Number(endedAt),
    durationSeconds:Math.floor((Number(endedAt)-Number(startedAt))/1000),outcome,
    participants:safeList(participants),enemies:safeList(enemies),rewards:safeCounts,
    companionsEncountered:safeList(companionsEncountered),discoveries:safeList(discoveries),
    objectives:safeList(objectives),performance:{rating:String(performance.rating||"unrated"),turns:Math.max(0,Math.floor(Number(performance.turns)||0)),damageDealt:Math.max(0,Math.floor(Number(performance.damageDealt)||0)),damageTaken:Math.max(0,Math.floor(Number(performance.damageTaken)||0)),healing:Math.max(0,Math.floor(Number(performance.healing)||0))},
    unlocks:safeList(unlocks),injuries:safeList(injuries),notes:safeList(notes)
  }};
}
