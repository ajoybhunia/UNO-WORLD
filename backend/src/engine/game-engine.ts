import { createDeck, shuffle } from "../domain/card.ts";
import type { Card, CardColor } from "../domain/card.ts";
import type { GameState } from "../domain/game.ts";
import type { Player } from "../domain/player.ts";

const STARTING_HAND_SIZE = 7;

export function createInitialGameState(roomId: string): GameState {
  const deck = shuffle(createDeck());
  const players: Player[] = [];

  return {
    roomId,
    players,
    drawPile: deck,
    discardPile: [],
    currentPlayerId: null,
    direction: 1,
    currentColor: "red",
    pendingDraw: 0,
    gameStatus: "waiting",
    roomState: "waiting",
  };
}

export function dealInitialHands(state: GameState): GameState {
  const players = state.players.map((player) => ({
    ...player,
    hand: [] as Card[],
  }));
  const drawPile = [...state.drawPile];

  for (let i = 0; i < STARTING_HAND_SIZE; i++) {
    for (const player of players) {
      const card = drawPile.shift();
      if (!card) throw new Error("Deck exhausted while dealing initial hands");
      player.hand.push(card);
    }
  }

  const discardPile: Card[] = [];
  let currentColor: CardColor = "red";

  while (drawPile.length > 0) {
    const top = drawPile.shift()!;
    if (top.type === "wild_draw_four") {
      drawPile.push(top);
      shuffle(drawPile);
      continue;
    }

    discardPile.push(top);
    currentColor = top.color === "wild" ? "red" : top.color;
    break;
  }

  return {
    ...state,
    players,
    drawPile,
    discardPile,
    currentPlayerId: players[0]?.id ?? null,
    currentColor,
    gameStatus: "active",
    roomState: "active",
  };
}

function ensureDrawPile(state: GameState): GameState {
  if (state.drawPile.length > 0) {
    return state;
  }

  if (state.discardPile.length <= 1) {
    return state;
  }

  const top = state.discardPile[state.discardPile.length - 1];
  const newDrawPile = shuffle(state.discardPile.slice(0, -1));

  return {
    ...state,
    drawPile: newDrawPile,
    discardPile: [top],
  };
}

function withPlayerHand(state: GameState, playerId: string, hand: Card[]) {
  return {
    ...state,
    players: state.players.map((player) =>
      player.id === playerId ? { ...player, hand } : player
    ),
  };
}

export function drawCards(
  state: GameState,
  playerId: string,
  count = 1,
  bypassTurnCheck = false,
  advanceTurn = true,
): GameState {
  if (!bypassTurnCheck && state.currentPlayerId !== playerId) {
    throw new Error("It is not your turn");
  }

  let nextState = state;
  const player = nextState.players.find((item) => item.id === playerId);
  if (!player) throw new Error("Player not found");

  const hand = [...player.hand];

  for (let i = 0; i < count; i++) {
    nextState = ensureDrawPile(nextState);
    const card = nextState.drawPile.shift();
    if (!card) break;
    hand.push(card);
  }

  const updatedState = {
    ...withPlayerHand(nextState, playerId, hand),
  };

  if (!advanceTurn) {
    return updatedState;
  }

  const nextPlayer = advancePlayerId(updatedState, playerId, 1);
  return {
    ...updatedState,
    currentPlayerId: nextPlayer,
  };
}

export function isCardPlayable(
  card: Card,
  topCard: Card,
  currentColor: CardColor,
): boolean {
  if (card.type === "wild" || card.type === "wild_draw_four") {
    return true;
  }

  if (card.color === currentColor) return true;
  if (
    topCard.type === "number" && card.type === "number" &&
    card.value === topCard.value
  ) return true;
  if (topCard.type === card.type && card.type !== "number") return true;
  return false;
}

function advancePlayerId(
  state: GameState,
  startId: string,
  steps = 1,
): string | null {
  if (state.players.length === 0) return null;
  const index = state.players.findIndex((player) => player.id === startId);
  if (index === -1) return null;
  const nextIndex = (index + state.direction * steps) % state.players.length;
  const normalized = (nextIndex + state.players.length) % state.players.length;
  return state.players[normalized]?.id ?? null;
}

export function playCard(
  state: GameState,
  playerId: string,
  cardId: string,
  chosenColor?: CardColor,
): GameState {
  if (state.gameStatus !== "active") {
    throw new Error("Game is not active");
  }

  if (state.currentPlayerId !== playerId) {
    throw new Error("It is not your turn");
  }

  const player = state.players.find((item) => item.id === playerId);
  if (!player) throw new Error("Player not found");

  const card = player.hand.find((item) => item.id === cardId);
  if (!card) throw new Error("Card not found in hand");

  const topDiscard = state.discardPile[state.discardPile.length - 1];
  if (!topDiscard) throw new Error("No top discard card available");
  if (!isCardPlayable(card, topDiscard, state.currentColor)) {
    throw new Error("Card cannot be played");
  }

  const newPlayers = state.players.map((item) =>
    item.id === playerId
      ? {
        ...item,
        hand: item.hand.filter((cardItem) => cardItem.id !== cardId),
        hasCalledUno: item.hand.length - 1 === 1 ? false : item.hasCalledUno,
      }
      : item
  );

  let nextState: GameState = {
    ...state,
    players: newPlayers,
    discardPile: [...state.discardPile, card],
    currentColor: card.type === "wild" || card.type === "wild_draw_four"
      ? chosenColor ?? "red"
      : card.color,
  };

  let steps = 1;

  if (card.type === "reverse") {
    nextState = {
      ...nextState,
      direction: (state.direction * -1) as 1 | -1,
    };
    if (state.players.length === 2) {
      steps = 2;
    }
  }

  if (card.type === "skip") {
    steps = 2;
  }

  if (card.type === "draw_two") {
    const targetId = advancePlayerId(nextState, playerId, 1);
    if (targetId) {
      nextState = drawCards(nextState, targetId, 2, true, false);
    }
    steps = 2;
  }

  if (card.type === "wild_draw_four") {
    const targetId = advancePlayerId(nextState, playerId, 1);
    if (targetId) {
      nextState = drawCards(nextState, targetId, 4, true, false);
    }
    steps = 2;
  }

  const nextPlayer = advancePlayerId(nextState, playerId, steps);
  nextState = {
    ...nextState,
    currentPlayerId: nextPlayer,
  };

  const playedPlayer = nextState.players.find((item) => item.id === playerId);
  if (playedPlayer && playedPlayer.hand.length === 0) {
    nextState = {
      ...nextState,
      currentPlayerId: null,
      gameStatus: "finished",
      roomState: "finished",
    };
  }

  return nextState;
}

export function nextPlayerId(state: GameState): string | null {
  if (state.players.length === 0 || !state.currentPlayerId) return null;
  const index = state.players.findIndex((player) =>
    player.id === state.currentPlayerId
  );
  if (index === -1) return null;
  const nextIndex = (index + state.direction + state.players.length) %
    state.players.length;
  return state.players[nextIndex].id;
}
