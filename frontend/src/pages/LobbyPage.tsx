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
  const openSeats = Array.from({ length: Math.max(0, 6 - players.length) });

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(roomCode);
    } catch {
      // ignore
    }
  };

  return (
    <section className="lobby-wrap mx-auto max-w-5xl">
      <div className="lobby-nav">
        <button type="button" className="back-btn" onClick={onLeaveLobby}>
          ←
        </button>
        <span style={{ fontSize: 15, fontWeight: 500 }}>Waiting lobby</span>
        <span
          style={{
            fontSize: 13,
            color: "var(--color-text-secondary)",
            marginLeft: "auto",
          }}
        >
          Waiting for players…
        </span>
      </div>

      <div className="lobby-body">
        <div className="lobby-left">
          <div className="code-card">
            <p className="code-label">Room code</p>
            <p className="code-value">{roomCode}</p>
            <div className="code-share-row">
              <button type="button" className="share-btn" onClick={copyCode}>
                Copy code
              </button>
              <button
                type="button"
                className="share-btn"
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({ title: "UNO room code", text: roomCode });
                  }
                }}
              >
                Share
              </button>
            </div>
          </div>
          <div className="settings-card">
            <p style={{ fontSize: 13, fontWeight: 500, margin: "0 0 10px" }}>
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
            {players.map((player) => (
              <div key={player.id} className="player-row">
                <div
                  className={`player-avatar ${player.id === hostId ? "av-red" : player.id === playerId ? "av-blue" : "av-green"}`}
                >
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
              <div key={index} className="player-row">
                <div className="player-avatar av-empty">…</div>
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
          <p className="start-note">Only the host can start · min. 2 players</p>
        </div>
      </div>
    </section>
  );
}
