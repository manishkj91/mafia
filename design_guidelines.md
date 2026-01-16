# Mafia Game Facilitator - Design Guidelines

## Design Approach

**Reference-Based: Party Game Interface**
Drawing inspiration from Among Us, Jackbox Games, and Kahoot - prioritizing bold, playful aesthetics with crystal-clear information hierarchy for real-time gameplay. This is a high-energy social experience where visual impact and immediate comprehension are critical.

## Core Design Principles

1. **Dramatic Phase Distinction**: Night and Day phases need unmistakable visual identities through typography, spacing, and layout transformation
2. **Mobile-First Gaming**: All interactions optimized for one-handed phone use during in-person play
3. **Instant Clarity**: Every game state, role, and action must be understood at a glance
4. **Tension & Drama**: Design should amplify the suspense inherent in social deduction

## Typography System

**Font Families:**
- Primary: "Inter" (Google Fonts) - Clean, highly legible for game status and UI elements
- Display: "Space Grotesk" (Google Fonts) - Bold, attention-grabbing for phase headers and dramatic reveals

**Type Scale:**
- Phase Headers: 3xl-5xl, extra bold (Space Grotesk)
- Role Reveals: 2xl-4xl, bold (Space Grotesk) 
- Game Status: xl-2xl, semibold (Inter)
- Player Names: base-lg, medium (Inter)
- Body/Instructions: sm-base, regular (Inter)

## Layout System

**Spacing Primitives:** Tailwind units of 2, 4, 6, 8, and 12
- Compact mobile spacing: p-4, gap-2
- Standard card padding: p-6
- Section spacing: py-8 to py-12
- Dramatic reveals: p-12

**Container Strategy:**
- Full viewport mobile experience
- Max-width of 2xl (672px) for tablet/desktop - game should feel intimate
- Centered content with generous side padding (px-4 to px-6)

## Component Library

### Game Lobby Components
**Join/Create Room Cards**
- Large, tappable areas (min-height: 24)
- Game code input with oversized numbers (text-3xl)
- Prominent "JOIN" and "CREATE" action buttons

**Player List**
- Avatar placeholders (w-12 h-12 rounded-full)
- Player name + ready status indicator
- Grid layout: grid-cols-2 gap-4 on mobile, grid-cols-3 on larger screens

### Role Assignment Screen
**Secret Role Reveal**
- Full-screen takeover (min-h-screen flex items-center)
- Centered card with dramatic spacing (p-12)
- Large role icon (w-24 h-24) from Heroicons
- Role name in display typography
- Brief role description in smaller text below

### Phase Screens
**Night Phase Layout**
- Full-bleed approach with dramatic header (h-16 to h-20)
- Phase timer prominently displayed (text-4xl tabular-nums)
- Role-specific action area in centered card
- Player selection grid below

**Day Phase Layout**
- Lighter, more open feel with breathing room
- Discussion prompt/timer at top (h-12)
- Voting grid: grid-cols-2 gap-3 showing all alive players
- Tappable player cards for voting

### Voting/Action Components
**Player Selection Cards**
- Aspect ratio cards (aspect-square on mobile, aspect-video on desktop)
- Large player indicator (avatar or initials)
- Clear selected state with border (border-4)
- Disabled state for dead players (opacity-40)

**Action Buttons**
- Oversized, full-width on mobile (w-full h-14)
- Primary actions use bold typography (font-semibold)
- Clear states: default, active, disabled

### Game Status Components
**Player Status Grid**
- Compact representation: grid-cols-4 gap-2
- Mini cards showing alive/dead status
- Role icons revealed on death
- Grayscale treatment for eliminated players

**Phase Timer**
- Circular progress indicator (w-20 h-20)
- Large countdown numbers inside
- Fixed position at top-right: top-4 right-4

**Win Screen**
- Full-screen celebration (min-h-screen)
- Winner announcement (text-5xl)
- Role reveal table: all players + their roles
- "Play Again" button prominently centered

## Navigation

**In-Game Navigation**
- Minimal chrome - game is immersive
- Back button (fixed top-4 left-4) only in pre-game states
- No persistent navigation during active gameplay
- Settings icon (top-right) for game moderator controls

**Moderator Controls**
- Floating action button (fixed bottom-6 right-6)
- Expands to reveal phase controls, game reset
- Only visible to game creator

## Icons

**Library:** Heroicons (via CDN)
**Key Icons:**
- Users icon: Player lists
- Moon icon: Night phase
- Sun icon: Day phase  
- Eye icon: Detective investigation
- Shield icon: Doctor protection
- XMark: Elimination/death
- CheckCircle: Vote confirmation

## Forms

**Game Setup Form**
- Large number inputs for role configuration
- Stepper controls (+ / - buttons) alongside inputs
- Input groups with labels above (space-y-1)
- "Start Game" button at bottom (w-full h-12)

**Join Game Input**
- Oversized input field (h-16 text-2xl text-center)
- Auto-uppercase for game codes
- Letter spacing for clarity (tracking-wider)

## Responsive Breakpoints

- **Mobile (default)**: Single column, full viewport, oversized tappables
- **Tablet (md: 768px)**: 2-3 column grids, max-w-2xl container
- **Desktop (lg: 1024px)**: Optional sidebar for moderator, max-w-3xl

## Images

**Hero/Marketing Images:** Not applicable - this is a pure game interface
**In-Game Graphics:** 
- Use SVG illustrations for role cards (can use placeholder illustrations initially)
- Abstract background patterns for phase distinction (subtle geometric patterns)
- No photographic images needed

## Animations

**Strategic Use Only:**
- Phase transitions: Subtle fade (duration-300)
- Role reveal: Scale-in effect (scale-95 to scale-100, duration-500)
- Vote confirmation: Quick pulse (animate-pulse for 1 second)
- Elimination: Fade-out (opacity-0, duration-700)

No continuous animations - preserve battery for in-person sessions.

## Accessibility

- High contrast text throughout (WCAG AA minimum)
- Touch targets minimum 44px × 44px
- Clear focus states for keyboard navigation (ring-2 ring-offset-2)
- Live regions for phase announcements (sr-only with aria-live)
- Status indicators use icons + text, never color alone