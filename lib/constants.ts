export interface Hole {
  id: number;
  name: string;
  targetY: number; // 0–1, fraction of glass height from top
}

export interface ScoreTier {
  label: string;
  delta: number; // golf score relative to par
  minOffset: number;
  maxOffset: number;
}

export const HOLES: Hole[] = [
  { id: 1, name: "Hole 1", targetY: 0.15 },
  { id: 2, name: "Hole 2", targetY: 0.50 },
  { id: 3, name: "Hole 3", targetY: 0.85 },
];

// Offset thresholds as fraction of glass height (0–1).
// Loosened for finger-tap reality — calibrate after bar test.
export const SCORE_TIERS: ScoreTier[] = [
  { label: "Eagle",        delta: -2, minOffset: 0,    maxOffset: 0.06 },
  { label: "Birdie",       delta: -1, minOffset: 0.06, maxOffset: 0.12 },
  { label: "Par",          delta:  0, minOffset: 0.12, maxOffset: 0.18 },
  { label: "Bogey",        delta:  1, minOffset: 0.18, maxOffset: 0.28 },
  { label: "Double Bogey", delta:  2, minOffset: 0.28, maxOffset: 1.00 },
];

export const TIER_COLORS: Record<string, string> = {
  "Eagle":        "#D4A628",
  "Birdie":       "#3A5A40",
  "Par":          "#F4E8D8",
  "Bogey":        "#C0763A",
  "Double Bogey": "#8B2E2E",
};
