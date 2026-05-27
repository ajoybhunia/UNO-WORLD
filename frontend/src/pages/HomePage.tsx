import { useMemo, useState } from "react";

type HomePageProps = {
  onCreateRoom: (name: string) => void;
  onJoinRoom: (name: string, code: string) => void;
  status: string;
};

const recentGames = [
  { code: "KX7P2Q", players: "4 players", result: "Won", time: "2 hr ago" },
  { code: "RB3M9Z", players: "3 players", result: "Lost", time: "Yesterday" },
];

export default function HomePage({
  onCreateRoom,
  onJoinRoom,
  status,
}: HomePageProps) {
  const [roomCode, setRoomCode] = useState("");
  const [name, setName] = useState("");

  const initials = useMemo(() => {
    const parts = name.trim().split(" ").filter(Boolean);
    if (parts.length === 0) return "UN";
    return parts
      .map((part) => part[0].toUpperCase())
      .join("")
      .slice(0, 2);
  }, [name]);

  return (
    <section className="uno-screen mx-auto max-w-4xl">
      <div className="uno-nav">
        <div className="uno-logo">
          <span>U</span>NO<span>·</span>Play
        </div>
        <div className="flex items-center gap-3">
          <div className="avatar-circle">{initials}</div>
          <span className="text-sm text-slate-400">{name || "Guest"}</span>
        </div>
      </div>

      <div className="uno-body">
        <p className="uno-headline">Ready to play?</p>
        <p className="uno-sub">
          Create a private room or join a friend's game.
        </p>

        <div className="nickname-section">
          <p className="nickname-label">Your nickname</p>
          <div className="nickname-row">
            <div className="avatar-circle">{initials}</div>
            <input
              className="nickname-input"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Guest"
            />
          </div>
        </div>

        <div className="uno-card-row">
          <button
            type="button"
            className="action-card primary"
            onClick={() => onCreateRoom(name)}
          >
            <div className="action-card-icon icon-red">+</div>
            <p className="action-card-title">Create room</p>
            <p className="action-card-desc">
              Start a private game and invite friends with a room code.
            </p>
          </button>
          <button
            type="button"
            className="action-card"
            onClick={() => onJoinRoom(name, roomCode)}
          >
            <div className="action-card-icon icon-blue">↪</div>
            <p className="action-card-title">Join room</p>
            <p className="action-card-desc">
              Enter a 6-character room code and join a friend's game.
            </p>
            <div className="mt-4">
              <input
                className="nickname-input"
                value={roomCode}
                onChange={(event) =>
                  setRoomCode(event.target.value.toUpperCase())
                }
                placeholder="Room code"
              />
            </div>
          </button>
        </div>

        <div className="recent-games">
          <p className="recent-label">Recent games</p>
          {recentGames.map((game) => (
            <div key={game.code} className="recent-row">
              <span className="room-code">{game.code}</span>
              <span
                style={{ fontSize: 13, color: "var(--color-text-secondary)" }}
              >
                {game.players}
              </span>
              <span
                className={`badge ${
                  game.result === "Won" ? "badge-win" : "badge-loss"
                }`}
              >
                {game.result}
              </span>
              <span className="recent-meta">{game.time}</span>
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300">
          {status}
        </div>
      </div>
    </section>
  );
}
