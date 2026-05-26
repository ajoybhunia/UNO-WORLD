import type { Card, GameState } from "../../../shared/types/index.ts";

type GamePageProps = {
  gameState: GameState;
  playerId: string;
  status: string;
  onPlayCard: (cardId: string, chosenColor?: string) => void;
  onDrawCard: () => void;
};

const colorClasses: Record<string, string> = {
  red: "bg-red-600 text-slate-950",
  yellow: "bg-yellow-300 text-slate-950",
  green: "bg-emerald-500 text-slate-950",
  blue: "bg-sky-500 text-slate-950",
  wild: "bg-slate-200 text-slate-950",
};

function cardLabel(card: Card) {
  if (card.type === "number") {
    return `${card.color.toUpperCase()} ${card.value}`;
  }
  if (card.type === "draw_two") return `+2 ${card.color.toUpperCase()}`;
  if (card.type === "wild_draw_four") return "WILD +4";
  if (card.type === "wild") return "WILD";
  return card.type.toUpperCase();
}

function CardButton({ card, onClick }: { card: Card; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-w-[120px] rounded-3xl border-2 border-slate-800 p-4 font-semibold shadow-lg ${
        colorClasses[card.color] ?? "bg-slate-700 text-slate-100"
      }`}
    >
      <div className="text-sm uppercase tracking-wide">
        {card.type === "number" ? card.color : card.type.replace(/_/g, " ")}
      </div>
      <div className="mt-4 text-xl">{cardLabel(card)}</div>
    </button>
  );
}

export default function GamePage(
  { gameState, playerId, status, onPlayCard, onDrawCard }: GamePageProps,
) {
  const currentPlayer = gameState.players.find((player) =>
    player.id === gameState.currentPlayerId
  );
  const me = gameState.players.find((player) => player.id === playerId);
  const topDiscard = gameState.discardPile[gameState.discardPile.length - 1];
  const canPlay = me?.id === gameState.currentPlayerId;

  function handleCardClick(card: Card) {
    if (!canPlay) return;
    if (card.type === "wild" || card.type === "wild_draw_four") {
      const nextColor = window.prompt(
        "Choose a color (red, yellow, green, blue):",
        "red",
      );
      if (
        !nextColor || !["red", "yellow", "green", "blue"].includes(nextColor)
      ) {
        return;
      }
      onPlayCard(card.id, nextColor);
      return;
    }

    onPlayCard(card.id);
  }

  return (
    <section className="grid gap-6 rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-xl shadow-slate-950/20">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <h2 className="text-2xl font-semibold">UNO Table</h2>
          <p className="mt-2 text-slate-400">
            Current color: {gameState.currentColor.toUpperCase()}
          </p>
          <p className="mt-1 text-slate-400">
            Current turn: {currentPlayer?.name ?? "Waiting"}
          </p>
        </div>
        <div className="grid gap-3 rounded-3xl border border-slate-700 bg-slate-950/70 p-4">
          <div className="flex items-center justify-between text-sm text-slate-300">
            <span>Draw pile</span>
            <span>{gameState.drawPile.length}</span>
          </div>
          <div className="flex items-center justify-between text-sm text-slate-300">
            <span>Discard pile</span>
            <span>{gameState.discardPile.length}</span>
          </div>
          <button
            type="button"
            onClick={onDrawCard}
            disabled={!canPlay}
            className={`rounded-2xl px-4 py-3 font-semibold transition ${
              canPlay
                ? "bg-sky-500 text-slate-950 hover:bg-sky-400"
                : "cursor-not-allowed bg-slate-700 text-slate-500"
            }`}
          >
            Draw card
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr,280px]">
        <div>
          <h3 className="mb-4 text-lg font-semibold">Your hand</h3>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {me?.hand.map((card) => (
              <CardButton
                key={card.id}
                card={card}
                onClick={() => handleCardClick(card)}
              />
            ))}
          </div>
        </div>

        <div className="space-y-4 rounded-3xl border border-slate-700 bg-slate-950/70 p-4">
          <div>
            <h3 className="text-lg font-semibold">Table</h3>
            <div className="mt-4 rounded-3xl border border-slate-700 bg-slate-900 p-4">
              <p className="text-sm uppercase text-slate-400">Top discard</p>
              {topDiscard
                ? (
                  <div className="mt-3">
                    <CardButton card={topDiscard} onClick={() => {}} />
                  </div>
                )
                : <p className="mt-3 text-slate-400">Waiting for first card.
                </p>}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-700 bg-slate-900 p-4 text-sm text-slate-300">
            <p>Players in game:</p>
            <ul className="mt-3 space-y-2">
              {gameState.players.map((player) => (
                <li
                  key={player.id}
                  className="flex items-center justify-between rounded-2xl bg-slate-950/70 px-3 py-2"
                >
                  <span>{player.name}</span>
                  <span className="text-slate-400">
                    {player.hand.length} cards
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-700 bg-slate-950/70 p-4 text-slate-300">
        <p className="text-sm">{status}</p>
      </div>
    </section>
  );
}
