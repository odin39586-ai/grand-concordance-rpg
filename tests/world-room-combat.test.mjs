import { getV2SeasonalModifier, createV2WorldEventState } from '../worker/src/v2-seasonal.js';
import { initializeV2SharedWorldEvent, getV2WorldEventContribution } from '../worker/src/v2-world-events.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WorldRoom } from '../worker/src/world-room.js';
import { MISSION_COMBAT } from '../worker/src/mission-combat.js';
import { V2_WORLD_MISSIONS } from '../worker/src/v2-world.js';
import { createV3TurnBattle } from '../worker/src/v3-turn-battle.js';

function fixture({players,world,env={}}={}) {
  const sockets=(players||[{playerId:'one',username:'One',branch:'terrafort',x:.5,y:.5,hp:100,maxHp:100,downed:false}]).map(player=>new MockSocket({worldRank:60,...player}));
  const stored=structuredClone(world||{
    version:2,
    mission:{id:'aether-01',stage:2,collectCount:3,completed:false,participants:sockets.map(x=>x.player.playerId),targets:{},updatedAt:Date.now()},
    enemies:[],
    boss:{id:'aether-01-guardian',missionId:'aether-01',x:.5,y:.5,hp:190,maxHp:190,enraged:false,defeated:false,moveIndex:0},
    updatedAt:Date.now()
  });
  const values=new Map([['shared-world',stored]]);
  const alarms=[];
  const storage={
    get:async key=>values.get(key),
    put:async(key,value)=>values.set(key,structuredClone(value)),
    setAlarm:async time=>alarms.push(time),
    deleteAlarm:async()=>alarms.push(null)
  };
  const state={storage,getWebSockets:()=>sockets,acceptWebSocket(){}};
  return {room:new WorldRoom(state,env),sockets,values,alarms};
}
class MockSocket {
  constructor(player){this.player=structuredClone(player);this.messages=[];this.readyState=1}
  deserializeAttachment(){return this.player}
  serializeAttachment(player){this.player=structuredClone(player)}
  send(raw){this.messages.push(JSON.parse(raw))}
}

test('co-op accepts every expanded mission and initializes its unique guardian and server reward',async()=>{
  const world={version:2,mission:{id:null,stage:0,collectCount:0,completed:false,participants:[]},enemies:[],boss:{id:'old',missionId:null,x:.5,y:.5,hp:100,maxHp:100,defeated:false},updatedAt:Date.now()};
  const {room,sockets,values}=fixture({world});
  await room.webSocketMessage(sockets[0],JSON.stringify({type:'mission_start',missionId:'frost-20',difficulty:'hard'}));
  const saved=values.get('shared-world');
  assert.equal(saved.mission.id,'frost-20');
  assert.equal(saved.mission.difficulty,'hard');
  assert.equal(saved.mission.encounterBrief.difficulty,'hard');
  assert.equal(saved.mission.tacticalOptions.difficulty,'hard');
  assert.ok(saved.mission.encounterBrief.enemyRoles.length>0);
  assert.equal(saved.boss.name,MISSION_COMBAT['frost-20'].boss);
  assert.equal(saved.boss.missionId,'frost-20');
  assert.ok(saved.enemies.length>0);
  assert.equal(saved.mission.targets.trialNodes.length,5);
  assert.equal(V2_WORLD_MISSIONS['frost-20'].xp,272);
  assert.equal(V2_WORLD_MISSIONS['frost-20'].wood,2);
});

test('movement is calculated by the room and ignores submitted world coordinates',async()=>{
  const {room,sockets}=fixture();
  sockets[0].player.lastMoveAt=Date.now()-200;
  await room.webSocketMessage(sockets[0],JSON.stringify({type:'move',dx:1,dy:0,x:.99,y:.99}));
  assert.ok(sockets[0].player.x>.5&&sockets[0].player.x<.53);
  assert.equal(sockets[0].player.y,.5);
  assert.equal(sockets[0].player.movementTelemetry.steps,1);
  assert.ok(sockets[0].player.movementTelemetry.distance>0);
  assert.ok(sockets[0].player.movementTelemetry.movingSeconds>0);
});

test('guard and dodge windows are server-owned and unavailable outside combat',async()=>{
  const {room,sockets}=fixture();
  await room.webSocketMessage(sockets[0],JSON.stringify({type:'guard'}));
  assert.ok(sockets[0].player.guardUntil>Date.now());
  const guardUntil=sockets[0].player.guardUntil;
  sockets[0].player.lastMessageAt=0;
  await room.webSocketMessage(sockets[0],JSON.stringify({type:'guard'}));
  assert.equal(sockets[0].player.guardUntil,guardUntil);
  sockets[0].player.lastMessageAt=0;
  await room.webSocketMessage(sockets[0],JSON.stringify({type:'dodge'}));
  assert.ok(sockets[0].player.evadeUntil>Date.now());
});

test('a nearby party member can revive a downed commander',async()=>{
  const {room,sockets}=fixture({players:[
    {playerId:'one',username:'One',branch:'terrafort',x:.5,y:.5,hp:100,maxHp:100,downed:false},
    {playerId:'two',username:'Two',branch:'naval',x:.52,y:.5,hp:0,maxHp:100,downed:true}
  ]});
  await room.webSocketMessage(sockets[0],JSON.stringify({type:'revive',playerId:'two'}));
  assert.equal(sockets[1].player.downed,false);
  assert.equal(sockets[1].player.hp,35);
  assert.ok(sockets[1].messages.some(message=>message.type==='player_recovered'));
  assert.ok(sockets[1].messages.some(message=>message.type==='self_combat_state'&&!message.downed));
});

test('guardian telegraphs resolve against server health and guard reduces damage',async()=>{
  const now=Date.now();
  const {room,sockets,values,alarms}=fixture();
  sockets[0].player.guardUntil=now+5000;
  const world=values.get('shared-world');
  world.boss.telegraph={id:'test-strike',x:.5,y:.5,radius:.2,bossX:.5,bossY:.5,damage:20,impactAt:now-10,move:'radial-pulse'};
  await values.set('shared-world',world);
  await room.alarm();
  assert.equal(sockets[0].player.hp,91);
  assert.equal(sockets[0].player.downed,false);
  assert.ok(sockets[0].messages.some(message=>message.type==='self_combat_state'&&message.guarded));
  assert.ok(alarms.some(value=>Number.isFinite(value)));
});

test('boss damage requires a live encounter and server-measured proximity',async()=>{
  const {room,sockets,values}=fixture();
  await room.webSocketMessage(sockets[0],JSON.stringify({type:'boss_strike'}));
  assert.equal(values.get('shared-world').boss.hp,154);
  sockets[0].player.lastBossStrikeAt=Date.now()-1000;
  sockets[0].player.x=.9;
  await room.webSocketMessage(sockets[0],JSON.stringify({type:'boss_strike'}));
  assert.equal(values.get('shared-world').boss.hp,154);
});

test('downed health persists across room disconnects',async()=>{
  const {room,values}=fixture();
  const player={playerId:'one',x:.5,y:.5,hp:0,maxHp:100,downed:true,downedAt:Date.now()-1000,guardUntil:0,guardCooldownUntil:0,evadeUntil:0,evadeCooldownUntil:0,lastReviveAt:0};
  await room.persistPlayerPosition(player);
  const saved=values.get('shared-world').playerStates.one;
  assert.equal(saved.hp,0);
  assert.equal(saved.downed,true);
  assert.ok(saved.downedAt>0);
});

test('a disconnected downed commander receives timed field recovery',async()=>{
  const downedAt=Date.now()-31000;
  const world={
    version:2,
    mission:{id:'aether-01',stage:2,completed:false,participants:['one'],targets:{}},
    enemies:[],
    playerPositions:{},
    playerStates:{one:{hp:0,maxHp:100,downed:true,downedAt}},
    boss:{id:'aether-01-guardian',missionId:'aether-01',x:.5,y:.5,hp:190,maxHp:190,defeated:false}
  };
  const {room,values}=fixture({players:[],world});
  await room.alarm();
  const saved=values.get('shared-world').playerStates.one;
  assert.equal(saved.downed,false);
  assert.equal(saved.hp,30);
  assert.ok(saved.recoveredAt>=downedAt+30000);
});

test('downed commanders cannot advance shared mission objectives',async()=>{
  const world={
    version:2,
    mission:{id:'aether-01',stage:0,collectCount:0,completed:false,participants:['one'],targets:{scout:[.5,.5],sigils:[[.2,.2],[.7,.2],[.5,.7]],cache:[.8,.8],relays:[[.2,.3],[.8,.3]]}},
    enemies:[],
    boss:{id:'aether-01-guardian',missionId:'aether-01',x:.5,y:.5,hp:190,maxHp:190,defeated:false}
  };
  const {room,sockets,values}=fixture({players:[{playerId:'one',username:'One',branch:'terrafort',x:.5,y:.5,hp:0,maxHp:100,downed:true}],world});
  await room.webSocketMessage(sockets[0],JSON.stringify({type:'mission_objective',event:'contact'}));
  assert.equal(values.get('shared-world').mission.stage,0);
});

test('co-op trial progression requires the exact server-owned mission solution',async()=>{
  const world={
    version:2,
    mission:{id:'aether-01',stage:1,collectCount:0,trialSolved:false,completed:false,participants:['one'],targets:{scout:[.5,.5],sigils:[[.2,.2],[.7,.2],[.5,.7]],cache:[.8,.8],relays:[[.2,.3],[.8,.3]],trialNodes:[[.22,.28],[.76,.3],[.5,.55],[.24,.7]]}},
    enemies:[],
    boss:{id:'aether-01-guardian',missionId:'aether-01',x:.5,y:.5,hp:190,maxHp:190,defeated:false}
  };
  const {room,sockets,values}=fixture({players:[{playerId:'one',username:'One',branch:'terrafort',x:.5,y:.5,hp:100,maxHp:100,downed:false}],world});
  await room.webSocketMessage(sockets[0],JSON.stringify({type:'mission_objective',event:'trial',nodeIndex:0}));
  assert.equal(values.get('shared-world').mission.trialSolved,false);
  await room.webSocketMessage(sockets[0],JSON.stringify({type:'mission_objective',event:'trial',proof:[0,1,2]}));
  assert.equal(values.get('shared-world').mission.trialSolved,true);
  assert.equal(values.get('shared-world').mission.stage,1);
});

test('server applies the selected companion job profile to movement and guardian damage',async()=>{
  const {room,sockets,values}=fixture({players:[
    {playerId:'one',username:'One',branch:'terrafort',job:'vanguard',x:.5,y:.5,hp:100,maxHp:100,downed:false}
  ]});
  sockets[0].player.lastMoveAt=Date.now()-200;
  await room.webSocketMessage(sockets[0],JSON.stringify({type:'move',dx:1,dy:0,sprint:true}));
  assert.ok(sockets[0].player.x>.522&&sockets[0].player.x<.525);
  sockets[0].player.x=.5;sockets[0].player.y=.5;sockets[0].player.lastBossStrikeAt=0;
  await room.webSocketMessage(sockets[0],JSON.stringify({type:'boss_strike'}));
  assert.equal(values.get('shared-world').boss.hp,148);
});

test('starter Power specialty increases server-authoritative enemy damage',async()=>{
  const world={version:2,mission:{id:'aether-01',stage:2,collectCount:0,completed:false,participants:['one'],targets:{}},enemies:[{id:'sentinel',x:.5,y:.5,hp:100,maxHp:100,defeated:false}],boss:{id:'aether-01-guardian',missionId:'aether-01',x:.5,y:.5,hp:190,maxHp:190,defeated:false}};
  const base=fixture({world,players:[{playerId:'one',username:'One',branch:'terrafort',job:'vanguard',x:.5,y:.5,hp:100,maxHp:100,downed:false}]});
  const boosted=fixture({world,players:[{playerId:'one',username:'One',branch:'terrafort',job:'vanguard',x:.5,y:.5,hp:100,maxHp:100,downed:false,companionBonuses:{damage:.05}}]});
  await base.room.webSocketMessage(base.sockets[0],JSON.stringify({type:'enemy_strike',enemyId:'sentinel'}));
  await boosted.room.webSocketMessage(boosted.sockets[0],JSON.stringify({type:'enemy_strike',enemyId:'sentinel'}));
  assert.ok(boosted.values.get('shared-world').enemies[0].hp<base.values.get('shared-world').enemies[0].hp);
});

test('starter Defence specialty reduces server-authoritative patrol damage',async()=>{
  const world={version:2,mission:{id:'aether-01',stage:2,collectCount:0,completed:false,participants:['one'],targets:{}},enemies:[{id:'patrol',x:.51,y:.5,hp:100,maxHp:100,defeated:false,role:'striker',style:'melee',moveSpeed:0,attackRange:.12,attackDamage:18,attackCooldownMs:1800,nextAttackAt:0}],boss:{id:'aether-01-guardian',missionId:'aether-01',x:.5,y:.5,hp:190,maxHp:190,defeated:false}};
  const base=fixture({world,players:[{playerId:'one',username:'One',branch:'terrafort',x:.5,y:.5,hp:100,maxHp:100,downed:false}]});
  const guarded=fixture({world,players:[{playerId:'one',username:'One',branch:'terrafort',x:.5,y:.5,hp:100,maxHp:100,downed:false,companionBonuses:{damageReduction:.05}}]});
  await base.room.alarm();
  await guarded.room.alarm();
  assert.ok(guarded.sockets[0].player.hp>base.sockets[0].player.hp);
});

test('starter Health specialty preserves a 105-point maximum through persisted combat state',async()=>{
  const {room,values}=fixture();
  const player={playerId:'one',x:.5,y:.5,hp:105,maxHp:105,downed:false,downedAt:0};
  await room.persistPlayerPosition(player);
  const saved=values.get('shared-world').playerStates.one;
  assert.equal(saved.hp,105);
  assert.equal(saved.maxHp,105);
});

test('Pathfinder reach is applied by the server when validating long-range strikes',async()=>{
  const {room,sockets,values}=fixture({players:[
    {playerId:'scout',username:'Scout',branch:'terrafort',job:'pathfinder',x:.58,y:.5,hp:100,maxHp:100,downed:false}
  ]});
  await room.webSocketMessage(sockets[0],JSON.stringify({type:'boss_strike'}));
  assert.equal(values.get('shared-world').boss.hp,155);
});

test('co-op mission start stores and applies the active seasonal encounter profile',async()=>{
  const {room,sockets,values}=fixture({players:[
    {playerId:'one',username:'One',branch:'terrafort',x:.5,y:.5,hp:100,maxHp:100,downed:false}
  ],world:{version:2,mission:{id:'',stage:0,collectCount:0,completed:false,participants:[],targets:{}},enemies:[],boss:{id:'',missionId:'',x:.5,y:.5,hp:190,maxHp:190,enraged:false,defeated:false,moveIndex:0}}});
  await room.webSocketMessage(sockets[0],JSON.stringify({type:'mission_start',missionId:'aether-01'}));
  const world=values.get('shared-world'),season=getV2SeasonalModifier(new Date());
  assert.equal(world.mission.seasonal.seasonKey,season.seasonKey);
  assert.equal(world.boss.maxHp,Math.round(190*.72*season.guardianHealth));
  assert.equal(world.enemies[0].maxHp,Math.round(65*1.08*season.enemyHealth));
});

test('signature abilities apply server-owned damage and cooldowns',async()=>{
  const {room,sockets,values}=fixture();
  await room.webSocketMessage(sockets[0],JSON.stringify({type:'ability',targetId:'aether-01-guardian'}));
  const boss=values.get('shared-world').boss;
  assert.equal(boss.hp,133);
  assert.ok(sockets[0].player.abilityCooldownUntil>Date.now());
  assert.ok(sockets[0].messages.some(message=>message.type==='ability_used'&&message.abilityId==='concordant-focus'));
  await room.webSocketMessage(sockets[0],JSON.stringify({type:'ability',targetId:'aether-01-guardian'}));
  assert.equal(values.get('shared-world').boss.hp,133);
  assert.ok(sockets[0].messages.some(message=>message.type==='ability_rejected'));
});

test('signature abilities reject targets outside server-measured reach',async()=>{
  const {room,sockets,values}=fixture();
  sockets[0].player.x=.95;sockets[0].player.y=.95;
  await room.webSocketMessage(sockets[0],JSON.stringify({type:'ability',targetId:'aether-01-guardian'}));
  assert.equal(values.get('shared-world').boss.hp,190);
  assert.equal(sockets[0].player.abilityCooldownUntil,undefined);
});

test('signature ability cooldown survives disconnect and reconnect persistence',async()=>{
  const {room,values}=fixture();
  const readyAt=Date.now()+7000;
  await room.persistPlayerPosition({playerId:'one',x:.5,y:.5,hp:100,downed:false,abilityCooldownUntil:readyAt});
  assert.equal(values.get('shared-world').playerStates.one.abilityCooldownUntil,readyAt);
});

test('monthly world event is initialized once for the matching mission and shared on reconnect',async()=>{
  const seasonal=getV2SeasonalModifier(new Date());
  const world={version:2,mission:{id:null,stage:0,collectCount:0,completed:false,participants:[]},enemies:[],boss:{id:'old',missionId:null,x:.5,y:.5,hp:100,maxHp:100,defeated:false}};
  const {room,sockets,values}=fixture({world});
  await room.webSocketMessage(sockets[0],JSON.stringify({type:'mission_start',missionId:seasonal.event.missionId}));
  const saved=values.get('shared-world');
  assert.equal(saved.worldEvent.id,seasonal.event.id);
  assert.equal(saved.worldEvent.key,seasonal.eventKey);
  assert.equal(saved.worldEvent.phase,'scouting');
  assert.equal(saved.worldEvent.completed,false);
  assert.deepEqual(saved.worldEvent.participants,[]);
  assert.ok(saved.worldEvent.nextPhaseAt>Date.now());
  assert.equal(sockets[0].messages.some(message=>message.type==='shared_world_state'&&message.world.worldEvent?.id===seasonal.event.id),true);
});

test('monthly event phase advances on its Durable Object alarm and broadcasts to the room',async()=>{
  const seasonal=getV2SeasonalModifier(new Date());
  const world={version:2,mission:{id:null,stage:0,collectCount:0,completed:false,participants:[]},enemies:[],boss:{id:'old',missionId:null,x:.5,y:.5,hp:100,maxHp:100,defeated:false}};
  const {room,sockets,values,alarms}=fixture({world});
  await room.webSocketMessage(sockets[0],JSON.stringify({type:'mission_start',missionId:seasonal.event.missionId}));
  const saved=values.get('shared-world');
  saved.worldEvent.nextPhaseAt=Date.now()-1;
  await values.set('shared-world',saved);
  await room.alarm();
  assert.equal(values.get('shared-world').worldEvent.phase,'trial');
  assert.ok(sockets[0].messages.some(message=>message.type==='shared_world_event_state'&&message.event.phase==='trial'));
  assert.ok(alarms.some(value=>Number.isFinite(value)));
});

test('accepted shared event objectives record individual contribution instead of counting room presence',async()=>{
  const seasonal=getV2SeasonalModifier(new Date());
  const world={version:2,mission:{id:null,stage:0,collectCount:0,completed:false,participants:[]},enemies:[],boss:{id:'old',missionId:null,x:.5,y:.5,hp:100,maxHp:100,defeated:false}};
  const {room,sockets,values}=fixture({world});
  await room.webSocketMessage(sockets[0],JSON.stringify({type:'mission_start',missionId:seasonal.event.missionId}));
  const current=values.get('shared-world');
  sockets[0].player.x=current.mission.targets.scout[0];
  sockets[0].player.y=current.mission.targets.scout[1];
  await room.webSocketMessage(sockets[0],JSON.stringify({type:'mission_objective',event:'contact'}));
  const event=values.get('shared-world').worldEvent;
  assert.equal(event.contributions.one.actions.contact,1);
  assert.equal(event.contributions.one.score,2);
  assert.deepEqual(event.participants,['one']);
  assert.equal(event.objectivePhase,'trial');
});

test('co-op mission start enforces the authenticated world-rank and realm gate',async()=>{
  const world={version:2,mission:{id:null,stage:0,collectCount:0,completed:false,participants:[]},enemies:[],boss:{id:'old',missionId:null,x:.5,y:.5,hp:100,maxHp:100,defeated:false}};
  const {room,sockets,values}=fixture({players:[{playerId:'low-rank',username:'Low Rank',branch:'terrafort',worldRank:40,x:.5,y:.5,hp:100,maxHp:100,downed:false}],world});
  await room.webSocketMessage(sockets[0],JSON.stringify({type:'mission_start',missionId:'frost-20'}));
  assert.equal(values.get('shared-world').mission.id,null);
  assert.ok(sockets[0].messages.some(message=>message.type==='mission_start_rejected'&&message.requiredRank===41));
});

test('monthly shared event completion records the final contributor before closing rewards',async()=>{
  const now=Date.now(),seasonal=getV2SeasonalModifier(new Date(now));
  const worldEvent=initializeV2SharedWorldEvent(createV2WorldEventState(seasonal,now),now);
  const world={
    version:2,
    mission:{id:seasonal.event.missionId,stage:4,collectCount:3,completed:false,participants:['one'],targets:{scout:[.5,.5]},updatedAt:now},
    worldEvent,
    enemies:[],
    playerPositions:{},
    playerStates:{},
    boss:{id:seasonal.event.missionId+'-guardian',missionId:seasonal.event.missionId,x:.5,y:.5,hp:0,maxHp:100,defeated:true}
  };
  const {room,sockets,values}=fixture({world});
  await room.webSocketMessage(sockets[0],JSON.stringify({type:'mission_objective',event:'report'}));
  const saved=values.get('shared-world');
  assert.equal(saved.mission.completed,true);
  assert.equal(saved.worldEvent.completed,true);
  assert.equal(saved.worldEvent.phase,'reporting');
  assert.equal(saved.worldEvent.objectivePhase,'completed');
  assert.equal(getV2WorldEventContribution(saved.worldEvent,'one').score,3);
  assert.deepEqual(saved.worldEvent.participants,['one']);
  assert.ok(sockets[0].messages.some(message=>message.type==='shared_world_event_state'&&message.event.completed));
});


test('server-assigned Concordance typing changes player strike damage against typed enemies',async()=>{
  const {room,sockets,values}=fixture({players:[{playerId:'typed',username:'Typed',branch:'terrafort',x:.5,y:.5,hp:100,maxHp:100,downed:false,concordanceTypes:['bastion','crown']}],world:{
    version:2,mission:{id:'aether-01',stage:2,collectCount:3,completed:false,participants:['typed'],targets:{}},
    enemies:[{id:'sentinel',x:.5,y:.5,hp:100,maxHp:100,defeated:false,concordanceTypes:['hunt']}],
    boss:{id:'guardian',missionId:'aether-01',x:.5,y:.5,hp:190,maxHp:190,defeated:false}
  }});
  await room.webSocketMessage(sockets[0],JSON.stringify({type:'enemy_strike',enemyId:'sentinel'}));
  assert.ok(values.get('shared-world').enemies[0].hp<57);
});

test('legacy players without Concordance typing keep neutral damage',async()=>{
  const {room,values,sockets}=fixture({players:[{playerId:'legacy',username:'Legacy',branch:'terrafort',x:.5,y:.5,hp:100,maxHp:100,downed:false}],world:{
    version:2,mission:{id:'aether-01',stage:2,collectCount:3,completed:false,participants:['legacy'],targets:{}},
    enemies:[{id:'sentinel',x:.5,y:.5,hp:100,maxHp:100,defeated:false,concordanceTypes:['hunt']}],
    boss:{id:'guardian',missionId:'aether-01',x:.5,y:.5,hp:190,maxHp:190,defeated:false}
  }});
  await room.webSocketMessage(sockets[0],JSON.stringify({type:'enemy_strike',enemyId:'sentinel'}));
  assert.ok(values.get('shared-world').enemies[0].hp>0);
});


test('world room schedules a role-aware pincer combo with a readable counterplay telegraph',async()=>{
 const now=Date.now();
 const {room,sockets,values}=fixture({world:{version:2,mission:{id:'aether-01',stage:2,collectCount:3,completed:false,difficulty:'hard',participants:['one'],targets:{},updatedAt:now},enemies:[
  {id:'flanker-a',role:'flanker',x:.2,y:.2,hp:50,maxHp:50,defeated:false,nextAttackAt:now+10000,moveSpeed:0},
  {id:'striker-a',role:'striker',x:.8,y:.8,hp:50,maxHp:50,defeated:false,nextAttackAt:now+10000,moveSpeed:0}
 ],boss:{id:'guardian',missionId:'aether-01',x:.5,y:.5,hp:190,maxHp:190,defeated:false,nextAttackAt:now+10000},updatedAt:now}});
 await room.alarm();
 const saved=values.get('shared-world');
 assert.equal(saved.enemyCombo.comboId,'pincer');
 assert.equal(saved.enemyCombo.partnerEnemyId,'striker-a');
 assert.ok(saved.enemyCombo.impactAt>now);
 assert.ok(sockets[0].messages.some(message=>message.type==='enemy_combo_telegraph'&&message.warning.includes('Counterplay')));
});

test('world room resolves a guarded enemy combo through server-owned player health',async()=>{
 const now=Date.now();
 const {room,sockets,values}=fixture({world:{version:2,mission:{id:'aether-01',stage:2,collectCount:3,completed:false,difficulty:'hard',participants:['one'],targets:{},updatedAt:now},enemies:[
  {id:'flanker-a',role:'flanker',x:.2,y:.2,hp:50,maxHp:50,defeated:false,nextAttackAt:now+10000,moveSpeed:0},
  {id:'striker-a',role:'striker',x:.8,y:.8,hp:50,maxHp:50,defeated:false,nextAttackAt:now+10000,moveSpeed:0}
 ],boss:{id:'guardian',missionId:'aether-01',x:.5,y:.5,hp:190,maxHp:190,defeated:false,nextAttackAt:now+10000},enemyCombo:{id:'pincer:test',comboId:'pincer',targetPlayerId:'one',enemyId:'flanker-a',partnerEnemyId:'striker-a',partnerRole:'striker',x:.5,y:.5,radius:.085,damage:18,impactAt:now-5,counterplay:['guard']},updatedAt:now}});
 sockets[0].player.guardUntil=now+5000;
 await room.alarm();
 assert.equal(sockets[0].player.hp,91);
 assert.ok(sockets[0].messages.some(message=>message.type==='self_combat_state'&&message.source==='enemy-combo'&&message.guarded));
 assert.ok(sockets[0].messages.some(message=>message.type==='enemy_combo_resolved'&&message.damage===9));
 assert.equal(values.get('shared-world').enemyCombo,null);
});


test('world room uses realm-authored boss identity, phase and counterplay telegraphs',async()=>{
 const now=Date.now();
 const {room,sockets,values}=fixture({world:{version:2,mission:{id:'aether-01',stage:2,collectCount:3,completed:false,difficulty:'hard',participants:['one'],targets:{},updatedAt:now},enemies:[],boss:{id:'guardian',missionId:'aether-01',x:.5,y:.5,hp:190,maxHp:190,defeated:false,nextAttackAt:now-1,moveIndex:0,telegraph:null},updatedAt:now}});
 await room.alarm();
 const warning=sockets[0].messages.find(message=>message.type==='boss_telegraph');
 assert.equal(warning.bossName,'The Resonant Warden');
 assert.equal(warning.phaseLabel,'Resonance Awakening');
 assert.equal(warning.attackName,'Lattice Pulse');
 assert.ok(warning.mechanic.includes('ring'));
 assert.ok(warning.counterplay.length>=2);
 assert.ok(warning.warning.includes('Counterplay'));
 assert.equal(values.get('shared-world').boss.telegraph.phase,'resonance-awakening');
});


test('world room cancels a coordinated combo when its partner is defeated before impact',async()=>{
 const now=Date.now();
 const {room,sockets,values}=fixture({world:{version:2,mission:{id:'aether-01',stage:2,collectCount:3,completed:false,difficulty:'hard',participants:['one'],targets:{},updatedAt:now},enemies:[
  {id:'flanker-a',role:'flanker',x:.2,y:.2,hp:50,maxHp:50,defeated:false,nextAttackAt:now+10000,moveSpeed:0},
  {id:'striker-a',role:'striker',x:.8,y:.8,hp:0,maxHp:50,defeated:true,nextAttackAt:now+10000,moveSpeed:0}
 ],boss:{id:'guardian',missionId:'aether-01',x:.5,y:.5,hp:190,maxHp:190,defeated:false,nextAttackAt:now+10000},enemyCombo:{id:'pincer:test-disrupted',comboId:'pincer',targetPlayerId:'one',enemyId:'flanker-a',partnerEnemyId:'striker-a',partnerRole:'striker',x:.5,y:.5,radius:.085,damage:18,impactAt:now-5,counterplay:['guard']},updatedAt:now}});
 await room.alarm();
 assert.equal(sockets[0].player.hp,100);
 assert.ok(sockets[0].messages.some(message=>message.type==='enemy_combo_resolved'&&message.damage===0));
 assert.equal(values.get('shared-world').enemyCombo,null);
});

test('standard mission parties reject a fifth commander before joining the shared encounter',async()=>{
  const world={version:2,mission:{id:'aether-01',stage:1,collectCount:0,trialSolved:false,completed:false,participants:['two','three','four','five'],targets:{},updatedAt:Date.now()},enemies:[],boss:{id:'aether-01-guardian',missionId:'aether-01',x:.5,y:.5,hp:190,maxHp:190,defeated:false},updatedAt:Date.now()};
  const {room,sockets,values}=fixture({world});
  await room.webSocketMessage(sockets[0],JSON.stringify({type:'mission_start',missionId:'aether-01',difficulty:'medium'}));
  assert.equal(sockets[0].messages.at(-1)?.type,'mission_start_rejected');
  assert.equal(sockets[0].messages.at(-1)?.partyLimit,4);
  assert.deepEqual(values.get('shared-world').mission.participants,['two','three','four','five']);
});

test('designated six-commander world events accept a sixth participant but reject a seventh',async()=>{
  const participants=['two','three','four','five','six'];
  const world={version:2,mission:{id:'aether-01',stage:1,collectCount:0,trialSolved:false,completed:false,participants,targets:{},updatedAt:Date.now()},worldEvent:{id:'event-1',key:'event-key',missionId:'aether-01',endsAt:Date.now()+3600000,phase:'scouting',phaseIndex:0,completed:false,participants:[],contributions:{},progress:1},enemies:[],boss:{id:'aether-01-guardian',missionId:'aether-01',x:.5,y:.5,hp:190,maxHp:190,defeated:false},updatedAt:Date.now()};
  const {room,sockets,values}=fixture({world});
  await room.webSocketMessage(sockets[0],JSON.stringify({type:'mission_start',missionId:'aether-01',difficulty:'medium'}));
  assert.equal(values.get('shared-world').mission.participants.includes('one'),true);
  assert.equal(values.get('shared-world').mission.maxPartySize,6);
  const seventhWorld={...values.get('shared-world'),mission:{...values.get('shared-world').mission,participants:['two','three','four','five','six','seven']}};
  const second=fixture({world:seventhWorld});
  await second.room.webSocketMessage(second.sockets[0],JSON.stringify({type:'mission_start',missionId:'aether-01',difficulty:'medium'}));
  assert.equal(second.sockets[0].messages.at(-1)?.type,'mission_start_rejected');
  assert.equal(second.sockets[0].messages.at(-1)?.partyLimit,6);
});

test('co-op mission roster records the authenticated active character rather than an unbound display identity',async()=>{
  const {room,sockets,values}=fixture({players:[{playerId:'one',username:'One',branch:'terrafort',x:.5,y:.5,hp:100,maxHp:100,downed:false,characterId:'one:slot:2',characterSlot:2,characterName:'Ashwing',characterKind:'Magical Creature',characterVariant:'Ember Dragon',characterRole:'main'}]});
  await room.webSocketMessage(sockets[0],JSON.stringify({type:'mission_start',missionId:'aether-01',difficulty:'medium'}));
  const saved=values.get('shared-world').mission;
  assert.deepEqual(saved.participantCharacters,[{playerId:'one',characterId:'one:slot:2',characterSlot:2,name:'Ashwing',kind:'Magical Creature',variant:'Ember Dragon',role:'main'}]);
});

test('a full-party wipe creates a durable defeat report, restores commanders and issues no victory rewards',async()=>{
  const downedAt=Date.now()-31000;
  const players=[
    {playerId:'one',username:'One',branch:'terrafort',x:.5,y:.5,hp:0,maxHp:100,downed:true,downedAt},
    {playerId:'two',username:'Two',branch:'naval',x:.52,y:.5,hp:0,maxHp:100,downed:true,downedAt}
  ];
  const world={version:2,mission:{id:'aether-01',stage:2,collectCount:3,completed:false,failed:false,difficulty:'hard',participants:['one','two'],participantCharacters:[{playerId:'one',characterId:'one:slot:1',characterSlot:1,name:'One',kind:'Human',variant:'Hybrid'},{playerId:'two',characterId:'two:slot:2',characterSlot:2,name:'Tidecaller',kind:'Magical Creature',variant:'Leviathan'}],targets:{},updatedAt:Date.now()},enemies:[],playerStates:{one:{hp:0,downed:true,downedAt},two:{hp:0,downed:true,downedAt}},boss:{id:'aether-01-guardian',missionId:'aether-01',x:.5,y:.56,hp:190,maxHp:190,defeated:false},updatedAt:Date.now()};
  const {room,sockets,values}=fixture({players,world});
  await room.alarm();
  const saved=values.get('shared-world');
  assert.equal(saved.mission.completed,true);
  assert.equal(saved.mission.failed,true);
  assert.equal(saved.mission.outcome,'defeat');
  assert.equal(saved.mission.failureReport.outcome,'defeat');
  assert.deepEqual(saved.mission.failureReport.participantCharacters.map(item=>item.name),['One','Tidecaller']);
  assert.equal(saved.mission.partyRewards,null);
  assert.equal(saved.playerStates.one.hp,30);
  assert.equal(saved.playerStates.two.hp,30);
  assert.ok(sockets.every(socket=>socket.player.downed===false&&socket.player.hp===30));
  assert.ok(sockets[0].messages.some(message=>message.type==='mission_failed'&&message.report.outcome==='defeat'));
});

test('party victory reports preserve active character roster and an explicit victory outcome',async()=>{
  const world={version:2,mission:{id:'aether-01',stage:4,collectCount:3,trialSolved:true,completed:false,participants:['one'],participantCharacters:[{playerId:'one',characterId:'one:slot:1',characterSlot:1,name:'Commander',kind:'Human',variant:'Hybrid'}],targets:{scout:[.5,.5]},relays:[false,false],updatedAt:Date.now()},enemies:[{id:'enemy-1',defeated:true}],boss:{id:'aether-01-guardian',missionId:'aether-01',hp:0,maxHp:190,defeated:true},updatedAt:Date.now()};
  world.turnBattle={events:[{type:'party-attack',actorId:'one:slot:1',targetId:'enemy',amount:21,round:1,text:'A focused strike.'}]};
  const {room,sockets,values}=fixture({world});
  sockets[0].player.x=.5;sockets[0].player.y=.5;sockets[0].player.movementTelemetry={missionId:'aether-01',steps:12,distance:.42,sprintSeconds:1.2,movingSeconds:4.8};
  await room.webSocketMessage(sockets[0],JSON.stringify({type:'mission_objective',event:'report'}));
  const saved=values.get('shared-world').mission;
  assert.equal(saved.outcome,'victory');
  assert.equal(saved.failed,false);
  assert.equal(saved.victoryReport.outcome,'victory');
  assert.deepEqual(saved.victoryReport.participantCharacters.map(item=>item.name),['Commander']);
  assert.equal(saved.victoryReport.movement[0].steps,12);
  assert.equal(saved.victoryReport.movement[0].sprintSeconds,1.2);
  assert.equal(saved.victoryReport.combatTelemetry[0].amount,21);
  assert.equal(saved.partyRewards.claimState,'pending');
});

test('WorldRoom activates turn-based squad mode, validates active turns and syncs victory to the shared field',async()=>{
  const players=[
    {playerId:'one',username:'One',branch:'terrafort',x:.5,y:.5,hp:100,maxHp:100,downed:false,characterId:'one:slot:1',characterSlot:1,characterName:'Aster',characterKind:'Human',characterVariant:'Knight'},
    {playerId:'two',username:'Two',branch:'naval',x:.52,y:.5,hp:100,maxHp:100,downed:false,characterId:'two:slot:2',characterSlot:2,characterName:'Ashwing',characterKind:'Magical Creature',characterVariant:'Ember Dragon'}
  ];
  const world={version:2,mission:{id:'aether-01',stage:2,collectCount:3,completed:false,participants:['one','two'],participantCharacters:players.map(p=>({playerId:p.playerId,characterId:p.characterId,characterSlot:p.characterSlot,name:p.characterName,kind:p.characterKind,variant:p.characterVariant})),tacticalMode:false,difficulty:'medium',targets:{},updatedAt:Date.now()},enemies:[{id:'enemy-1',name:'Sentinel',role:'striker',hp:18,maxHp:18,defeated:false,attackDamage:8}],boss:{id:'guardian',missionId:'aether-01',name:'Oathbound Guardian',x:.5,y:.56,hp:18,maxHp:18,defeated:false},playerStates:{},updatedAt:Date.now()};
  world.turnBattle=createV3TurnBattle({missionId:'aether-01',difficulty:'medium',participants:world.mission.participantCharacters,enemies:world.enemies,boss:world.boss});
  const {room,sockets,values}=fixture({players,world});
  await room.webSocketMessage(sockets[0],JSON.stringify({type:'tactical_mode',enabled:true}));
  assert.equal(values.get('shared-world').mission.tacticalMode,true);
  assert.ok(sockets[0].messages.some(message=>message.type==='tactical_battle_state'&&message.enabled===true));
  await room.webSocketMessage(sockets[0],JSON.stringify({type:'tactical_action',action:'attack',targetId:'enemy-1'}));
  assert.equal(values.get('shared-world').enemies[0].hp,0);
  assert.equal(values.get('shared-world').turnBattle.activeActorId,'two');
  await room.webSocketMessage(sockets[0],JSON.stringify({type:'tactical_action',action:'attack',targetId:'guardian'}));
  assert.ok(sockets[0].messages.some(message=>message.type==='tactical_action_rejected'));
  await room.webSocketMessage(sockets[1],JSON.stringify({type:'tactical_action',action:'attack',targetId:'guardian'}));
  const saved=values.get('shared-world');
  assert.equal(saved.turnBattle.outcome,'victory');
  assert.equal(saved.boss.defeated,true);
  assert.equal(saved.enemies.every(enemy=>enemy.defeated),true);
});

test('turn-based squad mode pauses the real-time guardian alarm while preserving recovery checks',async()=>{
  const players=[{playerId:'one',username:'One',branch:'terrafort',x:.5,y:.5,hp:100,maxHp:100,downed:false}];
  const world={version:2,mission:{id:'aether-01',stage:2,collectCount:3,completed:false,participants:['one'],participantCharacters:[{playerId:'one',characterId:'one:slot:1',characterSlot:1,name:'Aster',kind:'Human',variant:'Hybrid'}],tacticalMode:true,difficulty:'medium',targets:{},updatedAt:Date.now()},enemies:[],boss:{id:'guardian',missionId:'aether-01',name:'Guardian',x:.5,y:.56,hp:180,maxHp:180,defeated:false},playerStates:{one:{hp:100,downed:false,downedAt:0}},updatedAt:Date.now()};
  world.turnBattle=createV3TurnBattle({missionId:'aether-01',participants:world.mission.participantCharacters,boss:world.boss});
  const {room,sockets,values,alarms}=fixture({players,world});
  await room.alarm();
  assert.equal(values.get('shared-world').boss.telegraph,undefined);
  assert.equal(sockets[0].player.hp,100);
  assert.ok(alarms.includes(Date.now()+1000)||alarms.some(value=>value>Date.now()&&value<=Date.now()+1100));
});

test('a companion-only lineup cannot start a battle without a designated main character',async()=>{
  const world={version:2,mission:{id:null,stage:0,collectCount:0,completed:false,participants:[]},enemies:[],boss:{id:'old',missionId:null,x:.5,y:.5,hp:100,maxHp:100,defeated:false},updatedAt:Date.now()};
  const players=[{playerId:'companion-only',username:'Companion',branch:'terrafort',x:.5,y:.5,hp:100,maxHp:100,downed:false,characterSlot:2,characterRole:'companion',characterId:'companion-only:slot:2',characterName:'Ashwing',characterKind:'Magical Creature',characterVariant:'Ember Dragon'}];
  const {room,sockets,values}=fixture({players,world});
  await room.webSocketMessage(sockets[0],JSON.stringify({type:'mission_start',missionId:'aether-01',difficulty:'medium'}));
  assert.equal(sockets[0].messages.at(-1)?.type,'mission_start_rejected');
  assert.match(sockets[0].messages.at(-1)?.reason,/main character/i);
  assert.equal(values.get('shared-world').mission.id,null);
});

test('a disconnected active commander yields the tactical turn to the next connected squad member',async()=>{
  const players=[
    {playerId:'one',username:'One',branch:'terrafort',x:.5,y:.5,hp:100,maxHp:100,downed:false},
    {playerId:'two',username:'Two',branch:'naval',x:.52,y:.5,hp:100,maxHp:100,downed:false}
  ];
  const characters=[{playerId:'one',characterId:'one:slot:1',characterSlot:1,name:'Aster',kind:'Human',variant:'Knight',role:'main'},{playerId:'two',characterId:'two:slot:2',characterSlot:2,name:'Ashwing',kind:'Magical Creature',variant:'Ember Dragon',role:'companion'}];
  const world={version:2,mission:{id:'aether-01',stage:2,completed:false,participants:['one','two'],participantCharacters:characters,tacticalMode:true,difficulty:'medium',targets:{},updatedAt:Date.now()},enemies:[],boss:{id:'guardian',missionId:'aether-01',hp:100,maxHp:100,defeated:false},playerStates:{},updatedAt:Date.now()};
  world.turnBattle=createV3TurnBattle({missionId:'aether-01',participants:characters,boss:world.boss});
  const {room,sockets,values}=fixture({players,world});
  assert.equal(values.get('shared-world').turnBattle.activeActorId,'one');
  await room.webSocketClose(sockets[0],1000,'test disconnect');
  assert.equal(values.get('shared-world').turnBattle.activeActorId,'two');
});

test('mission start binds the active server attempt to its validated room before the party begins',async()=>{
  const roomId='11111111-1111-4111-8111-111111111111',attemptId='22222222-2222-4222-8222-222222222222';
  const world={version:2,mission:{id:null,stage:0,collectCount:0,completed:false,participants:[]},enemies:[],boss:{id:'old',missionId:null,x:.5,y:.5,hp:100,maxHp:100,defeated:false},updatedAt:Date.now()};
  const players=[{playerId:'one',username:'One',branch:'terrafort',x:.5,y:.5,hp:100,maxHp:100,downed:false,roomId,characterSlot:1,characterRole:'main'}];
  const {room,sockets,values}=fixture({players,world});
  const updates=[];
  room.env={
    DB:{
      prepare(sql){
        return {
          bind(...args){
            return {
              first:async()=>sql.includes('world_event_members')?{room_id:roomId}:sql.includes('v2_mission_attempts')?{room_id:null,completed_at:null}:null,
              run:async()=>{updates.push({sql,args});return {meta:{changes:1}};}
            };
          }
        };
      }
    }
  };
  await room.webSocketMessage(sockets[0],JSON.stringify({type:'mission_start',missionId:'aether-01',difficulty:'medium',attemptId}));
  assert.equal(updates.length,1);
  assert.deepEqual(updates[0].args,[roomId,updates[0].args[1],attemptId,'one','aether-01',roomId]);
  assert.equal(values.get('shared-world').mission.id,'aether-01');
});

test('mission start attaches the selected Light or Dark campaign briefing to the live realm mission',async()=>{
 const players=[{playerId:'dark-commander',username:'Dark Commander',branch:'terrafort',campaign:'dark',campaignSelected:true,campaignBranch:'Dreadmarch Covenant',worldRank:41,x:.5,y:.5,hp:100,maxHp:100,downed:false,characterSlot:1,characterRole:'main',characterId:'dark-commander:slot:1',characterName:'Commander',characterKind:'Human',characterVariant:'Hybrid'}];
 const world={version:2,mission:{id:null,stage:0,collectCount:0,completed:false,participants:[]},enemies:[],boss:{id:'frost-01-guardian',missionId:null,x:.5,y:.5,hp:100,maxHp:100,defeated:false}};
 const {room,sockets,values}=fixture({players,world});
 await room.webSocketMessage(sockets[0],JSON.stringify({type:'mission_start',missionId:'frost-01',difficulty:'hard'}));
 const savedWorld=values.get('shared-world');
 assert.equal(savedWorld.mission.campaign,'dark');
 assert.equal(savedWorld.mission.campaignBranch,'Dreadmarch Covenant');
 assert.equal(savedWorld.mission.campaignBriefing.title,'The Winter Throne');
 assert.equal(savedWorld.mission.campaignBriefing.difficulty,'Hard');
 assert.equal(savedWorld.mission.campaignObjectives.length,3);
 assert.ok(savedWorld.mission.campaignObjectives.every(objective=>objective.completed===false));
 const scout=savedWorld.mission.targets.scout;sockets[0].player.x=scout[0];sockets[0].player.y=scout[1];sockets[0].player.lastMessageAt=0;
 await room.webSocketMessage(sockets[0],JSON.stringify({type:'mission_objective',event:'contact'}));
 assert.equal(values.get('shared-world').mission.campaignObjectives[0].completed,true);
});

test('Light and Dark commanders cannot join the same active campaign operation',async()=>{
 const players=[{playerId:'dark-commander',username:'Dark Commander',branch:'terrafort',campaign:'dark',campaignBranch:'Dreadmarch Covenant',worldRank:41,x:.5,y:.5,hp:100,maxHp:100,downed:false,characterSlot:1,characterRole:'main',characterId:'dark-commander:slot:1',characterName:'Commander',characterKind:'Human',characterVariant:'Hybrid'}];
 const world={version:2,mission:{id:'aether-01',completed:false,campaign:'light',participants:['light-commander'],participantCharacters:[{playerId:'light-commander',role:'main'}]},enemies:[],boss:{id:'aether-01-guardian',missionId:'aether-01',hp:100,maxHp:100,defeated:false}};
 const {room,sockets,values}=fixture({players,world});
 await room.webSocketMessage(sockets[0],JSON.stringify({type:'mission_start',missionId:'aether-01',difficulty:'medium'}));
 assert.equal(sockets[0].messages.at(-1)?.type,'mission_start_rejected');
 assert.match(sockets[0].messages.at(-1)?.reason,/Light and Dark/i);
 assert.equal(values.get('shared-world').mission.participants.length,1);
});

test('campaign chapters require the previous operation to be claimed for the same campaign',async()=>{
 const players=[{playerId:'light-commander',username:'Light Commander',branch:'terrafort',campaign:'light',campaignSelected:true,campaignBranch:'Terrafort Legion',worldRank:6,x:.5,y:.5,hp:100,maxHp:100,downed:false,characterSlot:1,characterRole:'main',characterId:'light-commander:slot:1'}];
 const world={version:2,mission:{id:null,stage:0,collectCount:0,completed:false,participants:[]},enemies:[],boss:{id:'verdant-01-guardian',missionId:null,x:.5,y:.5,hp:100,maxHp:100,defeated:false}};
 const {room,sockets}=fixture({players,world,env:{DB:{prepare(sql){return {bind(){return this;},async first(){return null;}};}}}});
 await room.webSocketMessage(sockets[0],JSON.stringify({type:'mission_start',missionId:'verdant-01',difficulty:'easy'}));
 const rejection=sockets[0].messages.at(-1);
 assert.equal(rejection?.type,'mission_start_rejected');
 assert.equal(rejection?.prerequisite,'aether-20');
 assert.match(rejection?.reason,/previous campaign operation/i);
});

test('Endgame field operations scale patrol and guardian durability and damage beyond Hard',async()=>{
 const create=async difficulty=>{
  const players=[{playerId:'endgame-player',username:'Endgame Player',branch:'terrafort',worldRank:60,x:.5,y:.5,hp:100,maxHp:100,downed:false,characterSlot:1,characterRole:'main'}];
  const world={version:2,mission:{id:null,stage:0,collectCount:0,completed:false,participants:[]},enemies:[],boss:{id:'guardian',missionId:null,x:.5,y:.5,hp:100,maxHp:100,defeated:false}};
  const {room,sockets,values}=fixture({players,world});
  await room.webSocketMessage(sockets[0],JSON.stringify({type:'mission_start',missionId:'frost-01',difficulty}));
  return values.get('shared-world');
 };
 const hard=await create('hard'),endgame=await create('endgame');
 assert.ok(endgame.boss.maxHp>hard.boss.maxHp);
 assert.ok(endgame.enemies[0].maxHp>hard.enemies[0].maxHp);
 assert.ok(endgame.enemies[0].attackDamage>hard.enemies[0].attackDamage);
});
