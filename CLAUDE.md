# CLAUDE.md — Beer Golf

## What this is
Web PWA: "Split the G"-style drinking golf. Players tap the full-screen beer to indicate where their sip landed relative to a target line. Scored like golf (Eagle/Birdie/Par/Bogey/Double Bogey). Multi-player, bowling order — each player goes on every hole before advancing. Local session leaderboard.

## Stack
- **Framework:** Next.js 14 (App Router, TypeScript, `"use client"` components)
- **Styling:** Tailwind CSS + inline styles for dynamic values
- **Fonts:** `next/font/google` — Playfair Display (`--font-playfair`) + Lora (`--font-lora`)
- **Storage:** localStorage only — no backend, no accounts (`lib/storage.ts`)
- **PWA:** `@ducanh2912/next-pwa` — service worker, manifest, Add to Home Screen
- **Deployment:** Vercel → `https://beer-golf-pearl.vercel.app`
- **Icons:** Generated via `scripts/generate-icons.mjs` (sharp)

## CSS design tokens (`app/globals.css`)
```
--stout:      #110A04   (dark background)
--foam:       #F0E0C4   (cream text)
--gold:       #C4882A   (primary accent)
--gold-bright: #E0A83A  (highlights)
```
Grain texture overlay: `body::before` SVG noise, `z-index: 9999`, pointer-events none
Vignette: `body::after`

## Game mechanics
- 3 holes: targetY = 0.15 (top), 0.50 (middle), 0.85 (bottom) — in `lib/constants.ts`
- Score tiers (by % offset from target line):
  - Eagle: 0–6%
  - Birdie: 6–12%
  - Par: 12–18%
  - Bogey: 18–28%
  - Double Bogey: 28%+
- Tap normalized to game zone: FOAM_FRAC=0.14, BASE_FRAC=0.93, GAME_FRAC=0.79

## Screen / state machine (`app/page.tsx`)
```
Screen = "home" | "playing" | "reveal" | "winner" | "leaderboard"
```
State:
- `playerNames: string[]` — set at game start
- `holeIndex: number` — current hole (0-indexed)
- `playerIndex: number` — current player (0-indexed)
- `scores: number[][]` — `scores[playerIdx][holeIdx]` = score delta
- `lastTier: ScoreTier | null`
- `tapY: number | null`
- `finalPlayers: PlayerResult[]`
- `showLeaderboardModal: boolean` — in-game standings peek

Bowling order flow:
- Hole N, Player 1 → reveal → Player 2 → reveal → ... → Player N → advance hole
- After last player on last hole → WinnerScreen → Leaderboard

## Component map
| Component | Purpose |
|-----------|---------|
| `HomeScreen` | Player count selector (1–6) + name inputs + Tee Off |
| `FullScreenGlass` | Full-viewport beer w/ target/threshold lines, HUD, tap handler |
| `ScoreReveal` | Per-player score moment (emoji, tier, delta, next CTA) |
| `WinnerScreen` | Post-game winner announcement with trophy + shimmer animation |
| `Leaderboard` | Final scorecard table, sorted by total, New Game button |
| `LeaderboardModal` | In-game standings overlay (accessible during play and reveal) |
| `HoleProgress` | (legacy, unused in current build) |

## FullScreenGlass layout
- Beer gradient: CSS `linear-gradient` top-to-bottom, dark mahogany → bright amber
- Foam: SVG strip with bumpy bottom edge, `height: 14vh`, `z-20`
- Target line: gold dashed `repeating-linear-gradient`, `z-30`
- Threshold zone lines: eagle (gold), birdie (green), bogey (orange), `z-30`
- HUD: glassmorphism card — shows Hole N + player name + player dots + hole dots
- Scores button: bottom-right pill → opens `LeaderboardModal`
- Tap: `onTouchEnd` + `onMouseUp` → normalized Y → `onTap(normalizedY)`

## Key files
```
app/
  page.tsx          — state machine / orchestrator
  layout.tsx        — fonts, metadata, PWA meta tags
  globals.css       — design tokens, grain, animations

components/
  HomeScreen.tsx
  FullScreenGlass.tsx
  ScoreReveal.tsx
  WinnerScreen.tsx
  Leaderboard.tsx
  LeaderboardModal.tsx

lib/
  constants.ts      — HOLES array, SCORE_TIERS
  scoring.ts        — calcOffset(), getTier()
  storage.ts        — getSession(), savePlayer(), clearSession()

public/
  manifest.json
  apple-touch-icon.png
  icon-192.png
  icon-512.png

scripts/
  generate-icons.mjs  — SVG→PNG icon generator (requires: node scripts/generate-icons.mjs)
```

## PWA install (iPhone)
Open `https://beer-golf-pearl.vercel.app` in Safari → Share → Add to Home Screen → opens fullscreen, no browser chrome, matches dark theme.

## V1 out of scope
Camera/CV, multiple glass types, custom courses, cloud leaderboard, accounts, haptics, native iOS.

## Working style
Ship mode. Write the code, debug fast, no over-engineering. Flag blockers clearly, no walls of explanation.
