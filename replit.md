# Mafia Game Facilitator

## Overview
A real-time multiplayer Mafia party game facilitator that manages roles, phases, voting, and win conditions. The game allows players to join via a unique game code and plays through alternating Night and Day phases until either the Mafia or Town wins.

## Current State
The application is fully functional with:
- Game lobby creation and joining via 6-character game codes
- Role assignment (Mafia, Doctor, Detective, Townsperson)
- Night phase with role-specific actions
- Day phase with discussion and voting
- Win condition detection
- Real-time WebSocket communication

## Project Architecture

### Frontend (React + TypeScript + Vite)
- `client/src/App.tsx` - Main app entry with routing
- `client/src/pages/Game.tsx` - Game orchestration component
- `client/src/pages/Home.tsx` - Landing page with create/join options
- `client/src/components/` - Game UI components:
  - `GameLobby.tsx` - Waiting room with player list and settings
  - `RoleReveal.tsx` - Dramatic role reveal screen
  - `NightPhase.tsx` - Night actions for special roles
  - `DayPhase.tsx` - Discussion and voting UI
  - `GameOver.tsx` - Winner reveal and role summary
  - `PlayerCard.tsx` - Player display components
  - `PhaseTimer.tsx` - Countdown timer
- `client/src/hooks/useGameSocket.ts` - WebSocket connection management

### Backend (Express + WebSocket)
- `server/routes.ts` - WebSocket server and message handlers
- `server/gameLogic.ts` - Game rules and logic functions
- `server/storage.ts` - In-memory game state storage

### Shared
- `shared/schema.ts` - TypeScript types and Zod schemas

## Key Features

### Game Flow
1. **Lobby** - Create/join game, configure roles, wait for players
2. **Role Reveal** - Players privately view their assigned role
3. **Night Phase** - Mafia votes to eliminate, Doctor protects, Detective investigates
4. **Day Phase** - Discussion period followed by voting to eliminate suspects
5. **Game Over** - Winner announced when win condition is met

### Roles
- **Mafia** - Work together to eliminate townspeople
- **Doctor** - Can save one player per night
- **Detective** - Can investigate one player per night
- **Townsperson** - Vote wisely during the day

### Win Conditions
- **Mafia Wins** - When Mafia members equal or outnumber Town
- **Town Wins** - When all Mafia members are eliminated

## Development

### Running the Application
```bash
npm run dev
```

### Technology Stack
- Frontend: React, TypeScript, Tailwind CSS, Shadcn UI, Framer Motion
- Backend: Express, WebSocket (ws library)
- State Management: TanStack Query
- Styling: Tailwind CSS with custom night/day theming

### Design System
- Night theme: Dark blue/purple palette for suspenseful night phases
- Day theme: Warm amber/cream palette for discussion phases
- Fonts: Inter (body), Space Grotesk (display/headers)
- Mobile-first responsive design optimized for in-person play

## Recent Changes
- Initial implementation of complete Mafia game facilitator
- Real-time WebSocket communication for multiplayer sync
- Dramatic night/day phase theming
- Role-specific night actions
- Voting system with majority-based elimination
