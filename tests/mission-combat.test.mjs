import { readFileSync } from 'node:fs';
import { V2_TRIAL_PROOFS, validateV2TrialProof } from '../worker/src/v2-trials.js';
import { V2_CHARACTER_JOBS, V2_JOB_ABILITIES, normalizeV2CharacterJob, v2JobProfile, v2JobAbility } from '../worker/src/v2-character-jobs.js';
import { V2_BASE_DECORATIONS, getV2BaseDecoration } from '../worker/src/v2-base-decorations.js';
import { V2_SEASON_SHOP } from '../worker/src/v2-world.js';
import { getV2SeasonalModifier, getV2MonthlyEvents, applyV2SeasonalBonus, getV2RecurringOperationPeriods, getV2SeasonalFestival, getV2HolidayEvents } from '../worker/src/v2-seasonal.js';
import { v2CompanionLevelForXp, normalizeV2CompanionProgress } from '../worker/src/v2-companions.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MISSION_COMBAT } from '../worker/src/mission-combat.js';
import { V2_WORLD_MISSIONS } from '../worker/src/v2-world.js';
import { V2_CAMPAIGN_MISSIONS } from '../worker/src/v2-campaign.js';

test('all 140 campaign missions have three distinct server-side guardian attacks',()=>{
  assert.equal(Object.keys(MISSION_COMBAT).length,140);
  for(const [missionId,encounter] of Object.entries(MISSION_COMBAT)){
    assert.ok(encounter.boss,missionId+' needs a named guardian');
    assert.equal(encounter.moves.length,3,missionId+' needs three attacks');
    assert.equal(new Set(encounter.moves.map(move=>move.id)).size,3,missionId+' needs distinct attack IDs');
    for(const move of encounter.moves){
      assert.ok(move.name&&move.name.length>8,missionId+' needs a telegraph description');
      assert.ok(move.windupMs>=450&&move.cooldownMs>=900,missionId+' needs server timing');
      assert.ok(move.damage>=7&&move.damage<=25,missionId+' damage must be bounded');
      assert.ok(['radial-pulse','targeted-crush','sweeping-arc'].includes(move.shape),missionId+' needs a server hit shape');
    }
  }
});

test("all 140 authored trial solution fingerprints are distinct, complete and ordered", () => {
  assert.equal(Object.keys(V2_TRIAL_PROOFS).length,140);
  assert.equal(Object.keys(V2_WORLD_MISSIONS).length,140);
  assert.equal(V2_CAMPAIGN_MISSIONS.length,119);
  assert.equal(new Set(V2_CAMPAIGN_MISSIONS.map(m=>m.title)).size,119);
  assert.equal(new Set(V2_CAMPAIGN_MISSIONS.map(m=>m.fieldPlan.order.join(","))).size,119);
  assert.ok(V2_CAMPAIGN_MISSIONS.every(m=>m.boss&&m.fieldPlan.moves?.length===3));
  const counts=Object.fromEntries(["aether","verdant","pyra","tide","sky","umbra","frost"].map(realm=>[realm,V2_CAMPAIGN_MISSIONS.filter(m=>m.realm===realm).length]));
  assert.deepEqual(Object.values(counts),[17,17,17,17,17,17,17]);
  for(const mission of V2_CAMPAIGN_MISSIONS){
    assert.equal(mission.fieldPlan.nodes.length,5,mission.id);
    assert.deepEqual([...mission.fieldPlan.order].sort(),[0,1,2,3,4],mission.id+" must use a unique five-node permutation");
    assert.equal(V2_WORLD_MISSIONS[mission.id].wood,mission.wood,mission.id+" wood reward must be server mapped");
    assert.equal(V2_WORLD_MISSIONS[mission.id].stone,mission.stone,mission.id+" stone reward must be server mapped");
    assert.equal(V2_WORLD_MISSIONS[mission.id].essence,mission.essence,mission.id+" essence reward must be server mapped");
  }
  for (const [missionId,proof] of Object.entries(V2_TRIAL_PROOFS)) {
    assert.ok(proof.length>=1,missionId);
    assert.ok(proof.every(Number.isInteger),missionId);
    assert.equal(validateV2TrialProof(missionId,proof),true,missionId);
    assert.equal(validateV2TrialProof(missionId,proof.slice(0,-1)),false,missionId+" truncated");
    const changed=proof.slice();changed[0]=(changed[0]+1)%5;
    assert.equal(validateV2TrialProof(missionId,changed),false,missionId+" altered");
  }
  assert.equal(validateV2TrialProof("unknown-01",[0,1,2]),false);
  assert.equal(validateV2TrialProof("aether-01","0,1,2"),false);
});

test("companion jobs have bounded server-owned combat and movement profiles",()=>{
  assert.deepEqual(Object.keys(V2_CHARACTER_JOBS).sort(),["commander","pathfinder","spellkeeper","vanguard"]);
  assert.equal(normalizeV2CharacterJob("Pathfinder"),"pathfinder");
  assert.equal(normalizeV2CharacterJob("unrecognized-job"),"commander");
  assert.equal(v2JobProfile("vanguard").damage,1.16);
  assert.equal(v2JobProfile("pathfinder").move,1.14);
  assert.equal(v2JobProfile("spellkeeper").range,1.08);
  for(const profile of Object.values(V2_CHARACTER_JOBS)){
    for(const value of Object.values(profile).filter(value=>typeof value==='number'))assert.ok(Number.isFinite(value)&&value>=.8&&value<=1.25);
  }
  assert.equal(new Set(Object.values(V2_CHARACTER_JOBS).map(profile=>profile.animation)).size,4,'Each job must have a distinct animation identity');
});

test("outpost decoration catalogue has unique, bounded server-owned recipes",()=>{
  assert.equal(V2_BASE_DECORATIONS.length,12);
  const ids=new Set();
  for(const item of V2_BASE_DECORATIONS){
    assert.ok(!ids.has(item.id),item.id+" must be unique");
    ids.add(item.id);
    assert.ok(item.level>=2&&item.level<=5,item.id);
    for(const resource of ["wood","stone","essence"])assert.ok(Number.isInteger(item[resource])&&item[resource]>=0&&item[resource]<=6,item.id+" "+resource);
    assert.ok(item.name&&item.description,item.id);
    assert.equal(getV2BaseDecoration(item.id),item);
  }
  assert.equal(getV2BaseDecoration("not-a-decoration"),null);
});

test("seasonal encounter modifiers use stable UTC seasons and grant the matching resource bonus",()=>{
  const winter=getV2SeasonalModifier(new Date("2026-01-15T12:00:00Z"));
  const spring=getV2SeasonalModifier(new Date("2026-04-15T12:00:00Z"));
  const summer=getV2SeasonalModifier(new Date("2026-07-15T12:00:00Z"));
  const autumn=getV2SeasonalModifier(new Date("2026-10-15T12:00:00Z"));
  assert.equal(winter.season,"winter");assert.equal(winter.seasonKey,"2025-winter");assert.equal(winter.seasonStart,Date.UTC(2025,11,1));
  assert.equal(spring.season,"spring");assert.equal(spring.seasonStart,Date.UTC(2026,2,1));
  assert.equal(summer.season,"summer");assert.equal(summer.seasonStart,Date.UTC(2026,5,1));
  assert.equal(autumn.season,"autumn");assert.equal(autumn.seasonStart,Date.UTC(2026,8,1));
  assert.notEqual(spring.enemySpeed,summer.enemySpeed);
  assert.notEqual(autumn.guardianHealth,winter.guardianHealth);
  assert.deepEqual(applyV2SeasonalBonus({xp:50,wood:2,stone:1,essence:0},spring),{xp:50,wood:4,stone:1,essence:0});
  assert.deepEqual(applyV2SeasonalBonus({xp:50,wood:2,stone:1,essence:0},winter),{xp:50,wood:2,stone:1,essence:2});
});

test("twelve monthly event scenarios have unique identities, UTC windows and bounded modifiers",()=>{
  const events=getV2MonthlyEvents();
  assert.equal(events.length,12);
  assert.equal(new Set(events.map(event=>event.id)).size,12);
  assert.equal(new Set(events.map(event=>event.label)).size,12);
  assert.equal(new Set(events.map(event=>event.reward.id)).size,12);
  for(const event of events){
    assert.ok(event.objective.length>20,event.id);
    assert.ok(event.story.length>50,event.id);
    assert.ok(V2_WORLD_MISSIONS[event.missionId],event.id+' must reference a real authored mission');
    assert.ok(event.reward.name&&event.reward.xp>=35&&event.reward.xp<=60,event.id);
    for(const resource of ["wood","stone","essence"])assert.ok(event.reward[resource]>=0&&event.reward[resource]<=2,event.id+" "+resource);
    assert.ok(["aether","verdant","pyra","tide","sky","umbra","frost"].includes(event.realm));
    for(const key of ["enemyHealth","enemySpeed","enemyDamage","guardianHealth","guardianDamage"])assert.ok(event[key]>=.9&&event[key]<=1.1,event.id+" "+key);
  }
  for(let month=0;month<12;month++){
    const modifier=getV2SeasonalModifier(new Date(Date.UTC(2026,month,15,12)));
    assert.equal(modifier.eventKey,"2026-"+String(month+1).padStart(2,"0"));
    assert.equal(modifier.event.id,events[month].id);
    assert.equal(modifier.event.missionId,events[month].missionId);
    assert.equal(modifier.event.startAt,Date.UTC(2026,month,1));
    assert.equal(modifier.event.endAt,Date.UTC(2026,month+1,1));
  }
  const december=getV2SeasonalModifier(new Date("2026-12-15T12:00:00Z"));
  assert.equal(december.seasonKey,"2026-winter");
  assert.equal(december.event.id,"starlit-concordance");
});

test("each companion job has a distinct bounded signature ability",()=>{
  assert.deepEqual(Object.keys(V2_JOB_ABILITIES).sort(),["commander","pathfinder","spellkeeper","vanguard"]);
  assert.equal(v2JobAbility("commander").id,"concordant-focus");
  assert.equal(v2JobAbility("vanguard").id,"seismic-cleave");
  assert.equal(v2JobAbility("pathfinder").id,"farshot-volley");
  assert.equal(v2JobAbility("spellkeeper").id,"sevenfold-nova");
  for(const ability of Object.values(V2_JOB_ABILITIES)){
    assert.ok(ability.cooldownMs>=8000&&ability.cooldownMs<=12000);
    assert.ok(ability.damageScale>=1.4&&ability.damageScale<=1.9);
    assert.ok(ability.rangeScale>=.8&&ability.rangeScale<=1.7);
  }
});

test("companion XP levels are calculated server-side with bounded progression",()=>{
  assert.equal(v2CompanionLevelForXp(0),1);
  assert.equal(v2CompanionLevelForXp(99),1);
  assert.equal(v2CompanionLevelForXp(100),2);
  assert.equal(v2CompanionLevelForXp(450),5);
  assert.equal(v2CompanionLevelForXp(999999),100);
  assert.equal(v2CompanionLevelForXp(-50),1);
});

test("companion progression normalizes persisted XP, slot and equipment safely",()=>{
  assert.deepEqual(normalizeV2CompanionProgress({slot:3,xp:450,gear_json:'{"weapon":"relic"}',updated_at:123}),{
    slot:3,xp:450,level:5,gear:{weapon:"relic"},updatedAt:123
  });
  assert.deepEqual(normalizeV2CompanionProgress({slot:1,xp:-4,gear_json:'not-json'}),{
    slot:2,xp:0,level:1,gear:{},updatedAt:0
  });
});

import { V2_GUARDIAN_PHASES, getV2GuardianPhase, getV2GuardianMove } from '../worker/src/v2-encounter-director.js';

test('all authored guardians transition through three readable server-owned combat phases',()=>{
  assert.deepEqual(V2_GUARDIAN_PHASES.map(phase=>phase.id),['opening','pressure','final-stand']);
  assert.equal(getV2GuardianPhase(100,100).id,'opening');
  assert.equal(getV2GuardianPhase(66,100).id,'pressure');
  assert.equal(getV2GuardianPhase(33,100).id,'final-stand');
  assert.equal(getV2GuardianPhase(-5,100).healthRatio,0);
  assert.equal(getV2GuardianPhase(200,100).healthRatio,1);
  for(const [missionId,encounter] of Object.entries(MISSION_COMBAT)){
    const opening=getV2GuardianMove(encounter,0,0);
    const pressure=getV2GuardianMove(encounter,0,1);
    const finalStand=getV2GuardianMove(encounter,0,2);
    assert.ok(opening&&pressure&&finalStand,missionId+' must have moves in every phase');
    assert.notEqual(opening.id,pressure.id,missionId+' pressure phase must change its opening move');
    assert.notEqual(pressure.id,finalStand.id,missionId+' final phase must change its opening move');
  }
  assert.ok(V2_GUARDIAN_PHASES[2].damageScale>V2_GUARDIAN_PHASES[1].damageScale);
  assert.ok(V2_GUARDIAN_PHASES[2].windupScale<V2_GUARDIAN_PHASES[1].windupScale);
});

import { V2_MISSION_ENEMY_PROFILES, getV2MissionEnemyProfile } from '../worker/src/v2-enemy-director.js';

test('all 21 missions have distinct bounded server-owned patrol archetypes',()=>{
  assert.equal(Object.keys(V2_MISSION_ENEMY_PROFILES).length,21);
  const names=new Set();
  for(const [missionId,profile] of Object.entries(V2_MISSION_ENEMY_PROFILES)){
    assert.equal(profile,getV2MissionEnemyProfile(missionId));
    assert.ok(profile.name&&profile.name.length>5,missionId);
    assert.ok(!names.has(profile.name),profile.name+' must be mission-distinct');
    names.add(profile.name);
    assert.ok(['melee','charge','ranged','skirmish','heavy','feint'].includes(profile.style),missionId);
    assert.ok(profile.healthScale>=.9&&profile.healthScale<=1.35,missionId);
    assert.ok(profile.moveSpeed>=.0015&&profile.moveSpeed<=.0042,missionId);
    assert.ok(profile.attackRange>=.05&&profile.attackRange<=.14,missionId);
    assert.ok(profile.damage>=8&&profile.damage<=17,missionId);
    assert.ok(profile.cooldownMs>=1450&&profile.cooldownMs<=2400,missionId);
  }
  assert.equal(getV2MissionEnemyProfile('unknown-99'),null);
});

test('21 patrol sprite designs are bundled and connected to animated field rendering',()=>{
  const atlas=readFileSync(new URL('../assets/sprites/patrol-archetypes.svg',import.meta.url),'utf8');
  const renderer=readFileSync(new URL('../world2d.js',import.meta.url),'utf8');
  const audio=readFileSync(new URL('../game.js',import.meta.url),'utf8');
  assert.match(atlas,/width="672" height="288"/);
  assert.equal((atlas.match(/<g transform=/g)||[]).length,21);
  assert.match(atlas,/Grand Concordance Patrol Archetypes/);
  assert.match(renderer,/patrol-archetypes\.svg/);
  assert.match(renderer,/ctx\.drawImage\(patrolAtlas/);
  assert.match(renderer,/PATROL_SPRITE_INDEX/);
  assert.match(renderer,/e\.phase==='final-stand'/);
  assert.match(renderer,/phaseNames=\['opening','pressure','final-stand'\]/);
  for(const cue of ['guardianImpact','patrolMelee','patrolHeavy','patrolArcane','patrolPounce','patrolFeint','patrolCharge'])assert.ok(audio.includes(cue),cue+' combat sound cue must exist');
});


test('seven realm environments have distinct ambient effects and discoverable lore echoes',()=>{
  const renderer=readFileSync(new URL('../world2d.js',import.meta.url),'utf8');
  const realms=['aether','verdant','pyra','tide','sky','umbra','frost'];
  for(const realm of realms){
    assert.match(renderer,new RegExp(realm+':\\{name:'));
    assert.match(renderer,new RegExp("state\\.realm==='"+realm+"'"));
  }
  assert.match(renderer,/function drawRealmAtmosphere\(\)/);
  assert.match(renderer,/function drawRealmEcho\(\)/);
  assert.match(renderer,/drawWorld\(\);drawRealmAtmosphere\(\);drawRealmEcho\(\);/);
  assert.match(renderer,/function realmEchoPosition\(\)/);
  assert.match(renderer,/distance\(p,echoPoint\)<reach/);
  assert.match(renderer,/state\.realmEchoSeen=true/);
  assert.match(renderer,/state\.realmEchoSeen=false/);
  assert.match(renderer,/Treaty Resonance/);
  assert.match(renderer,/Elderroot Memory/);
  assert.match(renderer,/Heartforge Ember/);
  assert.match(renderer,/Drowned Chart/);
  assert.match(renderer,/Stormglass Lens/);
  assert.match(renderer,/Hollow Mirror/);
  assert.match(renderer,/Titanwake Heart/);
});

import { V2_COMPANION_GEAR, V2_COMPANION_TRAINING, normalizeCompanionGear } from '../worker/src/v2-companion-systems.js';

test('companion equipment catalogue has unique slots, rank gates and bounded resource costs',()=>{
  const items=Object.values(V2_COMPANION_GEAR);
  assert.equal(items.length,12);
  assert.equal(new Set(items.map(item=>item.id)).size,12);
  for(const item of items){
    assert.ok(['weapon','armor','charm'].includes(item.slot),item.id);
    assert.ok(item.minRank>=1&&item.minRank<=41,item.id);
    assert.ok(item.power>0&&item.power<=25,item.id);
    for(const resource of ['wood','stone','essence'])assert.ok(Number.isInteger(item[resource])&&item[resource]>=0&&item[resource]<=5,item.id+' '+resource);
  }
  assert.equal(items.filter(item=>item.slot==='weapon').length,4);
  assert.equal(items.filter(item=>item.slot==='armor').length,3);
  assert.equal(items.filter(item=>item.slot==='charm').length,5);
});

test('companion gear persistence only accepts known owned items in matching slots',()=>{
  assert.deepEqual(normalizeCompanionGear({owned:['warden-claw','not-real','titanwake-plate'],equipped:{weapon:'warden-claw',armor:'warden-claw',charm:'not-real'},lastTrainingAt:123}),{
    owned:['warden-claw','titanwake-plate'],
    equipped:{weapon:'warden-claw',armor:null,charm:null},
    lastTrainingAt:123
  });
  assert.deepEqual(normalizeCompanionGear(null),{owned:[],equipped:{weapon:null,armor:null,charm:null},lastTrainingAt:0});
});

test('companion barracks training has a bounded server-owned reward and rest interval',()=>{
  assert.deepEqual(V2_COMPANION_TRAINING,{xp:50,wood:2,stone:2,essence:1,cooldownMs:300000});
});

test('companion workshop is connected to account state and authenticated server endpoints',()=>{
  const ui=readFileSync(new URL('../version2.js',import.meta.url),'utf8');
  const worker=readFileSync(new URL('../worker/src/index.js',import.meta.url),'utf8');
  assert.match(ui,/\['companions','Companions'\]/);
  assert.match(ui,/function renderCompanions\(\)/);
  assert.match(ui,/data-comp-gear-select/);
  assert.match(ui,/data-comp-train/);
  assert.match(ui,/Infirmary & Barracks/);
  assert.match(worker,/\/api\/v2\/world\/companion\/gear\/buy/);
  assert.match(worker,/\/api\/v2\/world\/companion\/gear\/equip/);
  assert.match(worker,/\/api\/v2\/world\/companion\/train/);
  assert.match(worker,/That companion is not unlocked on this account/);
  assert.match(worker,/Upgrade one of your outposts to level 4/);
  assert.match(worker,/facility\.training\.cooldownMs/);
});

test('companion management rejects invalid slot identifiers instead of clamping to another companion',()=>{
  const worker=readFileSync(new URL('../worker/src/index.js',import.meta.url),'utf8');
  assert.match(worker,/if\(!Number\.isInteger\(slot\)\|\|slot<2\|\|slot>3\)return json\(\{error:"Choose a valid companion slot\."\},400,headers\)/);
});


test('companion signature abilities apply distinct server-owned tactical effects',()=>{
  const room=readFileSync(new URL('../worker/src/world-room.js',import.meta.url),'utf8');
  assert.match(room,/battle-rally/);
  assert.match(room,/fracture/);
  assert.match(room,/marked/);
  assert.match(room,/arcane-slow/);
  assert.match(room,/mission\.rallyUntil = now \+ effect\.durationMs/);
  assert.match(room,/target\.vulnerableUntil = now \+ effect\.durationMs/);
  assert.match(room,/target\.markedUntil = now \+ effect\.durationMs/);
  assert.match(room,/target\.attackSlowUntil = now \+ effect\.durationMs/);
  assert.match(room,/(marked\?1\.3:1)/);
  assert.match(room,/(exposed\?1\.2:1)/);
  assert.match(room,/(rallied\?1\.1:1)/);
});


test('companion facilities scale training benefits at outpost levels four, six and eight',()=>{
 const systems=readFileSync(new URL('../worker/src/v2-companion-systems.js',import.meta.url),'utf8');
 const api=readFileSync(new URL('../worker/src/index.js',import.meta.url),'utf8');
 const ui=readFileSync(new URL('../version2.js',import.meta.url),'utf8');
 assert.match(systems,/getV2CompanionFacilityProfile/);
 assert.match(systems,/level>=8[\s\S]*xp:75,cooldownMs:240000/);
 assert.match(systems,/level>=6[\s\S]*xp:75/);
 assert.match(api,/getV2CompanionFacilityProfile\(base\?\.level\)/);
 assert.match(api,/facility\.training\.cooldownMs/);
 assert.match(api,/xp:facility\.training\.xp/);
 assert.match(ui,/Concordant Sanctuary/);
 assert.match(ui,/Veteran Training Yard/);
});


test('starter server crafting recipe unlocks at outpost level two in both UI and Worker',()=>{
 const worker=readFileSync(new URL('../worker/src/v2-world.js',import.meta.url),'utf8');
 const ui=readFileSync(new URL('../version2.js',import.meta.url),'utf8');
 assert.match(worker,/'fieldblade-ii':\{[^}]*minBaseLevel:2/);
 assert.match(ui,/id:'fieldblade-ii'[^}]*minBaseLevel:2/);
});

test('companion XP charm bonus is applied to the active companion mission reward',async()=>{
 const index=readFileSync(new URL('../worker/src/index.js',import.meta.url),'utf8');
 assert.match(index,/const activeRoster=await getV2CharacterRoster\(env,user\),activeCompanionSlot=activeRoster\.activeSlot>1\?activeRoster\.activeSlot:0/);
 assert.match(index,/activeCompanionXpBonus|companionXpBonus/);
 assert.match(index,/V2_COMPANION_GEAR\[id\]\?\.bonus\?\.xp/);
 assert.match(index,/Math\.ceil\(reward\.xp\*\(1\+companionXpBonus\)\)/);
 assert.match(index,/MIN\(9999,v2_companion_progress\.xp\+excluded\.xp\)/);
});


test('signature ability visuals create distinct tactical bursts for each companion job',()=>{
 const field=readFileSync(new URL('../world2d.js',import.meta.url),'utf8');
 assert.match(field,/function spawnCompanionAbilityVfx\(message\)/);
 assert.match(field,/FRACTURE/);
 assert.match(field,/MARKED/);
 assert.match(field,/ARCANE SLOW/);
 assert.match(field,/BATTLE RALLY/);
 assert.match(field,/state\.abilityBursts\.push/);
 assert.match(field,/state\.particles=\[\];state\.abilityBursts=\[\]/);
 assert.match(field,/message\.effect\.id\|\|message\.effect\.label/);
});


test('companion workshop controls are wired to authenticated buy, equip, unequip, train and active-slot actions',()=>{
 const ui=readFileSync(new URL('../version2.js',import.meta.url),'utf8');
 const api=readFileSync(new URL('../worker/src/index.js',import.meta.url),'utf8');
 assert.match(ui,/root\.querySelectorAll\('\[data-comp-gear-select\]'\)/);
 assert.match(ui,/\/api\/v2\/world\/companion\/gear\/buy/);
 assert.match(ui,/\/api\/v2\/world\/companion\/gear\/equip/);
 assert.match(ui,/\/api\/v2\/world\/companion\/train/);
 assert.match(ui,/root\.querySelectorAll\('\[data-comp-active\]'\)/);
 assert.match(ui,/data-comp-unequip/);
 assert.match(api,/body\?\.action===\"unequip\"/);
 assert.match(api,/\[\"weapon\",\"armor\",\"charm\"\]\.includes\(gearSlot\)/);
});


test("recurring operation periods use UTC day boundaries and ISO Monday weeks",()=>{
 const friday=getV2RecurringOperationPeriods(new Date("2026-12-11T23:59:00Z"));
 assert.equal(friday.daily.key,"2026-12-11");
 assert.equal(friday.daily.startAt,Date.UTC(2026,11,11));
 assert.equal(friday.daily.endAt,Date.UTC(2026,11,12));
 assert.equal(friday.weekly.key,"2026-W50");
 assert.equal(friday.weekly.startAt,Date.UTC(2026,11,7));
 assert.equal(friday.weekly.endAt,Date.UTC(2026,11,14));
 assert.equal(friday.daily.reward.xp,30);
 assert.equal(friday.weekly.reward.keepsake.id,"weekly-concordance-medallion");
 const sunday=getV2RecurringOperationPeriods(new Date("2027-01-03T12:00:00Z"));
 assert.equal(sunday.weekly.key,"2026-W53");
 const monday=getV2RecurringOperationPeriods(new Date("2027-01-04T00:00:00Z"));
 assert.equal(monday.weekly.key,"2027-W01");
});
test("recurring operations UI and Worker require server-backed progress and unique claim keys",()=>{
 const ui=readFileSync(new URL('../version2.js',import.meta.url),'utf8');
 const worker=readFileSync(new URL('../worker/src/index.js',import.meta.url),'utf8');
 assert.match(ui,/RECURRING FIELD OPERATIONS/);
 assert.match(ui,/data-operation-claim/);
 assert.ok(ui.includes('/api/v2/world/operations'));
 assert.match(worker,/SELECT DISTINCT mission_id FROM v2_mission_attempts WHERE user_id=\? AND stage IN \(5,6\)/);
 assert.match(worker,/weeklyMissions\.length>=5&&weeklyRealms\.length>=3/);
 assert.match(worker,/INSERT OR IGNORE INTO v2_operation_claims/);
 assert.match(worker,/WHERE user_id=\? AND changes\(\)=1/);
});


test("each seasonal exchange now offers five unique account-owned rewards",()=>{
 for(const season of ["spring","summer","autumn","winter"]){
  const items=V2_SEASON_SHOP[season];
  assert.equal(items.length,5,season);
  assert.equal(new Set(items.map(item=>item.id)).size,5,season);
  assert.equal(new Set(items.map(item=>item.name)).size,5,season);
  for(const item of items){
   assert.ok(item.name&&item.description);
   for(const resource of ["wood","stone","essence"])assert.ok(Number.isInteger(item[resource])&&item[resource]>=0);
  }
 }
});


test("four seasonal festivals have seven-day UTC windows and distinct account rewards",()=>{
 const cases=[
  ["spring","2027-03-01T00:00:00Z","2027-03-08T00:00:00Z","verdant-awakening"],
  ["summer","2027-06-01T00:00:00Z","2027-06-08T00:00:00Z","solar-convergence"],
  ["autumn","2027-09-01T00:00:00Z","2027-09-08T00:00:00Z","harvest-moon-vigil"],
  ["winter","2026-12-01T00:00:00Z","2026-12-08T00:00:00Z","long-night-lanterns"]
 ];
 for(const [season,start,end,id] of cases){
  const active=getV2SeasonalFestival(new Date(start));
  assert.equal(active.season,season);assert.equal(active.id,id);assert.equal(active.active,true);
  assert.equal(active.endAt-active.startAt,7*86400000);
  assert.equal(getV2SeasonalFestival(new Date(end)).active,false);
  assert.equal(active.requirements.missions,3);assert.equal(active.requirements.realms,2);
  assert.ok(active.reward.xp>=100&&active.reward.name);
 }
});


test("annual Concordance holidays have fixed UTC windows, unique rewards and recovery windows",()=>{
 const events=getV2HolidayEvents(new Date("2026-12-11T12:00:00Z"));
 assert.equal(events.length,6);
 const current=events.filter(event=>event.year===2026);
 assert.equal(current.length,3);
 const remembrance=current.find(event=>event.id==="first-watch-remembrance");
 assert.equal(remembrance.startAt,Date.UTC(2026,10,11));
 assert.equal(remembrance.endAt,Date.UTC(2026,10,14));
 assert.equal(remembrance.requirements.realms,3);
 const eve=current.find(event=>event.id==="long-night-eve");
 assert.equal(eve.startAt,Date.UTC(2026,11,21));
 assert.equal(eve.active,false);
 const active=getV2HolidayEvents(new Date("2026-12-22T12:00:00Z")).find(event=>event.id==="long-night-eve"&&event.year===2026);
 assert.equal(active.active,true);
 const nextYear=getV2HolidayEvents(new Date("2026-12-22T12:00:00Z")).find(event=>event.id==="long-night-eve"&&event.year===2027);
 assert.equal(nextYear.active,false);
 assert.notEqual(active.key,nextYear.key);
});

test("weekly campaign exposes three sequential multi-realm stages",()=>{
 const periods=getV2RecurringOperationPeriods(new Date("2026-12-11T12:00:00Z"));
 assert.equal(periods.weekly.stages.length,3);
 assert.deepEqual(periods.weekly.stages.map(stage=>[stage.missions,stage.realms]),[[1,1],[3,2],[5,3]]);
 assert.ok(periods.weekly.stages.every(stage=>stage.title&&stage.id));
});
