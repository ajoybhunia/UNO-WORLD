import { useEffect, useMemo, useState } from "react";
import HomePage from "./pages/HomePage.tsx";
import LobbyPage from "./pages/LobbyPage.tsx";
import GamePage from "./pages/GamePage.tsx";
import { UnoSocket } from "./websocket/socket.ts";
import type { GameState, Player, ServerEvent } from "../shared/types/index.ts";

const backendUrl = import.meta.env.VITE_BACKEND_URL ?? "http://localhost:8080";
const wsUrl = backendUrl.replace(/^http/, "ws") + "/ws";

type Screen = "home" | "lobby" | "game";

type RoomInfo = {
  roomId: string;
  code: string;
  hostId: string | null;
};

function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [status, setStatus] = useState("Connecting to UNO backend...");
  const [player, setPlayer] = useState<Player | null>(null);
  const [roomInfo, setRoomInfo] = useState<RoomInfo | null>(null);
  const [gameState, setGameState] = useState<GameState | null>(null);

  const socket = useMemo(() => new UnoSocket(wsUrl), []);

  useEffect(() => {
    socket.connect();
    const unsubscribe = socket.onMessage((event: ServerEvent) => {
      switch (event.type) {
        case "ROOM_CREATED": {
          const payload = event.payload as {
            roomId: string;
            code: string;
            player: Player;
            hostId?: string;
          };
          setPlayer(payload.player);
          setRoomInfo({
            roomId: payload.roomId,
            code: payload.code,
            hostId: payload.hostId ?? payload.player.id,
          });
          setScreen("lobby");
          setStatus(`Room created. Code: ${payload.code}`);
          break;
        }
        case "PLAYER_JOINED": {
          const payload = event.payload as { player: Player; room: GameState };
          setPlayer((current) => current ?? payload.player);
          setGameState(payload.room);
          setRoomInfo((info) => ({
            roomId: payload.room.roomId,
            code: info?.code ?? "",
            hostId: payload.room.players[0]?.id ?? null,
          }));
          setScreen("lobby");
          setStatus(`${payload.player.name} joined the room.`);
          break;
        }
        case "GAME_STARTED": {
          const payload = event.payload as { game: GameState };
          setGameState(payload.game);
          setScreen("game");
          setStatus("Game started.");
          break;
        }
        case "GAME_STATE_UPDATED": {
          const payload = event.payload as GameState;
          setGameState(payload);
          break;
        }
        case "ERROR": {
          const payload = event.payload as { message?: string };
          setStatus(payload.message ?? "An unknown error occurred.");
          break;
        }
        default:
          break;
      }
    });

    return () => unsubscribe();
  }, [socket]);

  function handleCreateRoom(name: string) {
    socket.send({ type: "CREATE_ROOM", payload: { name: name || "Guest" } });
  }

  function handleJoinRoom(name: string, code: string) {
    socket.send({
      type: "JOIN_ROOM",
      payload: { name: name || "Guest", code },
    });
    setRoomInfo((info) => ({ ...info, code }) as RoomInfo);
    setStatus(`Joining room ${code}...`);
  }

  function handleStartGame() {
    socket.send({ type: "START_GAME" });
  }

  function handlePlayCard(cardId: string, chosenColor?: string) {
    socket.send({ type: "PLAY_CARD", payload: { cardId, chosenColor } });
  }

  function handleDrawCard() {
    socket.send({ type: "DRAW_CARD" });
  }

  function handleCallUno() {
    socket.send({ type: "CALL_UNO" });
  }

  const hostId = roomInfo?.hostId ?? gameState?.players[0]?.id ?? null;
  const playerId = player?.id ?? "";

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <main className="mx-auto max-w-6xl p-6">
        <h1 className="mb-4 text-4xl font-bold">UNO Multiplayer</h1>
        {screen === "home" ? (
          <HomePage
            onCreateRoom={handleCreateRoom}
            onJoinRoom={handleJoinRoom}
            status={status}
          />
        ) : screen === "lobby" ? (
          <LobbyPage
            roomCode={roomInfo?.code ?? ""}
            players={gameState?.players ?? []}
            playerId={playerId}
            hostId={hostId}
            status={status}
            onStartGame={handleStartGame}
            onLeaveLobby={() => setScreen("home")}
          />
        ) : gameState ? (
          <GamePage
            gameState={gameState}
            playerId={playerId}
            status={status}
            onPlayCard={handlePlayCard}
            onDrawCard={handleDrawCard}
            onCallUno={handleCallUno}
          />
        ) : (
          <p className="text-slate-300">Waiting for room information...</p>
        )}
      </main>
    </div>
  );
}

export default App;
