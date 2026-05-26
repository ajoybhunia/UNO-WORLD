import type { Room } from "../domain/game.ts";

type RoomMap = Map<string, Room>;

export function createMemoryStore() {
  const rooms: RoomMap = new Map();

  return {
    saveRoom(roomId: string, room: Room) {
      rooms.set(roomId, room);
    },
    getRoom(roomId: string) {
      return rooms.get(roomId) ?? null;
    },
    getRoomByCode(code: string) {
      return [...rooms.values()].find((room) => room.code === code) ?? null;
    },
  };
}
