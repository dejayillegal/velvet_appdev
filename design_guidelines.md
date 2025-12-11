# Velvet Room 18+ Gameverse - Design Guidelines

## Design Approach

**Reference-Based Gaming UI** - Draw inspiration from premium gaming platforms (PlayStation Network, Xbox dashboard, Steam) combined with modern dating apps (Bumble, Hinge) for the intimate game modes. Create a high-energy, immersive experience that feels like launching a AAA console game.

## Core Visual Identity

**Aesthetic:** Neon-lit gaming lounge meets intimate digital space. Think cyberpunk nightclub ambiance - sophisticated, electric, and slightly dangerous.

**Color System:**
- Primary: #1a0b2e (deep purple) - main backgrounds and containers
- Accent Primary: #ff006e (neon magenta) - CTAs, active states, intensity indicators
- Accent Secondary: #00f5d4 (cyan) - highlights, success states, sync animations
- Glassmorphism: rgba(255,255,255,0.1) with 20px blur for all cards and overlays
- Gradient overlays: Radial gradients from magenta to purple for energy moments
- Dark mode only - this is a nighttime experience

## Typography System

**Font Stack:** Inter (400, 500, 600, 700)

**Hierarchy:**
- H1: 48px/700 - Game titles, mode selection headers
- H2: 36px/600 - Round headers, major section titles
- H3: 24px/600 - Card prompts, player names
- Body Large: 18px/500 - Primary game text, answers, confessions
- Body: 16px/400 - Secondary text, chat messages
- Small: 14px/400 - Metadata, timestamps, helper text
- Button Text: 16px/600 - All interactive elements

**Treatment:** Use neon text-shadow for headings (0 0 20px currentColor at 30% opacity). Uppercase for mode labels and game states.

## Layout & Spacing System

**Tailwind Primitives:** Standardize on units 2, 4, 8, 12, 16, 24 for consistent rhythm.

**Page Structure:**
- Full viewport height sections for Age Gate, Mode Select, Game Views
- Max-width containers: 1400px for desktop, full-width mobile
- Edge padding: px-4 mobile, px-8 tablet, px-12 desktop
- Vertical section spacing: py-12 mobile, py-16 tablet, py-24 desktop

**Grid Systems:**
- Mode selection: 2-column grid (Local/Online split per mode)
- Game lobby: Sidebar (280px) + main area (flex-1)
- Player roster: Vertical stack with 64px per player card
- Board games: Central canvas with fixed aspect ratio (16:9 or 4:3)

## Component Library

### Age Gate Screen
- Full-screen centered modal with pulsing neon border
- Large 18+ symbol (120px) with glow effect
- Checkbox with custom styled glassmorphic tick
- Prominent "Enter" button (180px wide, 56px tall)
- Subtle animated background: Slow-moving gradient mesh

### Mode Selection Cards
- 6 cards (3 modes × 2 variants) in responsive grid
- Each card: 320px × 200px with hover scale (1.02)
- Icon at top (48px), mode name, player count indicator
- Glassmorphic background with colored left border accent (4px)
- "Local" cards have solid cyan border, "Online" have magenta

### Room Creation/Join
- Centered card (480px wide) with generous padding (p-8)
- Large room code display: 72px monospace font with letter-spacing
- Copy button with icon and glassmorphic background
- Player limit selector: Horizontal pill group (2-6)
- Settings toggles: Glassmorphic switches with neon accents

### Lobby Interface
**Left Sidebar (280px):**
- Player avatars: 48px circles with colored rings indicating readiness
- Ready indicator: Pulsing cyan glow
- Chat area: Bottom 40% with glassmorphic message bubbles
- Emoji reaction bar: Fixed bottom row (40px tall)

**Main Area:**
- Game selection grid: 2×3 cards (280px × 220px each)
- Each game card: Icon, title, player count, brief description
- Hover state: Elevated shadow, subtle border glow
- Selected state: Thick magenta border with outer glow

### Universal Game UI Shell
- Top bar (80px): Round counter, timer, settings icon
- Main canvas: Full remaining height, centered content
- Bottom dock (mobile): 72px with swipeable sections
- Floating safe word button: Fixed bottom-right, red/amber glow

### Game-Specific Layouts

**Deep Sync (Couples):**
- Split-screen vertical divide (50/50 in landscape, stacked in portrait)
- Each side: Answer input area (center), private reveal space
- Center divider: Animated line that pulses with heartbeat
- Top arc: Intimacy meter (180° semicircle, fills cyan→magenta)
- Simultaneous reveal: Cards flip from center with stagger

**Remote Heatwave:**
- Centered spinner (280px diameter) with physics-based rotation
- Dual consent buttons: Side-by-side, 160px × 160px circles
- Timer ring around consent buttons (10s countdown)
- Story area: Alternating speech bubbles, left/right aligned
- Heat meter: Vertical bar (right edge, 8px wide, full height)

**Dirty Confession Roulette:**
- Central wheel (400px) with 8 segments, neon segment borders
- Trilemma choice: 3 horizontal buttons (Answer/Dare/Drink)
- Voting UI: Horizontal player cards with thumb up/down
- Risk ladder: Right sidebar, 5 rungs with danger zone gradient
- Anonymous confessions: Card stack with shuffle animation

**Kinky Charades:**
- Actor view: Large text area with banned word highlights
- Audience view: Hint display + emoji reaction grid (6×6)
- Timer: Circular countdown (120px) top-center with urgent pulses
- Heat meter: Bottom progress bar with particle effects at milestones
- Guess submission: Bottom sheet with autocomplete

**Naughty Ladder:**
- Isometric board: 40 tiles in winding path, 800×600px canvas
- Zone gradients: Safe (blue-tinted), Flirty (pink), Spicy (orange), Wild (red)
- Tokens: 3D spheres with player colors, drop shadow
- Dice roller: Bottom-left floating button with 3D cube animation
- Card drawer: Slides from right, 360px wide, shows triggered card

**Blush or Drink:**
- Question display: Top card (full-width, 120px tall)
- Answer area: Grid of player answer cards (reveal on vote)
- Blush meter: Thermometer visual (center, 240px tall)
- Voting slider: Per-player horizontal slider (0-100% blush)
- Drink counter: Bottom-right, animated pour effects

## Animation Specifications

**Card Interactions:**
- Draw: Slide from deck stack + 3D flip (rotateY 180deg), 600ms ease-out
- Discard: Slide to discard pile + fade, 400ms ease-in
- Flip reveal: rotateY animation with backface visibility, 500ms

**Board Elements:**
- Token movement: Bezier path following with bounce easing, 1200ms
- Dice roll: 3D rotation with settles, 800ms
- Zone activation: Glow pulse (scale 1.05, opacity pulse), 2s loop

**Social Reactions:**
- Emoji burst: Spawn 12 particles, random trajectories, fade + scale, 1500ms
- Vote bars: Width transition with spring physics, 400ms
- Heat meter: Gradient shift + particle trail, continuous

**Transitions:**
- Page changes: Slide + fade, 300ms ease-in-out
- Modal overlays: Scale from 0.95 + fade, 200ms
- Pass-device screens: Blur (0→20px) + scale (1→1.1), 600ms

## Mobile Adaptations

**Portrait Mode:**
- Single column layouts, full-width components
- Bottom dock: Fixed 72px with 3 swipeable tabs (Game/Chat/Settings)
- Collapsible player list (swipe from left edge)
- Touch targets: Minimum 48×48px, 8px spacing between

**Landscape Mode:**
- Split layout: 40% left (players/controls), 60% right (game)
- Condensed top bar (56px) with critical info only
- Sidebar auto-collapses on inactivity (5s)

**Gestures:**
- Swipe right: Open player list
- Swipe left: Open chat
- Swipe up on dock: Expand to full-screen
- Pinch: Zoom board games (Naughty Ladder)
- Shake: Trigger safe word (with confirmation)

## Asset Strategy

**Icons:** Font Awesome via CDN (solid style for UI, regular for content)
**Illustrations:** None - rely on glassmorphic shapes and gradients
**Images:** No hero images needed - this is a game interface, not marketing. All visual impact from UI elements, animations, and neon treatments.

**Background Patterns:**
- Subtle noise texture overlay (5% opacity) on all glassmorphic surfaces
- Radial gradient vignettes on game canvases (corners darker)
- Animated gradient mesh for Age Gate and mode selection only

## Accessibility Considerations

- Maintain WCAG AA contrast (4.5:1) for all text on glassmorphic backgrounds
- Add subtle borders (1px, 20% opacity) to glassmorphic elements for definition
- Include focus indicators: 2px cyan outline with 4px offset
- Provide text alternatives for all icon-only buttons
- Support prefers-reduced-motion: Disable particle effects, reduce animation duration 70%

## Local Mode Specific UI

**Pass-Device Transitions:**
- Full-screen overlay with player name (96px font)
- Blur background content completely
- "Tap to continue" prompt with haptic feedback
- 3-second countdown before revealing content

**Privacy Screens:**
- Cover content with frosted glass + "Hide from others" text
- Require tap-and-hold (500ms) to reveal
- Auto-hide after 10s inactivity

This design system creates a premium gaming experience that balances intensity with intimacy, energy with elegance, and ensures both local and online modes feel polished and purposeful.