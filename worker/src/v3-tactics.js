// Tactical encounter rules for the Grand Concordance.
// Difficulty changes enemy decisions, coordination and readable counterplay,
// not simple enemy-health inflation.
export const V3_COMBAT_DIFFICULTIES = Object.freeze({
  easy:Object.freeze({name:"Easy",telegraphMultiplier:1.3,coordination:0.55,adaptation:0.35,focusFire:0.45,comboFrequency:0.45,bossPhaseComplexity:1,statMultiplier:1}),
  medium:Object.freeze({name:"Medium",telegraphMultiplier:1,coordination:0.85,adaptation:0.7,focusFire:0.7,comboFrequency:0.75,bossPhaseComplexity:2,statMultiplier:1}),
  hard:Object.freeze({name:"Hard",telegraphMultiplier:0.82,coordination:1.2,adaptation:1,focusFire:0.95,comboFrequency:1,bossPhaseComplexity:3,statMultiplier:1}),
  endgame:Object.freeze({name:"Endgame",telegraphMultiplier:0.7,coordination:1.4,adaptation:1.25,focusFire:1.2,comboFrequency:1.25,bossPhaseComplexity:4,statMultiplier:1.35})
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


export function buildV3EnemyComboTelegraph({combo,target,enemy,partner,difficulty="medium",now=Date.now()}={}) {
 if(!combo?.id||!target?.playerId)return null;
 const profile=getV3CombatDifficulty(difficulty);
 const damage=profile.key==="hard"?18:profile.key==="easy"?10:14;
 return {id:String(combo.id)+":"+String(now)+":"+String(target.playerId),comboId:String(combo.id),targetPlayerId:String(target.playerId),enemyId:String(enemy?.id||""),partnerEnemyId:String(partner?.id||""),partnerRole:String(partner?.role||combo.roles?.[1]||""),x:Number(target.x)||0,y:Number(target.y)||0,radius:0.085,damage,impactAt:Number(now)+scaleV3EnemyTelegraph(2600,profile.key),warning:String(combo.telegraph||"Enemy combo incoming."),counterplay:Array.isArray(combo.counterplay)?combo.counterplay.slice(0,4):[]};
}
export function resolveV3EnemyComboStrike({telegraph,player,now=Date.now(),typeMultiplier=1}={}) {
 if(!telegraph||!player)return {ok:false,error:"Combo telegraph and target player are required."};
 if(Number(now)<Number(telegraph.impactAt))return {ok:false,pending:true,error:"The enemy combo has not reached impact time."};
 const distance=Math.hypot((Number(player.x)||0)-(Number(telegraph.x)||0),(Number(player.y)||0)-(Number(telegraph.y)||0));
 const escaped=distance>Math.max(0.01,Number(telegraph.radius)||0.085);
 const evaded=Number(player.evadeUntil||0)>Number(now);
 const guarded=Number(player.guardUntil||0)>Number(now);
 const damage=escaped||evaded?0:Math.max(1,Math.round(Math.max(1,Number(telegraph.damage)||1)*Math.max(0.64,Math.min(1.56,Number(typeMultiplier)||1))*(guarded?0.45:1)));
 return {ok:true,damage,escaped,evaded,guarded,distance};
}

export function resolveV3TeamComboStrike({telegraph,player,leadEnemy,partnerEnemy,now=Date.now(),typeMultiplier=1}={}) {
 const strike=resolveV3EnemyComboStrike({telegraph,player,now,typeMultiplier});
 if(!strike.ok||strike.pending||strike.damage===0)return {...strike,coordinated:false,disrupted:false};
 // Preserve older in-progress room snapshots that predate partner tracking.
 if(!telegraph?.partnerEnemyId)return {...strike,coordinated:false,disrupted:false};
 if(!leadEnemy||leadEnemy.defeated||!partnerEnemy||partnerEnemy.defeated)
  return {...strike,damage:0,coordinated:false,disrupted:true};
 // Two surviving roles apply a modest coordination bonus, not a stat/health boost.
 return {...strike,damage:Math.round(strike.damage*1.15),coordinated:true,disrupted:false};
}



const V3_BOSS_PHASES=Object.freeze({
 aether:{name:"The Resonant Warden",phases:[
  {id:"resonance-awakening",label:"Resonance Awakening",moves:[{id:"lattice-pulse",name:"Lattice Pulse",shape:"radial-pulse",windupMs:2600,cooldownMs:3200,damage:15,range:1.1,mechanic:"A measured ring expands from the guardian.",counterplay:["leave the marked ring","guard if caught"]},{id:"harmonic-sweep",name:"Harmonic Sweep",shape:"sweeping-arc",windupMs:2300,cooldownMs:3000,damage:14,range:1.15,mechanic:"A broad arc crosses the front of the arena.",counterplay:["move behind the guardian","evade through the sweep"]}]},
  {id:"echo-lattice",label:"Echo Lattice",moves:[{id:"echo-pair",name:"Echo Pair",shape:"targeted-strike",windupMs:1900,cooldownMs:2600,damage:18,range:1.1,mechanic:"A second strike repeats the first target point.",counterplay:["move after the first warning","do not return to the marked point"]},{id:"split-horizon",name:"Split Horizon",shape:"sweeping-arc",windupMs:1800,cooldownMs:2500,damage:18,range:1.3,mechanic:"Two overlapping arcs close the center lane.",counterplay:["move to the outer edge","guard the second arc"]}]},
  {id:"concordance-collapse",label:"Concordance Collapse",moves:[{id:"lattice-collapse",name:"Lattice Collapse",shape:"radial-pulse",windupMs:1450,cooldownMs:2200,damage:22,range:1.4,mechanic:"A fast inner and outer pulse collapse together.",counterplay:["evade beyond the outer ring","time a guard for the inner pulse"]},{id:"final-chord",name:"Final Chord",shape:"targeted-strike",windupMs:1350,cooldownMs:2100,damage:24,range:1.2,mechanic:"A focused strike punishes stationary targets.",counterplay:["keep moving","guard at impact"]}]}
 ]},
 verdant:{name:"The Rootwarden",phases:[
  {id:"rootbound-watch",label:"Rootbound Watch",moves:[{id:"root-snare",name:"Root Snare",shape:"targeted-strike",windupMs:2700,cooldownMs:3400,damage:13,range:1,mechanic:"A root circle marks a player position.",counterplay:["leave the marked patch","evade before impact"]},{id:"thorn-fan",name:"Thorn Fan",shape:"sweeping-arc",windupMs:2400,cooldownMs:3100,damage:15,range:1.2,mechanic:"A fan of thorned branches sweeps the arena.",counterplay:["move behind the guardian","guard the edge of the fan"]}]},
  {id:"canopy-ward",label:"Canopy Ward",moves:[{id:"canopy-shelter",name:"Canopy Shelter",shape:"radial-pulse",windupMs:2100,cooldownMs:2900,damage:16,range:1.1,mechanic:"The guardian shields nearby patrols before a pulse.",counterplay:["interrupt the support line","clear nearby patrols"]},{id:"wild-bloom",name:"Wild Bloom",shape:"radial-pulse",windupMs:1850,cooldownMs:2600,damage:19,range:1.35,mechanic:"Several growth rings overlap around the guardian.",counterplay:["move between the rings","guard the final pulse"]}]},
  {id:"ancient-grove",label:"Ancient Grove",moves:[{id:"root-crush",name:"Ancient Root Crush",shape:"targeted-strike",windupMs:1500,cooldownMs:2200,damage:23,range:1.3,mechanic:"A heavy root strike follows the last marked location.",counterplay:["change direction after the warning","evade the impact"]},{id:"living-grove",name:"Living Grove",shape:"sweeping-arc",windupMs:1350,cooldownMs:2100,damage:24,range:1.5,mechanic:"A wide living barrier sweeps across the arena.",counterplay:["cross behind the guardian","guard if boxed in"]}]}
 ]},
 pyra:{name:"The Cinder Sovereign",phases:[
  {id:"cinder-court",label:"Cinder Court",moves:[{id:"cinder-arc",name:"Cinder Arc",shape:"sweeping-arc",windupMs:2500,cooldownMs:3200,damage:15,range:1.2,mechanic:"A crescent of burning debris crosses the field.",counterplay:["step outside the arc","evade through the gap"]},{id:"furnace-burst",name:"Furnace Burst",shape:"radial-pulse",windupMs:2300,cooldownMs:3000,damage:16,range:1.1,mechanic:"A pressure burst expands from the furnace core.",counterplay:["retreat beyond the ring","guard at impact"]}]},
  {id:"forge-surge",label:"Forge Surge",moves:[{id:"forge-line",name:"Forge Line",shape:"targeted-strike",windupMs:1900,cooldownMs:2600,damage:19,range:1.2,mechanic:"A narrow molten line tracks the last target position.",counterplay:["move laterally","avoid the line"]},{id:"anvil-rain",name:"Anvil Rain",shape:"radial-pulse",windupMs:1750,cooldownMs:2500,damage:20,range:1.35,mechanic:"Heavy impacts land in expanding rings.",counterplay:["move between impact zones","guard the last impact"]}]},
  {id:"crownfire-descent",label:"Crownfire Descent",moves:[{id:"crownfire-drop",name:"Crownfire Descent",shape:"targeted-strike",windupMs:1400,cooldownMs:2100,damage:25,range:1.4,mechanic:"A focused overhead strike marks the target's position.",counterplay:["evade before the mark closes","keep distance"]},{id:"final-anvil",name:"Final Anvil",shape:"radial-pulse",windupMs:1300,cooldownMs:2000,damage:26,range:1.5,mechanic:"A rapid final shockwave fills the inner arena.",counterplay:["leave the inner ring","guard the outer pulse"]}]}
 ]},
 tide:{name:"The Abyssal Leviathan",phases:[
  {id:"undertow-watch",label:"Undertow Watch",moves:[{id:"undertow-pull",name:"Undertow Pull",shape:"targeted-strike",windupMs:2600,cooldownMs:3300,damage:14,range:1.1,mechanic:"A current pulls the marked target toward the center.",counterplay:["move across the current","evade before the pull resolves"]},{id:"pressure-ring",name:"Pressure Ring",shape:"radial-pulse",windupMs:2300,cooldownMs:3000,damage:15,range:1.2,mechanic:"A deep pressure ring expands from the guardian.",counterplay:["leave the marked ring","guard if trapped"]}]},
  {id:"tidal-wall",label:"Tidal Wall",moves:[{id:"tidal-wall",name:"Tidal Wall",shape:"sweeping-arc",windupMs:1850,cooldownMs:2700,damage:19,range:1.4,mechanic:"A broad wall sweeps across the arena.",counterplay:["move behind the wave front","evade through the wake"]},{id:"abyssal-current",name:"Abyssal Current",shape:"targeted-strike",windupMs:1750,cooldownMs:2500,damage:20,range:1.2,mechanic:"A focused current follows the last target point.",counterplay:["change direction","guard the impact"]}]},
  {id:"leviathan-breach",label:"Leviathan Breach",moves:[{id:"deepwater-crush",name:"Deepwater Crush",shape:"radial-pulse",windupMs:1450,cooldownMs:2150,damage:24,range:1.5,mechanic:"A crushing pressure wave expands in two stages.",counterplay:["evade the outer ring","guard the second stage"]},{id:"leviathan-breach",name:"Leviathan Breach",shape:"sweeping-arc",windupMs:1350,cooldownMs:2050,damage:26,range:1.55,mechanic:"The guardian surges across the full arena lane.",counterplay:["move to the far edge","evade across its path"]}]}
 ]},
 sky:{name:"The Storm Matriarch",phases:[
  {id:"crosswind-watch",label:"Crosswind Watch",moves:[{id:"crosswind-lance",name:"Crosswind Lance",shape:"targeted-strike",windupMs:2500,cooldownMs:3200,damage:14,range:1.1,mechanic:"A narrow wind lane targets the last position.",counterplay:["move laterally","leave the lane"]},{id:"spiral-gale",name:"Spiral Gale",shape:"radial-pulse",windupMs:2300,cooldownMs:3000,damage:15,range:1.2,mechanic:"A spiral pressure ring expands outward.",counterplay:["move to the clear gap","guard the final gust"]}]},
  {id:"storm-choir",label:"Storm Choir",moves:[{id:"falling-squall",name:"Falling Squall",shape:"targeted-strike",windupMs:1900,cooldownMs:2600,damage:19,range:1.2,mechanic:"Several wind strikes repeat along the target's path.",counterplay:["change direction between strikes","evade the last one"]},{id:"storm-choir",name:"Storm Choir",shape:"sweeping-arc",windupMs:1750,cooldownMs:2500,damage:20,range:1.4,mechanic:"Crossing air currents close the central lanes.",counterplay:["use the outer lane","guard if surrounded"]}]},
  {id:"skyfall-vortex",label:"Skyfall Vortex",moves:[{id:"skyfall-vortex",name:"Skyfall Vortex",shape:"radial-pulse",windupMs:1400,cooldownMs:2100,damage:24,range:1.5,mechanic:"A fast vortex pulls danger into the center.",counterplay:["escape the center ring","guard the final pull"]},{id:"final-updraft",name:"Final Updraft",shape:"sweeping-arc",windupMs:1300,cooldownMs:2000,damage:25,range:1.55,mechanic:"A rising gust sweeps the full front line.",counterplay:["move behind the guardian","evade through the opening"]}]}
 ]},
 umbra:{name:"The Veil Stalker",phases:[
  {id:"veil-hunt",label:"Veil Hunt",moves:[{id:"veil-cut",name:"Veil Cut",shape:"sweeping-arc",windupMs:2500,cooldownMs:3200,damage:15,range:1.1,mechanic:"A concealed arc reveals itself just before impact.",counterplay:["watch the final marker","guard or evade"]},{id:"shadow-mark",name:"Shadow Mark",shape:"targeted-strike",windupMs:2300,cooldownMs:3000,damage:15,range:1.2,mechanic:"A mark follows the target's last position.",counterplay:["move after the mark appears","leave its zone"]}]},
  {id:"mirror-ambush",label:"Mirror Ambush",moves:[{id:"mirror-ambush",name:"Mirror Ambush",shape:"targeted-strike",windupMs:1800,cooldownMs:2600,damage:20,range:1.3,mechanic:"A false image marks one location before the real strike.",counterplay:["wait for the true marker","move after the second cue"]},{id:"dusk-chain",name:"Dusk Chain",shape:"sweeping-arc",windupMs:1700,cooldownMs:2450,damage:19,range:1.35,mechanic:"A chain of shadows sweeps from alternating sides.",counterplay:["cross to the open side","guard the return sweep"]}]},
  {id:"hollow-eclipse",label:"Hollow Eclipse",moves:[{id:"hollow-eclipse",name:"Hollow Eclipse",shape:"radial-pulse",windupMs:1400,cooldownMs:2100,damage:25,range:1.45,mechanic:"A dark ring contracts toward the guardian.",counterplay:["move beyond the first ring","evade the contraction"]},{id:"nightfall",name:"Nightfall",shape:"targeted-strike",windupMs:1300,cooldownMs:2000,damage:26,range:1.4,mechanic:"The final strike punishes players who stop moving.",counterplay:["keep moving","guard at impact"]}]}
 ]},
 frost:{name:"The Glacial Sentinel",phases:[
  {id:"rime-watch",label:"Rime Watch",moves:[{id:"glacial-line",name:"Glacial Line",shape:"targeted-strike",windupMs:2700,cooldownMs:3400,damage:14,range:1.1,mechanic:"A cold line traces the target's last position.",counterplay:["step clear of the line","evade before it closes"]},{id:"rime-pulse",name:"Rime Pulse",shape:"radial-pulse",windupMs:2400,cooldownMs:3100,damage:15,range:1.2,mechanic:"A frost ring expands across the arena.",counterplay:["leave the ring","guard the pulse"]}]},
  {id:"crystal-prison",label:"Crystal Prison",moves:[{id:"crystal-prison",name:"Crystal Prison",shape:"targeted-strike",windupMs:1900,cooldownMs:2700,damage:19,range:1.25,mechanic:"A marked zone closes around a stationary target.",counterplay:["move before the zone closes","evade through the gap"]},{id:"whiteout",name:"Whiteout",shape:"radial-pulse",windupMs:1750,cooldownMs:2500,damage:20,range:1.4,mechanic:"A wide whiteout pulse obscures the safe lane.",counterplay:["follow the safe-lane marker","guard if disoriented"]}]},
  {id:"frozen-horizon",label:"Frozen Horizon",moves:[{id:"frozen-horizon",name:"Frozen Horizon",shape:"sweeping-arc",windupMs:1450,cooldownMs:2150,damage:24,range:1.5,mechanic:"A wide final sweep crosses the whole arena.",counterplay:["move behind the guardian","evade across the edge"]},{id:"last-silence",name:"Last Silence",shape:"radial-pulse",windupMs:1300,cooldownMs:2000,damage:26,range:1.5,mechanic:"A fast pulse closes the final safe circle.",counterplay:["leave the inner ring","guard the final impact"]}]}
 ]}
});
export function getV3BossEncounter(missionId){const realm=String(missionId||"").split("-")[0];const encounter=V3_BOSS_PHASES[realm];return encounter?{realm,name:encounter.name,phases:encounter.phases.map(phase=>({...phase,moves:phase.moves.map(move=>({...move,counterplay:[...move.counterplay]}))}))}:null;}
export function getV3BossPhase(missionId,hpRatio){const encounter=getV3BossEncounter(missionId);if(!encounter)return null;const ratio=Math.max(0,Math.min(1,Number(hpRatio)||0));const index=ratio>.66?0:ratio>.33?1:2;const phase=encounter.phases[index];return {id:phase.id,label:phase.label,index,encounterName:encounter.name};}
export function getV3BossMove(missionId,phaseIndex,moveIndex){const encounter=V3_BOSS_PHASES[String(missionId||"").split("-")[0]];const phase=encounter?.phases[Math.max(0,Math.min(2,Math.floor(Number(phaseIndex)||0)))];if(!phase)return null;const move=phase.moves[Math.abs(Math.floor(Number(moveIndex)||0))%phase.moves.length];return {...move,counterplay:[...move.counterplay]};}
