import { handleClientEvent } from "../services/room-service.ts";
import type { ClientEvent, ServerEvent } from "../../../shared/types/index.ts";

const clients = new Map<WebSocket, { roomId: string; playerId: string }>();

export function setupWebsocket(socket: WebSocket) {
  socket.addEventListener("message", async (event) => {
    try {
      const payload = JSON.parse(event.data) as ClientEvent;
      await handleClientEvent(socket, payload);
    } catch (error) {
      socket.send(
        JSON.stringify(
          {
            type: "ERROR",
            payload: { message: "Invalid message format" },
          } as ServerEvent,
        ),
      );
    }
  });

  socket.addEventListener("close", () => {
    clients.delete(socket);
  });
}

export function registerClient(
  socket: WebSocket,
  roomId: string,
  playerId: string,
) {
  clients.set(socket, { roomId, playerId });
}

export function getRoomIdForSocket(socket: WebSocket) {
  return clients.get(socket)?.roomId ?? null;
}

export function getPlayerIdForSocket(socket: WebSocket) {
  return clients.get(socket)?.playerId ?? null;
}

export function getClientsInRoom(roomId: string): WebSocket[] {
  return [...clients.entries()]
    .filter(([, meta]) => meta.roomId === roomId)
    .map(([socket]) => socket);
}
