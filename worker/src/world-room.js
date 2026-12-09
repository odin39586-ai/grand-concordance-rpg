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
    if (!playerId) return new Response("Unauthorized.", { status: 401 });
    const sockets = this.state.getWebSockets();
    const world = await this.getWorldState();
    if (world.mission?.id && !world.mission.completed && Number(world.mission.stage) > 0 && !world.mission.participants?.includes(playerId)) {
      return new Response("This party mission is already underway. Join before the next assignment.", { status: 409 });
    }
    if (sockets.length >= 10) return new Response("This co-op room is full.", { status: 409 });
    if (sockets.some(socket => socket.deserializeAttachment()?.playerId === playerId)) {
      return new Response("This commander is already connected to the room.", { status: 409 });
    }

    const pair = new WebSocketPair();
    const client = pair[0];
    const server = pair[1];
    this.state.acceptWebSocket(server);
    const savedPosition = world.playerPositions?.[playerId];
    const player = {
      playerId,
      username: String(username).slice(0, 24),
      x: Number.isFinite(Number(savedPosition?.x)) ? Math.max(0.01, Math.min(0.99, Number(savedPosition.x))) : 0.5,
      y: Number.isFinite(Number(savedPosition?.y)) ? Math.max(0.04, Math.min(0.99, Number(savedPosition.y))) : 0.82,
      branch,
      joinedAt: Date.now(),
      lastMessageAt: 0
    };
    server.serializeAttachment(player);
    server.send(JSON.stringify({ type: "welcome", player, players: this.getPlayers().filter(item => item.playerId !== playerId), world }));
    this.broadcast({ type: "player_joined", player }, server);
    return new Response(null, { status: 101, webSocket: client });
  }

  missionTargets(missionId) {
    const plans = [
      { scout:[.18,.36], sigils:[[.25,.25],[.77,.42],[.49,.57]], cache:[.84,.79], relays:[[.28,.32],[.72,.58]], enemies:[[.68,.64],[.34,.56]] },
      { scout:[.78,.22], sigils:[[.22,.68],[.51,.28],[.82,.57]], cache:[.17,.78], relays:[[.28,.32],[.72,.72]], enemies:[[.42,.48],[.72,.72]] },
      { scout:[.5,.18], sigils:[[.18,.46],[.8,.24],[.64,.72]], cache:[.5,.84], relays:[[.35,.24],[.65,.68]], enemies:[] }
    ];
    const [realmId, missionNumber] = String(missionId).split('-');
    const missionIndex = Math.max(0, Number(missionNumber) - 1);
    const realmIndex = { aether:0, verdant:1, pyra:2, tide:3, sky:4, umbra:5, frost:6 }[realmId] ?? 0;
    const plan = plans[missionIndex] || plans[0];
    const shift = (((realmIndex * 3 + missionIndex) % 7) - 3) * .012;
    const clamp = value => Math.max(.12, Math.min(.88, value));
    const relayPlans = [[[.28,.32],[.72,.58]],[[.2,.42],[.8,.66]],[[.35,.24],[.65,.68]],[[.22,.6],[.78,.34]],[[.32,.18],[.68,.72]],[[.18,.32],[.82,.62]],[[.38,.46],[.62,.24]]];
    return { scout:[clamp(plan.scout[0]+shift),plan.scout[1]], sigils:plan.sigils.map(([x,y],i)=>[clamp(x+(i-1)*shift),y]), cache:[clamp(plan.cache[0]-shift),plan.cache[1]], relays:relayPlans[realmIndex]||relayPlans[0], trialNodes:[[.22,.28],[.76,.3],[.5,.55],[.24,.7]], enemies:plan.enemies.map(([x,y],i)=>[clamp(x+(i?shift:-shift)),y]) };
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
    return { patrols, vitality };
  }

  async getWorldState() {
    let world = await this.state.storage.get("shared-world");
    if (!world || typeof world !== "object") {
      world = { version: 2, mission: { id: null, stage: 0, collectCount: 0, completed: false, participants: [] }, enemies: [], boss: { id: "realm-guardian", missionId: null, x: 0.5, y: 0.56, hp: 190, maxHp: 190, enraged: false, defeated: false }, updatedAt: Date.now() };
      await this.state.storage.put("shared-world", world);
    }
    if (!world.mission) world.mission = { id: null, stage: 0, collectCount: 0, completed: false, participants: [] };
    if (!Array.isArray(world.mission.participants)) world.mission.participants = [];
    if (!Array.isArray(world.enemies)) world.enemies = [];
    if (!world.playerPositions || typeof world.playerPositions !== "object" || Array.isArray(world.playerPositions)) world.playerPositions = {};
    if (!world.boss) world.boss = { id: "realm-guardian", missionId: null, x: 0.5, y: 0.56, hp: 190, maxHp: 190, enraged: false, defeated: false };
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
    const validatedFastEvents = ["mission_objective","enemy_strike","boss_strike"].includes(message.type);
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
      const speed = sprint ? 0.127 : 0.0876;
      player.x = Math.max(0.01, Math.min(0.99, player.x + dx * speed * elapsed));
      player.y = Math.max(0.04, Math.min(0.99, player.y + dy * speed * 1.6 * elapsed));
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
      if (!/^(aether|verdant|pyra|tide|sky|umbra|frost)-0[1-3]$/.test(missionId)) return;
      const world = await this.getWorldState();
      if (world.mission.id && world.mission.id !== missionId && !world.mission.completed) {
        socket.send(JSON.stringify({ type: "mission_start_rejected", missionId, activeMissionId: world.mission.id, reason: "A party mission is already in progress." }));
        return;
      }
      if (world.mission.id !== missionId || world.mission.completed) {
        world.mission = { id: missionId, stage: 0, collectCount: 0, trialSolved:false, completed: false, participants: [player.playerId], targets: this.missionTargets(missionId), relays: [false,false], updatedAt: now };
        const realmId = missionId.split("-")[0];
        const missionIndex = Number(missionId.slice(-2)) - 1;
        const realmIndex = { aether:0, verdant:1, pyra:2, tide:3, sky:4, umbra:5, frost:6 }[realmId] ?? 0;
        // Keep shared enemy and guardian coordinates identical to the field client.
        const realmShift = (((realmIndex * 3 + missionIndex) % 7) - 3) * 0.012;
        const targets = world.mission.targets;
        const fieldRules = this.missionFieldRules(missionId);
        const enemyPoints = targets.enemies.slice();
        while (missionIndex !== 2 && enemyPoints.length < fieldRules.patrols) {
          const n = enemyPoints.length, point = targets.enemies[n % targets.enemies.length] || [0.5,0.5];
          enemyPoints.push([Math.max(.12,Math.min(.88,point[0]+(n%2?.08:-.08))),Math.max(.12,Math.min(.88,point[1]+(n%2?-.07:.07)))]);
        }
        world.enemies = enemyPoints.map(([x,y],index)=>{const baseHp=index===0?65:38,hp=Math.round(baseHp*fieldRules.vitality);return {id:missionId+"-sentinel-"+(index+1),x,y,hp,maxHp:hp,defeated:false};});
        const bossProfiles={
        aether:190,verdant:220,pyra:250,tide:205,sky:185,umbra:235,frost:270
      };
      const bossHp=Math.round((bossProfiles[realmId]||190)*(missionIndex===0?.72:missionIndex===1?.84:1));
      world.boss = { id: missionId + "-guardian", missionId, name: missionId+"-guardian", x: 0.5 + realmShift, y: 0.56, hp: bossHp, maxHp: bossHp, enraged: false, defeated: false, moveIndex:0 };
        world.updatedAt = now;
        await this.state.storage.put("shared-world", world);
      }
      if (!world.mission.participants.includes(player.playerId)) world.mission.participants.push(player.playerId);
      await this.state.storage.put("shared-world", world);
      this.broadcast({ type: "shared_world_state", world });
      return;
    }

    if (message.type === "mission_objective" && String(message.event || "") === "relay") {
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
        await this.state.storage.put("shared-world", world);
        this.broadcast({ type:"shared_world_state", world });
      }
      return;
    }

    if (message.type === "mission_objective") {
      const event = String(message.event || "");
      const world = await this.getWorldState();
      const mission = world.mission;
      if (!mission.id || mission.completed) return;
      let accepted = false;
      const targets = mission.targets || this.missionTargets(mission.id);
      const near = (point, radius=.07) => !!point && Math.hypot(player.x-point[0],player.y-point[1]) <= radius;
      if (mission.stage === 0 && event === "contact" && near(targets.scout,.09)) { mission.stage = 1; accepted = true; }
      else if (mission.stage === 1 && event === "trial" && !mission.trialSolved) { const index=Number(message.nodeIndex); if(Number.isInteger(index)&&index>=0&&index<targets.trialNodes.length&&near(targets.trialNodes[index],.075)){mission.trialSolved=true;accepted=true;} }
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
      else if (mission.stage === 4 && event === "report" && near(targets.scout,.09)) { mission.stage = 5; mission.completed = true; accepted = true; }
      if (!accepted) return;
      if (!mission.participants.includes(player.playerId)) mission.participants.push(player.playerId);
      mission.updatedAt = now;
      world.updatedAt = now;
      await this.state.storage.put("shared-world", world);
      this.broadcast({ type: "shared_mission_state", mission, world });
      return;
    }

    if (message.type === "enemy_strike") {
      if (now - Number(player.lastEnemyStrikeAt || 0) < 420) return;
      const world = await this.getWorldState();
      if (!world.mission?.id || world.mission.stage < 2 || world.mission.completed) return;
      const enemy = world.enemies.find(item=>item.id===String(message.enemyId||""));
      if (!enemy || enemy.defeated) return;
      if (Math.hypot(player.x-enemy.x,player.y-enemy.y) > 0.075) return;
      const branchDamage = { terrafort:43, naval:32, aerial:30, vanguard:37 };
      const damage = branchDamage[player.branch] || 32;
      enemy.hp = Math.max(0,enemy.hp-damage);
      enemy.defeated = enemy.hp===0;
      if (!world.mission.participants.includes(player.playerId)) world.mission.participants.push(player.playerId);
      player.lastEnemyStrikeAt=now;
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
      if (!world.mission?.id || world.mission.stage < 2 || boss.missionId !== world.mission.id || boss.defeated) return;
      const distance = Math.hypot(player.x - boss.x, player.y - boss.y);
      if (distance > 0.07) {
        socket.send(JSON.stringify({ type: "boss_strike_rejected", reason: "Move closer to the shared guardian before striking." }));
        return;
      }
      const branchDamage = { terrafort: 30, naval: 23, aerial: 21, vanguard: 26 };
      const missionStrikeScale = {
        "aether-01":.96,"aether-02":1.02,"aether-03":1.08,
        "verdant-01":.92,"verdant-02":1.04,"verdant-03":1.1,
        "pyra-01":1.08,"pyra-02":1.12,"pyra-03":1.16,
        "tide-01":.94,"tide-02":1,"tide-03":1.08,
        "sky-01":.92,"sky-02":1.02,"sky-03":1.12,
        "umbra-01":1.04,"umbra-02":1.1,"umbra-03":1.16,
        "frost-01":1.08,"frost-02":1.14,"frost-03":1.2
      };
      const damage = Math.round((branchDamage[player.branch] || 20) * (missionStrikeScale[world.mission.id] || 1));
      boss.hp = Math.max(0, boss.hp - damage);
      boss.enraged = boss.hp > 0 && boss.hp <= boss.maxHp * 0.5;
      boss.defeated = boss.hp === 0;
      if (!world.mission.participants.includes(player.playerId)) world.mission.participants.push(player.playerId);
      world.updatedAt = now;
      player.lastBossStrikeAt = now;
      socket.serializeAttachment(player);
      await this.state.storage.put("shared-world", world);
      this.broadcast({ type: "shared_world_state", world, by: player.playerId, damage });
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
    world.updatedAt = Date.now();
    await this.state.storage.put("shared-world", world);
  }

  async webSocketClose(socket, code, reason) {
    const player = socket.deserializeAttachment();
    if (player?.playerId) {
      await this.persistPlayerPosition(player);
      this.broadcast({ type: "player_left", playerId: player.playerId, username: player.username });
    }
  }

  async webSocketError(socket) {
    const player = socket.deserializeAttachment();
    if (player?.playerId) {
      await this.persistPlayerPosition(player);
      this.broadcast({ type: "player_left", playerId: player.playerId, username: player.username });
    }
  }
}
