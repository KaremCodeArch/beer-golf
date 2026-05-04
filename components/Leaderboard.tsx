"use client";

import { PlayerResult } from "@/lib/storage";
import { HOLES } from "@/lib/constants";

interface Props {
  players: PlayerResult[];
  onNewPlayer: () => void;
  onClear: () => void;
}

function formatScore(delta: number): string {
  if (delta === 0) return "E";
  return delta > 0 ? `+${delta}` : `${delta}`;
}

const MEDALS = ["🥇", "🥈", "🥉"];

export default function Leaderboard({ players, onNewPlayer, onClear }: Props) {
  const sorted = [...players].sort((a, b) => a.total - b.total);

  return (
    <div
      className="flex flex-col h-full px-5 py-8 gap-5"
      style={{ animation: "fadeIn 0.5s ease" }}
    >
      {/* Header */}
      <div className="text-center">
        <p
          className="font-body text-[10px] tracking-[0.4em] uppercase"
          style={{ color: "var(--gold, #C4882A)", opacity: 0.6 }}
        >
          Final Round
        </p>
        <h2
          className="font-display font-black mt-1"
          style={{
            fontSize: "clamp(2rem, 9vw, 2.8rem)",
            color: "var(--foam, #F0E0C4)",
            letterSpacing: "-0.01em",
            textShadow: "0 2px 20px rgba(196,136,42,0.2)",
          }}
        >
          Scorecard
        </h2>
        <div
          className="ruling w-full mt-2 text-[10px] font-body"
          style={{ color: "var(--gold, #C4882A)", opacity: 0.4 }}
        >
          ✦
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        {sorted.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-2">
            <p className="text-5xl opacity-30">⛳</p>
            <p
              className="font-body italic text-sm"
              style={{ color: "var(--foam, #F0E0C4)", opacity: 0.35 }}
            >
              No rounds yet
            </p>
          </div>
        ) : (
          <table className="w-full font-body text-sm">
            <thead>
              <tr
                style={{
                  borderBottom: "1px solid rgba(196,136,42,0.2)",
                  color: "var(--gold, #C4882A)",
                }}
              >
                <th className="text-left py-2 pl-1 font-body text-[10px] tracking-widest uppercase opacity-70">
                  Player
                </th>
                {HOLES.map((h) => (
                  <th
                    key={h.id}
                    className="text-center py-2 w-9 font-body text-[10px] tracking-widest uppercase opacity-70"
                  >
                    {["I","II","III","IV","V"][h.id - 1]}
                  </th>
                ))}
                <th className="text-center py-2 w-12 font-body text-[10px] tracking-widest uppercase opacity-70">
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((p, i) => (
                <tr
                  key={p.name}
                  style={{
                    borderBottom: "1px solid rgba(240,224,196,0.07)",
                    color: i === 0 ? "var(--gold-bright, #E0A83A)" : "var(--foam, #F0E0C4)",
                  }}
                >
                  <td className="py-4 pl-1 font-body font-semibold truncate max-w-[110px]">
                    <span className="mr-1">{MEDALS[i] ?? ""}</span>
                    {p.name}
                  </td>
                  {HOLES.map((h, hi) => (
                    <td
                      key={h.id}
                      className="text-center py-4 font-body"
                      style={{ opacity: p.scores[hi] != null ? 0.7 : 0.3 }}
                    >
                      {p.scores[hi] != null ? formatScore(p.scores[hi]) : "—"}
                    </td>
                  ))}
                  <td
                    className="text-center py-4 font-display font-bold"
                    style={{ fontSize: "1.05rem" }}
                  >
                    {formatScore(p.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button
          onClick={onNewPlayer}
          className="flex-1 py-4 font-display font-bold text-xs uppercase tracking-widest transition-all active:scale-95"
          style={{
            background: "linear-gradient(135deg, var(--gold) 0%, var(--gold-bright) 100%)",
            color: "var(--stout, #110A04)",
            borderRadius: "4px",
            boxShadow: "0 4px 20px rgba(196,136,42,0.3)",
            letterSpacing: "0.18em",
          }}
        >
          New Game
        </button>
        <button
          onClick={onClear}
          className="px-5 py-4 font-body text-xs uppercase tracking-wider transition-all active:scale-95"
          style={{
            border: "1px solid rgba(196,136,42,0.25)",
            borderRadius: "4px",
            color: "rgba(240,224,196,0.4)",
          }}
        >
          Clear
        </button>
      </div>
    </div>
  );
}
