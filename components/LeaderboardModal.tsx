"use client";

import { PlayerResult } from "@/lib/storage";
import { HOLES } from "@/lib/constants";

interface Props {
  players: PlayerResult[];
  currentHole: number;
  currentPlayerIndex: number;
  onClose: () => void;
}

function fmt(d: number) {
  if (d === 0) return "E";
  return d > 0 ? `+${d}` : `${d}`;
}

const MEDALS = ["🥇", "🥈", "🥉"];

export default function LeaderboardModal({ players, currentHole, currentPlayerIndex, onClose }: Props) {
  const sorted = [...players].sort((a, b) => a.total - b.total);
  const holesPlayed = currentHole; // 0-indexed holes fully completed

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-5"
      style={{ background: "rgba(11,6,2,0.82)", backdropFilter: "blur(6px)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-lg overflow-hidden"
        style={{
          background: "linear-gradient(160deg, #1A1008 0%, #2A1804 100%)",
          border: "1px solid rgba(196,136,42,0.3)",
          boxShadow: "0 24px 60px rgba(0,0,0,0.6)",
          animation: "fadeUp 0.25s ease both",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 pt-6 pb-4 text-center"
          style={{ borderBottom: "1px solid rgba(196,136,42,0.15)" }}>
          <p className="text-[9px] tracking-[0.4em] uppercase font-body"
            style={{ color: "var(--gold)", opacity: 0.6 }}>
            Current Standings
          </p>
          <p className="font-body italic text-xs mt-1"
            style={{ color: "rgba(240,224,196,0.35)" }}>
            After hole {holesPlayed} of {HOLES.length}
          </p>
        </div>

        {/* Standings */}
        <div className="px-5 py-4">
          {sorted.length === 0 ? (
            <p className="text-center font-body italic text-sm py-4"
              style={{ color: "rgba(240,224,196,0.3)" }}>
              No scores yet
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {sorted.map((p, i) => {
                const holesComplete = p.scores.length;
                const isLeading = i === 0;
                return (
                  <div key={p.name}
                    className="flex items-center gap-3 px-3 py-3 rounded"
                    style={{
                      background: isLeading
                        ? "rgba(196,136,42,0.1)"
                        : "rgba(240,224,196,0.04)",
                      border: isLeading
                        ? "1px solid rgba(196,136,42,0.25)"
                        : "1px solid rgba(240,224,196,0.06)",
                    }}>
                    <span className="text-base w-6 text-center flex-shrink-0">
                      {MEDALS[i] ?? <span style={{ color: "rgba(240,224,196,0.25)", fontSize: "12px" }}>{i + 1}</span>}
                    </span>
                    <span
                      className="flex-1 font-body font-semibold truncate"
                      style={{
                        color: isLeading ? "var(--gold-bright, #E0A83A)" : "var(--foam, #F0E0C4)",
                        fontSize: "14px",
                      }}>
                      {p.name}
                    </span>
                    <span
                      className="font-display font-bold flex-shrink-0"
                      style={{
                        color: isLeading ? "#E0A83A" : "rgba(240,224,196,0.7)",
                        fontSize: "16px",
                      }}>
                      {holesComplete > 0 ? fmt(p.total) : "—"}
                    </span>
                    <span className="text-[10px] font-body flex-shrink-0"
                      style={{ color: "rgba(240,224,196,0.3)" }}>
                      {holesComplete}/{HOLES.length}h
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Close */}
        <div className="px-5 pb-5">
          <button
            onClick={onClose}
            className="w-full py-3.5 font-display font-bold text-xs uppercase tracking-widest transition-all active:scale-95"
            style={{
              background: "rgba(196,136,42,0.15)",
              border: "1px solid rgba(196,136,42,0.3)",
              borderRadius: "4px",
              color: "rgba(196,136,42,0.8)",
              letterSpacing: "0.2em",
            }}>
            Back to Game
          </button>
        </div>
      </div>
    </div>
  );
}
