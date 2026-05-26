import type { Player } from "../../../shared/types/index.ts";

type LobbyPageProps = {
  roomCode: string;
  players: Player[];
  playerId: string;
  hostId: string | null;
  status: string;
  onStartGame: () => void;
};

export default function LobbyPage({
  roomCode,
  players,
  playerId,
  hostId,
  status,
  onStartGame,
}: LobbyPageProps) {
  const isHost = hostId === playerId;
  const canStart = players.length >= 2;

  return (
    <section className="grid gap-6 rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-xl shadow-slate-950/20">
      <div>
        <h2 className="text-2xl font-semibold">Waiting lobby</h2>
        <p className="mt-2 text-slate-400">Room code: {roomCode}</p>
      </div>

      <div className="grid gap-4 rounded-3xl border border-slate-700 bg-slate-950/70 p-4">
        <h3 className="text-lg font-semibold text-slate-100">Players</h3>
        <ul className="space-y-2">
          {players.map((player) => (
            <li
              key={player.id}
              className={`rounded-2xl px-4 py-3 ${
                player.id === hostId
                  ? "bg-sky-500/10 border border-sky-500"
                  : "bg-slate-900 border border-slate-700"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <span>{player.name}</span>
                {player.id === hostId
                  ? (
                    <span className="rounded-full bg-sky-500 px-3 py-1 text-xs font-semibold text-slate-950">
                      Host
                    </span>
                  )
                  : null}
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <button
          type="button"
          onClick={onStartGame}
          disabled={!isHost || !canStart}
          className={`rounded-2xl px-5 py-3 font-semibold transition ${
            isHost && canStart
              ? "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
              : "cursor-not-allowed bg-slate-700 text-slate-400"
          }`}
        >
          Start game
        </button>
        <div className="rounded-2xl border border-slate-700 bg-slate-950/70 px-5 py-3 text-slate-300">
          {isHost
            ? "Ready to start when 2+ players join."
            : "Waiting for host to start the game."}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-700 bg-slate-950/70 p-4 text-slate-300">
        <p className="text-sm">{status}</p>
      </div>
    </section>
  );
}
