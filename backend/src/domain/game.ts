import type { Card, CardColor } from "./card.ts";
import type { Player } from "./player.ts";

export type GameStatus = "waiting" | "active" | "finished";
export type RoomState = "waiting" | "starting" | "active" | "finished";

export type GameState = {
  roomId: string;
  players: Player[];
  drawPile: Card[];
  discardPile: Card[];
  currentPlayerId: string | null;
  direction: 1 | -1;
  currentColor: CardColor;
  pendingDraw: number;
  gameStatus: GameStatus;
  roomState: RoomState;
};

export type Room = {
  id: string;
  code: string;
  hostId: string;
  game: GameState;
};
