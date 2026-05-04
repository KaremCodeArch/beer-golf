"use client";

import { useEffect, useState } from "react";
import { ScoreTier } from "@/lib/constants";

interface Props {
  tier: ScoreTier;
  holeNumber: number;
  totalHoles: number;
  playerName: string;
  nextPlayerName: string | null;
  onNext: () => void;
  onPeekLeaderboard: () => void;
}

const TIER_CONFIG: Record<string, {
  bg: string;
  accent: string;
  textColor: string;
  emoji: string;
  flavor: string;
}> = {
  "Eagle": {
    bg: "linear-gradient(160deg, #1A1008 0%, #2A1A04 40%, #3A2408 100%)",
    accent: "#E0A83A",
    textColor: "#F0E0C4",
    emoji: "🦅",
    flavor: "Bloody brilliant.",
  },
  "Birdie": {
    bg: "linear-gradient(160deg, #0A1A0C 0%, #142A16 40%, #1C3A20 100%)",
    accent: "#4A9A50",
    textColor: "#C8ECC8",
    emoji: "🐦",
    flavor: "One under. Drink smart.",
  },
  "Par": {
    bg: "linear-gradient(160deg, #110A04 0%, #1E1208 40%, #2A180A 100%)",
    accent: "#C4882A",
    textColor: "#F0E0C4",
    emoji: "⛳",
    flavor: "Solid. Right on the line.",
  },
  "Bogey": {
    bg: "linear-gradient(160deg, #1A0C04 0%, #2E1404 40%, #3A1A06 100%)",
    accent: "#B06020",
    textColor: "#F0D0A8",
    emoji: "😬",
    flavor: "One over. Try again.",
  },
  "Double Bogey": {
    bg: "linear-gradient(160deg, #1A0404 0%, #2E0808 40%, #3A0C0C 100%)",
    accent: "#9A2020",
    textColor: "#F0C0C0",
    emoji: "💀",
    flavor: "Two over. Drink more carefully.",
  },
};

export default function ScoreReveal({ tier, holeNumber, totalHoles, playerName, nextPlayerName, onNext, onPeekLeaderboard }: Props) {
  const [phase, setPhase] = useState<"entering" | "visible">("entering");
  const cfg = TIER_CONFIG[tier.label] ?? TIER_CONFIG["Par"];
  const isGameOver = holeNumber === totalHoles && nextPlayerName === null;

  useEffect(() => {
    const t = setTimeout(() => setPhase("visible"), 60);
    return () => clearTimeout(t);
  }, []);

  const scoreFmt =
    tier.delta === 0 ? "E" : tier.delta > 0 ? `+${tier.delta}` : `${tier.delta}`;

  function ctaLabel() {
    if (isGameOver) return "See Scorecard";
    if (nextPlayerName) return `${nextPlayerName} →`;
    return "Next Hole →";
  }

  return (
    <div
      className="flex flex-col items-center justify-between h-full px-8 py-14"
      style={{
        background: cfg.bg,
        transition: "opacity 0.4s ease",
        opacity: phase === "visible" ? 1 : 0,
      }}
    >
      {/* Player + hole indicator */}
      <div className="flex flex-col items-center gap-1">
        <p
          className="font-display font-bold"
          style={{ fontSize: "clamp(1.1rem, 5vw, 1.4rem)", color: cfg.accent, letterSpacing: "0.04em" }}
        >
          {playerName}
        </p>
        <p
          className="text-[10px] tracking-[0.4em] uppercase font-body"
          style={{ color: cfg.accent, opacity: 0.55 }}
        >
          Hole {holeNumber} of {totalHoles}
        </p>
      </div>

      {/* Center: main score moment */}
      <div className="flex flex-col items-center gap-5 text-center">
        <div
          className="text-6xl"
          style={{
            animation: phase === "visible" ? "tierBurst 0.5s cubic-bezier(0.34,1.56,0.64,1) both" : "none",
            filter: `drop-shadow(0 0 20px ${cfg.accent}80)`,
          }}
        >
          {cfg.emoji}
        </div>

        <div style={{ animation: phase === "visible" ? "fadeUp 0.4s ease 0.1s both" : "none" }}>
          <p
            className="font-display font-black leading-none"
            style={{
              fontSize: "clamp(5rem, 22vw, 7rem)",
              color: cfg.accent,
              textShadow: `0 0 60px ${cfg.accent}60, 0 4px 20px rgba(0,0,0,0.5)`,
              letterSpacing: "-0.02em",
            }}
          >
            {scoreFmt}
          </p>
        </div>

        <div style={{ animation: phase === "visible" ? "fadeUp 0.4s ease 0.2s both" : "none" }}>
          <div className="ruling w-56" style={{ color: cfg.accent, opacity: 0.4 }}><span /></div>
          <h2
            className="font-display font-bold mt-3"
            style={{ fontSize: "clamp(1.6rem, 7vw, 2.4rem)", color: cfg.textColor, letterSpacing: "0.06em" }}
          >
            {tier.label}
          </h2>
          <p className="font-body italic text-sm mt-2" style={{ color: cfg.textColor, opacity: 0.5 }}>
            {cfg.flavor}
          </p>
        </div>
      </div>

      {/* CTA */}
      <div
        className="w-full max-w-xs flex flex-col items-center gap-2"
        style={{ animation: phase === "visible" ? "fadeUp 0.4s ease 0.35s both" : "none" }}
      >
        {nextPlayerName && (
          <p className="text-[10px] tracking-[0.3em] uppercase font-body" style={{ color: cfg.accent, opacity: 0.5 }}>
            Up next
          </p>
        )}
        <button
          onClick={onNext}
          className="w-full py-4 font-display font-bold text-sm tracking-widest uppercase transition-all duration-200 active:scale-95"
          style={{
            background: `linear-gradient(135deg, ${cfg.accent} 0%, ${cfg.accent}CC 100%)`,
            color: "#110A04",
            borderRadius: "4px",
            letterSpacing: "0.15em",
            boxShadow: `0 4px 24px ${cfg.accent}40`,
          }}
        >
          {ctaLabel()}
        </button>
        <button
          onClick={onPeekLeaderboard}
          className="font-body italic text-xs transition-all active:scale-95"
          style={{ color: `${cfg.accent}70`, letterSpacing: "0.04em", paddingTop: "2px" }}
        >
          View Scores
        </button>
      </div>
    </div>
  );
}
