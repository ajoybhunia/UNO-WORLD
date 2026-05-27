import { useState } from "react";
import type {
  Card,
  CardColor,
  GameState,
} from "../../../shared/types/index.ts";

type GamePageProps = {
  gameState: GameState;
  playerId: string;
  status: string;
  onPlayCard: (cardId: string, chosenColor?: string) => void;
  onDrawCard: () => void;
  onCallUno: () => void;
};

const colorClasses: Record<CardColor, string> = {
  red: "bg-red-600 text-white border-red-700",
  yellow: "bg-yellow-400 text-slate-950 border-yellow-500",
  green: "bg-emerald-500 text-white border-emerald-600",
  blue: "bg-sky-500 text-white border-sky-600",
  wild: "bg-slate-800 text-white border-slate-700",
};

const colorDots: Record<CardColor, string> = {
  red: "bg-red-500",
  yellow: "bg-yellow-300",
  green: "bg-emerald-500",
  blue: "bg-sky-500",
  wild: "bg-slate-500",
};

const wildColorOptions: CardColor[] = ["red", "yellow", "green", "blue"];

function cardLabel(card: Card) {
  if (card.type === "number") {
    return `${card.value}`;
  }

  if (card.type === "draw_two") return "+2";
  if (card.type === "wild_draw_four") return "WILD +4";
  if (card.type === "wild") return "WILD";
  return card.type.toUpperCase().replace(/_/g, " ");
}

function isCardPlayable(
  card: Card,
  topCard: Card | null,
  currentColor: CardColor,
) {
  if (!topCard) return true;
  if (card.type === "wild" || card.type === "wild_draw_four") return true;
  if (card.color === currentColor) return true;
  if (
    topCard.type === "number" &&
    card.type === "number" &&
    card.value === topCard.value
  )
    return true;
  if (topCard.type === card.type && card.type !== "number") return true;
  return false;
}

function CardButton({
  card,
  playable,
  onClick,
}: {
  card: Card;
  playable: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!playable}
      className={`group relative min-w-[110px] rounded-[24px] border-2 px-4 py-5 text-left shadow-lg transition-all ${
        card.color === "wild"
          ? "border-slate-500 bg-slate-900 text-white"
          : colorClasses[card.color]
      } ${playable ? "hover:-translate-y-1" : "opacity-50 cursor-not-allowed"}`}
    >
      <div className="flex items-center justify-between text-xs uppercase tracking-[0.18em] opacity-80">
        <span>
          {card.type === "number" ? card.color : card.type.replace(/_/g, " ")}
        </span>
        {card.type === "draw_two" || card.type === "wild_draw_four" ? (
          <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-semibold">
            {card.type === "draw_two" ? "+2" : "+4"}
          </span>
        ) : null}
      </div>
      <div className="mt-4 text-2xl font-bold tracking-tight">
        {cardLabel(card)}
      </div>
    </button>
  );
}

export default function GamePage({
  gameState,
  playerId,
  status,
  onPlayCard,
  onDrawCard,
  onCallUno,
}: GamePageProps) {
  const [selectedWildCardId, setSelectedWildCardId] = useState<string | null>(
    null,
  );

  const currentPlayer = gameState.players.find(
    (player) => player.id === gameState.currentPlayerId,
  );
  const me = gameState.players.find((player) => player.id === playerId);
  const opponents = gameState.players.filter(
    (player) => player.id !== playerId,
  );
  const topDiscard =
    gameState.discardPile[gameState.discardPile.length - 1] ?? null;
  const canPlay =
    me?.id === gameState.currentPlayerId && gameState.gameStatus === "active";
  const selectedWildCard =
    me?.hand.find((card) => card.id === selectedWildCardId) ?? null;
  const hasUnoPending = me?.hand.length === 1;

  function handleCardClick(card: Card) {
    if (!canPlay) return;
    const playable = isCardPlayable(card, topDiscard, gameState.currentColor);
    if (!playable) return;

    if (card.type === "wild" || card.type === "wild_draw_four") {
      setSelectedWildCardId(card.id);
      return;
    }

    onPlayCard(card.id);
  }

  function handleChooseColor(color: CardColor) {
    if (!selectedWildCard) return;
    onPlayCard(selectedWildCard.id, color);
    setSelectedWildCardId(null);
  }

  function handleCancelColorSelection() {
    setSelectedWildCardId(null);
  }

  return (
    <section className="grid gap-6 rounded-3xl border border-slate-800 bg-slate-900/90 p-6 shadow-xl shadow-slate-950/20">
      <div className="flex flex-col gap-4 rounded-3xl border border-slate-700 bg-slate-950/80 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.25em] text-slate-400">
            UNO Multiplayer
          </p>
          <h2 className="mt-2 text-3xl font-semibold">Game Table</h2>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900/80 px-4 py-2 text-sm text-slate-200">
            <span
              className={`h-2.5 w-2.5 rounded-full ${colorDots[gameState.currentColor]}`}
            ></span>
            Current color: {gameState.currentColor.toUpperCase()}
          </div>
          <div className="flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900/80 px-4 py-2 text-sm text-slate-200">
            <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400"></span>
            Turn: {currentPlayer?.name ?? "Waiting"}
          </div>
          <div className="rounded-full border border-slate-700 bg-slate-900/80 px-4 py-2 text-sm text-slate-200">
            Direction: {gameState.direction === 1 ? "Clockwise" : "Counter"}
          </div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr,320px]">
        <div className="grid gap-4 rounded-3xl border border-slate-700 bg-slate-950/80 p-5">
          <div className="grid gap-3 sm:grid-cols-3">
            {opponents.map((player) => {
              const isActive = player.id === gameState.currentPlayerId;
              return (
                <div
                  key={player.id}
                  className={`rounded-3xl border p-4 shadow-sm transition ${isActive ? "border-emerald-400 bg-emerald-500/10" : "border-slate-700 bg-slate-900/80"}`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-800 text-sm font-semibold text-white">
                        {player.name
                          .split(" ")
                          .map((part) => part[0])
                          .join("")
                          .slice(0, 2)
                          .toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-100">
                          {player.name}
                        </p>
                        <p className="text-xs text-slate-400">
                          {player.hand.length} cards
                        </p>
                      </div>
                    </div>
                    {player.hasCalledUno ? (
                      <span className="rounded-full bg-red-500 px-3 py-1 text-[11px] font-semibold text-white">
                        UNO
                      </span>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid gap-4 rounded-3xl border border-slate-700 bg-slate-900/80 p-5 sm:grid-cols-3">
            <div className="flex flex-col items-center gap-2 rounded-3xl border border-slate-700 bg-slate-950/80 p-4 text-sm text-slate-300">
              <span className="uppercase tracking-[0.2em] text-slate-500">
                Draw pile
              </span>
              <span className="text-2xl font-semibold text-white">
                {gameState.drawPile.length}
              </span>
            </div>
            <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-slate-700 bg-slate-950/80 p-4 text-center text-sm text-slate-300">
              <span className="uppercase tracking-[0.2em] text-slate-500">
                Top discard
              </span>
              {topDiscard ? (
                <div className="rounded-3xl border-2 border-slate-700 p-3">
                  <div
                    className={`rounded-2xl border p-4 ${topDiscard.color === "wild" ? "bg-slate-900" : colorClasses[topDiscard.color]}`}
                  >
                    <div className="text-xs uppercase tracking-[0.18em] opacity-80">
                      {topDiscard.type === "number"
                        ? topDiscard.color
                        : topDiscard.type.replace(/_/g, " ")}
                    </div>
                    <div className="mt-2 text-2xl font-bold">
                      {cardLabel(topDiscard)}
                    </div>
                  </div>
                </div>
              ) : (
                <span>No card yet</span>
              )}
            </div>
            <div className="flex flex-col items-center gap-2 rounded-3xl border border-slate-700 bg-slate-950/80 p-4 text-sm text-slate-300">
              <span className="uppercase tracking-[0.2em] text-slate-500">
                Pending
              </span>
              <span className="text-xl font-semibold text-white">
                {gameState.pendingDraw > 0
                  ? `+${gameState.pendingDraw}`
                  : "None"}
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-700 bg-slate-950/80 p-5">
          <div className="flex flex-col gap-3 rounded-3xl border border-slate-800 bg-slate-900/80 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm uppercase tracking-[0.2em] text-slate-500">
                  Your hand
                </p>
                <p className="text-lg font-semibold text-white">
                  {me?.hand.length ?? 0} cards
                </p>
              </div>
              <button
                type="button"
                onClick={onCallUno}
                disabled={!hasUnoPending || me?.hasCalledUno}
                className={`rounded-full px-5 py-2 text-sm font-semibold transition ${hasUnoPending && !me?.hasCalledUno ? "bg-red-500 text-white hover:bg-red-400" : "bg-slate-700 text-slate-400 cursor-not-allowed"}`}
              >
                {me?.hasCalledUno ? "UNO called" : "Call UNO"}
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {me?.hand.map((card) => {
                const playable =
                  canPlay &&
                  isCardPlayable(card, topDiscard, gameState.currentColor);
                return (
                  <CardButton
                    key={card.id}
                    card={card}
                    playable={playable}
                    onClick={() => handleCardClick(card)}
                  />
                );
              })}
            </div>

            {selectedWildCard ? (
              <div className="rounded-3xl border border-slate-700 bg-slate-900/80 p-4">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm text-slate-400">
                      Choose a color for {cardLabel(selectedWildCard)}
                    </p>
                    <p className="text-xs text-slate-500">
                      Select one color to play your wild card.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCancelColorSelection}
                    className="text-sm text-slate-400 hover:text-slate-100"
                  >
                    Cancel
                  </button>
                </div>
                <div className="grid gap-3 sm:grid-cols-4">
                  {wildColorOptions.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => handleChooseColor(color)}
                      className={`rounded-2xl px-4 py-3 font-semibold transition ${colorClasses[color]}`}
                    >
                      {color.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={onDrawCard}
                disabled={!canPlay}
                className={`rounded-3xl px-5 py-4 font-semibold transition ${canPlay ? "bg-sky-500 text-slate-950 hover:bg-sky-400" : "bg-slate-700 text-slate-500 cursor-not-allowed"}`}
              >
                Draw card
              </button>
              <div className="rounded-3xl border border-slate-700 bg-slate-900/80 p-4 text-sm text-slate-300">
                <p className="font-semibold text-white">Status</p>
                <p className="mt-2">{status}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
