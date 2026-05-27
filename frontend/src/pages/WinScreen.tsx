import type { Card, GameState, Player } from "../../../shared/types/index.ts";

type WinScreenProps = {
  gameState: GameState;
  winnerId: string;
  onPlayAgain: () => void;
  onLeaveRoom: () => void;
};

const getCardValue = (card: Card): number => {
  if (card.type === "number") return card.value ?? 0;
  if (card.type === "skip" || card.type === "reverse" || card.type === "draw_two") return 20;
  if (card.type === "wild" || card.type === "wild_draw_four") return 50;
  return 0;
};

const avatarBgColors = ["av-r", "av-b", "av-g"];

const getAvatarBg = (idx: number): string => {
  const colors = avatarBgColors[idx % avatarBgColors.length];
  if (colors === "av-r") return "#FCEBEB";
  if (colors === "av-b") return "#E6F1FB";
  return "#EAF3DE";
};

const getAvatarColor = (idx: number): string => {
  const colors = avatarBgColors[idx % avatarBgColors.length];
  if (colors === "av-r") return "#A32D2D";
  if (colors === "av-b") return "#185FA5";
  return "#3B6D11";
};

export default function WinScreen({
  gameState,
  winnerId,
  onPlayAgain,
  onLeaveRoom,
}: WinScreenProps) {
  const winner = gameState.players.find((p) => p.id === winnerId);
  const me = gameState.players.find((p) => p.id === winnerId); // or current player, but since winner is passed, let's keep it safe.
  
  // Sort players by score descending
  const sortedPlayers = [...gameState.players].sort(
    (a, b) => b.score - a.score
  );

  // Dynamic round points calculation (authentic UNO scoring)
  const roundPointsGained = gameState.players.reduce((sum, player) => {
    if (player.id === winnerId) return sum;
    return sum + player.hand.reduce((pSum, card) => pSum + getCardValue(card), 0);
  }, 0);

  // Get podium positions (1st in center, 2nd on left, 3rd on right)
  const firstPlace = sortedPlayers[0] ?? null;
  const secondPlace = sortedPlayers[1] ?? null;
  const thirdPlace = sortedPlayers[2] ?? null;

  // Progress to 500 calculation
  const topScore = firstPlace?.score ?? 0;
  const progressPercentage = Math.min(100, (topScore / 500) * 100);
  const pointsRemaining = Math.max(0, 500 - topScore);

  return (
    <section className="win-wrap mx-auto max-w-2xl">
      <div className="win-hero">
        {/* scattered bg cards */}
        <div className="bg-card" style={{ width: "52px", height: "78px", background: "#E24B4A", top: "-8px", left: "30px", transform: "rotate(-18deg)" }}></div>
        <div className="bg-card" style={{ width: "44px", height: "66px", background: "#378ADD", top: "10px", left: "80px", transform: "rotate(-6deg)" }}></div>
        <div className="bg-card" style={{ width: "52px", height: "78px", background: "#EF9F27", top: "-12px", right: "40px", transform: "rotate(20deg)" }}></div>
        <div className="bg-card" style={{ width: "44px", height: "66px", background: "#639922", top: "8px", right: "88px", transform: "rotate(8deg)" }}></div>
        <div className="bg-card" style={{ width: "38px", height: "58px", background: "#E24B4A", bottom: "10px", left: "16px", transform: "rotate(-30deg)" }}></div>
        <div className="bg-card" style={{ width: "38px", height: "58px", background: "#378ADD", bottom: "6px", right: "20px", transform: "rotate(25deg)" }}></div>

        <div className="trophy-ring">
          <span className="trophy-inner">🏆</span>
        </div>
        <p className="win-eyebrow">Round winner</p>
        <p className="win-name">{winner?.name ?? "Guest Player"}</p>
        <p className="win-sub">
          {winnerId === gameState.players[0]?.id
            ? "They cleared their hand with a flawless play! Nobody could stack back!"
            : "Round finished! A fantastic victory in this session."}
        </p>

        <div className="win-stats">
          <div className="win-stat">
            <p className="ws-val">{winner?.score ?? 0}</p>
            <p className="ws-lbl">Total pts</p>
          </div>
          <div className="win-stat">
            <p className="ws-val">+{roundPointsGained}</p>
            <p className="ws-lbl">This round</p>
          </div>
          <div className="win-stat">
            <p className="ws-val">{gameState.players.length}</p>
            <p className="ws-lbl">Players</p>
          </div>
        </div>
      </div>

      {/* Podium section */}
      <div className="podium-section">
        <p className="section-lbl">Standings</p>
        <div className="podium-row">
          {/* 2nd Place */}
          {secondPlace && (
            <div className="pod">
              <div className="pod-av av-b" style={{ backgroundColor: "#E6F1FB", color: "#185FA5" }}>
                {secondPlace.name.slice(0, 2).toUpperCase()}
              </div>
              <p className="pod-nm" style={{ color: "var(--color-text-primary)" }}>
                {secondPlace.name}
              </p>
              <p className="pod-pts">{secondPlace.score} pts</p>
              <div className="pod-block" style={{ height: "48px", background: "#378ADD" }}>
                <span className="pod-rank">2</span>
              </div>
            </div>
          )}

          {/* 1st Place */}
          {firstPlace && (
            <div className="pod">
              <div
                className="pod-av"
                style={{
                  background: "#FAEEDA",
                  color: "#854F0B",
                  width: "40px",
                  height: "40px",
                  fontSize: "14px",
                  border: "1.5px solid #EF9F27",
                }}
              >
                {firstPlace.name.slice(0, 2).toUpperCase()}
              </div>
              <p className="pod-nm" style={{ fontSize: "13px", color: "var(--color-text-primary)" }}>
                {firstPlace.name}
              </p>
              <p className="pod-pts" style={{ color: "#BA7517", fontWeight: 500 }}>
                {firstPlace.score} pts
              </p>
              <div className="pod-block" style={{ height: "72px", background: "#E24B4A" }}>
                <span className="pod-rank" style={{ fontSize: "22px" }}>
                  1
                </span>
              </div>
            </div>
          )}

          {/* 3rd Place */}
          {thirdPlace && (
            <div className="pod">
              <div className="pod-av av-g" style={{ backgroundColor: "#EAF3DE", color: "#3B6D11" }}>
                {thirdPlace.name.slice(0, 2).toUpperCase()}
              </div>
              <p className="pod-nm" style={{ color: "var(--color-text-primary)" }}>
                {thirdPlace.name}
              </p>
              <p className="pod-pts">{thirdPlace.score} pts</p>
              <div className="pod-block" style={{ height: "32px", background: "#639922" }}>
                <span className="pod-rank">3</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Score breakdowns list */}
      <div className="scores-table">
        <div style={{ height: "0.5px", background: "var(--color-border-tertiary)", marginBottom: "12px" }}></div>
        {sortedPlayers.map((player, idx) => {
          const cardCount = player.hand.length;
          const handPoints = player.hand.reduce((sum, card) => sum + getCardValue(card), 0);
          const isWinner = player.id === winnerId;
          const pointsEarned = isWinner ? roundPointsGained : 0;

          return (
            <div key={player.id} className="score-row">
              <span className="sc-rank" style={{ color: idx === 0 ? "#BA7517" : "inherit" }}>
                {idx + 1}
              </span>
              <div
                className="sc-av"
                style={{
                  backgroundColor: getAvatarBg(idx),
                  color: getAvatarColor(idx),
                }}
              >
                {player.name
                  .split(" ")
                  .map((part) => part[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
              <span className="sc-name">
                {player.name}
                {isWinner && <span className="you-chip" style={{ background: "#FAEEDA", color: "#854F0B" }}>Winner</span>}
              </span>
              <span className="sc-cards">
                {cardCount} {cardCount === 1 ? "card" : "cards"} · {handPoints} pts
              </span>
              <span className="sc-pts" style={{ color: isWinner ? "#BA7517" : "inherit" }}>
                {pointsEarned > 0 ? `+${pointsEarned} pts` : "+0"}
              </span>
            </div>
          );
        })}
      </div>

      {/* Progress to 500 pts */}
      {firstPlace && (
        <div className="progress-section">
          <div className="prog-header">
            <span className="prog-lbl">{firstPlace.name} progress to 500 pts</span>
            <span className="prog-lbl" style={{ fontWeight: 500, color: "var(--color-text-primary)" }}>
              {topScore} / 500
            </span>
          </div>
          <div className="prog-bar">
            <div className="prog-fill" style={{ width: `${progressPercentage}%` }}></div>
          </div>
          <p className="prog-note">{pointsRemaining} pts away from winning the game</p>
        </div>
      )}

      <div className="win-actions">
        <button type="button" className="btn-next" onClick={onPlayAgain}>
          ▶ Start next round
        </button>
        <button type="button" className="btn-leave" onClick={onLeaveRoom}>
          Leave
        </button>
      </div>
    </section>
  );
}
