# Velvet Room - 18+ Gameverse

## Overview
Velvet Room is an adult party games platform featuring multiple interactive games designed for couples and groups. The application uses React, Express, WebSocket (Socket.IO), and features real-time multiplayer gameplay with consent mechanics and safety features.

## Recent Changes (December 2025)
### Deep Sync Game Fix
- Fixed issue where lobby was navigating to game view before the game was actually started
- Added `selectedGameId` property to `RoomState` to track selected game before start
- Modified `handleGameSelect` in websocket.ts to not set `room.activeGame` prematurely
- Updated `useGameStore.setRoom` to properly merge room state and preserve `selectedGameId`

## Project Architecture

### Frontend (`client/src/`)
- **Pages**: `pages/` - Route components (age-gate, mode-select, room-create, lobby, game-view)
- **Components**: `components/` - Reusable UI components
  - `games/` - Game-specific components (deep-sync, remote-heatwave, etc.)
  - `ui/` - Shadcn UI components
  - `layout/` - Layout components
- **State**: `state/useGameStore.ts` - Zustand store for game state
- **Hooks**: `hooks/useWebSocket.ts` - WebSocket connection hook

### Backend (`server/`)
- **index.ts**: Express server entry point
- **websocket.ts**: Socket.IO WebSocket handler
- **game-engine.ts**: Game logic engine for all game types
- **card-engine.ts**: Card deck management with 140+ cards
- **routes.ts**: API routes
- **storage.ts**: Storage interface

### Shared (`shared/`)
- **schema.ts**: Type definitions, Drizzle schemas, game types

## Game Types
1. **DEEP_SYNC** - Couples intimacy game with dual reveals and mirroring
2. **REMOTE_HEATWAVE** - Long-distance passion with consent gates
3. **DIRTY_CONFESSION** - Party game with answer/dare/drink choices
4. **KINKY_CHARADES** - Acting game with hidden roles
5. **NAUGHTY_LADDER** - Board game with zone progression
6. **BLUSH_OR_DRINK** - Voting-based party game

## Key Features
- Age verification gate
- Multiple game modes (Couples Local/Remote, Friends Local/Online, Party)
- Real-time WebSocket communication
- Card-based gameplay with tiered intensity (1-4)
- Zone system (SAFE, FLIRTY, SPICY, WILD)
- Boundary filtering and safe word support
- Consent mechanics

## Running the Project
```bash
npm run dev
```
The application runs on port 5000 with both frontend (Vite) and backend (Express) served together.

## User Preferences
- Dark theme UI with neon accents (magenta/cyan)
- Glass card design aesthetic
- Mobile-responsive layout
