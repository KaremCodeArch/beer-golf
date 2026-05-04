"use client";

import { useRef, useState } from "react";
import { SCORE_TIERS } from "@/lib/constants";

interface Props {
  targetY: number;
  onTap: (normalizedY: number) => void;
  locked: boolean;
  tapY?: number | null;
  holeIndex: number;
  totalHoles: number;
  playerName: string;
  playerIndex: number;
  totalPlayers: number;
  onPeekLeaderboard: () => void;
}

// Screen fractions defining the drinkable zone
const FOAM_FRAC = 0.14;   // foam occupies top 14% of screen
const BASE_FRAC = 0.93;   // drinkable column ends at 93%
const GAME_FRAC = BASE_FRAC - FOAM_FRAC; // 0.79

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"];

const ZONE_LINES = [
  { label: "eagle",  offset: 0.06, color: "#FFD700", glow: "rgba(255,215,0,0.5)"    },
  { label: "birdie", offset: 0.12, color: "#52D273", glow: "rgba(82,210,115,0.45)"  },
  { label: "bogey",  offset: 0.18, color: "#FF8C42", glow: "rgba(255,140,66,0.4)"   },
];

// Bubble config — static positions, animated via CSS
const BUBBLES = [
  { left: "18%",  delay: "0s",    dur: "5.5s", size: 5 },
  { left: "35%",  delay: "1.2s",  dur: "7s",   size: 4 },
  { left: "52%",  delay: "0.5s",  dur: "6s",   size: 6 },
  { left: "68%",  delay: "2.1s",  dur: "8s",   size: 4 },
  { left: "81%",  delay: "3.4s",  dur: "5s",   size: 3 },
  { left: "26%",  delay: "4s",    dur: "9s",   size: 3 },
  { left: "74%",  delay: "0.8s",  dur: "6.5s", size: 5 },
];

export default function FullScreenGlass({
  targetY, onTap, locked, tapY, holeIndex, totalHoles, playerName, playerIndex, totalPlayers, onPeekLeaderboard,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [ripple, setRipple] = useState<{ x: number; y: number } | null>(null);

  function handleInteraction(clientX: number, clientY: number) {
    if (locked || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const relY = (clientY - rect.top) / rect.height;
    const normalizedY = Math.max(0, Math.min(1,
      (relY - FOAM_FRAC) / GAME_FRAC
    ));
    setRipple({
      x: ((clientX - rect.left) / rect.width) * 100,
      y: relY * 100,
    });
    setTimeout(() => setRipple(null), 700);
    onTap(normalizedY);
  }

  // Convert a [0,1] game-space Y to screen percentage
  function gameToScreen(y: number): number {
    return (FOAM_FRAC + y * GAME_FRAC) * 100;
  }

  const targetPct = gameToScreen(targetY);
  const tapPct    = tapY != null ? gameToScreen(tapY) : null;

  return (
    <>
      {/* CSS keyframes injected inline */}
      <style>{`
        @keyframes riseUp {
          0%   { transform: translateY(0);     opacity: 0.5; }
          80%  { opacity: 0.3; }
          100% { transform: translateY(-95vh); opacity: 0; }
        }
        @keyframes rippleOut {
          0%   { transform: translate(-50%, -50%) scale(0.5); opacity: 0.7; }
          100% { transform: translate(-50%, -50%) scale(2.5); opacity: 0; }
        }
        @keyframes dotPop {
          0%   { transform: translateX(-50%) scale(0.4); opacity: 0; }
          60%  { transform: translateX(-50%) scale(1.15); opacity: 1; }
          100% { transform: translateX(-50%) scale(1);    opacity: 1; }
        }
      `}</style>

      <div
        ref={containerRef}
        className="relative w-screen h-[100dvh] overflow-hidden select-none"
        style={{
          // Beer gradient — dark at base, bright amber near surface
          background: `linear-gradient(to top,
            #3A1404 0%,
            #6A3008 12%,
            #A05510 30%,
            #C4721A 50%,
            #D4821A 65%,
            #E09030 78%,
            #F0A828 87%,
            #F4B830 ${FOAM_FRAC * 100}%
          )`,
          cursor: locked ? "default" : "crosshair",
        }}
        onMouseUp={locked ? undefined : (e) => handleInteraction(e.clientX, e.clientY)}
        onTouchEnd={locked ? undefined : (e) => {
          const t = e.changedTouches[0];
          handleInteraction(t.clientX, t.clientY);
        }}
      >
        {/* ── Left glass wall shimmer ── */}
        <div className="absolute inset-y-0 left-0 w-8 z-10 pointer-events-none"
          style={{ background: "linear-gradient(to right, rgba(255,255,255,0.1), transparent)" }} />
        {/* ── Right glass wall shimmer ── */}
        <div className="absolute inset-y-0 right-0 w-8 z-10 pointer-events-none"
          style={{ background: "linear-gradient(to left, rgba(255,255,255,0.06), transparent)" }} />

        {/* ── Beer center light column ── */}
        <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-1/2 pointer-events-none"
          style={{ background: "radial-gradient(ellipse at center, rgba(255,210,80,0.12) 0%, transparent 70%)" }} />

        {/* ── Carbonation bubbles ── */}
        {BUBBLES.map((b, i) => (
          <div
            key={i}
            className="absolute bottom-8 rounded-full pointer-events-none z-10"
            style={{
              left: b.left,
              width: b.size,
              height: b.size,
              background: "rgba(255,220,100,0.4)",
              animation: `riseUp ${b.dur} ${b.delay} infinite ease-in`,
            }}
          />
        ))}

        {/* ── Foam head (SVG strip, full width) ── */}
        <div className="absolute top-0 left-0 right-0 z-20 pointer-events-none"
          style={{ height: `${FOAM_FRAC * 100}vh` }}>
          {/* Foam fill above the bumpy line */}
          <div className="absolute inset-0"
            style={{ background: "linear-gradient(to bottom, #FEFCF5 0%, #F8EDD8 60%, #E8D0A0 100%)" }} />
          {/* Bumpy bottom edge of foam */}
          <svg
            viewBox="0 0 100 30"
            preserveAspectRatio="none"
            className="absolute bottom-0 left-0 w-full"
            style={{ height: "36px", display: "block" }}
          >
            <defs>
              <linearGradient id="foamEdge" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#E8D0A0" />
                <stop offset="100%" stopColor="#C8902A" stopOpacity="0.3" />
              </linearGradient>
            </defs>
            <path
              d="M0,0 L0,14 C4,24 8,30 14,24 C18,18 23,14 30,20 C34,24 39,30 46,24 C50,18 56,14 62,22 C66,26 71,30 78,24 C83,18 88,14 94,20 L100,16 L100,0 Z"
              fill="url(#foamEdge)"
            />
            {/* Background-colored cutout to blend foam base into beer */}
            <path
              d="M0,14 C4,24 8,30 14,24 C18,18 23,14 30,20 C34,24 39,30 46,24 C50,18 56,14 62,22 C66,26 71,30 78,24 C83,18 88,14 94,20 L100,16 L100,30 L0,30 Z"
              fill="#F0A828"
              opacity="0.35"
            />
          </svg>
          {/* Foam surface gloss */}
          <div className="absolute top-1 left-1/4 right-1/4 h-6 rounded-full pointer-events-none"
            style={{ background: "radial-gradient(ellipse, rgba(255,255,255,0.35) 0%, transparent 70%)" }} />
          {/* A few large foam bubbles on surface */}
          {[
            { l: "15%", t: "30%", w: 28, h: 20 },
            { l: "38%", t: "22%", w: 36, h: 26 },
            { l: "62%", t: "26%", w: 30, h: 22 },
            { l: "80%", t: "34%", w: 22, h: 16 },
          ].map((b, i) => (
            <div key={i}
              className="absolute rounded-full pointer-events-none"
              style={{
                left: b.l, top: b.t, width: b.w, height: b.h,
                background: "radial-gradient(ellipse at 35% 30%, white 0%, rgba(248,240,220,0.6) 50%, transparent 80%)",
                border: "0.5px solid rgba(255,255,255,0.4)",
              }} />
          ))}
        </div>

        {/* ── Threshold zone lines ── */}
        {ZONE_LINES.map(({ label, offset, color, glow }) => {
          const abovePct = (FOAM_FRAC + (targetY - offset) * GAME_FRAC) * 100;
          const belowPct = (FOAM_FRAC + (targetY + offset) * GAME_FRAC) * 100;
          const showAbove = abovePct > FOAM_FRAC * 100 + 1;
          const showBelow = belowPct < BASE_FRAC * 100 - 1;

          return (
            <div key={label} className="pointer-events-none">
              {showAbove && (
                <div className="absolute left-0 right-0 z-30 flex items-center"
                  style={{ top: `${abovePct}%`, transform: "translateY(-50%)" }}>
                  <div className="flex-1" style={{
                    height: "2px",
                    marginLeft: "12px",
                    background: `repeating-linear-gradient(90deg, ${color} 0, ${color} 10px, transparent 10px, transparent 15px)`,
                    boxShadow: `0 0 6px ${glow}`,
                    opacity: 0.9,
                  }} />
                  <span style={{
                    color,
                    fontSize: "10px",
                    fontFamily: "var(--font-lora), Georgia, serif",
                    fontStyle: "italic",
                    paddingRight: "12px",
                    paddingLeft: "6px",
                    opacity: 0.95,
                    textShadow: `0 0 8px ${glow}`,
                    whiteSpace: "nowrap",
                  }}>
                    {label}
                  </span>
                </div>
              )}
              {showBelow && (
                <div className="absolute left-0 right-0 z-30 flex items-center"
                  style={{ top: `${belowPct}%`, transform: "translateY(-50%)" }}>
                  <div className="flex-1" style={{
                    height: "2px",
                    marginLeft: "12px",
                    background: `repeating-linear-gradient(90deg, ${color} 0, ${color} 10px, transparent 10px, transparent 15px)`,
                    boxShadow: `0 0 6px ${glow}`,
                    opacity: 0.9,
                  }} />
                  <span style={{
                    color,
                    fontSize: "10px",
                    fontFamily: "var(--font-lora), Georgia, serif",
                    fontStyle: "italic",
                    paddingRight: "12px",
                    paddingLeft: "6px",
                    opacity: 0.95,
                    textShadow: `0 0 8px ${glow}`,
                    whiteSpace: "nowrap",
                  }}>
                    {label}
                  </span>
                </div>
              )}
            </div>
          );
        })}

        {/* ── Target line + golf flag ── */}
        <div className="absolute left-0 right-0 z-30 flex items-center pointer-events-none"
          style={{ top: `${targetPct}%` }}>
          {/* Glow behind line */}
          <div className="absolute left-0 right-0"
            style={{
              height: "8px",
              marginTop: "-4px",
              background: "linear-gradient(to right, transparent, rgba(196,136,42,0.25), transparent)",
            }} />
          {/* Dashed target line */}
          <div className="flex-1"
            style={{
              height: "2px",
              marginLeft: "12px",
              marginRight: "8px",
              background: "repeating-linear-gradient(90deg, #C4882A 0, #C4882A 10px, transparent 10px, transparent 16px)",
              opacity: 0.95,
              boxShadow: "0 0 6px rgba(196,136,42,0.6)",
            }} />
          {/* Golf flag pin */}
          <div className="relative mr-3 flex-shrink-0">
            <div className="absolute right-0"
              style={{
                width: "2px",
                height: "38px",
                background: "#C4882A",
                borderRadius: "1px",
                bottom: "0",
                boxShadow: "0 0 4px rgba(196,136,42,0.5)",
              }} />
            <div className="absolute right-[2px]"
              style={{
                width: "0",
                height: "0",
                borderTop: "10px solid transparent",
                borderBottom: "10px solid transparent",
                borderLeft: "18px solid #C4882A",
                bottom: "18px",
                filter: "drop-shadow(0 0 3px rgba(196,136,42,0.4))",
              }} />
            <div style={{ width: "20px", height: "38px" }} />
          </div>
        </div>

        {/* ── Tap feedback dot ── */}
        {tapPct != null && (
          <div
            className="absolute left-1/2 z-40 pointer-events-none"
            style={{
              top: `${tapPct}%`,
              animation: "dotPop 0.3s ease forwards",
            }}
          >
            <div className="relative"
              style={{ transform: "translate(-50%, -50%)" }}>
              <div className="absolute rounded-full"
                style={{
                  width: "28px", height: "28px",
                  top: "-14px", left: "-14px",
                  border: "1.5px solid rgba(240,224,196,0.35)",
                  borderRadius: "50%",
                }} />
              <div className="rounded-full"
                style={{
                  width: "16px", height: "16px",
                  background: "#F0E0C4",
                  boxShadow: "0 0 12px rgba(240,224,196,0.8), 0 0 24px rgba(240,224,196,0.4)",
                  marginLeft: "-8px",
                  marginTop: "-8px",
                }} />
              <div className="absolute rounded-full"
                style={{
                  width: "6px", height: "6px",
                  background: "white",
                  top: "-3px", left: "-3px",
                }} />
            </div>
          </div>
        )}

        {/* ── Ripple ── */}
        {ripple && (
          <div
            className="absolute z-30 pointer-events-none rounded-full"
            style={{
              left: `${ripple.x}%`,
              top: `${ripple.y}%`,
              width: "60px",
              height: "60px",
              border: "1.5px solid rgba(196,136,42,0.7)",
              animation: "rippleOut 0.7s ease forwards",
            }}
          />
        )}

        {/* ── HUD: Hole + player indicator (top center) ── */}
        <div className="absolute top-0 left-0 right-0 z-40 flex justify-center pointer-events-none"
          style={{ paddingTop: `calc(${FOAM_FRAC * 100}vh + 12px)` }}>
          <div className="flex flex-col items-center gap-1.5"
            style={{
              background: "rgba(17,10,4,0.6)",
              backdropFilter: "blur(8px)",
              borderRadius: "12px",
              padding: "8px 20px 10px",
              border: "1px solid rgba(196,136,42,0.2)",
              minWidth: "120px",
            }}>
            {/* Hole number */}
            <p style={{
              fontFamily: "var(--font-playfair), Georgia, serif",
              fontSize: "11px",
              fontWeight: 700,
              color: "rgba(196,136,42,0.6)",
              letterSpacing: "0.25em",
              textTransform: "uppercase",
              lineHeight: 1,
            }}>
              Hole {ROMAN[holeIndex] ?? holeIndex + 1}
            </p>
            {/* Player name */}
            <p style={{
              fontFamily: "var(--font-playfair), Georgia, serif",
              fontSize: "18px",
              fontWeight: 900,
              color: "#E0A83A",
              lineHeight: 1.1,
              letterSpacing: "0.02em",
              textAlign: "center",
              maxWidth: "160px",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}>
              {playerName}
            </p>
            {/* Player dots */}
            {totalPlayers > 1 && (
              <div className="flex gap-1.5 mt-0.5">
                {Array.from({ length: totalPlayers }).map((_, i) => (
                  <div key={i} style={{
                    height: "3px",
                    borderRadius: "2px",
                    transition: "all 0.3s ease",
                    width: i === playerIndex ? "16px" : "5px",
                    background: i === playerIndex
                      ? "#E0A83A"
                      : "rgba(240,224,196,0.2)",
                  }} />
                ))}
              </div>
            )}
            {/* Hole progress dots */}
            <div className="flex gap-1.5">
              {Array.from({ length: totalHoles }).map((_, i) => (
                <div key={i} style={{
                  height: "2px",
                  borderRadius: "2px",
                  transition: "all 0.3s ease",
                  width: i === holeIndex ? "14px" : "4px",
                  background: i < holeIndex
                    ? "#C4882A"
                    : i === holeIndex
                    ? "rgba(196,136,42,0.5)"
                    : "rgba(240,224,196,0.12)",
                }} />
              ))}
            </div>
          </div>
        </div>

        {/* ── Scores peek button (bottom-right) ── */}
        <button
          onClick={onPeekLeaderboard}
          className="absolute z-40"
          style={{
            bottom: "calc(env(safe-area-inset-bottom, 0px) + 20px)",
            right: "16px",
            background: "rgba(17,10,4,0.55)",
            backdropFilter: "blur(8px)",
            border: "1px solid rgba(196,136,42,0.25)",
            borderRadius: "20px",
            padding: "6px 14px",
            color: "rgba(196,136,42,0.75)",
            fontFamily: "var(--font-lora), Georgia, serif",
            fontSize: "11px",
            letterSpacing: "0.08em",
          }}
        >
          Scores
        </button>

        {/* ── Instruction (bottom) ── */}
        {!locked && (
          <div className="absolute bottom-0 left-0 right-0 z-30 flex justify-center pb-8 pointer-events-none">
            <p style={{
              fontFamily: "var(--font-lora), Georgia, serif",
              fontStyle: "italic",
              fontSize: "13px",
              color: "rgba(240,224,196,0.45)",
              letterSpacing: "0.03em",
            }}>
              tap where your sip landed
            </p>
          </div>
        )}

        {/* ── Glass base (bottom rim) ── */}
        <div className="absolute bottom-0 left-0 right-0 z-10 pointer-events-none"
          style={{
            height: `${(1 - BASE_FRAC) * 100}vh`,
            background: "linear-gradient(to top, rgba(30,10,2,0.9), rgba(58,20,4,0.5))",
            borderTop: "1px solid rgba(240,224,196,0.15)",
          }} />
      </div>
    </>
  );
}
