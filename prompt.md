# UNO Game Application

# Description

Build a full-stack real-time multiplayer UNO web application implementing the
rules defined in `rules.md`.

The application should support:

- 2–6 players
- Online multiplayer gameplay
- Local gameplay support on same machine/browser
- Guest nickname based joining
- Private room creation with room codes
- Real-time gameplay using WebSockets
- Drag-and-drop card interactions
- Smooth animations and responsive UI
- In-memory game state management
- Event-driven backend architecture

The implementation must strictly follow the rules defined in `rules.md`,
including custom stacking rules.

The project should prioritize:

- Deterministic game engine behavior
- Strong backend validation
- Synchronization correctness
- Clean separation between game logic and transport layer
- Type safety across frontend and backend
- Scalable architecture for future persistence support

---

# Rules

- provided in `rules.md`

---

# Tech-stack

## Backend

- TypeScript
- Deno runtime
- Hono framework
- Native WebSocket support
- Event-driven architecture

## Frontend

- React
- TypeScript (TSX)
- Vite
- TailwindCSS
- Drag-and-drop interactions
- WebSocket client

## DB

- In-memory only
- No persistence layer required
- Game state resets on server restart

---

# Directory structure

```txt
root/
│
├── backend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── server.ts
│   │   │   ├── websocket.ts
│   │   │   └── routes.ts
│   │   │
│   │   ├── engine/
│   │   │   ├── game-engine.ts
│   │   │   ├── reducers/
│   │   │   ├── validators/
│   │   │   ├── events/
│   │   │   ├── rules/
│   │   │   └── state/
│   │   │
│   │   ├── domain/
│   │   │   ├── card.ts
│   │   │   ├── player.ts
│   │   │   ├── room.ts
│   │   │   └── game.ts
│   │   │
│   │   ├── services/
│   │   │   ├── room-service.ts
│   │   │   ├── game-service.ts
│   │   │   └── socket-service.ts
│   │   │
│   │   ├── store/
│   │   │   └── memory-store.ts
│   │   │
│   │   ├── utils/
│   │   └── types/
│   │
│   └── tests/
│       ├── unit/
│       └── integration/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── game/
│   │   │   ├── cards/
│   │   │   ├── lobby/
│   │   │   ├── animations/
│   │   │   └── ui/
│   │   │
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── state/
│   │   ├── websocket/
│   │   ├── types/
│   │   ├── utils/
│   │   └── styles/
│   │
│   └── tests/
│
├── shared/
│   ├── types/
│   ├── events/
│   └── schemas/
│
├── rules.md
├── prompt.md
└── README.md
```

---

# Acceptance criteria

## Core Gameplay

- Players can create private rooms
- Players can join rooms using room codes
- Game supports 2–6 players
- Game starts only when minimum players join
- Cards are shuffled correctly
- Every player receives exactly 7 cards initially
- Turn order works correctly
- Reverse changes direction
- Skip skips next player
- Draw Two stacks correctly
- Wild Draw Four stacks correctly
- Draw Two cannot stack onto Wild Draw Four
- No other card can stack onto Wild Draw Four
- Current color updates correctly
- Draw pile reshuffles correctly
- UNO penalties apply correctly
- Winner is detected correctly
- Score calculation works correctly

---

## Multiplayer Synchronization

- All clients remain synchronized
- State updates broadcast in real-time
- Invalid actions are rejected server-side
- Concurrent actions are handled safely
- Reconnection handling does not corrupt state

---

## Frontend UX

- Drag-and-drop card play
- Animated card movement
- Responsive layout
- Mobile-friendly gameplay
- Clear turn indicators
- Visual feedback for invalid actions
- Distinct discard pile and draw pile
- Smooth color selection for wild cards
- Player hand count visibility

---

## Backend Requirements

- Backend acts as single source of truth
- All rule validation occurs server-side
- Deterministic game engine
- Event-driven architecture
- Immutable state updates preferred
- No game logic inside WebSocket handlers
- Room isolation guaranteed
- Prevent duplicate card generation
- Prevent illegal turn execution

---

## Reliability

- Graceful handling of disconnects
- Graceful handling of invalid packets
- Proper error responses
- No server crashes from malformed events

---

# Architecture

## High-Level Design

The application should follow an event-driven architecture where:

- Frontend emits player actions
- Backend validates actions
- Game engine processes events
- State updates are emitted to all clients

The backend is the authoritative source of truth.

---

## Backend Architecture

### Layers

```txt
WebSocket Layer
    ↓
Command/Event Handlers
    ↓
Game Engine
    ↓
Rule Validators
    ↓
State Reducers
    ↓
Memory Store
```

---

## Event-Driven Design

### Incoming Events

```ts
type ClientEvent =
  | "CREATE_ROOM"
  | "JOIN_ROOM"
  | "START_GAME"
  | "PLAY_CARD"
  | "DRAW_CARD"
  | "CALL_UNO"
  | "LEAVE_ROOM";
```

---

### Outgoing Events

```ts
type ServerEvent =
  | "ROOM_CREATED"
  | "PLAYER_JOINED"
  | "GAME_STARTED"
  | "CARD_PLAYED"
  | "CARD_DRAWN"
  | "TURN_CHANGED"
  | "COLOR_CHANGED"
  | "PLAYER_CALLED_UNO"
  | "PLAYER_PENALIZED"
  | "ROUND_ENDED"
  | "GAME_STATE_UPDATED"
  | "ERROR";
```

---

## State Management

The backend maintains:

```ts
type GameState = {
  roomId: string;
  players: Player[];
  drawPile: Card[];
  discardPile: Card[];
  currentPlayerId: string;
  direction: 1 | -1;
  currentColor: CardColor;
  pendingDraw: number;
  gameStatus: "waiting" | "active" | "finished";
};
```

---

## Frontend Architecture

### UI Responsibilities

Frontend handles:

- Rendering
- Animations
- Drag-and-drop
- Input collection
- Local optimistic effects

Frontend does NOT:

- Validate gameplay rules
- Decide legal actions
- Mutate authoritative game state

---

## WebSocket Communication

- Persistent socket connection
- JSON event protocol
- Event-based synchronization
- Stateless frontend requests

---

## Game Engine Responsibilities

The engine must:

- Validate turns
- Validate card legality
- Apply stacking rules
- Apply penalties
- Resolve action cards
- Detect winners
- Calculate scores
- Reshuffle deck
- Emit deterministic state transitions

---

## Security Constraints

- Never trust client state
- Validate every incoming event
- Prevent forged player IDs
- Prevent illegal room access
- Prevent duplicate actions
- Prevent race conditions

---

# Tests

## Unit Tests

Implement unit tests for:

### Card Logic

- Card matching
- Wild card validation
- Stack validation
- Color switching

### Turn Logic

- Direction changes
- Skip handling
- Turn progression

### Draw Logic

- Draw penalties
- Stack accumulation
- Reshuffling

### UNO Logic

- UNO detection
- UNO penalties

### Win Logic

- Winner detection
- Score calculation

---

## Integration Tests

Implement integration tests for:

- Full multiplayer round
- Room creation and joining
- Real-time synchronization
- Invalid action rejection
- Stacking scenarios
- Disconnect handling
- Reshuffling scenarios

---

## Testing Constraints

- Tests must be deterministic
- No flaky timing-based tests
- Mock sockets where appropriate
- Use isolated in-memory state per test
- Avoid shared mutable state between tests

---

# Additional Implementation Requirements

## Card Identity

Every card must have:

```ts
type Card = {
  id: string;
  color: "red" | "yellow" | "green" | "blue" | "wild";
  type:
    | "number"
    | "skip"
    | "reverse"
    | "draw_two"
    | "wild"
    | "wild_draw_four";
  value?: number;
};
```

---

## Room Lifecycle

### Room States

```ts
type RoomState =
  | "waiting"
  | "starting"
  | "active"
  | "finished";
```

---

## Game Constraints

- Maximum 6 players
- Minimum 2 players
- One active turn at a time
- Server-authoritative gameplay
- No bots
- No spectators

---

## Frontend UI Screens

Implement:

- Home screen
- Create room screen
- Join room screen
- Waiting lobby
- Active game screen
- Round result screen

---

## Recommended Implementation Order

1. Shared types
2. Card models
3. Deck generation
4. Game engine
5. Rule validators
6. Turn system
7. Draw/stack logic
8. WebSocket server
9. Room management
10. Frontend lobby
11. Frontend gameplay UI
12. Drag-and-drop
13. Animations
14. Integration tests
15. Polish and error handling
