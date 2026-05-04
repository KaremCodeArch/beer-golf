"use client";

import { useEffect, useState } from "react";
import { PlayerResult } from "@/lib/storage";

interface Props {
  players: PlayerResult[];
  onSeeScorecard: () => void;
}

function fmt(d: number) {
  if (d === 0) return "E";
  return d > 0 ? `+${d}` : `${d}`;
}

export default function WinnerScreen({ players, onSeeScorecard }: Props) {
  const [phase, setPhase] = useState<"entering" | "visible">("entering");

  const sorted = [...players].sort((a, b) => a.total - b.total);
  const winner = sorted[0];
  const isTie = sorted.length > 1 && sorted[1].total === winner.total;

  useEffect(() => {
    const t = setTimeout(() => setPhase("visible"), 80);
    return () => clearTimeout(t);
  }, []);

  if (!winner) return null;

  return (
    <>
      <style>{`
        @keyframes crownDrop {
          0%   { transform: translateY(-40px) scale(0.5); opacity: 0; }
          60%  { transform: translateY(6px) scale(1.12); opacity: 1; }
          100% { transform: translateY(0) scale(1); opacity: 1; }
        }
        @keyframes namePop {
          0%   { transform: scale(0.7); opacity: 0; }
          70%  { transform: scale(1.05); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes burst {
          0%   { transform: scale(0); opacity: 1; }
          100% { transform: scale(3.5); opacity: 0; }
        }
        @keyframes shimmerSlide {
          0%   { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
      `}</style>

      <div
        className="flex flex-col items-center justify-between h-full px-8 py-16 relative overflow-hidden"
        style={{
          background: "linear-gradient(160deg, #110A04 0%, #1E1008 40%, #2A1A06 100%)",
          transition: "opacity 0.4s ease",
          opacity: phase === "visible" ? 1 : 0,
        }}
      >
        {/* Burst rings behind */}
        {phase === "visible" && (
          <>
            {[0, 0.15, 0.3].map((delay, i) => (
              <div key={i} className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div style={{
                  width: "120px",
                  height: "120px",
                  borderRadius: "50%",
                  border: "1px solid rgba(196,136,42,0.4)",
                  animation: `burst 1.8s ease-out ${delay}s both`,
                }} />
              </div>
            ))}
          </>
        )}

        {/* Top label */}
        <p
          className="text-[10px] tracking-[0.5em] uppercase font-body relative z-10"
          style={{
            color: "var(--gold)",
            opacity: 0.65,
            animation: phase === "visible" ? "fadeUp 0.5s ease 0.3s both" : "none",
          }}
        >
          {isTie ? "It's a Tie" : "Winner"}
        </p>

        {/* Main winner block */}
        <div className="flex flex-col items-center gap-6 relative z-10">
          {/* Trophy */}
          <div
            style={{
              fontSize: "72px",
              animation: phase === "visible" ? "crownDrop 0.7s cubic-bezier(0.34,1.56,0.64,1) 0.2s both" : "none",
              filter: "drop-shadow(0 0 32px rgba(196,136,42,0.7))",
              lineHeight: 1,
            }}
          >
            {isTie ? "🤝" : "🏆"}
          </div>

          {/* Winner name */}
          <div className="text-center">
            <h1
              className="font-display font-black"
              style={{
                fontSize: "clamp(2.8rem, 13vw, 4.2rem)",
                lineHeight: 1,
                letterSpacing: "-0.01em",
                animation: phase === "visible"
                  ? "namePop 0.6s cubic-bezier(0.34,1.56,0.64,1) 0.4s both, shimmerSlide 3s linear 1.2s infinite"
                  : "none",
                background: "linear-gradient(90deg, #C4882A 0%, #E0A83A 30%, #FFD700 50%, #E0A83A 70%, #C4882A 100%)",
                backgroundSize: "200% auto",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              } as React.CSSProperties}
            >
              {isTie
                ? sorted.filter(p => p.total === winner.total).map(p => p.name).join(" & ")
                : winner.name}
            </h1>

            {/* Score */}
            <div
              style={{
                animation: phase === "visible" ? "fadeUp 0.4s ease 0.65s both" : "none",
              }}
            >
              <div className="ruling w-40 mt-4 mx-auto" style={{ color: "var(--gold)", opacity: 0.35 }}>
                <span />
              </div>
              <p
                className="font-display font-black mt-3"
                style={{
                  fontSize: "clamp(3rem, 14vw, 4.5rem)",
                  color: "#E0A83A",
                  textShadow: "0 0 40px rgba(224,168,58,0.5)",
                  lineHeight: 1,
                  letterSpacing: "-0.02em",
                }}
              >
                {fmt(winner.total)}
              </p>
              <p
                className="font-body italic text-sm mt-2"
                style={{ color: "rgba(240,224,196,0.45)" }}
              >
                {winner.total < 0
                  ? "Under par. Buy the next round."
                  : winner.total === 0
                  ? "Right on par."
                  : "Over par — but still standing."}
              </p>
            </div>
          </div>

          {/* Runner-up callout */}
          {!isTie && sorted.length > 1 && (
            <div
              className="flex items-center gap-2 px-4 py-2 rounded"
              style={{
                background: "rgba(240,224,196,0.05)",
                border: "1px solid rgba(240,224,196,0.1)",
                animation: phase === "visible" ? "fadeUp 0.4s ease 0.75s both" : "none",
              }}
            >
              <span style={{ fontSize: "14px" }}>🥈</span>
              <span className="font-body text-sm" style={{ color: "rgba(240,224,196,0.5)" }}>
                {sorted[1].name}
              </span>
              <span className="font-display font-bold text-sm" style={{ color: "rgba(240,224,196,0.4)" }}>
                {fmt(sorted[1].total)}
              </span>
            </div>
          )}
        </div>

        {/* CTA */}
        <button
          onClick={onSeeScorecard}
          className="w-full max-w-xs py-4 font-display font-bold text-sm uppercase tracking-widest transition-all duration-200 active:scale-95 relative z-10"
          style={{
            animation: phase === "visible" ? "fadeUp 0.4s ease 0.9s both" : "none",
            background: "linear-gradient(135deg, #C4882A 0%, #E0A83A 50%, #C4882A 100%)",
            color: "#110A04",
            borderRadius: "4px",
            letterSpacing: "0.18em",
            boxShadow: "0 4px 28px rgba(196,136,42,0.35)",
          }}
        >
          See Scorecard
        </button>
      </div>
    </>
  );
}
