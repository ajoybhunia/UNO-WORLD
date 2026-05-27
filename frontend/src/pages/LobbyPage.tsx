import type { Player } from "../../../shared/types/index.ts";

type LobbyPageProps = {
  roomCode: string;
  players: Player[];
  playerId: string;
  hostId: string | null;
  status: string;
  onStartGame: () => void;
  onLeaveLobby: () => void;
};

const avatarBgColors = ["av-red", "av-blue", "av-green", "av-amber"];

export default function LobbyPage({
  roomCode,
  players,
  playerId,
  hostId,
  status,
  onStartGame,
  onLeaveLobby,
}: LobbyPageProps) {
  const isHost = hostId === playerId;
  const canStart = players.length >= 2;
  const openSeatsCount = Math.max(0, 6 - players.length);
  const openSeats = Array.from({ length: openSeatsCount });

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(roomCode);
    } catch {
      // ignore
    }
  };

  const getAvatarClass = (index: number) =>
    avatarBgColors[index % avatarBgColors.length];

  return (
    <section className="lobby-wrap mx-auto max-w-3xl">
      <div className="lobby-nav">
        <button type="button" className="back-btn" onClick={onLeaveLobby}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
        </button>
        <span style={{ fontSize: "15px", fontWeight: 500 }}>Waiting lobby</span>
        <span
          style={{
            fontSize: "13px",
            color: "var(--color-text-secondary)",
            marginLeft: "auto",
          }}
        >
          {players.length < 2 ? "Waiting for players…" : "Ready to start!"}
        </span>
      </div>

      <div className="lobby-body">
        <div className="lobby-left">
          <div className="code-card">
            <p className="code-label">Room code</p>
            <p className="code-value">{roomCode}</p>
            <div className="code-share-row">
              <button type="button" className="share-btn" onClick={copyCode}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ marginRight: "4px" }}
                >
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                </svg>
                Copy code
              </button>
              <button
                type="button"
                className="share-btn"
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({
                      title: "UNO room code",
                      text: `Join my UNO game with code: ${roomCode}`,
                    });
                  } else {
                    copyCode();
                  }
                }}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ marginRight: "4px" }}
                >
                  <circle cx="18" cy="5" r="3"></circle>
                  <circle cx="6" cy="12" r="3"></circle>
                  <circle cx="18" cy="19" r="3"></circle>
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
                  <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
                </svg>
                Share
              </button>
            </div>
          </div>
          <div className="settings-card">
            <p
              style={{ fontSize: "13px", fontWeight: 500, margin: "0 0 10px" }}
            >
              Game settings
            </p>
            <div className="settings-row">
              <span className="settings-key">Players</span>
              <span className="settings-val">2–6</span>
            </div>
            <div className="settings-row">
              <span className="settings-key">Stacking</span>
              <span className="settings-val">Enabled</span>
            </div>
            <div className="settings-row">
              <span className="settings-key">UNO call</span>
              <span className="settings-val">Manual</span>
            </div>
            <div className="settings-row">
              <span className="settings-key">Draw until playable</span>
              <span className="settings-val">Off</span>
            </div>
          </div>
        </div>

        <div className="lobby-right">
          <div className="players-card">
            <div className="players-header">
              <p className="players-title">Players</p>
              <span className="player-count">{players.length} / 6</span>
            </div>
            {players.map((player, idx) => (
              <div key={player.id} className="player-row">
                <div className={`player-avatar ${getAvatarClass(idx)}`}>
                  {player.name
                    .split(" ")
                    .map((part) => part[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
                <div>
                  <p className="player-name" style={{ margin: 0 }}>
                    {player.name}
                  </p>
                  <p className="player-tag" style={{ margin: 0 }}>
                    {player.id === hostId ? "Host" : "Ready"}
                  </p>
                </div>
                {player.id === hostId ? (
                  <span className="host-badge">Host</span>
                ) : player.id === playerId ? (
                  <span className="you-badge">You</span>
                ) : null}
              </div>
            ))}
            {openSeats.map((_, index) => (
              <div key={`seat-${index}`} className="player-row">
                <div className="player-avatar av-empty">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="1"></circle>
                    <circle cx="19" cy="12" r="1"></circle>
                    <circle cx="5" cy="12" r="1"></circle>
                  </svg>
                </div>
                <div>
                  <p
                    className="player-name"
                    style={{ margin: 0, color: "var(--color-text-secondary)" }}
                  >
                    Waiting…
                  </p>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            className="start-btn"
            disabled={!isHost || !canStart}
            onClick={onStartGame}
          >
            Start game
          </button>
          <p className="start-note">
            {isHost
              ? "Only the host can start · min. 2 players"
              : "Waiting for the host to start the game…"}
          </p>

          {status && !status.includes("joined") && (
            <p
              style={{
                fontSize: "12px",
                color: "#E24B4A",
                textAlign: "center",
                marginTop: "12px",
                fontWeight: 500,
              }}
            >
              {status}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
