import { SCORE_TIERS, ScoreTier } from "./constants";

export function getTier(offset: number): ScoreTier {
  for (const tier of SCORE_TIERS) {
    if (offset >= tier.minOffset && offset < tier.maxOffset) return tier;
  }
  return SCORE_TIERS[SCORE_TIERS.length - 1];
}

export function calcOffset(tapY: number, targetY: number): number {
  return Math.abs(tapY - targetY);
}
