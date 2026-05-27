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
  const [showJoinInput, setShowJoinInput] = useState(false);

  const initials = useMemo(() => {
    const parts = name.trim().split(" ").filter(Boolean);
    if (parts.length === 0) return "UN";
    return parts
      .map((part) => part[0].toUpperCase())
      .join("")
      .slice(0, 2);
  }, [name]);

  return (
    <section className="uno-screen mx-auto max-w-md">
      <div className="uno-nav">
        <div className="uno-logo">
          <span>U</span>NO<span>·</span>Play
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <div className="avatar-circle">{initials}</div>
          <span
            style={{ fontSize: "13px", color: "var(--color-text-secondary)" }}
          >
            {name || "Guest"}
          </span>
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
            onClick={() => onCreateRoom(name || "Guest")}
          >
            <div className="action-card-icon icon-red">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
            </div>
            <p className="action-card-title">Create room</p>
            <p className="action-card-desc">
              Start a private game. Share the code with friends.
            </p>
          </button>
          <button
            type="button"
            className={`action-card ${showJoinInput ? "primary" : ""}`}
            onClick={() => setShowJoinInput(!showJoinInput)}
          >
            <div className="action-card-icon icon-blue">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path>
                <polyline points="10 17 15 12 10 7"></polyline>
                <line x1="15" y1="12" x2="3" y2="12"></line>
              </svg>
            </div>
            <p className="action-card-title">Join room</p>
            <p className="action-card-desc">
              Enter a 6-character room code to join.
            </p>
          </button>
        </div>

        {showJoinInput && (
          <div
            className="nickname-section"
            style={{
              marginTop: "4px",
              animation: "fadeIn 0.2s ease-out",
              border: "1px solid var(--color-blue)",
            }}
          >
            <p className="nickname-label">6-Character Room Code</p>
            <div className="nickname-row">
              <input
                className="nickname-input"
                style={{ textTransform: "uppercase", fontFamily: "var(--font-mono)", letterSpacing: "0.1em" }}
                value={roomCode}
                onChange={(event) =>
                  setRoomCode(event.target.value.toUpperCase().slice(0, 6))
                }
                placeholder="e.g. KX7P2Q"
                maxLength={6}
              />
              <button
                type="button"
                className="uno-cta"
                style={{
                  height: "44px",
                  borderRadius: "var(--border-radius-md)",
                  padding: "0 20px",
                  background: "#378ADD",
                }}
                disabled={roomCode.trim().length !== 6}
                onClick={() => onJoinRoom(name || "Guest", roomCode)}
              >
                Join
              </button>
            </div>
          </div>
        )}

        {status && !status.includes("Connecting") && (
          <p
            style={{
              fontSize: "12px",
              color: "#E24B4A",
              textAlign: "center",
              marginTop: "8px",
              fontWeight: 500,
            }}
          >
            {status}
          </p>
        )}

        <div className="recent-games">
          <p className="recent-label">Recent games</p>
          {recentGames.map((game) => (
            <div key={game.code} className="recent-row">
              <span className="room-code">{game.code}</span>
              <span
                style={{
                  fontSize: "13px",
                  color: "var(--color-text-secondary)",
                }}
              >
                {game.players}
              </span>
              <span
                className={`badge ${
                  game.result === "Won" ? "badge-win" : "badge-loss"
                }`}
                style={{ marginLeft: "6px" }}
              >
                {game.result}
              </span>
              <span className="recent-meta">{game.time}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
