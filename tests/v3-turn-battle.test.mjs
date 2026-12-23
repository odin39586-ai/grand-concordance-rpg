import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createV3TurnBattle,resolveV3TurnAction,addV3TurnParticipant,getV3TurnBattlePublicState} from '../worker/src/v3-turn-battle.js';

const lineup=[
 {playerId:'one',characterId:'one:slot:1',characterSlot:1,name:'Aster',kind:'Human',variant:'Knight'},
 {playerId:'two',characterId:'two:slot:2',characterSlot:2,name:'Ashwing',kind:'Magical Creature',variant:'Ember Dragon'}
];
const enemies=[
 {id:'sentinel',name:'Sentinel',role:'striker',hp:40,maxHp:40,attackDamage:12},
 {id:'medic',name:'Field Medic',role:'support',hp:32,maxHp:32,attackDamage:8}
];
function battle(){return createV3TurnBattle({missionId:'aether-01',difficulty:'medium',participants:lineup,enemies,boss:{id:'guardian',name:'Oathbound Guardian',hp:80,maxHp:80},now:1000});}

test('turn order includes the full squad, enemy roles and the guardian with player initiative first',()=>{
 const state=battle();
 assert.equal(state.round,1);
 assert.equal(state.activeActorId,'one');
 assert.deepEqual(state.turnOrder,['one','two','sentinel','guardian','medic']);
 assert.deepEqual(state.actors.filter(actor=>actor.team==='party').map(actor=>actor.characterId),['one:slot:1','two:slot:2']);
 assert.deepEqual(state.actors.filter(actor=>actor.team==='party').map(actor=>actor.characterRole),['main','companion']);
});

test('only the active connected commander can submit a tactical order',()=>{
 const state=battle();
 const wrong=resolveV3TurnAction(state,{actorId:'two',action:'attack',targetId:'sentinel',connectedPlayerIds:['one','two'],now:1100});
 assert.equal(wrong.ok,false);
 const disconnected=resolveV3TurnAction(state,{actorId:'one',action:'attack',targetId:'sentinel',connectedPlayerIds:['two'],now:1100});
 assert.equal(disconnected.ok,false);
});

test('attack and signature ability resolve damage, expose enemies and enforce cooldowns',()=>{
 let state=battle();
 let result=resolveV3TurnAction(state,{actorId:'one',action:'ability',targetId:'sentinel',connectedPlayerIds:['one','two'],now:1100});
 assert.equal(result.ok,true);state=result.state;
 assert.equal(state.actors.find(actor=>actor.id==='sentinel').hp,10);
 assert.ok(state.actors.find(actor=>actor.id==='sentinel').statusEffects.some(effect=>effect.id==='exposed'));
 result=resolveV3TurnAction(state,{actorId:'two',action:'attack',targetId:'sentinel',connectedPlayerIds:['one','two'],now:1200});
 assert.equal(result.ok,true);state=result.state;
 assert.equal(state.actors.find(actor=>actor.id==='sentinel').hp,0);
 assert.ok(state.events.some(event=>event.type==='party-ability'));
 assert.ok(state.events.some(event=>event.type==='party-attack'));
});

test('guard reduces the next enemy strike and enemy turns publish readable telegraphs',()=>{
 let state=battle();
 let result=resolveV3TurnAction(state,{actorId:'one',action:'guard',connectedPlayerIds:['one','two'],now:1100});
 assert.equal(result.ok,true);state=result.state;
 result=resolveV3TurnAction(state,{actorId:'two',action:'end',connectedPlayerIds:['one','two'],now:1200});
 assert.equal(result.ok,true);state=result.state;
 assert.ok(state.events.some(event=>event.type==='enemy-telegraph'));
 const aster=state.actors.find(actor=>actor.id==='one');
 assert.ok(aster.hp>0);
 assert.equal(aster.statusEffects.some(effect=>effect.id==='guarded'),false);
});

test('healing and cleansing apply to a selected ally with server-owned cooldowns',()=>{
 let state=battle();
 state.actors.find(actor=>actor.id==='two').hp=45;
 state.actors.find(actor=>actor.id==='two').statusEffects=[{id:'marked',turns:2,power:1}];
 let result=resolveV3TurnAction(state,{actorId:'one',action:'heal',targetId:'two',connectedPlayerIds:['one','two'],now:1100});
 assert.equal(result.ok,true);state=result.state;
 assert.equal(state.actors.find(actor=>actor.id==='two').hp,71);
 result=resolveV3TurnAction(state,{actorId:'two',action:'cleanse',targetId:'two',connectedPlayerIds:['one','two'],now:1200});
 assert.equal(result.ok,true);state=result.state;
 assert.equal(state.actors.find(actor=>actor.id==='two').statusEffects.some(effect=>effect.id==='marked'),false);
});

test('turn battle records victory and defeat as distinct terminal outcomes',()=>{
 let state=createV3TurnBattle({missionId:'aether-01',participants:[lineup[0]],enemies:[{id:'enemy',hp:10,maxHp:10}],now:1000});
 let result=resolveV3TurnAction(state,{actorId:'one',action:'ability',targetId:'enemy',connectedPlayerIds:['one'],now:1100});
 assert.equal(result.outcome,'victory');
 state=createV3TurnBattle({missionId:'aether-01',participants:[lineup[0]],enemies:[{id:'enemy',hp:100,maxHp:100,attackDamage:28}],now:1000});
 state.actors.find(actor=>actor.id==='one').hp=1;
 result=resolveV3TurnAction(state,{actorId:'one',action:'end',connectedPlayerIds:['one'],now:1100});
 assert.equal(result.outcome,'defeat');
});

test('starter companion bonuses affect tactical damage, incoming defence and maximum health',()=>{
 const state=createV3TurnBattle({
  missionId:'aether-01',
  participants:[{...lineup[0],maxHp:105,damageBonus:.05,damageReduction:.05}],
  enemies:[{id:'sentinel',role:'striker',hp:100,maxHp:100,attackDamage:18}],
  now:1000
 });
 const result=resolveV3TurnAction(state,{actorId:'one',action:'attack',targetId:'sentinel',connectedPlayerIds:['one'],now:1100});
 assert.equal(result.ok,true);
 const player=result.state.actors.find(actor=>actor.id==='one');
 const enemy=result.state.actors.find(actor=>actor.id==='sentinel');
 assert.equal(player.maxHp,105);
 assert.equal(player.hp,88);
 assert.equal(enemy.hp,81);
});
test('a reconnecting commander restores the same character actor without duplicating the lineup',()=>{
 const state=battle();
 const result=addV3TurnParticipant(state,lineup[0],['one','two'],1200);
 assert.equal(result.ok,true);
 assert.equal(result.state.actors.filter(actor=>actor.playerId==='one').length,1);
 assert.equal(getV3TurnBattlePublicState(result.state,'one').viewerCanAct,true);
});

test('a living squad member can revive a fallen ally during the ally turn',()=>{
 let state=battle();
 state.actors.find(actor=>actor.id==='two').hp=0;
 const result=resolveV3TurnAction(state,{actorId:'one',action:'revive',targetId:'two',connectedPlayerIds:['one','two'],now:1100});
 assert.equal(result.ok,true);
 assert.equal(result.state.actors.find(actor=>actor.id==='two').hp,35);
 assert.ok(result.state.events.some(event=>event.type==='party-revive'));
});

test('evade avoids the next telegraphed enemy strike without taking damage',()=>{
 let state=createV3TurnBattle({missionId:'aether-01',participants:[lineup[0]],enemies:[{id:'sentinel',role:'striker',hp:40,maxHp:40,attackDamage:12}],now:1000});
 let result=resolveV3TurnAction(state,{actorId:'one',action:'evade',connectedPlayerIds:['one'],now:1100});
 assert.equal(result.ok,true);state=result.state;
 const aster=state.actors.find(actor=>actor.id==='one');
 assert.equal(aster.hp,100);
 assert.ok(state.events.some(event=>event.type==='party-evade'&&event.amount===0));
});

test('a late join or reconnect does not steal the commander whose turn is already active',()=>{
 let state=battle();
 let result=resolveV3TurnAction(state,{actorId:'one',action:'end',connectedPlayerIds:['one','two'],now:1100});
 assert.equal(result.state.activeActorId,'two');
 const joined=addV3TurnParticipant(result.state,{playerId:'00-new',characterId:'00-new:slot:1',characterSlot:1,name:'New Vanguard',role:'main'},['one','two','00-new'],1200);
 assert.equal(joined.ok,true);
 assert.equal(joined.state.activeActorId,'two');
});

test('a controller slow effect weakens the next strike until cleansed or consumed',()=>{
 let state=createV3TurnBattle({missionId:'aether-01',participants:lineup,enemies:[{id:'controller',role:'controller',hp:100,maxHp:100,attackDamage:6}],now:1000});
 let result=resolveV3TurnAction(state,{actorId:'one',action:'end',connectedPlayerIds:['one','two'],now:1100});
 state=result.state;
 result=resolveV3TurnAction(state,{actorId:'two',action:'end',connectedPlayerIds:['one','two'],now:1200});
 state=result.state;
 assert.ok(state.actors.find(actor=>actor.id==='one').statusEffects.some(effect=>effect.id==='slowed'));
 result=resolveV3TurnAction(state,{actorId:'one',action:'attack',targetId:'controller',connectedPlayerIds:['one','two'],now:1300});
 assert.equal(result.ok,true);
 assert.equal(result.state.actors.find(actor=>actor.id==='controller').hp,86);
 assert.equal(result.state.actors.find(actor=>actor.id==='one').statusEffects.some(effect=>effect.id==='slowed'),false);
});

test('flankers pressure companion backliners instead of always selecting the lowest-health target',()=>{
 const party=[
  {...lineup[0],playerId:'one',characterSlot:1,role:'main'},
  {...lineup[1],playerId:'two',characterSlot:2,role:'companion'}
 ];
 let state=createV3TurnBattle({missionId:'aether-01',participants:party,enemies:[{id:'flanker',role:'flanker',hp:60,maxHp:60,attackDamage:10}],now:1000});
 state.actors.find(actor=>actor.id==='one').hp=45;
 let result=resolveV3TurnAction(state,{actorId:'one',action:'end',connectedPlayerIds:['one','two'],now:1100});state=result.state;
 result=resolveV3TurnAction(state,{actorId:'two',action:'end',connectedPlayerIds:['one','two'],now:1200});state=result.state;
 assert.ok(state.events.some(event=>event.type==='enemy-hit'&&event.targetId==='two'));
});

test('Endgame is preserved as a distinct tactical encounter difficulty',()=>{
 const state=createV3TurnBattle({missionId:'frost-20',difficulty:'endgame',participants:lineup,enemies:[{id:'endgame-sentinel',role:'striker',hp:100,maxHp:100}],now:1000});
 assert.equal(state.difficulty,'endgame');
});

test('healing and cleansing reject enemy, missing and fallen targets instead of silently redirecting to self',()=>{
 let state=battle();
 state.actors.find(actor=>actor.id==='one').hp=50;
 const invalidHeal=resolveV3TurnAction(state,{actorId:'one',action:'heal',targetId:'sentinel',connectedPlayerIds:['one','two'],now:1100});
 assert.equal(invalidHeal.ok,false);
 assert.equal(state.actors.find(actor=>actor.id==='one').hp,50);
 const missingCleanse=resolveV3TurnAction(state,{actorId:'one',action:'cleanse',targetId:'missing',connectedPlayerIds:['one','two'],now:1100});
 assert.equal(missingCleanse.ok,false);
 state.actors.find(actor=>actor.id==='two').hp=0;
 const fallenHeal=resolveV3TurnAction(state,{actorId:'one',action:'heal',targetId:'two',connectedPlayerIds:['one','two'],now:1100});
 assert.equal(fallenHeal.ok,false);
 assert.equal(state.actors.find(actor=>actor.id==='one').hp,50);
});
