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

const wildColorOptions: CardColor[] = ["red", "yellow", "green", "blue"];

function getCardColor(card: Card): string {
  if (card.color === "red") return "#E24B4A";
  if (card.color === "blue") return "#378ADD";
  if (card.color === "green") return "#639922";
  if (card.color === "yellow") return "#EF9F27";
  return "#2C2C2A";
}

function getCardStroke(card: Card): string {
  if (card.color === "red") return "#A32D2D";
  if (card.color === "blue") return "#185FA5";
  if (card.color === "green") return "#3B6D11";
  if (card.color === "yellow") return "#BA7517";
  return "#444441";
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

// Vector SVG representation matching uno_card_designs.svg
function CardSvg({ card, size = "hand" }: { card: Card; size?: "hand" | "discard" }) {
  const width = size === "hand" ? 58 : 72;
  const height = size === "hand" ? 88 : 108;
  const bgColor = getCardColor(card);
  const strokeColor = getCardStroke(card);

  const renderCardFace = () => {
    if (card.type === "number") {
      const val = card.value !== undefined ? card.value : "";
      return (
        <>
          <ellipse cx="40" cy="60" rx="28" ry="40" fill="none" stroke="#fff" strokeWidth="1.5" opacity="0.25" />
          <ellipse cx="40" cy="60" rx="22" ry="32" fill="#fff" opacity="0.15" />
          <text x="40" y="70" textAnchor="middle" fill="white" fontSize="32" fontWeight="500" style={{ fontFamily: "var(--font-sans)", dominantBaseline: "middle" }}>{val}</text>
          <text x="7" y="18" fill="white" fontSize="13" fontWeight="500" style={{ fontFamily: "var(--font-sans)" }}>{val}</text>
          <text x="73" y="115" fill="white" fontSize="13" fontWeight="500" textAnchor="end" style={{ fontFamily: "var(--font-sans)" }}>{val}</text>
        </>
      );
    }

    if (card.type === "skip") {
      return (
        <>
          <ellipse cx="40" cy="60" rx="28" ry="40" fill="none" stroke="#fff" strokeWidth="1.5" opacity="0.25" />
          <circle cx="40" cy="60" r="18" fill="none" stroke="white" strokeWidth="3" />
          <line x1="24" y1="44" x2="56" y2="76" stroke="white" strokeWidth="3" strokeLinecap="round" />
          <text x="7" y="18" fill="white" fontSize="11" fontWeight="500" style={{ fontFamily: "var(--font-sans)" }}>⊘</text>
          <text x="73" y="115" fill="white" fontSize="11" fontWeight="500" textAnchor="end" style={{ fontFamily: "var(--font-sans)" }}>⊘</text>
        </>
      );
    }

    if (card.type === "reverse") {
      return (
        <>
          <ellipse cx="40" cy="60" rx="28" ry="40" fill="none" stroke="#fff" strokeWidth="1.5" opacity="0.25" />
          <text x="40" y="65" textAnchor="middle" fill="white" fontSize="28" fontWeight="500" style={{ fontFamily: "var(--font-sans)", dominantBaseline: "middle" }}>⇄</text>
          <text x="7" y="18" fill="white" fontSize="13" fontWeight="500" style={{ fontFamily: "var(--font-sans)" }}>⇄</text>
          <text x="73" y="115" fill="white" fontSize="13" fontWeight="500" textAnchor="end" style={{ fontFamily: "var(--font-sans)" }}>⇄</text>
        </>
      );
    }

    if (card.type === "draw_two") {
      return (
        <>
          <ellipse cx="40" cy="60" rx="28" ry="40" fill="none" stroke="#fff" strokeWidth="1.5" opacity="0.25" />
          <rect x="26" y="44" width="24" height="34" rx="3" fill="white" opacity="0.9" />
          <rect x="30" y="40" width="24" height="34" rx="3" fill="white" />
          <text x="42" y="61" textAnchor="middle" fill={bgColor} fontSize="14" fontWeight="500" style={{ fontFamily: "var(--font-sans)" }}>+2</text>
          <text x="7" y="18" fill="white" fontSize="10" fontWeight="500" style={{ fontFamily: "var(--font-sans)" }}>+2</text>
          <text x="73" y="115" fill="white" fontSize="10" fontWeight="500" textAnchor="end" style={{ fontFamily: "var(--font-sans)" }}>+2</text>
        </>
      );
    }

    if (card.type === "wild") {
      return (
        <>
          <path d="M40 20 L40 100" stroke="#fff" strokeWidth="0.5" opacity="0.2" />
          <path d="M0 60 L80 60" stroke="#fff" strokeWidth="0.5" opacity="0.2" />
          <path d="M40 60 m-24 0 a24 24 0 0 1 24 -24" fill="#E24B4A" stroke="none" />
          <path d="M40 36 a24 24 0 0 1 24 24" fill="#EF9F27" stroke="none" />
          <path d="M64 60 a24 24 0 0 1 -24 24" fill="#639922" stroke="none" />
          <path d="M40 84 a24 24 0 0 1 -24 -24" fill="#378ADD" stroke="none" />
          <circle cx="40" cy="60" r="13" fill="#2C2C2A" />
          <text x="40" y="63.5" textAnchor="middle" fill="white" fontSize="10" fontWeight="500" style={{ fontFamily: "var(--font-sans)" }}>WILD</text>
        </>
      );
    }

    if (card.type === "wild_draw_four") {
      return (
        <>
          <path d="M40 20 L40 100" stroke="#fff" strokeWidth="0.5" opacity="0.2" />
          <path d="M0 60 L80 60" stroke="#fff" strokeWidth="0.5" opacity="0.2" />
          <path d="M40 60 m-24 0 a24 24 0 0 1 24 -24" fill="#E24B4A" stroke="none" />
          <path d="M40 36 a24 24 0 0 1 24 24" fill="#EF9F27" stroke="none" />
          <path d="M64 60 a24 24 0 0 1 -24 24" fill="#639922" stroke="none" />
          <path d="M40 84 a24 24 0 0 1 -24 -24" fill="#378ADD" stroke="none" />
          
          <rect x="24" y="42" width="14" height="20" rx="2" fill="none" stroke="#EF9F27" strokeWidth="1.2" />
          <rect x="33" y="39" width="14" height="20" rx="2" fill="none" stroke="#E24B4A" strokeWidth="1.2" />
          <rect x="42" y="42" width="14" height="20" rx="2" fill="none" stroke="#639922" strokeWidth="1.2" />
          <rect x="51" y="39" width="14" height="20" rx="2" fill="none" stroke="#378ADD" strokeWidth="1.2" />

          <circle cx="40" cy="60" r="13" fill="#2C2C2A" />
          <text x="40" y="63" textAnchor="middle" fill="white" fontSize="9" fontWeight="500" style={{ fontFamily: "var(--font-sans)" }}>+4</text>
        </>
      );
    }

    return null;
  };

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 80 120"
      style={{
        borderRadius: "10px",
        overflow: "hidden",
        display: "block",
      }}
    >
      <rect width="80" height="120" rx="10" fill={bgColor} stroke={strokeColor} strokeWidth="0.5" />
      {renderCardFace()}
      <rect width="80" height="120" rx="10" fill="none" stroke="#fff" strokeWidth="0.5" opacity="0.4" />
    </svg>
  );
}

function CardBackSvg({ size = "hand" }: { size?: "hand" | "discard" }) {
  const width = size === "hand" ? 58 : 72;
  const height = size === "hand" ? 88 : 108;
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 80 120"
      style={{
        borderRadius: "10px",
        overflow: "hidden",
        display: "block",
      }}
    >
      <rect width="80" height="120" rx="10" fill="#E24B4A" stroke="#A32D2D" strokeWidth="0.5" />
      <rect x="8" y="8" width="64" height="104" rx="7" fill="none" stroke="white" strokeWidth="1.5" opacity="0.4" />
      <rect x="14" y="14" width="52" height="92" rx="5" fill="#2C2C2A" opacity="0.6" />
      <text x="40" y="65" textAnchor="middle" fill="white" fontSize="18" fontWeight="500" opacity="0.9" style={{ fontFamily: "var(--font-sans)", dominantBaseline: "middle" }}>UNO</text>
      <text x="40" y="82" text-anchor="middle" fill="white" fontSize="9" opacity="0.5" style={{ fontFamily: "var(--font-sans)" }}>●●●</text>
    </svg>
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
  const hasUnoPending = me?.hand.length === 1; // UNO can be called when player has exactly one card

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

  const getAvatarColor = (idx: number) => {
    const colors = ["av-r", "av-b", "av-g"];
    return colors[idx % colors.length];
  };

  return (
    <section className="game-wrap mx-auto max-w-5xl">
      <div className="game-topbar">
        <div className="game-logo">
          <span>U</span>NO<span>·</span>Play
        </div>
        {canPlay ? (
          <div className="turn-pill">
            <span className="turn-dot"></span>
            Your turn
          </div>
        ) : (
          <div
            className="turn-pill"
            style={{
              background: "rgba(255,100,100,0.12)",
              borderColor: "rgba(255,100,100,0.4)",
              color: "#ff6464",
            }}
          >
            {currentPlayer ? `${currentPlayer.name}'s turn` : "Waiting…"}
          </div>
        )}
        <div className="dir-badge">
          {gameState.direction === 1 ? "↻ Clockwise" : "↺ Counter"}
        </div>
      </div>

      <div className="opponents">
        {opponents.map((player, idx) => {
          const isActive = player.id === gameState.currentPlayerId;
          return (
            <div key={player.id} className={`opp ${isActive ? "active-p" : ""}`}>
              <div className={`opp-av ${getAvatarColor(idx)}`}>
                {player.name
                  .split(" ")
                  .map((part) => part[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
              <span
                className="opp-nm"
                style={{ color: isActive ? "white" : "rgba(255,255,255,0.7)" }}
              >
                {player.name}
              </span>
              <div className="card-backs">
                {Array.from({ length: Math.min(player.hand.length, 6) }).map(
                  (_, i) => (
                    <div
                      key={i}
                      className={`cb ${
                        i % 3 === 0 ? "bl" : i % 3 === 1 ? "gn" : ""
                      }`}
                    ></div>
                  )
                )}
              </div>
              {player.hasCalledUno ? (
                <span className="uno-flag">UNO!</span>
              ) : (
                <>
                  <span className="opp-ct">{player.hand.length} cards</span>
                  {player.hand.length === 1 && !player.hasCalledUno && player.id !== playerId && (
                    <button type="button" className="catch-uno-btn" onClick={onCallUno}>Catch UNO</button>
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>

      <div className="table-center">
        <div className="pile-wrap">
          <div
            className="draw-pile"
            onClick={onDrawCard}
            style={{ cursor: canPlay ? "pointer" : "default" }}
          >
            <div style={{ transform: "rotate(-3deg) translate(-2px, 2px)", position: "absolute", inset: 0 }}>
              <CardBackSvg size="discard" />
            </div>
            <div style={{ transform: "rotate(1.5deg) translate(1px, 0)", position: "absolute", inset: 0 }}>
              <CardBackSvg size="discard" />
            </div>
            <div style={{ position: "absolute", inset: 0, zIndex: 3 }}>
              <CardBackSvg size="discard" />
            </div>
          </div>
          <span className="pile-lbl" style={{ marginTop: "8px" }}>Draw pile</span>
        </div>

        <div className="center-info">
          {gameState.pendingDraw > 0 && (
            <div className="stack-badge">+{gameState.pendingDraw} pending</div>
          )}
          <div className="color-row">
            <div
              className="color-dot"
              style={{
                backgroundColor: getCardColor({
                  type: "number",
                  value: 0,
                  color: gameState.currentColor,
                  id: "temp",
                }),
              }}
            ></div>
            <span className="color-name" style={{ textTransform: "capitalize" }}>
              {gameState.currentColor} active
            </span>
          </div>
        </div>

        <div className="pile-wrap">
          {topDiscard ? (
            <CardSvg card={topDiscard} size="discard" />
          ) : (
            <div
              className="disc-card"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#2C2C2A",
                borderColor: "#444441",
              }}
            >
              <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.2)" }}>Empty</span>
            </div>
          )}
          <span className="pile-lbl" style={{ marginTop: "8px" }}>Discard pile</span>
        </div>
      </div>

      <div className="hand-section">
        <div className="hand-top">
          <span className="hand-title">
            Your hand · {me?.hand.length ?? 0} cards
          </span>
          <button
            type="button"
            className="uno-cta"
            onClick={onCallUno}
            disabled={me?.hasCalledUno}
            style={{
              opacity: hasUnoPending && !me?.hasCalledUno ? 1 : 0.5,
              cursor: hasUnoPending && !me?.hasCalledUno ? "pointer" : "default",
            }}
          >
            Call UNO!
          </button>
        </div>
        <div className="cards-row">
          {me?.hand.map((card) => {
            const playable =
              canPlay &&
              isCardPlayable(card, topDiscard, gameState.currentColor);
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => handleCardClick(card)}
                disabled={!playable}
                className={`hc ${playable ? "playable-ring" : "dim"}`}
                style={{
                  background: "none",
                  border: "none",
                  padding: 0,
                  outline: "none",
                }}
              >
                <CardSvg card={card} size="hand" />
              </button>
            );
          })}
        </div>

        {selectedWildCard && (
          <div
            className="nickname-section"
            style={{
              marginTop: "16px",
              padding: "16px",
              background: "rgba(0,0,0,0.3)",
              border: "1px solid rgba(255,255,255,0.12)",
              animation: "fadeIn 0.15s ease-out",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "12px",
              }}
            >
              <span
                style={{
                  fontSize: "13px",
                  fontWeight: 500,
                  color: "var(--color-text-secondary)",
                }}
              >
                Choose color for Wild Card
              </span>
              <button
                type="button"
                onClick={handleCancelColorSelection}
                style={{
                  fontSize: "12px",
                  color: "var(--color-text-secondary)",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  textDecoration: "underline",
                }}
              >
                Cancel
              </button>
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(4, 1fr)",
                gap: "10px",
              }}
            >
              {wildColorOptions.map((color) => (
                <button
                  key={color}
                  type="button"
                  className={`color-option ${color}`}
                  onClick={() => handleChooseColor(color)}
                  style={{
                    padding: "12px 0",
                    borderRadius: "var(--border-radius-md)",
                    fontWeight: 600,
                    cursor: "pointer",
                    border: "none",
                  }}
                >
                  {color.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="btm">
        <div className="my-row">
          <div className="my-av">
            {me?.name
              .split(" ")
              .map((part) => part[0])
              .join("")
              .slice(0, 2)
              .toUpperCase() ?? "ME"}
          </div>
          <span className="yt-lbl">{me?.name} {canPlay && "· Your turn"}</span>
        </div>
        <span className="hint-lbl" style={{ opacity: 0.8 }}>
          {status}
        </span>
        <span className="rnd-lbl">Round 1</span>
      </div>
    </section>
  );
}
