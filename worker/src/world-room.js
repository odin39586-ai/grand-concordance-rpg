import { MISSION_COMBAT } from './mission-combat.js';
import { V2_WORLD_MISSIONS } from './v2-world.js';
import { getV2GuardianPhase, getV2GuardianMove } from './v2-encounter-director.js';
import { getV2MissionEnemyProfile } from './v2-enemy-director.js';
import { validateV2TrialProof } from './v2-trials.js';
import { normalizeV2CharacterJob, v2JobProfile, v2JobAbility } from './v2-character-jobs.js';
import { getV2SeasonalModifier, createV2WorldEventState } from './v2-seasonal.js';
import { initializeV2SharedWorldEvent, normalizeV2SharedWorldEvent, advanceV2SharedWorldEvent, recordV2WorldEventContribution, completeV2SharedWorldEvent } from './v2-world-events.js';
import { V2_COMPANION_GEAR, normalizeCompanionGear } from './v2-companion-systems.js';
import { V2_REALM_GATES } from './v2-ranks.js';
import { getV3TypeEffectiveness, validateV3CharacterTyping } from './v3-affinities.js';
import { getV3CombatDifficulty, scaleV3EnemyTelegraph, buildV3EncounterBrief, evaluateV3TacticalOptions, selectV3EnemyTarget, selectV3SupportHealTarget, buildV3EnemyComboTelegraph, resolveV3TeamComboStrike, getV3BossPhase, getV3BossMove, getV3BossEncounter } from './v3-tactics.js';
import { createV3TurnBattle, addV3TurnParticipant, resolveV3TurnAction } from './v3-turn-battle.js';
import { V3_CAMPAIGN_REALMS,getV3CampaignChapter } from './v3-campaigns.js';
import { getV3EndgameDungeon } from './v3-endgame-dungeons.js';
export class WorldRoom {
  constructor(state, env) {
    this.state = state;
    this.env = env;
  }

  async fetch(request) {
    const requestUrl = new URL(request.url);
    // This path is called only through the Worker-owned Durable Object binding;
    // the public Worker exposes no route that forwards arbitrary reads here.
    if (request.method === "GET" && requestUrl.pathname === "/internal/state") {
      return new Response(JSON.stringify(await this.getWorldState()), { status: 200, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
    }
    if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket") {
      return new Response("WebSocket upgrade required.", { status: 426 });
    }
    const playerId = request.headers.get("X-Player-Id") || "";
    const username = request.headers.get("X-Player-Name") || "Commander";
    const savedBranch = String(request.headers.get("X-Player-Branch") || "vanguard").toLowerCase();
    const branch = ["terrafort", "naval", "aerial", "vanguard"].includes(savedBranch) ? savedBranch : "vanguard";
    const campaignSelected=request.headers.get("X-Player-Campaign-Selected")==="1";
    const campaignHeader=request.headers.get("X-Player-Campaign");
    const campaign=campaignSelected?(campaignHeader==="dark"?"dark":"light"):null;
    const campaignBranch=campaignSelected?String(request.headers.get("X-Player-Campaign-Branch")||"Terrafort Legion").slice(0,64):null;
    const job=normalizeV2CharacterJob(request.headers.get("X-Player-Job"));
    let concordanceTypes=[];
    try { const parsedTypes=JSON.parse(request.headers.get("X-Player-Types")||"[]"); const checked=validateV3CharacterTyping(parsedTypes); if(checked.ok)concordanceTypes=[checked.primaryType,...(checked.secondaryType?[checked.secondaryType]:[])]; } catch {}
    const worldRank=Math.max(0,Math.min(100,Math.floor(Number(request.headers.get("X-Player-World-Rank"))||0)));
    const characterSlot=Math.max(1,Math.min(3,Math.floor(Number(request.headers.get("X-Player-Character-Slot"))||1)));
    const characterId=String(request.headers.get("X-Player-Character-Id")||playerId+":slot:"+characterSlot).slice(0,96);
    const characterName=String(request.headers.get("X-Player-Character-Name")||username||"Commander").replace(/[<>\\u0000-\\u001f]/g,"").trim().slice(0,24)||"Commander";
    const characterKind=request.headers.get("X-Player-Character-Kind")==="Magical Creature"?"Magical Creature":"Human";
    const characterVariant=String(request.headers.get("X-Player-Character-Variant")||"Hybrid").replace(/[<>\\u0000-\\u001f]/g,"").trim().slice(0,40)||"Hybrid";
    const characterRole=request.headers.get("X-Player-Character-Role")==="main"||characterSlot===1?"main":"companion";
    const roomId=String(request.headers.get("X-World-Room-Id")||"").slice(0,64);
    const characterRecord={playerId,characterId,characterSlot,name:characterName,kind:characterKind,variant:characterVariant,role:characterRole};
    let companionBonuses={};
    try {
      const gear=normalizeCompanionGear(JSON.parse(request.headers.get("X-Player-Gear")||"{}"));
      for(const id of Object.values(gear.equipped)){const bonus=V2_COMPANION_GEAR[id]?.bonus||{};for(const [key,value] of Object.entries(bonus))companionBonuses[key]=(companionBonuses[key]||0)+Number(value||0);}
    } catch {}
    // This header is injected by the authenticated Worker from the saved onboarding
    // profile, never accepted directly from the browser.
    try {
      const starter=JSON.parse(request.headers.get("X-Player-Starter-Specialty")||"null");
      if(starter&&typeof starter==="object"){
        for(const key of ["damage","damageReduction"]){
          const value=Number(starter[key]);
          if(Number.isFinite(value)&&value>0&&value<=0.05)companionBonuses[key]=(companionBonuses[key]||0)+value;
        }
        const health=Number(starter.maxHealth);
        if(Number.isFinite(health)&&health>0&&health<=5)companionBonuses.maxHealth=(companionBonuses.maxHealth||0)+health;
      }
    } catch {}
    if (!playerId) return new Response("Unauthorized.", { status: 401 });
    const sockets = this.state.getWebSockets();
    const world = await this.getWorldState();
    if (sockets.length >= 10) return new Response("This co-op room is full.", { status: 409 });
    if (sockets.some(socket => socket.deserializeAttachment()?.playerId === playerId)) {
      return new Response("This commander is already connected to the room.", { status: 409 });
    }
    const activeMission = world.mission?.id && !world.mission.completed;
    const partyLimit = world.worldEvent?.missionId === world.mission?.id && !world.worldEvent.completed && Number(world.worldEvent.endsAt) > Date.now() ? 6 : 4;
    const otherMainCharacter=(world.mission?.participantCharacters||[]).some(item=>item.playerId!==playerId&&item.role==="main");
    if(activeMission&&characterRole!=="main"&&!otherMainCharacter)return new Response("At least one designated main character must remain in the active mission party.",{status:409});
    if (activeMission && !world.mission.participants.includes(playerId) && world.mission.participants.length >= partyLimit) {
      return new Response("This mission party is full. Standard operations support four commanders; designated world events support six.", { status: 409 });
    }

    const pair = new WebSocketPair();
    const client = pair[0];
    const server = pair[1];
    this.state.acceptWebSocket(server);
    if(world.worldEvent&&!world.worldEvent.completed&&Number(world.worldEvent.nextPhaseAt)>0)await this.state.storage.setAlarm(world.worldEvent.nextPhaseAt);
    if(world.mission?.id&&!world.mission.completed&&!world.mission.participants.includes(playerId))world.mission.participants.push(playerId);
    if(world.mission?.id&&!world.mission.completed){
      world.mission.participantCharacters=Array.isArray(world.mission.participantCharacters)?world.mission.participantCharacters:[];
      const existingCharacter=world.mission.participantCharacters.findIndex(item=>item.playerId===playerId);
      if(existingCharacter>=0)world.mission.participantCharacters[existingCharacter]=characterRecord;else world.mission.participantCharacters.push(characterRecord);
      world.mission.updatedAt=Date.now();world.updatedAt=Date.now();
      await this.state.storage.put("shared-world",world);
    }
    const savedPosition = world.playerPositions?.[playerId];
    const savedCombat = world.playerStates?.[playerId] || {};
    const activeCombat = !!world.mission?.id && !world.mission.completed && Number(world.mission.stage)>=2;
    const expiredDowned = activeCombat && !!savedCombat.downed && Date.now()-Number(savedCombat.downedAt||Date.now())>=30000;
    const maxHp=100+Math.max(0,Math.min(5,Number(companionBonuses.maxHealth)||0));
    characterRecord.damageBonus=Math.max(0,Math.min(.2,Number(companionBonuses.damage)||0));
    characterRecord.damageReduction=Math.max(0,Math.min(.2,Number(companionBonuses.damageReduction)||0));
    characterRecord.maxHp=maxHp;
    const player = {
      playerId,
      username: String(username).slice(0, 24),
      characterId,characterSlot,characterName,characterKind,characterVariant,characterRole,roomId,
      campaign,campaignBranch,campaignSelected,
      x: Number.isFinite(Number(savedPosition?.x)) ? Math.max(0.01, Math.min(0.99, Number(savedPosition.x))) : 0.5,
      y: Number.isFinite(Number(savedPosition?.y)) ? Math.max(0.04, Math.min(0.99, Number(savedPosition.y))) : 0.82,
      branch,
      job,
      concordanceTypes,
      worldRank,
      companionBonuses,
      movementTelemetry:{missionId:null,steps:0,distance:0,sprintSeconds:0,movingSeconds:0},
      joinedAt: Date.now(),
      lastMessageAt: 0,
      hp: activeCombat && Number.isFinite(Number(savedCombat.hp)) ? Math.max(0,Math.min(maxHp,Number(savedCombat.hp))) : maxHp,
      maxHp,
      downed: activeCombat && !expiredDowned && !!savedCombat.downed,
      downedAt: activeCombat && !expiredDowned ? Number(savedCombat.downedAt)||0 : 0,
      recoveredAt: expiredDowned ? Date.now() : Number(savedCombat.recoveredAt)||0,
      guardUntil: activeCombat ? Number(savedCombat.guardUntil)||0 : 0,
      guardCooldownUntil: activeCombat ? Number(savedCombat.guardCooldownUntil)||0 : 0,
      evadeUntil: activeCombat ? Number(savedCombat.evadeUntil)||0 : 0,
      evadeCooldownUntil: activeCombat ? Number(savedCombat.evadeCooldownUntil)||0 : 0,
      lastReviveAt: activeCombat ? Number(savedCombat.lastReviveAt)||0 : 0,
      abilityCooldownUntil: activeCombat ? Number(savedCombat.abilityCooldownUntil)||0 : 0,
      lastMoveAt: 0
    };
    if(expiredDowned){player.hp=30;player.downed=false;}
    if(world.turnBattle&&!world.mission?.completed){const joined=addV3TurnParticipant(world.turnBattle,characterRecord,[...sockets.map(socket=>socket.deserializeAttachment()?.playerId).filter(Boolean),playerId],Date.now());if(joined.ok){world.turnBattle=joined.state;world.updatedAt=Date.now();await this.state.storage.put("shared-world",world);}}
    server.serializeAttachment(player);
    await this.persistPlayerPosition(player);
    server.send(JSON.stringify({ type: "welcome", player, players: this.getPlayers().filter(item => item.playerId !== playerId), world }));
    this.broadcast({ type: "player_joined", player }, server);
    return new Response(null, { status: 101, webSocket: client });
  }

  ensureTurnBattle(world, now=Date.now()) {
    if(!world?.mission?.id||world.mission.completed||Number(world.mission.stage)<2||world.turnBattle)return false;
    const records=Array.isArray(world.mission.participantCharacters)?world.mission.participantCharacters:[];
    const participants=(world.mission.participants||[]).map(playerId=>records.find(item=>item.playerId===playerId)||{playerId,characterId:playerId+":slot:1",characterSlot:1,name:"Commander",kind:"Human",variant:"Hybrid"});
    world.turnBattle=createV3TurnBattle({missionId:world.mission.id,difficulty:world.mission.difficulty||"medium",participants,enemies:world.enemies||[],boss:world.boss,now});
    for(const actor of world.turnBattle.actors){if(actor.team==="party"){const saved=world.playerStates?.[actor.playerId];if(saved){actor.maxHp=Math.max(100,Math.min(105,Number(saved.maxHp)||100));actor.hp=Math.max(0,Math.min(actor.maxHp,Number(saved.hp)||0));if(saved.downed)actor.hp=0;}}else{const enemy=world.enemies?.find(item=>item.id===actor.id);if(enemy)actor.hp=Math.max(0,Number(enemy.hp)||0);if(world.boss?.id===actor.id)actor.hp=Math.max(0,Number(world.boss.hp)||0);}}
    const connectedIds=this.state.getWebSockets().map(socket=>socket.deserializeAttachment()?.playerId).filter(Boolean);
    const current=participants.find(item=>connectedIds.includes(item.playerId));
    if(current){const joined=addV3TurnParticipant(world.turnBattle,current,connectedIds,now);if(joined.ok)world.turnBattle=joined.state;}
    world.mission.tacticalMode=!!world.mission.tacticalMode;
    return true;
  }

  missionTargets(missionId) {
    const plans = [
      { scout:[.18,.36], sigils:[[.25,.25],[.77,.42],[.49,.57]], cache:[.84,.79], relays:[[.28,.32],[.72,.58]], enemies:[[.68,.64],[.34,.56]] },
      { scout:[.78,.22], sigils:[[.22,.68],[.51,.28],[.82,.57]], cache:[.17,.78], relays:[[.28,.32],[.72,.72]], enemies:[[.42,.48],[.72,.72]] },
      { scout:[.5,.18], sigils:[[.18,.46],[.8,.24],[.64,.72]], cache:[.5,.84], relays:[[.35,.24],[.65,.68]], enemies:[[.28,.62],[.76,.52]] }
    ];
    const [realmId, missionNumber] = String(missionId).split('-');
    const missionIndex = Math.max(0, Number(missionNumber) - 1);
    const realmIndex = { aether:0, verdant:1, pyra:2, tide:3, sky:4, umbra:5, frost:6 }[realmId] ?? 0;
    const plan = plans[missionIndex % plans.length] || plans[0];
    const shift = (((realmIndex * 3 + missionIndex) % 7) - 3) * .012;
    const clamp = value => Math.max(.12, Math.min(.88, value));
    const relayPlans = [[[.28,.32],[.72,.58]],[[.2,.42],[.8,.66]],[[.35,.24],[.65,.68]],[[.22,.6],[.78,.34]],[[.32,.18],[.68,.72]],[[.18,.32],[.82,.62]],[[.38,.46],[.62,.24]]];
    return { scout:[clamp(plan.scout[0]+shift),plan.scout[1]], sigils:plan.sigils.map(([x,y],i)=>[clamp(x+(i-1)*shift),y]), cache:[clamp(plan.cache[0]-shift),plan.cache[1]], relays:relayPlans[realmIndex]||relayPlans[0], trialNodes:[[.22,.28],[.76,.3],[.5,.55],[.24,.7],[.78,.76]], enemies:plan.enemies.map(([x,y],i)=>[clamp(x+(i?shift:-shift)),y]) };
  }
  missionFieldRules(missionId) {
    const rules = {
      "aether-01":[2,1.08],"aether-02":[3,.94],"aether-03":[1,1.12],
      "verdant-01":[3,.92],"verdant-02":[2,1.16],"verdant-03":[1,1.2],
      "pyra-01":[3,1.14],"pyra-02":[2,1.22],"pyra-03":[1,1.28],
      "tide-01":[2,.98],"tide-02":[3,1.06],"tide-03":[1,1.18],
      "sky-01":[3,.9],"sky-02":[2,1.1],"sky-03":[1,1.24],
      "umbra-01":[2,1.12],"umbra-02":[3,1.18],"umbra-03":[1,1.3],
      "frost-01":[3,1.04],"frost-02":[2,1.2],"frost-03":[1,1.34]
    };
    const [patrols,vitality] = rules[missionId] || [2,1];
    const dungeon=getV3EndgameDungeon(missionId);
    return dungeon?{patrols:dungeon.patrols,vitality:dungeon.vitality}:{ patrols, vitality };
  }

  async getWorldState() {
    let world = await this.state.storage.get("shared-world");
    if (!world || typeof world !== "object") {
      world = { version: 2, mission: { id: null, stage: 0, collectCount: 0, completed: false, participants: [] }, enemies: [], playerPositions: {}, playerStates: {}, boss: { id: "realm-guardian", missionId: null, x: 0.5, y: 0.56, hp: 190, maxHp: 190, enraged: false, defeated: false }, updatedAt: Date.now() };
      await this.state.storage.put("shared-world", world);
    }
    if (!world.mission) world.mission = { id: null, stage: 0, collectCount: 0, completed: false, participants: [] };
    if (!Array.isArray(world.mission.participants)) world.mission.participants = [];
    if (!Array.isArray(world.enemies)) world.enemies = [];
    if (!world.playerPositions || typeof world.playerPositions !== "object" || Array.isArray(world.playerPositions)) world.playerPositions = {};
    if (!world.playerStates || typeof world.playerStates !== "object" || Array.isArray(world.playerStates)) world.playerStates = {};
    if (!world.boss) world.boss = { id: "realm-guardian", missionId: null, x: 0.5, y: 0.56, hp: 190, maxHp: 190, enraged: false, defeated: false };
    if(world.worldEvent)world.worldEvent=normalizeV2SharedWorldEvent(world.worldEvent,Date.now(),world.mission?.completed===true&&world.mission?.id===world.worldEvent.missionId);
    return world;
  }

  getPlayers() {
    return this.state.getWebSockets().map(socket => {
      try {
        const { lastMessageAt, lastMoveAt, lastBossStrikeAt, lastEnemyStrikeAt, ...player } = socket.deserializeAttachment() || {};
        return player;
      } catch {
        return null;
      }
    }).filter(Boolean);
  }

  broadcast(payload, exclude = null) {
    const message = JSON.stringify(payload);
    for (const socket of this.state.getWebSockets()) {
      if (socket === exclude || socket.readyState !== 1) continue;
      try { socket.send(message); } catch {}
    }
  }

  async webSocketMessage(socket, rawMessage) {
    if (typeof rawMessage !== "string" || rawMessage.length > 2048) return;
    let message;
    try { message = JSON.parse(rawMessage); } catch { return; }
    const player = socket.deserializeAttachment();
    if (!player?.playerId) return;
    const now = Date.now();
    const validatedFastEvents = ["mission_objective","enemy_strike","boss_strike","ability","tactical_action"].includes(message.type);
    if (now - Number(player.lastMessageAt || 0) < 65 && !validatedFastEvents) return;
    player.lastMessageAt = now;

    if (message.type === "move") {
      let dx = Number(message.dx), dy = Number(message.dy);
      if (!Number.isFinite(dx) || !Number.isFinite(dy) || Math.abs(dx) > 1 || Math.abs(dy) > 1) return;
      const inputLength = Math.hypot(dx, dy);
      if (inputLength > 1) { dx /= inputLength; dy /= inputLength; }
      const elapsed = player.lastMoveAt ? Math.min(0.2, Math.max(0, (now - player.lastMoveAt) / 1000)) : 0;
      const sprint = message.sprint === true;
      // The client sends intent only. The room owns position, speed, sprint limits,
      // and world bounds; submitted coordinates are deliberately ignored.
      const speed = (sprint ? 0.127 : 0.0876) * v2JobProfile(player.job).move * (1+Math.min(.15,Number(player.companionBonuses?.move)||0));
      if (player.downed) { socket.serializeAttachment(player); return; }
      const previousX=Number(player.x)||0.5,previousY=Number(player.y)||0.82;
      player.x = Math.max(0.01, Math.min(0.99, player.x + dx * speed * elapsed));
      player.y = Math.max(0.04, Math.min(0.99, player.y + dy * speed * 1.6 * elapsed));
      const movedDistance=Math.hypot(player.x-previousX,player.y-previousY);
      const telemetry=player.movementTelemetry&&typeof player.movementTelemetry==="object"?player.movementTelemetry:{missionId:null,steps:0,distance:0,sprintSeconds:0,movingSeconds:0};
      if(movedDistance>0){telemetry.steps=Math.min(1000000,Number(telemetry.steps||0)+1);telemetry.distance=Math.min(1000000,Number(telemetry.distance||0)+movedDistance);telemetry.movingSeconds=Math.min(86400,Number(telemetry.movingSeconds||0)+elapsed);if(sprint)telemetry.sprintSeconds=Math.min(86400,Number(telemetry.sprintSeconds||0)+elapsed);}
      player.movementTelemetry=telemetry;
      player.lastMoveAt = now;
      // Branch identity is supplied by the authenticated account save at ticket redemption.
      // Never accept client-reported branch changes for combat damage calculations.
      socket.serializeAttachment(player);
      const { lastMessageAt, lastMoveAt, lastBossStrikeAt, lastEnemyStrikeAt, ...publicPlayer } = player;
      socket.send(JSON.stringify({ type: "movement_authority", player: publicPlayer }));
      this.broadcast({ type: "player_state", player: publicPlayer }, socket);
      return;
    }

    if (message.type === "mission_start") {
      const missionId = String(message.missionId || "");
      if (!/^(?:(?:aether|verdant|pyra|tide|sky|umbra|frost)-(?:0[1-9]|1[0-9]|20)|dungeon-0[1-3])$/.test(missionId)) return;
      const world = await this.getWorldState();
      if(message.attemptId!==undefined){
        const attemptId=String(message.attemptId||"");
        if(!/^[0-9a-f-]{36}$/i.test(attemptId)||!player.roomId||!this.env.DB){socket.send(JSON.stringify({type:"mission_start_rejected",missionId,reason:"The authenticated mission attempt could not be bound to this co-op room."}));return;}
        const membership=await this.env.DB.prepare("SELECT room_id FROM world_event_members WHERE room_id=? AND user_id=?").bind(player.roomId,player.playerId).first();
        if(!membership){socket.send(JSON.stringify({type:"mission_start_rejected",missionId,reason:"The commander is no longer a member of this co-op room."}));return;}
        const attempt=await this.env.DB.prepare("SELECT room_id,completed_at FROM v2_mission_attempts WHERE id=? AND user_id=? AND mission_id=?").bind(attemptId,player.playerId,missionId).first();
        if(!attempt||attempt.completed_at||attempt.room_id&&attempt.room_id!==player.roomId){socket.send(JSON.stringify({type:"mission_start_rejected",missionId,reason:"This mission attempt is missing, completed or already bound to another room."}));return;}
        await this.env.DB.prepare("UPDATE v2_mission_attempts SET room_id=?,updated_at=? WHERE id=? AND user_id=? AND mission_id=? AND completed_at IS NULL AND (room_id IS NULL OR room_id=?)").bind(player.roomId,now,attemptId,player.playerId,missionId,player.roomId).run();
      }
      const characterRecord={playerId:player.playerId,characterId:player.characterId,characterSlot:player.characterSlot||1,name:player.characterName||player.username||"Commander",kind:player.characterKind||"Human",variant:player.characterVariant||"Hybrid",role:player.characterRole==="main"||Number(player.characterSlot||1)===1?"main":"companion"};
      const missionRealm=missionId.split("-")[0];
      const dungeonDefinition=getV3EndgameDungeon(missionId),requiredRank=Math.max(Number(V2_WORLD_MISSIONS[missionId]?.minRank)||Number(dungeonDefinition?.minRank)||1,Number(V2_REALM_GATES.find(realm=>realm.id===missionRealm)?.minRank)||1);
      if(Number(player.worldRank||0)<requiredRank){socket.send(JSON.stringify({type:"mission_start_rejected",missionId,requiredRank,reason:"Your verified world rank does not unlock this realm mission."}));return;}
      if(this.env.DB&&player.campaign&&(!world.mission.id||world.mission.id!==missionId||world.mission.completed)){
        const realmIndex=V3_CAMPAIGN_REALMS.findIndex(realm=>realm.id===missionRealm),missionNumber=Number(missionId.slice(-2));
        const previousMissionId=missionNumber>1?missionRealm+"-"+String(missionNumber-1).padStart(2,"0"):realmIndex>0?V3_CAMPAIGN_REALMS[realmIndex-1].id+"-20":null;
        if(previousMissionId){const prerequisite=await this.env.DB.prepare("SELECT mission_id FROM v3_campaign_mission_claims WHERE user_id=? AND campaign=? AND mission_id=?").bind(player.playerId,player.campaign||"light",previousMissionId).first();if(!prerequisite){socket.send(JSON.stringify({type:"mission_start_rejected",missionId,prerequisite:previousMissionId,reason:"Complete the previous campaign operation before this mission unlocks."}));return;}}
      }
      if (world.mission.id && world.mission.id !== missionId && !world.mission.completed) {
        socket.send(JSON.stringify({ type: "mission_start_rejected", missionId, activeMissionId: world.mission.id, reason: "A party mission is already in progress." }));
        return;
      }
      if(world.mission.id===missionId&&!world.mission.completed&&world.mission.campaign&&world.mission.campaign!==player.campaign){socket.send(JSON.stringify({type:"mission_start_rejected",missionId,reason:"Light and Dark campaign parties cannot be mixed in the same operation."}));return;}
      const existingCharacters=world.mission.id===missionId&&!world.mission.completed&&Array.isArray(world.mission.participantCharacters)?world.mission.participantCharacters.filter(item=>item.playerId!==player.playerId):[];
      if(![...existingCharacters,characterRecord].some(item=>item.role==="main")){socket.send(JSON.stringify({type:"mission_start_rejected",missionId,reason:"At least one designated main character must lead the battle party."}));return;}
      const eventParty = world.worldEvent?.missionId === missionId && !world.worldEvent.completed && Number(world.worldEvent.endsAt) > now;
      const partyLimit = eventParty ? 6 : 4;
      if (world.mission.id === missionId && !world.mission.completed && !world.mission.participants.includes(player.playerId) && world.mission.participants.length >= partyLimit) {
        socket.send(JSON.stringify({type:"mission_start_rejected",missionId,partyLimit,reason:"This mission party is full. Standard operations support four commanders; designated world events support six."}));
        return;
      }
      if (world.mission.id !== missionId || world.mission.completed) {
        const seasonal=getV2SeasonalModifier(new Date(now));
        world.worldEvent=seasonal.event?.missionId===missionId&&now<Number(seasonal.event.endAt)?initializeV2SharedWorldEvent(createV2WorldEventState(seasonal,now),now):null;
        const difficulty=getV3CombatDifficulty(message.difficulty).key;
        const campaignDifficulty=({easy:"Easy",medium:"Medium",hard:"Hard",endgame:"Endgame"})[difficulty]||"Medium";
        const chapterBriefing=getV3CampaignChapter({campaign:player.campaign,branch:player.campaignBranch,realmId:missionRealm,rank:player.worldRank,difficulty:campaignDifficulty});
        const campaignBriefing=dungeonDefinition?{realm:"dungeon",realmName:"Endgame Dungeons",title:dungeonDefinition.title,brief:dungeonDefinition.brief,objectives:dungeonDefinition.objectives,difficulty:campaignDifficulty,difficultyTitle:dungeonDefinition.title+" · "+campaignDifficulty+" Trial",difficultyScenario:dungeonDefinition.brief,enemyProgression:dungeonDefinition.enemyProfile.name+" patrols and a multi-phase guardian.",difficultyObjectives:dungeonDefinition.objectives.map((objective,index)=>campaignDifficulty==="Endgame"?"Endgame objective "+(index+1)+": "+objective:objective)}:chapterBriefing;
        const campaignObjectives=(campaignBriefing?.difficultyObjectives||campaignBriefing?.objectives||[]).map((description,index)=>({id:"campaign-"+String(player.campaign||"light")+"-"+missionRealm+"-"+(index+1),description:String(description).slice(0,180),completed:false,completedAt:null}));
        world.turnBattle=null;
        world.mission = { id: missionId, stage: 0, collectCount: 0, trialSolved:false, completed: false, failed:false, outcome:null, tacticalMode:false, difficulty, campaign:player.campaign, campaignBranch:player.campaignBranch, campaignBriefing, campaignObjectives, campaignStoryObjectives:campaignBriefing?.objectives||[], maxPartySize: world.worldEvent?.missionId === missionId && !world.worldEvent.completed && Number(world.worldEvent.endsAt) > now ? 6 : 4, participants: [player.playerId], participantCharacters:[characterRecord], targets: this.missionTargets(missionId), relays: [false,false], partyRewards: null, seasonal, updatedAt: now };
        player.movementTelemetry={missionId,steps:0,distance:0,sprintSeconds:0,movingSeconds:0};
        player.maxHp=Math.max(100,Math.min(105,Number(player.maxHp)||100));
        player.hp=player.maxHp;player.downed=false;player.downedAt=0;player.recoveredAt=0;player.guardUntil=0;player.guardCooldownUntil=0;player.evadeUntil=0;player.evadeCooldownUntil=0;player.lastReviveAt=0;player.abilityCooldownUntil=0;
        world.playerStates=world.playerStates&&typeof world.playerStates==="object"?world.playerStates:{};
        world.playerStates[player.playerId]={...(world.playerStates[player.playerId]||{}),hp:player.hp,maxHp:player.maxHp,downed:false,downedAt:0,recoveredAt:0,savedAt:now};
        socket.serializeAttachment(player);
        const realmId = missionId.split("-")[0];
        const missionIndex = Number(missionId.slice(-2)) - 1;
        const realmIndex = { aether:0, verdant:1, pyra:2, tide:3, sky:4, umbra:5, frost:6 }[realmId] ?? 0;
        // Keep shared enemy and guardian coordinates identical to the field client.
        const realmShift = (((realmIndex * 3 + missionIndex) % 7) - 3) * 0.012;
        const targets = world.mission.targets;
        const fieldRules = this.missionFieldRules(missionId);
        const enemyPoints = missionIndex===2?[]:targets.enemies.slice();
        while (missionIndex !== 2 && enemyPoints.length < fieldRules.patrols) {
          const n = enemyPoints.length, point = targets.enemies[n % targets.enemies.length] || [0.5,0.5];
          enemyPoints.push([Math.max(.12,Math.min(.88,point[0]+(n%2?.08:-.08))),Math.max(.12,Math.min(.88,point[1]+(n%2?-.07:.07)))]);
        }
        const enemyProfile=getV2MissionEnemyProfile(missionId)||dungeonDefinition?.enemyProfile||{id:"standard-patrol",name:"Realm Patrol",style:"melee",healthScale:1,moveSpeed:.0028,attackRange:.055,damage:9,cooldownMs:1850};
        const enemyRoleTypes=[["bulwark",["bastion","crown"]],["striker",["hunt","rift"]],["flanker",["veil","hunt"]],["controller",["oracle","echo"]],["disruptor",["rift","hollow"]],["marksman",["hunt","oracle"]],["support",["concord","crown"]]];
        world.enemies = enemyPoints.map(([x,y],index)=>{const difficultyStats=getV3CombatDifficulty(difficulty).statMultiplier,baseHp=index===0?65:38,hp=Math.round(baseHp*fieldRules.vitality*seasonal.enemyHealth*enemyProfile.healthScale*difficultyStats),[role,concordanceTypes]=enemyRoleTypes[index%enemyRoleTypes.length];return {id:missionId+"-sentinel-"+(index+1),name:enemyProfile.name,archetype:enemyProfile.id,role,concordanceTypes,style:enemyProfile.style,moveSpeed:enemyProfile.moveSpeed,attackRange:enemyProfile.attackRange,attackDamage:Math.round(enemyProfile.damage*difficultyStats),attackCooldownMs:enemyProfile.cooldownMs,x,y,hp,maxHp:hp,defeated:false};});
        const bossProfiles={
        aether:190,verdant:220,pyra:250,tide:205,sky:185,umbra:235,frost:270
      };
      const bossHp=Math.round((dungeonDefinition?.bossHp||(bossProfiles[realmId]||190)*(missionIndex===0?.72:missionIndex===1?.84:1))*seasonal.guardianHealth*getV3CombatDifficulty(difficulty).statMultiplier);
      const bossTypeByRealm={aether:["oracle","crown"],verdant:["concord","echo"],pyra:["rift","bastion"],tide:["hollow","concord"],sky:["hunt","oracle"],umbra:["veil","hollow"],frost:["bastion","echo"]};
      world.boss = { id: missionId + "-guardian", missionId, name: dungeonDefinition?.bossName||MISSION_COMBAT[missionId]?.boss || (missionId+"-guardian"), concordanceTypes:bossTypeByRealm[realmId]||["bastion"], x: 0.5 + realmShift, y: 0.56, hp: bossHp, maxHp: bossHp, enraged: false, defeated: false, phase: "opening", moveIndex:0 };
      const enemyRoles=world.enemies.map(enemy=>enemy.role);
      world.mission.encounterBrief=buildV3EncounterBrief({difficulty,enemyName:world.boss.name,enemyRoles,objective:"Defeat the patrol formation and realm guardian."});
      world.mission.tacticalOptions=evaluateV3TacticalOptions({difficulty,enemyRoles});
        world.updatedAt = now;
        await this.state.storage.put("shared-world", world);
        if(world.worldEvent?.nextPhaseAt)await this.state.storage.setAlarm(world.worldEvent.nextPhaseAt);
      }
      world.mission.maxPartySize = Math.max(Number(world.mission.maxPartySize)||0,partyLimit);
      if(player.movementTelemetry?.missionId!==missionId)player.movementTelemetry={missionId,steps:0,distance:0,sprintSeconds:0,movingSeconds:0};
      if (!world.mission.participants.includes(player.playerId)) world.mission.participants.push(player.playerId);
      world.mission.participantCharacters=Array.isArray(world.mission.participantCharacters)?world.mission.participantCharacters:[];
      const characterIndex=world.mission.participantCharacters.findIndex(item=>item.playerId===player.playerId);

      if(characterIndex>=0)world.mission.participantCharacters[characterIndex]=characterRecord;else world.mission.participantCharacters.push(characterRecord);
      this.ensureTurnBattle(world,now);
      if(world.worldEvent?.missionId===missionId){world.worldEvent.participants=[...(world.worldEvent.participants||[])];}
      await this.state.storage.put("shared-world", world);
      await this.persistPlayerPosition(player);
      this.broadcast({ type: "shared_world_state", world });
      return;
    }

    if (message.type === "guard" || message.type === "dodge") {
      const activeWorld = await this.getWorldState();
      if (player.downed || !activeWorld.mission?.id || activeWorld.mission.stage < 2 || activeWorld.mission.completed) return;
      if (message.type === "guard") {
        if (now < Number(player.guardCooldownUntil || 0)) return;
        player.guardUntil = now + 1150; player.guardCooldownUntil = now + 2100;
      } else {
        if (now < Number(player.evadeCooldownUntil || 0)) return;
        player.evadeUntil = now + 520; player.evadeCooldownUntil = now + 1750;
      }
      socket.serializeAttachment(player);
      await this.persistPlayerPosition(player);
      socket.send(JSON.stringify({type:"combat_stance",stance:message.type,until:message.type==="guard"?player.guardUntil:player.evadeUntil}));
      return;
    }

    if (message.type === "revive") {
      if (player.downed || now < Number(player.lastReviveAt || 0) + 3000) return;
      const targetId = String(message.playerId || "");
      const targetSocket = this.state.getWebSockets().find(candidate => candidate.deserializeAttachment()?.playerId === targetId);
      if (!targetSocket) return;
      const target = targetSocket.deserializeAttachment();
      if (!target?.downed || Math.hypot(player.x-target.x,player.y-target.y) > .065) return;
      target.downed = false; target.hp = Math.max(30, Math.round(target.maxHp*.35)); target.recoveredAt = now;
      player.lastReviveAt = now;
      socket.serializeAttachment(player); targetSocket.serializeAttachment(target);
      await Promise.all([this.persistPlayerPosition(player),this.persistPlayerPosition(target)]);
      targetSocket.send(JSON.stringify({type:"self_combat_state",playerId:targetId,hp:target.hp,maxHp:target.maxHp||100,downed:false,source:"revive"}));
      this.broadcast({type:"player_recovered",playerId:targetId,hp:target.hp,maxHp:target.maxHp,by:player.playerId});
      return;
    }

    if(message.type==="tactical_mode"){
      const world=await this.getWorldState(),mission=world.mission;
      if(!mission?.id||mission.stage<2||mission.completed||!mission.participants.includes(player.playerId)||!world.turnBattle){socket.send(JSON.stringify({type:"tactical_mode_rejected",reason:"A verified active encounter and party membership are required."}));return;}
      mission.tacticalMode=true;
      for(const actor of world.turnBattle.actors){if(actor.team==="party"){const saved=world.playerStates?.[actor.playerId];if(saved){actor.maxHp=Math.max(100,Math.min(105,Number(saved.maxHp)||100));actor.hp=Math.max(0,Math.min(actor.maxHp,Number(saved.hp)||0));if(saved.downed)actor.hp=0;}}else{const enemy=world.enemies?.find(item=>item.id===actor.id);if(enemy)actor.hp=Math.max(0,Number(enemy.hp)||0);if(world.boss?.id===actor.id)actor.hp=Math.max(0,Number(world.boss.hp)||0);}}
      const connectedIds=this.state.getWebSockets().map(item=>item.deserializeAttachment()?.playerId).filter(Boolean);
      const record=(mission.participantCharacters||[]).find(item=>item.playerId===player.playerId)||{playerId:player.playerId,characterId:player.characterId,characterSlot:player.characterSlot,name:player.characterName,kind:player.characterKind,variant:player.characterVariant};
      const joined=addV3TurnParticipant(world.turnBattle,record,connectedIds,now);if(joined.ok)world.turnBattle=joined.state;
      world.updatedAt=now;await this.state.storage.put("shared-world",world);
      this.broadcast({type:"tactical_battle_state",enabled:true,battle:world.turnBattle});
      socket.send(JSON.stringify({type:"tactical_battle_state",enabled:true,playerId:player.playerId,battle:world.turnBattle}));
      this.broadcast({type:"shared_world_state",world});
      return;
    }

    if(message.type==="tactical_action"){
      const world=await this.getWorldState(),mission=world.mission;
      if(!mission?.tacticalMode||mission.completed||!world.turnBattle||!mission.participants.includes(player.playerId)){socket.send(JSON.stringify({type:"tactical_action_rejected",reason:"Enter Tactical Squad mode from an active mission before issuing orders."}));return;}
      const connectedIds=this.state.getWebSockets().map(item=>item.deserializeAttachment()?.playerId).filter(Boolean);
      const result=resolveV3TurnAction(world.turnBattle,{actorId:player.playerId,action:String(message.action||""),targetId:String(message.targetId||""),connectedPlayerIds:connectedIds,now});
      if(!result.ok){socket.send(JSON.stringify({type:"tactical_action_rejected",reason:result.error||"That tactical order was rejected."}));return;}
      world.turnBattle=result.state;
      for(const actor of world.turnBattle.actors){
        if(actor.team==="enemy"){
          const enemy=world.enemies.find(item=>item.id===actor.id);
          if(enemy){enemy.hp=actor.hp;enemy.defeated=actor.hp<=0;}
          if(world.boss?.id===actor.id){world.boss.hp=actor.hp;world.boss.defeated=actor.hp<=0;}
          continue;
        }
        const downed=actor.hp<=0,prior=world.playerStates?.[actor.playerId]||{};
        world.playerStates[actor.playerId]={...prior,hp:actor.hp,maxHp:Math.max(100,Math.min(105,Number(actor.maxHp)||Number(prior.maxHp)||100)),downed,downedAt:downed?(Number(prior.downedAt)||now):0,recoveredAt:downed?Number(prior.recoveredAt)||0:now,savedAt:now};
        const entry=this.state.getWebSockets().find(item=>item.deserializeAttachment()?.playerId===actor.playerId);
        if(entry){const attached=entry.deserializeAttachment();attached.hp=actor.hp;attached.maxHp=actor.maxHp||attached.maxHp||100;attached.downed=downed;attached.downedAt=downed?world.playerStates[actor.playerId].downedAt:0;attached.recoveredAt=downed?attached.recoveredAt:now;entry.serializeAttachment(attached);entry.send(JSON.stringify({type:"self_combat_state",playerId:actor.playerId,hp:actor.hp,maxHp:actor.maxHp||100,downed,source:"tactical-turn"}));}
      }
      if(world.turnBattle.outcome==="victory"){
        world.enemies.forEach(enemy=>{enemy.hp=0;enemy.defeated=true;});
        if(world.boss){world.boss.hp=0;world.boss.defeated=true;}
      }
      world.updatedAt=now;await this.state.storage.put("shared-world",world);
      this.broadcast({type:"tactical_battle_state",enabled:true,battle:world.turnBattle,outcome:world.turnBattle.outcome});
      this.broadcast({type:"shared_world_state",world});
      return;
    }

    if (message.type === "mission_objective" && String(message.event || "") === "relay") {
      if(player.downed)return;
      const world = await this.getWorldState();
      const mission = world.mission;
      const index = Number(message.relayIndex);
      const targets = mission.targets || this.missionTargets(mission.id);
      if (!mission.id?.endsWith("-02") || mission.stage !== 1 || !Number.isInteger(index) || index < 0 || index > 1) return;
      if (Math.hypot(player.x-targets.relays[index][0],player.y-targets.relays[index][1]) > .09) return;
      if (!Array.isArray(mission.relays)) mission.relays = [false,false];
      if (!mission.relays[index]) {
        mission.relays[index] = true;
        if (!mission.participants.includes(player.playerId)) mission.participants.push(player.playerId);
        mission.updatedAt = now; world.updatedAt = now;
        if(world.worldEvent?.missionId===mission.id)world.worldEvent=recordV2WorldEventContribution(world.worldEvent,player.playerId,"relay",1,now);
        await this.state.storage.put("shared-world", world);
        this.broadcast({ type:"shared_world_state", world });
      }
      return;
    }

    if (message.type === "mission_objective") {
      if(player.downed)return;
      const event = String(message.event || "");
      const world = await this.getWorldState();
      const mission = world.mission;
      if (!mission.id || mission.completed) return;
      let accepted = false;
      const targets = mission.targets || this.missionTargets(mission.id);
      const near = (point, radius=.07) => !!point && Math.hypot(player.x-point[0],player.y-point[1]) <= radius;
      if (mission.stage === 0 && event === "contact" && near(targets.scout,.09)) { mission.stage = 1; accepted = true; }
      else if (mission.stage === 1 && event === "trial" && !mission.trialSolved && validateV2TrialProof(mission.id,message.proof)) { mission.trialSolved=true; mission.trialProofAcceptedAt=now; accepted=true; }
      else if (mission.stage === 1 && event === "collect" && mission.trialSolved && mission.collectCount < 3) {
        const realmIndex = { aether:0, verdant:1, pyra:2, tide:3, sky:4, umbra:5, frost:6 }[mission.id.split("-")[0]] ?? 0;
        const expectedSigil = [realmIndex%3,(realmIndex+1)%3,(realmIndex+2)%3][mission.collectCount];
        if (near(targets.sigils[expectedSigil]) && (!mission.id.endsWith("-02") || mission.relays?.every(Boolean))) {
          mission.collectCount += 1;
          if (mission.collectCount === 3) mission.stage = 2;
          accepted = true;
        }
      } else if (mission.stage === 2 && event === "defeat" && !!world.boss?.defeated && world.boss.missionId === mission.id && world.enemies.every(enemy=>enemy.defeated)) { mission.stage = 3; accepted = true; }
      else if (mission.stage === 3 && event === "cache" && near(targets.cache,.09)) { mission.stage = 4; accepted = true; }
      else if (mission.stage === 4 && event === "report" && near(targets.scout,.09)) {
        mission.stage = 5; mission.completed = true; mission.failed=false; mission.outcome="victory"; mission.completedAt=now; accepted = true;
        const missionReward=V2_WORLD_MISSIONS[mission.id]||{xp:80,wood:1,stone:1,essence:1};
        const reward={xp:missionReward.xp,wood:missionReward.wood,stone:missionReward.stone,essence:missionReward.essence};
        mission.extractedAt=now;mission.extractedBy=player.playerId;
        const movement=this.getPlayers().filter(member=>mission.participants.includes(member.playerId)&&Number(member.movementTelemetry?.distance)>0).map(member=>({playerId:member.playerId,...(member.movementTelemetry||{steps:0,distance:0,sprintSeconds:0,movingSeconds:0})}));
        mission.victoryReport={missionId:mission.id,outcome:"victory",difficulty:mission.difficulty||"medium",endedAt:now,extraction:{type:"scout-report",at:now,commanderId:player.playerId},participants:mission.participants.slice(),participantCharacters:Array.isArray(mission.participantCharacters)?mission.participantCharacters.slice():[],movement,combatTelemetry:Array.isArray(world.turnBattle?.events)?world.turnBattle.events.slice(-80):[],objectivesCompleted:5,rewards:{experience:reward.xp,wood:reward.wood,stone:reward.stone,essence:reward.essence}};
        mission.partyRewards = {missionId:mission.id,issuedAt:now,participants:mission.participants.slice(),participantCharacters:mission.victoryReport.participantCharacters,rewardPerCommander:{...reward},claimState:"pending"};
        await this.state.storage.deleteAlarm();
      }
      if (!accepted) return;
      const campaignStageThresholds=[1,2,5];
      if(Array.isArray(mission.campaignObjectives))mission.campaignObjectives.forEach((objective,index)=>{if(!objective.completed&&Number(mission.stage)>=campaignStageThresholds[index]){objective.completed=true;objective.completedAt=now;}});
      if (!mission.participants.includes(player.playerId)) mission.participants.push(player.playerId);
      this.ensureTurnBattle(world,now);
      let sharedEvent=world.worldEvent;
      if(sharedEvent?.missionId===mission.id){
        sharedEvent.progress=mission.stage;
        sharedEvent.objectivePhase=mission.completed?"completed":mission.stage>=4?"reporting":mission.stage===3?"recovery":mission.stage===2?"encounter":mission.stage===1?"trial":"scouting";
        if(event==="contact"||event==="trial"||event==="collect"||event==="cache"||event==="report")sharedEvent=recordV2WorldEventContribution(sharedEvent,player.playerId,event,1,now);
        if(mission.completed){
          sharedEvent=completeV2SharedWorldEvent(sharedEvent,now,mission.stage);
          sharedEvent.participants=[...new Set([...(sharedEvent.participants||[]),...Object.keys(sharedEvent.contributions||{})])];
        }
        world.worldEvent=sharedEvent;
      }
      if (mission.stage === 2 && !mission.completed) await this.state.storage.setAlarm(now + 350);
      mission.updatedAt = now;
      world.updatedAt = now;
      await this.state.storage.put("shared-world", world);
      this.broadcast({ type: "shared_mission_state", mission, world });
      if(world.worldEvent?.missionId===mission.id)this.broadcast({type:"shared_world_event_state",event:world.worldEvent});
      if (mission.completed && mission.partyRewards) this.broadcast({type:"party_rewards_ready",rewards:mission.partyRewards});
      return;
    }

    if (message.type === "enemy_strike") {
      if (now - Number(player.lastEnemyStrikeAt || 0) < 420) return;
      const world = await this.getWorldState();
      if (!world.mission?.id || world.mission.stage < 2 || world.mission.completed || player.downed) return;
      const enemy = world.enemies.find(item=>item.id===String(message.enemyId||""));
      if (!enemy || enemy.defeated) return;
      if (Math.hypot(player.x-enemy.x,player.y-enemy.y) > 0.075 * v2JobProfile(player.job).range * (1+Math.min(.2,Number(player.companionBonuses?.range)||0))) return;
      const branchDamage = { terrafort:43, naval:32, aerial:30, vanguard:37 };
      const marked = Number(enemy.markedUntil||0) > now;
      const exposed = Number(enemy.vulnerableUntil||0) > now;
      const rallied = Number(world.mission.rallyUntil||0) > now;
      const typingScale=player.concordanceTypes?.length?getV3TypeEffectiveness(player.concordanceTypes[0],enemy.concordanceTypes||[]).multiplier:1;
      const protectedByBulwark=world.enemies.some(ally=>ally.id!==enemy.id&&!ally.defeated&&ally.role==="bulwark"&&Math.hypot(ally.x-enemy.x,ally.y-enemy.y)<=.14);
      const damage = Math.round((branchDamage[player.branch] || 32) * v2JobProfile(player.job).damage * (1+Math.min(.2,Number(player.companionBonuses?.damage)||0)) * typingScale * (marked?1.3:1) * (exposed?1.2:1) * (rallied?1.1:1) * (protectedByBulwark?.75:1));
      if(marked)enemy.markedUntil=0;
      enemy.hp = Math.max(0,enemy.hp-damage);
      enemy.defeated = enemy.hp===0;
      if (!world.mission.participants.includes(player.playerId)) world.mission.participants.push(player.playerId);
      player.lastEnemyStrikeAt=now;
      if(world.worldEvent?.missionId===world.mission.id)world.worldEvent=recordV2WorldEventContribution(world.worldEvent,player.playerId,"enemyDamage",damage,now);
      world.updatedAt=now;
      socket.serializeAttachment(player);
      await this.state.storage.put("shared-world",world);
      this.broadcast({type:"shared_world_state",world,by:player.playerId,enemyDamage:damage});
      return;
    }

    if (message.type === "boss_strike") {
      if (now - Number(player.lastBossStrikeAt || 0) < 500) return;
      const world = await this.getWorldState();
      const boss = world.boss;
      if (!world.mission?.id || world.mission.stage < 2 || boss.missionId !== world.mission.id || boss.defeated || player.downed) return;
      const distance = Math.hypot(player.x - boss.x, player.y - boss.y);
      if (distance > 0.07 * v2JobProfile(player.job).range * (1+Math.min(.2,Number(player.companionBonuses?.range)||0))) {
        socket.send(JSON.stringify({ type: "boss_strike_rejected", reason: "Move closer to the shared guardian before striking." }));
        return;
      }
      const branchDamage = { terrafort: 38, naval: 27, aerial: 25, vanguard: 32 };
      const missionStrikeScale = {
        "aether-01":.96,"aether-02":1.02,"aether-03":1.08,
        "verdant-01":.92,"verdant-02":1.04,"verdant-03":1.1,
        "pyra-01":1.08,"pyra-02":1.12,"pyra-03":1.16,
        "tide-01":.94,"tide-02":1,"tide-03":1.08,
        "sky-01":.92,"sky-02":1.02,"sky-03":1.12,
        "umbra-01":1.04,"umbra-02":1.1,"umbra-03":1.16,
        "frost-01":1.08,"frost-02":1.14,"frost-03":1.2
      };
      const marked = Number(boss.markedUntil||0) > now;
      const exposed = Number(boss.vulnerableUntil||0) > now;
      const rallied = Number(world.mission.rallyUntil||0) > now;
      const typingScale=player.concordanceTypes?.length?getV3TypeEffectiveness(player.concordanceTypes[0],boss.concordanceTypes||[]).multiplier:1;
      const damage = Math.round((branchDamage[player.branch] || 20) * v2JobProfile(player.job).damage * (1+Math.min(.2,Number(player.companionBonuses?.damage)||0)) * typingScale * (missionStrikeScale[world.mission.id] || 1) * (marked?1.3:1) * (exposed?1.2:1) * (rallied?1.1:1));
      if(marked)boss.markedUntil=0;
      boss.hp = Math.max(0, boss.hp - damage);
      const guardianPhase = getV2GuardianPhase(boss.hp, boss.maxHp);
      boss.phase = guardianPhase.id;
      boss.enraged = guardianPhase.index > 0;
      boss.defeated = boss.hp === 0;
      if (!world.mission.participants.includes(player.playerId)) world.mission.participants.push(player.playerId);
      if(world.worldEvent?.missionId===world.mission.id)world.worldEvent=recordV2WorldEventContribution(world.worldEvent,player.playerId,"bossDamage",damage,now);
      world.updatedAt = now;
      player.lastBossStrikeAt = now;
      socket.serializeAttachment(player);
      await this.state.storage.put("shared-world", world);
      this.broadcast({ type: "shared_world_state", world, by: player.playerId, damage });
      return;
    }

    if (message.type === "ability") {
      const world = await this.getWorldState();
      const mission = world.mission;
      if (!mission?.id || mission.stage < 2 || mission.completed || player.downed) return;
      const ability = v2JobAbility(player.job);
      if (now < Number(player.abilityCooldownUntil || 0)) {
        socket.send(JSON.stringify({type:"ability_rejected",reason:"Your signature ability is still recharging.",readyAt:player.abilityCooldownUntil}));
        return;
      }
      const targetId = String(message.targetId || "");
      const boss = world.boss;
      const isBoss = !!boss && targetId === String(boss.id || "");
      const enemy = isBoss ? null : world.enemies.find(item => item.id === targetId);
      if ((!isBoss && (!enemy || enemy.defeated)) || (isBoss && (boss.defeated || boss.missionId !== mission.id))) return;
      const target = isBoss ? boss : enemy;
      const distance = Math.hypot(player.x - Number(target.x), player.y - Number(target.y));
      if (distance > .12 * ability.rangeScale * v2JobProfile(player.job).range * (1+Math.min(.2,Number(player.companionBonuses?.range)||0))) {
        socket.send(JSON.stringify({type:"ability_rejected",reason:"Move closer to a valid target before using your signature ability."}));
        return;
      }
      const branchDamage = isBoss
        ? ({terrafort:38,naval:27,aerial:25,vanguard:32}[player.branch] || 20)
        : ({terrafort:43,naval:32,aerial:30,vanguard:37}[player.branch] || 32);
      const seasonalScale = isBoss ? Number(mission.seasonal?.guardianDamage || 1) : Number(mission.seasonal?.enemyDamage || 1);
      const typingScale=player.concordanceTypes?.length?getV3TypeEffectiveness(player.concordanceTypes[0],target.concordanceTypes||[]).multiplier:1;
      const protectedByBulwark=!isBoss&&world.enemies.some(ally=>ally.id!==enemy.id&&!ally.defeated&&ally.role==="bulwark"&&Math.hypot(ally.x-enemy.x,ally.y-enemy.y)<=.14);
      const damage = Math.max(1,Math.round(branchDamage * v2JobProfile(player.job).damage * (1+Math.min(.2,Number(player.companionBonuses?.damage)||0)) * (1+Math.min(.2,Number(player.companionBonuses?.abilityDamage)||0)) * ability.damageScale * seasonalScale * typingScale * (protectedByBulwark?.75:1)));
      target.hp = Math.max(0,Number(target.hp || 0)-damage);
      target.defeated = target.hp === 0;
      if (isBoss) {
        const phase = getV2GuardianPhase(boss.hp, boss.maxHp);
        boss.phase = phase.id;
        boss.enraged = phase.index > 0;
      }
      // Each unlocked job has a different tactical effect in addition to its damage:
      // Commander rallies the party, Vanguard exposes the target, Pathfinder marks it,
      // and Spellkeeper delays its next attack. All effect timers are server-owned.
      const effects = {
        commander: {id:"battle-rally", label:"Battle Rally", durationMs:8000},
        vanguard: {id:"fracture", label:"Fracture", durationMs:8000},
        pathfinder: {id:"marked", label:"Marked", durationMs:10000},
        spellkeeper: {id:"arcane-slow", label:"Arcane Slow", durationMs:6000}
      };
      const effect = effects[player.job] || effects.commander;
      if (player.job === "commander") {
        mission.rallyUntil = now + effect.durationMs;
        mission.rallyBy = player.playerId;
      } else if (player.job === "vanguard") {
        target.vulnerableUntil = now + effect.durationMs;
      } else if (player.job === "pathfinder") {
        target.markedUntil = now + effect.durationMs;
      } else if (player.job === "spellkeeper") {
        target.attackSlowUntil = now + effect.durationMs;
        target.nextAttackAt = Math.max(Number(target.nextAttackAt)||0, now + effect.durationMs);
        if (isBoss) {
          target.telegraph = null;
          target.nextAttackAt = Math.max(Number(target.nextAttackAt)||0, now + effect.durationMs);
        }
      }
      if (!mission.participants.includes(player.playerId)) mission.participants.push(player.playerId);
      if(world.worldEvent?.missionId===mission.id)world.worldEvent=recordV2WorldEventContribution(world.worldEvent,player.playerId,isBoss?"bossDamage":"enemyDamage",damage,now);
      player.abilityCooldownUntil = now + Math.round(ability.cooldownMs * (1-Math.min(.12,Number(player.companionBonuses?.cooldown)||0)));
      socket.serializeAttachment(player);
      world.updatedAt = now;
      await this.state.storage.put("shared-world",world);
      this.broadcast({type:"shared_world_state",world,by:player.playerId,ability:ability.id,damage,effect:{id:effect.id,label:effect.label,until:now+effect.durationMs,targetId:isBoss?boss.id:enemy.id}});
      socket.send(JSON.stringify({type:"ability_used",abilityId:ability.id,name:ability.name,damage,readyAt:player.abilityCooldownUntil,targetId,effect:effect.id,effectLabel:effect.label,effectUntil:now+effect.durationMs}));
      return;
    }

    if (message.type === "action") {
      const action = String(message.action || "");
      if (!["attack", "interact", "emote"].includes(action)) return;
      this.broadcast({
        type: "player_action",
        playerId: player.playerId,
        username: player.username,
        action,
        value: String(message.value || "").slice(0, 32),
        at: now
      }, socket);
    }
  }

  async persistPlayerPosition(player) {
    if (!player?.playerId) return;
    const world = await this.getWorldState();
    if (!world.playerPositions || typeof world.playerPositions !== "object") world.playerPositions = {};
    world.playerPositions[player.playerId] = {
      x: Math.max(0.01, Math.min(0.99, Number(player.x) || 0.5)),
      y: Math.max(0.04, Math.min(0.99, Number(player.y) || 0.82)),
      savedAt: Date.now()
    };
    world.playerStates[player.playerId] = {
      hp:Math.max(0,Math.min(Number(player.maxHp)||100,Number(player.hp)||0)),maxHp:Math.max(100,Math.min(105,Number(player.maxHp)||100)),downed:!!player.downed,downedAt:Number(player.downedAt)||0,
      recoveredAt:Number(player.recoveredAt)||0,guardUntil:Number(player.guardUntil)||0,guardCooldownUntil:Number(player.guardCooldownUntil)||0,
      evadeUntil:Number(player.evadeUntil)||0,evadeCooldownUntil:Number(player.evadeCooldownUntil)||0,lastReviveAt:Number(player.lastReviveAt)||0,abilityCooldownUntil:Number(player.abilityCooldownUntil)||0,savedAt:Date.now()
    };
    world.updatedAt = Date.now();
    await this.state.storage.put("shared-world", world);
  }

  async alarm() {
    const world = await this.getWorldState();
    const mission = world.mission;
    const now = Date.now();
    if(world.worldEvent&&!world.worldEvent.completed){
      const advanced=advanceV2SharedWorldEvent(world.worldEvent,now);
      if(advanced!==world.worldEvent){world.worldEvent=advanced;world.updatedAt=now;await this.state.storage.put("shared-world",world);this.broadcast({type:"shared_world_event_state",event:world.worldEvent});}
    }
    if (!mission?.id || mission.completed || mission.stage < 2) {
      if(world.worldEvent&&!world.worldEvent.completed&&Number(world.worldEvent.nextPhaseAt)>now)await this.state.storage.setAlarm(Math.max(now+1000,Number(world.worldEvent.nextPhaseAt)));
      return;
    }
    const sockets = this.state.getWebSockets();
    const live = sockets.map(socket=>({socket,player:socket.deserializeAttachment()})).filter(entry=>entry.player?.playerId);
    let changed=false;
    const participants=Array.isArray(mission.participants)?mission.participants:[];
    const wipeStates=participants.map(playerId=>({playerId,state:world.playerStates?.[playerId]}));
    const partyWiped=participants.length>0&&wipeStates.every(item=>item.state?.downed===true&&Number(item.state.downedAt)>0&&now-Number(item.state.downedAt)>=30000);
    if(partyWiped){
      const movement=live.filter(entry=>participants.includes(entry.player.playerId)&&Number(entry.player.movementTelemetry?.distance)>0).map(entry=>({playerId:entry.player.playerId,...(entry.player.movementTelemetry||{steps:0,distance:0,sprintSeconds:0,movingSeconds:0})}));
      const report={missionId:mission.id,outcome:"defeat",difficulty:mission.difficulty||"medium",endedAt:now,participants:participants.slice(),participantCharacters:Array.isArray(mission.participantCharacters)?mission.participantCharacters.slice():[],movement,combatTelemetry:Array.isArray(world.turnBattle?.events)?world.turnBattle.events.slice(-80):[],objectivesCompleted:Math.max(0,Number(mission.stage)||0),reason:"Every participating commander was downed and the party could not recover within the field recovery window.",rewards:{experience:0,wood:0,stone:0,essence:0}};
      mission.completed=true;mission.failed=true;mission.outcome="defeat";mission.failedAt=now;mission.failureReport=report;mission.partyRewards=null;mission.updatedAt=now;
      for(const {playerId,state} of wipeStates){state.maxHp=Math.max(100,Math.min(105,Number(state.maxHp)||100));state.hp=30;state.downed=false;state.downedAt=0;state.recoveredAt=now;world.playerStates[playerId]=state;const entry=live.find(item=>item.player.playerId===playerId);if(entry){entry.player.hp=30;entry.player.downed=false;entry.player.downedAt=0;entry.player.recoveredAt=now;entry.socket.serializeAttachment(entry.player);entry.socket.send(JSON.stringify({type:"self_combat_state",playerId,hp:30,maxHp:state.maxHp,downed:false,source:"party-defeat-recovery"}));}}
      if(world.worldEvent?.missionId===mission.id)world.worldEvent.objectivePhase="defeat";
      world.updatedAt=now;await this.state.storage.put("shared-world",world);
      this.broadcast({type:"mission_failed",mission:mission,report});
      this.broadcast({type:"shared_world_state",world});
      return;
    }
    for(const [playerId,saved] of Object.entries(world.playerStates||{})){
      if(!saved?.downed||now-Number(saved.downedAt||now)<30000)continue;
      saved.hp=30;saved.downed=false;saved.downedAt=0;saved.recoveredAt=now;world.playerStates[playerId]=saved;
      const tacticalActor=world.turnBattle?.actors?.find(actor=>actor.playerId===playerId);if(tacticalActor){tacticalActor.hp=30;tacticalActor.statusEffects=[];}
      changed=true;
      const entry=live.find(item=>item.player.playerId===playerId);
      if(entry){entry.player.hp=30;entry.player.downed=false;entry.player.downedAt=0;entry.player.recoveredAt=now;entry.socket.serializeAttachment(entry.player);entry.socket.send(JSON.stringify({type:"self_combat_state",playerId,hp:30,maxHp:entry.player.maxHp||100,downed:false,source:"field-recovery"}));}
      this.broadcast({type:"player_recovered",playerId,hp:30,maxHp:entry.player.maxHp||100,by:"field-recovery"});
    }
    if(mission.tacticalMode){if(changed){world.updatedAt=now;await this.state.storage.put("shared-world",world);this.broadcast({type:"shared_world_state",world});this.broadcast({type:"tactical_battle_state",enabled:true,battle:world.turnBattle});}await this.state.storage.setAlarm(now+1000);return;}
    if (!live.length) { if(changed){world.updatedAt=now;await this.state.storage.put("shared-world",world);} await this.state.storage.setAlarm(now + 1200); return; }
    const boss = world.boss;
    if (!boss || boss.defeated || boss.missionId !== mission.id) { if(changed){world.updatedAt=now;await this.state.storage.put("shared-world",world);this.broadcast({type:"shared_world_state",world});} await this.state.storage.setAlarm(now + 650); return; }
    const realm = mission.id.split('-')[0];
    const profile = {aether:{damage:13,radius:.105,windup:1050,cooldown:2600},verdant:{damage:15,radius:.095,windup:1250,cooldown:2900},pyra:{damage:19,radius:.12,windup:850,cooldown:2200},tide:{damage:14,radius:.11,windup:1200,cooldown:2800},sky:{damage:16,radius:.085,windup:700,cooldown:2100},umbra:{damage:18,radius:.09,windup:900,cooldown:2350},frost:{damage:21,radius:.13,windup:1350,cooldown:3200}}[realm]||{damage:14,radius:.1,windup:1000,cooldown:2600};
    if (boss.telegraph && now >= Number(boss.telegraph.impactAt||0)) {
      const strike=boss.telegraph;
      for (const entry of live) {
        const p=entry.player;if(p.downed)continue;
        const distance=Math.hypot(p.x-strike.x,p.y-strike.y);
        let hit=distance<=strike.radius;
        if(strike.move==="radial-pulse")hit=Math.hypot(p.x-Number(strike.bossX??boss.x),p.y-Number(strike.bossY??boss.y))<=strike.radius;
        else if(strike.move==="sweeping-arc"){
          const vx=p.x-strike.bossX,vy=p.y-strike.bossY,along=vx*strike.directionX+vy*strike.directionY,side=Math.abs(vx*strike.directionY-vy*strike.directionX);
          hit=along>0&&along<strike.radius&&side<strike.radius*.42;
        }
        if(!hit||now<Number(p.evadeUntil||0))continue;
        const guarded=now<Number(p.guardUntil||0),typingScale=p.concordanceTypes?.length?getV3TypeEffectiveness(strike.concordanceType||"bastion",p.concordanceTypes).multiplier:1,damage=Math.max(1,Math.round(strike.damage*typingScale*(guarded?.45:1)*(1-Math.min(.2,Number(p.companionBonuses?.damageReduction)||0))));
        p.hp=Math.max(0,Number(p.hp??100)-damage);p.downed=p.hp===0;
        if(p.downed)p.downedAt=now;
        entry.socket.serializeAttachment(p);changed=true;
        const combatState={playerId:p.playerId,hp:p.hp,maxHp:p.maxHp||100,downed:p.downed,damage,guarded,source:"guardian"};
        entry.socket.send(JSON.stringify({type:"self_combat_state",...combatState}));
        this.broadcast({type:"player_combat_state",...combatState});
      }
      boss.telegraph=null;changed=true;
    } else if (!boss.telegraph && now>=Number(boss.nextAttackAt||0)) {
      const target=live.filter(entry=>!entry.player.downed).sort((a,b)=>Math.hypot(a.player.x-boss.x,a.player.y-boss.y)-Math.hypot(b.player.x-boss.x,b.player.y-boss.y))[0];
      if(target){
        const encounter=MISSION_COMBAT[mission.id]||{boss:"Realm Guardian",moves:[{id:"radial-pulse",name:"A guardian pulse expands",shape:"radial-pulse",windupMs:1000,cooldownMs:2600,damage:14,range:1}]};
        const basePhase = getV2GuardianPhase(boss.hp, boss.maxHp);
        const authoredEncounter=getV3BossEncounter(mission.id),authoredPhase=getV3BossPhase(mission.id,Number(boss.hp)/Math.max(1,Number(boss.maxHp)||1));
        const phase={...basePhase,id:authoredPhase?.id||basePhase.id,label:authoredPhase?.label||basePhase.label};
        boss.phase = phase.id;
        boss.enraged = basePhase.index > 0;
        const move=getV3BossMove(mission.id,basePhase.index,boss.moveIndex)||getV2GuardianMove(encounter,boss.moveIndex,basePhase.index);boss.moveIndex=Number(boss.moveIndex||0)+1;
        const dx=target.player.x-boss.x,dy=target.player.y-boss.y,length=Math.hypot(dx,dy)||1;
        const radius=profile.radius*Number(move.range||1)*(move.shape==="radial-pulse"?1.3:move.shape==="sweeping-arc"?1.8:.82);
        const telegraphX=move.shape==="radial-pulse"?boss.x:target.player.x,telegraphY=move.shape==="radial-pulse"?boss.y:target.player.y;
        const damage=Math.round(Number(move.damage||profile.damage)*phase.damageScale*Number(mission.seasonal?.guardianDamage||1)*getV3CombatDifficulty(mission.difficulty).statMultiplier);
        boss.telegraph={id:mission.id+"-"+move.id,attackName:move.name,mechanic:move.mechanic||"",counterplay:move.counterplay||[],encounterName:authoredEncounter?.name||encounter.boss,x:telegraphX,y:telegraphY,bossX:boss.x,bossY:boss.y,directionX:dx/length,directionY:dy/length,radius,damage,impactAt:now+Math.max(450,scaleV3EnemyTelegraph((Number(move.windupMs)||profile.windup)*phase.windupScale,mission.difficulty||"medium")),move:move.shape,moveId:move.id,phase:phase.id,phaseLabel:phase.label,concordanceType:boss.concordanceTypes?.[0]||"bastion"};
        boss.nextAttackAt=boss.telegraph.impactAt+Math.max(900,Math.round((Number(move.cooldownMs)||profile.cooldown)*phase.cooldownScale));
        this.broadcast({type:"boss_telegraph",bossId:boss.id,bossName:authoredEncounter?.name||encounter.boss,phase:phase.id,phaseLabel:phase.label,attack:move.shape,attackId:move.id,attackName:move.name,mechanic:move.mechanic||"",counterplay:move.counterplay||[],x:telegraphX,y:telegraphY,bossX:boss.x,bossY:boss.y,directionX:dx/length,directionY:dy/length,radius,impactAt:boss.telegraph.impactAt,warning:phase.label+" phase: "+move.name+". "+(move.mechanic||"")+". Counterplay: "+(move.counterplay||[]).join("; ")+". Move clear or brace."});
        changed=true;
      }
    }
    // Role combinations now execute as readable, counterable team attacks.
    const activeComboPlayers=live.filter(entry=>!entry.player.downed);
    const availableRoles=world.enemies.filter(enemy=>!enemy.defeated).map(enemy=>enemy.role);
    const tacticalCombos=evaluateV3TacticalOptions({difficulty:mission.difficulty||"medium",enemyRoles:availableRoles}).combos.filter(combo=>combo.id!=="bulwark-rally");
    if(world.enemyCombo&&now>=Number(world.enemyCombo.impactAt||0)){
      const combo=world.enemyCombo;
      const targetEntry=activeComboPlayers.find(entry=>entry.player.playerId===combo.targetPlayerId);
      if(targetEntry){
        const player=targetEntry.player,lead=world.enemies.find(enemy=>enemy.id===combo.enemyId);
        const partner=combo.partnerEnemyId?world.enemies.find(enemy=>enemy.id===combo.partnerEnemyId):null;
        const typeMultiplier=player.concordanceTypes?.length?getV3TypeEffectiveness(lead?.concordanceTypes?.[0]||"bastion",player.concordanceTypes).multiplier:1;
        const strike=resolveV3TeamComboStrike({telegraph:combo,player,leadEnemy:lead,partnerEnemy:partner,now,typeMultiplier});
        const reducedDamage=strike.damage>0?Math.max(1,Math.round(strike.damage*(1-Math.min(.2,Number(player.companionBonuses?.damageReduction)||0)))):0;
        if(strike.ok&&reducedDamage>0){
          player.hp=Math.max(0,Number(player.hp??100)-reducedDamage);player.downed=player.hp===0;if(player.downed)player.downedAt=now;
          targetEntry.socket.serializeAttachment(player);
          const combatState={playerId:player.playerId,hp:player.hp,maxHp:player.maxHp||100,downed:player.downed,damage:reducedDamage,guarded:strike.guarded,source:"enemy-combo",comboId:combo.comboId};
          targetEntry.socket.send(JSON.stringify({type:"self_combat_state",...combatState}));this.broadcast({type:"player_combat_state",...combatState});
        }
        this.broadcast({type:"enemy_combo_resolved",comboId:combo.comboId,targetPlayerId:player.playerId,damage:reducedDamage,escaped:!!strike.escaped,evaded:!!strike.evaded,guarded:!!strike.guarded,warning:reducedDamage>0?"The enemy team combo connected.":"You avoided the coordinated attack."});
      }else this.broadcast({type:"enemy_combo_resolved",comboId:combo.comboId,targetPlayerId:combo.targetPlayerId,damage:0,escaped:true,warning:"The enemy combo lost its target."});
      world.enemyCombo=null;world.nextEnemyComboAt=now+(mission.difficulty==="hard"?4200:mission.difficulty==="easy"?9000:6500);changed=true;
    }else if(!world.enemyCombo&&now>=Number(world.nextEnemyComboAt||0)&&tacticalCombos.length&&activeComboPlayers.length){
      const combo=tacticalCombos[Number(world.enemyComboIndex||0)%tacticalCombos.length];
      const lead=world.enemies.find(enemy=>!enemy.defeated&&enemy.role===combo.roles[0]);
      const partner=world.enemies.find(enemy=>!enemy.defeated&&enemy!==lead&&enemy.role===combo.roles[1]);
      if(lead&&partner){
        const targetId=selectV3EnemyTarget({role:combo.roles[0],enemy:lead,players:activeComboPlayers.map(entry=>entry.player),now});
        const target=activeComboPlayers.find(entry=>entry.player.playerId===targetId);
        const telegraph=target?buildV3EnemyComboTelegraph({combo,target:target.player,enemy:lead,partner,difficulty:mission.difficulty||"medium",now}):null;
        if(telegraph){
          world.enemyCombo=telegraph;world.enemyComboIndex=Number(world.enemyComboIndex||0)+1;
          this.broadcast({type:"enemy_combo_telegraph",comboId:telegraph.comboId,targetPlayerId:telegraph.targetPlayerId,partnerEnemyId:telegraph.partnerEnemyId,partnerRole:telegraph.partnerRole,x:telegraph.x,y:telegraph.y,radius:telegraph.radius,impactAt:telegraph.impactAt,warning:telegraph.warning+" The "+telegraph.partnerRole+" is coordinating with the lead attacker. Counterplay: "+telegraph.counterplay.join("; ")+". Move outside the marked zone, guard, or interrupt either attacker before impact."});
          changed=true;
        }
      }
    }
    // Patrols pressure the nearest commander, but only the room may apply their damage.
    for (const enemy of world.enemies) {
      if(enemy.defeated)continue;
      if(enemy.role==="support"&&now>=Number(enemy.nextAttackAt||0)){
        const ally=selectV3SupportHealTarget({enemy,allies:world.enemies,range:.13});
        if(ally){
          const restored=Math.min(12,Number(ally.maxHp)-Number(ally.hp));
          ally.hp=Number(ally.hp)+restored;enemy.nextAttackAt=now+Math.max(2200,Number(enemy.attackCooldownMs)||2600);
          this.broadcast({type:"enemy_support_action",enemyId:enemy.id,allyId:ally.id,healed:restored,warning:"Support unit restored a nearby ally. Interrupt it or focus the support."});
          changed=true;continue;
        }
      }
      const candidates=live.filter(entry=>!entry.player.downed);
      const targetId=selectV3EnemyTarget({role:enemy.role,enemy,players:candidates.map(entry=>entry.player),now});
      const target=candidates.find(entry=>entry.player.playerId===targetId);
      if(!target)continue;
      const d=Math.hypot(target.player.x-enemy.x,target.player.y-enemy.y);
      const roleRange=enemy.role==="marksman"?.12:enemy.role==="controller"?.085:enemy.role==="support"?.06:enemy.attackRange;
      const attackRange=Math.max(.045,Math.min(.15,Number(roleRange)||.055));
      if(d>attackRange){
        const roleSpeed=enemy.role==="flanker"?1.35:enemy.role==="bulwark"?.78:1;
        const step=Math.min((Number(enemy.moveSpeed)||.0028)*roleSpeed,(d-attackRange)*.045);
        enemy.x+=(target.player.x-enemy.x)/d*step;enemy.y+=(target.player.y-enemy.y)/d*step;changed=true;
      }
      else if(now>=Number(enemy.nextAttackAt||0)){
        enemy.nextAttackAt=now+Math.max(1200,Number(enemy.attackCooldownMs)||1850);const p=target.player;
        if(now>=Number(p.evadeUntil||0)){
          const guarded=now<Number(p.guardUntil||0),baseDamage=Math.max(4,Math.min(18,Number(enemy.attackDamage)||9));
          const guardScale=guarded?(enemy.role==="disruptor"?.75:.45):1;
          const typingScale=p.concordanceTypes?.length?getV3TypeEffectiveness(enemy.concordanceTypes?.[0]||"bastion",p.concordanceTypes).multiplier:1;
          const damage=Math.max(1,Math.round(baseDamage*typingScale*guardScale*(1-Math.min(.2,Number(p.companionBonuses?.damageReduction)||0))));
          p.hp=Math.max(0,Number(p.hp??100)-damage);p.downed=p.hp===0;if(p.downed)p.downedAt=now;
          target.socket.serializeAttachment(p);
          const combatState={playerId:p.playerId,hp:p.hp,maxHp:p.maxHp||100,downed:p.downed,damage,guarded,source:"patrol",enemyArchetype:enemy.archetype,enemyRole:enemy.role,enemyStyle:enemy.style};
          target.socket.send(JSON.stringify({type:"self_combat_state",...combatState}));this.broadcast({type:"player_combat_state",...combatState});
        }
        changed=true;
      }
    }
    if(changed){
      for(const entry of live){const p=entry.player;world.playerStates[p.playerId]={hp:Math.max(0,Math.min(Number(p.maxHp)||100,Number(p.hp)||0)),maxHp:Math.max(100,Math.min(105,Number(p.maxHp)||100)),downed:!!p.downed,downedAt:Number(p.downedAt)||0,recoveredAt:Number(p.recoveredAt)||0,guardUntil:Number(p.guardUntil)||0,guardCooldownUntil:Number(p.guardCooldownUntil)||0,evadeUntil:Number(p.evadeUntil)||0,evadeCooldownUntil:Number(p.evadeCooldownUntil)||0,lastReviveAt:Number(p.lastReviveAt)||0,savedAt:now};}
      world.updatedAt=now;await this.state.storage.put("shared-world",world);this.broadcast({type:"shared_world_state",world});
    }
    await this.state.storage.setAlarm(now+350);
  }

  async advanceTacticalAfterDisconnect(socket,player) {
    if(!player?.playerId)return;
    const world=await this.getWorldState();
    if(!world.mission?.tacticalMode||world.mission.completed||!world.turnBattle)return;
    const connectedIds=this.state.getWebSockets().map(item=>item.deserializeAttachment()?.playerId).filter(id=>id&&id!==player.playerId);
    const record=(world.mission.participantCharacters||[]).find(item=>item.playerId===player.playerId)||world.turnBattle.actors.find(item=>item.playerId===player.playerId);
    if(!record)return;
    const advanced=addV3TurnParticipant(world.turnBattle,record,connectedIds,Date.now());
    if(!advanced.ok)return;
    world.turnBattle=advanced.state;world.updatedAt=Date.now();
    await this.state.storage.put("shared-world",world);
    this.broadcast({type:"tactical_battle_state",enabled:true,battle:world.turnBattle});
    this.broadcast({type:"shared_world_state",world});
  }

  async webSocketClose(socket, code, reason) {
    const player = socket.deserializeAttachment();
    if (player?.playerId) {
      await this.persistPlayerPosition(player);
      await this.advanceTacticalAfterDisconnect(socket,player);
      this.broadcast({ type: "player_left", playerId: player.playerId, username: player.username });
    }
  }

  async webSocketError(socket) {
    const player = socket.deserializeAttachment();
    if (player?.playerId) {
      await this.persistPlayerPosition(player);
      await this.advanceTacticalAfterDisconnect(socket,player);
      this.broadcast({ type: "player_left", playerId: player.playerId, username: player.username });
    }
  }
}
