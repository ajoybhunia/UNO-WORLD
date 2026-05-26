export type CardColor = "red" | "yellow" | "green" | "blue" | "wild";
export type CardType =
  | "number"
  | "skip"
  | "reverse"
  | "draw_two"
  | "wild"
  | "wild_draw_four";

export type Card = {
  id: string;
  color: CardColor;
  type: CardType;
  value?: number;
};

export type Player = {
  id: string;
  name: string;
  hand: Card[];
  score: number;
  hasCalledUno: boolean;
};

export type RoomState = "waiting" | "starting" | "active" | "finished";
export type GameStatus = "waiting" | "active" | "finished";

export type ClientEventType =
  | "CREATE_ROOM"
  | "JOIN_ROOM"
  | "START_GAME"
  | "PLAY_CARD"
  | "DRAW_CARD"
  | "CALL_UNO"
  | "LEAVE_ROOM";

export type ServerEventType =
  | "ROOM_CREATED"
  | "PLAYER_JOINED"
  | "GAME_STARTED"
  | "CARD_PLAYED"
  | "CARD_DRAWN"
  | "TURN_CHANGED"
  | "COLOR_CHANGED"
  | "PLAYER_CALLED_UNO"
  | "PLAYER_PENALIZED"
  | "ROUND_ENDED"
  | "GAME_STATE_UPDATED"
  | "ERROR";

export type ClientEvent = {
  type: ClientEventType;
  payload?: unknown;
};

export type ServerEvent = {
  type: ServerEventType;
  payload?: unknown;
};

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
