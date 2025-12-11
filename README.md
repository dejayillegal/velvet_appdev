# Velvet Room - 18+ Gameverse

An intimate party game platform for couples and friends featuring six original games with customizable intensity levels, consent mechanics, and real-time multiplayer support.

## Quick Start on Replit

1. **Click the Run button** or use the workflow "Start application"
2. The app will be available on port 5000
3. Open the webview to access the application

## Environment Setup

The following environment variables are automatically configured:
- `DATABASE_URL` - PostgreSQL connection string (provided by Replit)
- `PORT` - Server port (defaults to 5000)

## How to Play

### Creating a Room

1. Complete the age verification (18+)
2. Select a game mode:
   - **Couples Local/Remote** - For 2 players
   - **Friends Local/Online** - For 3-6 players
   - **Party Local/Online** - For 3-6 players
3. Enter your display name
4. Adjust settings (intensity, max players, safe word)
5. Share the room code or link with other players

### Joining a Room

1. Click "Join Existing Room" on the mode selection page
2. Enter the 6-character room code (or use a shared link)
3. Enter your display name
4. Click "Join Room"

### Room Features

- **Copy Room Code** - Share with friends
- **Copy Invite Link** - Direct URL for joining
- **Join Last Room** - Quick rejoin recently played rooms
- **Chat** - Real-time messaging during lobby

## The Six Games

### 1. Deep Sync (Couples)
Build intimacy through dual reveals and emotional mirroring.
- Both players answer questions simultaneously
- Answers revealed together to see alignment
- Mirroring mechanics for deeper connection
- 4 intensity tiers from Safe to Wild

### 2. Remote Heatwave (Couples Remote)
Long-distance passion with consent gates and story building.
- Categories: Verbal, Fantasy, Tease
- Consent prompts before escalation
- Collaborative story building
- Calibration sliders for comfort levels

### 3. Dirty Confession Roulette (Friends/Party)
Spin the wheel and choose: answer, dare, or drink!
- Answer/Dare/Drink choice per round
- Anonymous confession pool
- Group voting mechanics
- Risk ladder progression

### 4. Kinky Charades (Friends/Party)
Act it out with hidden roles and emoji reactions.
- Timed acting challenges
- Hidden role modifiers
- Emoji heat meter reactions
- Bluff rounds for extra fun

### 5. Naughty Ladder (All Modes)
Race through zones from Safe to Wild on the board.
- Board game with dice mechanics
- Ladders (skip ahead) and snakes (fall back)
- Zone-based challenges
- Combo chains for bonuses

### 6. Blush or Drink (Friends/Party)
Answer honestly or take a sip - the group decides!
- Progressive questioning
- Group vote on answers
- Drink counter tracking
- Safe skip tokens

## Safety Features

- **Safe Word** - Instantly pause any game
- **Safe Skips** - Skip uncomfortable prompts (3 per player)
- **Repair Tokens** - Reset escalation (2 per player)
- **Boundaries** - Filter out unwanted content
- **Intensity Slider** - Control content level (1-4)
- **Consent Gates** - Required approval before certain prompts

## Technology Stack

- **Frontend**: React + TypeScript + Vite
- **Backend**: Express + Socket.IO
- **Database**: PostgreSQL with Drizzle ORM
- **Styling**: Tailwind CSS + Framer Motion
- **State**: Zustand + TanStack Query

## Project Structure

```
velvet-room/
├── client/           # React frontend
│   └── src/
│       ├── components/
│       │   ├── games/     # Game-specific components
│       │   ├── layout/    # Layout components
│       │   └── ui/        # Shadcn UI components
│       ├── hooks/         # Custom hooks
│       ├── pages/         # Page components
│       └── state/         # Zustand stores
├── server/           # Express backend
│   ├── card-engine.ts    # Card deck management
│   ├── game-engine.ts    # Game state machines
│   ├── websocket.ts      # Socket.IO server
│   └── routes.ts         # API routes
├── shared/           # Shared types & schemas
│   ├── schema.ts         # Type definitions
│   └── core/             # Core modules
│       ├── games/        # Game registry
│       ├── rooms/        # Room management
│       ├── cards/        # Card engine
│       └── ws/           # WebSocket events
└── README.md
```

## Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm run start
```

## Contributing

This is a Replit project. Fork the Repl to make your own version!

## License

Private - All rights reserved.

---

**Note**: This application is intended for adults 18 years of age or older. All content is original and consensual. Your privacy is protected.
