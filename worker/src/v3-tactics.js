// Tactical encounter rules for the Grand Concordance.
// Difficulty changes enemy decisions, coordination and readable counterplay,
// not simple enemy-health inflation.
export const V3_COMBAT_DIFFICULTIES = Object.freeze({
  easy:Object.freeze({name:"Easy",telegraphMultiplier:1.3,coordination:0.55,adaptation:0.35,focusFire:0.45,comboFrequency:0.45,bossPhaseComplexity:1,statMultiplier:1}),
  medium:Object.freeze({name:"Medium",telegraphMultiplier:1,coordination:0.85,adaptation:0.7,focusFire:0.7,comboFrequency:0.75,bossPhaseComplexity:2,statMultiplier:1}),
  hard:Object.freeze({name:"Hard",telegraphMultiplier:0.82,coordination:1.2,adaptation:1,focusFire:0.95,comboFrequency:1,bossPhaseComplexity:3,statMultiplier:1})
});
export const V3_ENEMY_ROLES = Object.freeze({
  bulwark:{purpose:"protect allies and hold space",preferredTargets:["frontline"],counters:["flank","disrupt"]},
  striker:{purpose:"punish openings and finish exposed targets",preferredTargets:["marked","isolated","low-guard"],counters:["guard","control"]},
  flanker:{purpose:"move around guards and threaten the back line",preferredTargets:["support","marksman"],counters:["zone-control","bodyguard"]},
  controller:{purpose:"shape the battlefield with binds, zones and forced movement",preferredTargets:["clustered","channeling"],counters:["mobility","interrupt"]},
  disruptor:{purpose:"interrupt charged skills and break defensive formations",preferredTargets:["channeling","guarded"],counters:["decoy","range"]},
  marksman:{purpose:"pressure distant or predictable targets",preferredTargets:["exposed","slow"],counters:["cover","line-of-sight-break"]},
  support:{purpose:"restore, rally and enable allies",preferredTargets:["ally-under-pressure"],counters:["silence","pressure"]}
});
export const V3_TACTICAL_COMBOS = Object.freeze([
  {id:"pincer",roles:["flanker","striker"],telegraph:"The flanker draws attention while the striker closes the escape route.",counterplay:["protect the back line","break line of sight","force the striker to reposition"]},
  {id:"marked-prey",roles:["controller","striker"],telegraph:"A controller marks a target for a coordinated strike.",counterplay:["cleanse the mark","interrupt the striker","guard the marked ally"]},
  {id:"breach-and-crush",roles:["disruptor","striker"],telegraph:"A disruptor weakens a guard before the striker commits.",counterplay:["evade the follow-up","interrupt the disruptor","switch to an unguarded stance"]},
  {id:"bulwark-rally",roles:["bulwark","support"],telegraph:"The bulwark anchors a formation while support strengthens it.",counterplay:["separate the pair","deny the support action","attack from an alternate angle"]},
  {id:"crossfire",roles:["controller","marksman"],telegraph:"A control zone restricts movement while a marksman lines up a shot.",counterplay:["leave the marked lane","use cover","interrupt the marksman"]},
  {id:"echo-punish",roles:["disruptor","controller"],telegraph:"The pair punishes a player who repeats the same action.",counterplay:["vary the action pattern","bait the interrupt","use a quick recovery action"]}
]);
export function getV3CombatDifficulty(value="medium") {
  const key=String(value||"medium").toLowerCase();
  return V3_COMBAT_DIFFICULTIES[key] ? {key,...V3_COMBAT_DIFFICULTIES[key]} : {key:"medium",...V3_COMBAT_DIFFICULTIES.medium};
}
export function scaleV3EnemyTelegraph(baseWindupMs,difficulty="medium") {
  const base=Math.max(250,Math.floor(Number(baseWindupMs)||0));
  return Math.max(250,Math.round(base*getV3CombatDifficulty(difficulty).telegraphMultiplier));
}
export function evaluateV3TacticalOptions({difficulty="medium",enemyRoles=[],availableCombos=V3_TACTICAL_COMBOS,playerState={}}={}) {
  const profile=getV3CombatDifficulty(difficulty);
  const roles=new Set(enemyRoles);
  const combos=availableCombos.filter(combo=>combo.roles.every(role=>roles.has(role))).map(combo=>({
    ...combo,enabled:profile.comboFrequency>0 && (profile.key!=="easy" || combo.id==="pincer" || combo.id==="bulwark-rally")
  })).filter(combo=>combo.enabled);
  const threats=[];
  if(playerState.marked)threats.push({threat:"marked-target",response:"guard, cleanse or interrupt the follow-up"});
  if(playerState.repeatingSameMove)threats.push({threat:"predictable-pattern",response:"vary attacks, movement and defensive actions"});
  if(playerState.isolated)threats.push({threat:"isolated-character",response:"reform near allies or use a displacement tool"});
  if(playerState.channeling)threats.push({threat:"interruption-risk",response:"finish quickly, feint or protect the channel"});
  return {difficulty:profile.key,coordination:profile.coordination,adaptation:profile.adaptation,focusFire:profile.focusFire,combos,threats};
}
export function buildV3EncounterBrief({difficulty="medium",enemyName="Unknown enemy",enemyRoles=[],objective="Defeat the opposing force",battlefieldHazards=[],reinforcements=[]}={}) {
  const profile=getV3CombatDifficulty(difficulty);
  return {difficulty:profile.key,enemyName:String(enemyName).slice(0,100),objective:String(objective).slice(0,180),
    enemyRoles:[...new Set((Array.isArray(enemyRoles)?enemyRoles:[]).filter(role=>V3_ENEMY_ROLES[role]))],
    battlefieldHazards:Array.isArray(battlefieldHazards)?battlefieldHazards.slice(0,8):[],
    reinforcements:Array.isArray(reinforcements)?reinforcements.slice(0,5):[],
    tacticalWarnings:profile.key==="hard"?["Enemies coordinate role-based combos.","Bosses can change patterns as the battle progresses.","Repeated tactics are more likely to be countered."]:profile.key==="easy"?["Enemy wind-ups are longer.","Enemy coordination is less frequent."]:["Enemies coordinate when roles complement one another.","Watch telegraphs and protect exposed allies."],
    statMultiplier:profile.statMultiplier};
}

export function selectV3EnemyTarget({role="striker",enemy={x:0,y:0},players=[],now=Date.now()}={}){
 const candidates=(Array.isArray(players)?players:[]).filter(player=>player&&player.playerId&&!player.downed);
 if(!candidates.length)return null;
 const distance=player=>Math.hypot(Number(player.x||0)-Number(enemy.x||0),Number(player.y||0)-Number(enemy.y||0));
 const isolation=player=>candidates.length<2?0:Math.min(...candidates.filter(other=>other.playerId!==player.playerId).map(other=>Math.hypot(Number(player.x||0)-Number(other.x||0),Number(player.y||0)-Number(other.y||0))));
 const cluster=player=>candidates.filter(other=>other.playerId!==player.playerId&&Math.hypot(Number(player.x||0)-Number(other.x||0),Number(player.y||0)-Number(other.y||0))<=.14).length;
 const score=player=>{
  const d=distance(player),hpRatio=Math.max(0,Number(player.hp??100))/Math.max(1,Number(player.maxHp??100));
  if(role==="striker")return (1-hpRatio)*100-d;
  if(role==="flanker")return isolation(player)*100-d;
  if(role==="disruptor")return (Number(player.guardUntil||0)>now?100:0)-d;
  if(role==="marksman")return d*100;
  if(role==="controller")return cluster(player)*100-d;
  return -d;
 };
 return [...candidates].sort((a,b)=>score(b)-score(a))[0].playerId;
}
export function selectV3SupportHealTarget({enemy,allies=[],range=.13}={}){
 return (Array.isArray(allies)?allies:[])
  .filter(ally=>ally&&ally.id!==enemy?.id&&!ally.defeated&&Number(ally.hp)<Number(ally.maxHp)&&Math.hypot(Number(ally.x||0)-Number(enemy?.x||0),Number(ally.y||0)-Number(enemy?.y||0))<=range)
  .sort((a,b)=>(Number(a.hp)/Math.max(1,Number(a.maxHp)))-(Number(b.hp)/Math.max(1,Number(b.maxHp))))[0]||null;
}


export function buildV3EnemyComboTelegraph({combo,target,enemy,difficulty="medium",now=Date.now()}={}){
 if(!combo?.id||!target?.playerId)return null;
 const profile=getV3CombatDifficulty(difficulty);
 const damage=profile.key==="hard"?18:profile.key==="easy"?10:14;
 return {id:String(combo.id)+":"+String(now)+":"+String(target.playerId),comboId:String(combo.id),targetPlayerId:String(target.playerId),enemyId:String(enemy?.id||""),x:Number(target.x)||0,y:Number(target.y)||0,radius:0.085,damage,impactAt:Number(now)+scaleV3EnemyTelegraph(2600,profile.key),warning:String(combo.telegraph||"Enemy combo incoming."),counterplay:Array.isArray(combo.counterplay)?combo.counterplay.slice(0,4):[]};
}
export function resolveV3EnemyComboStrike({telegraph,player,now=Date.now(),typeMultiplier=1}={}){
 if(!telegraph||!player)return {ok:false,error:"Combo telegraph and target player are required."};
 if(Number(now)<Number(telegraph.impactAt))return {ok:false,pending:true,error:"The enemy combo has not reached impact time."};
 const distance=Math.hypot((Number(player.x)||0)-Number(telegraph.x||0),(Number(player.y)||0)-Number(telegraph.y||0));
 const escaped=distance>Math.max(0.01,Number(telegraph.radius)||0.085);
 const evaded=Number(player.evadeUntil||0)>Number(now);
 const guarded=Number(player.guardUntil||0)>Number(now);
 const damage=escaped||evaded?0:Math.max(1,Math.round(Math.max(1,Number(telegraph.damage)||1)*Math.max(0.64,Math.min(1.56,Number(typeMultiplier)||1))*(guarded?0.45:1)));
 return {ok:true,damage,escaped,evaded,guarded,distance};
}
