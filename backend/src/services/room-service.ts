import {
  createInitialGameState,
  dealInitialHands,
  drawCards,
  playCard,
} from "../engine/game-engine.ts";
import {
  getClientsInRoom,
  getPlayerIdForSocket,
  getRoomIdForSocket,
  registerClient,
} from "../app/websocket.ts";
import type { CardColor } from "../domain/card.ts";
import type {
  ClientEvent,
  GameState,
  Player,
  ServerEvent,
} from "../../../shared/types/index.ts";
import { createMemoryStore } from "../store/memory-store.ts";

const store = createMemoryStore();

export async function handleClientEvent(socket: WebSocket, event: ClientEvent) {
  switch (event.type) {
    case "CREATE_ROOM":
      return handleCreateRoom(socket, event.payload as { name: string });
    case "JOIN_ROOM":
      return handleJoinRoom(
        socket,
        event.payload as { code: string; name: string },
      );
    case "START_GAME":
      return handleStartGame(socket);
    case "PLAY_CARD":
      return handlePlayCard(
        socket,
        event.payload as { cardId: string; chosenColor?: CardColor },
      );
    case "DRAW_CARD":
      return handleDrawCard(socket);
    case "CALL_UNO":
      return handleCallUno(socket);
    default:
      return sendError(socket, "Unsupported event type");
  }
}

function handleCreateRoom(socket: WebSocket, payload: { name: string }) {
  const roomId = crypto.randomUUID();
  const code = roomId.slice(0, 6).toUpperCase();
  const player: Player = {
    id: crypto.randomUUID(),
    name: payload.name || "Guest",
    hand: [],
    score: 0,
    hasCalledUno: false,
  };

  const state = createInitialGameState(roomId);
  state.players = [player];
  store.saveRoom(roomId, { id: roomId, code, hostId: player.id, game: state });

  registerClient(socket, roomId, player.id);
  sendServerEvent(socket, {
    type: "ROOM_CREATED",
    payload: { roomId, code, player, hostId: player.id },
  });
}

function handleJoinRoom(
  socket: WebSocket,
  payload: { code: string; name: string },
) {
  const room = store.getRoomByCode(payload.code);
  if (!room) return sendError(socket, "Room not found");

  const player: Player = {
    id: crypto.randomUUID(),
    name: payload.name || "Guest",
    hand: [],
    score: 0,
    hasCalledUno: false,
  };

  room.game.players.push(player);
  store.saveRoom(room.id, room);
  registerClient(socket, room.id, player.id);
  broadcastToRoom(room.id, {
    type: "PLAYER_JOINED",
    payload: { player, room: room.game },
  });
}

function sendServerEvent(socket: WebSocket, event: ServerEvent) {
  socket.send(JSON.stringify(event));
}

function handleStartGame(socket: WebSocket) {
  const roomId = getRoomIdForSocket(socket);
  if (!roomId) return sendError(socket, "Not connected to any room");

  const room = store.getRoom(roomId);
  if (!room) return sendError(socket, "Room not found");
  if (room.game.players.length < 2) {
    return sendError(socket, "Need at least 2 players to start the game");
  }

  const startedGame = dealInitialHands(room.game);
  room.game = startedGame;
  store.saveRoom(roomId, room);

  broadcastToRoom(roomId, {
    type: "GAME_STARTED",
    payload: { game: startedGame },
  });
  broadcastToRoom(roomId, { type: "GAME_STATE_UPDATED", payload: startedGame });
}

function handlePlayCard(
  socket: WebSocket,
  payload: { cardId: string; chosenColor?: CardColor },
) {
  const roomId = getRoomIdForSocket(socket);
  const playerId = getPlayerIdForSocket(socket);
  if (!roomId || !playerId) {
    return sendError(socket, "Not connected to any room");
  }

  const room = store.getRoom(roomId);
  if (!room) return sendError(socket, "Room not found");

  try {
    const updatedGame = playCard(
      room.game,
      playerId,
      payload.cardId,
      payload.chosenColor,
    );
    room.game = updatedGame;
    store.saveRoom(roomId, room);
    broadcastToRoom(roomId, {
      type: "GAME_STATE_UPDATED",
      payload: updatedGame,
    });
  } catch (error) {
    sendError(socket, (error as Error).message);
  }
}

function handleDrawCard(socket: WebSocket) {
  const roomId = getRoomIdForSocket(socket);
  const playerId = getPlayerIdForSocket(socket);
  if (!roomId || !playerId) {
    return sendError(socket, "Not connected to any room");
  }

  const room = store.getRoom(roomId);
  if (!room) return sendError(socket, "Room not found");

  try {
    const updatedGame = drawCards(room.game, playerId);
    room.game = updatedGame;
    store.saveRoom(roomId, room);
    broadcastToRoom(roomId, {
      type: "GAME_STATE_UPDATED",
      payload: updatedGame,
    });
  } catch (error) {
    sendError(socket, (error as Error).message);
  }
}

function handleCallUno(socket: WebSocket) {
  const roomId = getRoomIdForSocket(socket);
  const playerId = getPlayerIdForSocket(socket);
  if (!roomId || !playerId) {
    return sendError(socket, "Not connected to any room");
  }

  const room = store.getRoom(roomId);
  if (!room) return sendError(socket, "Room not found");

  const player = room.game.players.find((item) => item.id === playerId);
  if (!player) return sendError(socket, "Player not found");

  // Find any player who has exactly 1 card and has not called UNO yet
  const uncalledPlayer = room.game.players.find(
    (p) => p.hand.length === 1 && !p.hasCalledUno,
  );

  if (uncalledPlayer) {
    if (uncalledPlayer.id === playerId) {
      // Caller has 1 card and is calling UNO for themselves
      const updatedPlayers = room.game.players.map((item) =>
        item.id === playerId ? { ...item, hasCalledUno: true } : item
      );

      const updatedGame = {
        ...room.game,
        players: updatedPlayers,
      };

      room.game = updatedGame;
      store.saveRoom(roomId, room);

      // Broadcast update & notification
      broadcastToRoom(roomId, {
        type: "GAME_STATE_UPDATED",
        payload: updatedGame,
      });
      broadcastToRoom(roomId, {
        type: "PLAYER_CALLED_UNO",
        payload: { name: player.name },
      });
    } else {
      // Opponent is catching uncalledPlayer!
      try {
        // Draw 2 penalty cards for uncalledPlayer
        const updatedGame = drawCards(room.game, uncalledPlayer.id, 2, true, false);
        
        room.game = updatedGame;
        store.saveRoom(roomId, room);

        // Broadcast update & penalty notification
        broadcastToRoom(roomId, {
          type: "GAME_STATE_UPDATED",
          payload: updatedGame,
        });
        broadcastToRoom(roomId, {
          type: "PLAYER_PENALIZED",
          payload: { name: uncalledPlayer.name, callerName: player.name },
        });
      } catch (error) {
        return sendError(socket, (error as Error).message);
      }
    }
  } else {
    // Check if caller has 1 card but already called UNO
    if (player.hand.length === 1 && player.hasCalledUno) {
      return sendError(socket, "You have already called UNO!");
    }
    return sendError(socket, "No players to catch!");
  }
}

function sendError(socket: WebSocket, message: string) {
  sendServerEvent(socket, { type: "ERROR", payload: { message } });
}

function broadcastToRoom(roomId: string, event: ServerEvent) {
  getClientsInRoom(roomId).forEach((client) =>
    client.send(JSON.stringify(event))
  );
}
