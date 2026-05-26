import { useState } from "react";

type HomePageProps = {
  onCreateRoom: (name: string) => void;
  onJoinRoom: (name: string, code: string) => void;
  status: string;
};

export default function HomePage(
  { onCreateRoom, onJoinRoom, status }: HomePageProps,
) {
  const [roomCode, setRoomCode] = useState("");
  const [name, setName] = useState("");

  return (
    <section className="grid gap-6 rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-xl shadow-slate-950/20">
      <div>
        <h2 className="text-2xl font-semibold">Quick start</h2>
        <p className="mt-2 text-slate-400">
          Create a private room or join an existing one with a code.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label className="block text-sm text-slate-300">Your name</label>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Guest"
            className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-sky-500"
          />
        </div>
        <div className="space-y-2">
          <label className="block text-sm text-slate-300">Room code</label>
          <input
            value={roomCode}
            onChange={(event) => setRoomCode(event.target.value.toUpperCase())}
            placeholder="ABC123"
            className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-sky-500"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => onCreateRoom(name)}
          className="rounded-2xl bg-sky-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-sky-400"
        >
          Create room
        </button>
        <button
          type="button"
          onClick={() => onJoinRoom(name, roomCode)}
          className="rounded-2xl border border-slate-700 px-5 py-3 font-semibold text-slate-100 transition hover:border-slate-500"
        >
          Join room
        </button>
      </div>

      <div className="mt-4 rounded-2xl border border-slate-700 bg-slate-950/70 p-4 text-slate-300">
        <p className="text-sm">{status}</p>
      </div>
    </section>
  );
}
