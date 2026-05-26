# UNO Multiplayer Web App

A full-stack real-time UNO game built with Deno/Hono backend and React/Vite
frontend.

## Local setup

### One-step start

```bash
npm run dev
```

### Backend only

```bash
cd backend
deno task dev
```

### Frontend only

```bash
cd frontend
npm install
npm run dev
```

## Structure

- `backend/` - Deno + Hono backend, game engine, WebSocket server
- `frontend/` - React + Vite frontend and UI
- `shared/` - shared domain types and event definitions
