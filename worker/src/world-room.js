export class WorldRoom {
  constructor(state, env) {
    this.state = state;
    this.env = env;
  }

  async fetch(request) {
    if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket") {
      return new Response("WebSocket upgrade required.", { status: 426 });
    }
    const playerId = request.headers.get("X-Player-Id") || "";
    const username = request.headers.get("X-Player-Name") || "Commander";
    if (!playerId) return new Response("Unauthorized.", { status: 401 });
    const sockets = this.state.getWebSockets();
    if (sockets.length >= 10) return new Response("This co-op room is full.", { status: 409 });
    if (sockets.some(socket => socket.deserializeAttachment()?.playerId === playerId)) {
      return new Response("This commander is already connected to the room.", { status: 409 });
    }

    const pair = new WebSocketPair();
    const client = pair[0];
    const server = pair[1];
    this.state.acceptWebSocket(server);
    const player = {
      playerId,
      username: String(username).slice(0, 24),
      x: 0.5,
      y: 0.5,
      branch: "vanguard",
      joinedAt: Date.now(),
      lastMessageAt: 0
    };
    server.serializeAttachment(player);
    server.send(JSON.stringify({ type: "welcome", player, players: this.getPlayers().filter(item => item.playerId !== playerId) }));
    this.broadcast({ type: "player_joined", player }, server);
    return new Response(null, { status: 101, webSocket: client });
  }

  getPlayers() {
    return this.state.getWebSockets().map(socket => {
      try {
        const { lastMessageAt, ...player } = socket.deserializeAttachment() || {};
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

  webSocketMessage(socket, rawMessage) {
    if (typeof rawMessage !== "string" || rawMessage.length > 2048) return;
    let message;
    try { message = JSON.parse(rawMessage); } catch { return; }
    const player = socket.deserializeAttachment();
    if (!player?.playerId) return;
    const now = Date.now();
    if (now - Number(player.lastMessageAt || 0) < 65) return;
    player.lastMessageAt = now;

    if (message.type === "move") {
      const x = Number(message.x), y = Number(message.y);
      if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || x > 1 || y < 0 || y > 1) return;
      player.x = x;
      player.y = y;
      const branch = String(message.branch || "vanguard").toLowerCase();
      player.branch = ["terrafort", "naval", "aerial", "vanguard"].includes(branch) ? branch : "vanguard";
      socket.serializeAttachment(player);
      const { lastMessageAt, ...publicPlayer } = player;
      this.broadcast({ type: "player_state", player: publicPlayer }, socket);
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

  webSocketClose(socket, code, reason) {
    const player = socket.deserializeAttachment();
    if (player?.playerId) this.broadcast({ type: "player_left", playerId: player.playerId, username: player.username });
  }

  webSocketError(socket) {
    const player = socket.deserializeAttachment();
    if (player?.playerId) this.broadcast({ type: "player_left", playerId: player.playerId, username: player.username });
  }
}
