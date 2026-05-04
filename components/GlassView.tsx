"use client";

import { useRef, useState } from "react";
import { SCORE_TIERS } from "@/lib/constants";

interface Props {
  targetY: number;
  onTap: (normalizedY: number) => void;
  locked: boolean;
  tapY?: number | null;
}

// ─── ViewBox & Glass Geometry ──────────────────────────────────────────────
const VB_W = 260;
const VB_H = 560;

const RIM_Y         = 45;
const BULGE_Y       = 108;
const BELOW_BULGE_Y = 148;
const BASE_TOP_Y    = 490;
const BASE_BOT_Y    = 510;

const LIQUID_TOP = 55;
const LIQUID_BOT = BASE_TOP_Y - 4;
const LIQUID_H   = LIQUID_BOT - LIQUID_TOP; // 431

// Foam sits in the upper ~16% of the liquid column
const FOAM_BASE_Y = LIQUID_TOP + LIQUID_H * 0.16; // ~124

// Nonic pint profile — outer left x at any y
function outerLeftX(y: number): number {
  if (y <= RIM_Y) return 36;
  if (y <= BULGE_Y) {
    const t = (y - RIM_Y) / (BULGE_Y - RIM_Y);
    return 36 - 8 * Math.sin(t * Math.PI);
  }
  if (y <= BELOW_BULGE_Y) {
    const t = (y - BULGE_Y) / (BELOW_BULGE_Y - BULGE_Y);
    return 28 + 10 * t;
  }
  const t = (y - BELOW_BULGE_Y) / (BASE_TOP_Y - BELOW_BULGE_Y);
  return 38 + 38 * t;
}
function outerRightX(y: number): number { return VB_W - outerLeftX(y); }
function innerLeftX(y: number): number { return outerLeftX(y) + 7; }
function innerRightX(y: number): number { return VB_W - innerLeftX(y); }

// ─── Glass Paths ──────────────────────────────────────────────────────────
const OUTER_PATH = `
  M 36,${RIM_Y}
  C 36,75  28,92  28,${BULGE_Y}
  C 28,126 38,140 38,${BELOW_BULGE_Y}
  C 52,290 70,400 76,${BASE_TOP_Y}
  L 76,${BASE_BOT_Y}
  Q 130,520 184,${BASE_BOT_Y}
  L 184,${BASE_TOP_Y}
  C 190,400 208,290 222,${BELOW_BULGE_Y}
  C 222,140 232,126 232,${BULGE_Y}
  C 232,92  224,75  224,${RIM_Y}
  Z
`;

const INNER_CLIP_PATH = `
  M 43,${LIQUID_TOP}
  C 43,80  35,96  35,${BULGE_Y}
  C 35,124 45,138 45,${BELOW_BULGE_Y}
  C 59,292 77,402 84,${LIQUID_BOT}
  L 176,${LIQUID_BOT}
  C 183,402 201,292 215,${BELOW_BULGE_Y}
  C 215,138 225,124 225,${BULGE_Y}
  C 225,96  217,80  217,${LIQUID_TOP}
  Z
`;

// ─── Threshold zone config ─────────────────────────────────────────────────
const ZONE_LINES = [
  { label: "Eagle",  offset: 0.06, color: "#E0A83A", dash: "none",  opacity: 0.75 },
  { label: "Birdie", offset: 0.12, color: "#4A9A50", dash: "5 3",   opacity: 0.65 },
  { label: "Bogey",  offset: 0.18, color: "#C06820", dash: "4 4",   opacity: 0.6  },
];

// ─── Condensation drops ────────────────────────────────────────────────────
const CONDENSATION = [
  { cx: 22, cy: 180, rx: 2.4, ry: 3.4 },
  { cx: 18, cy: 248, rx: 2,   ry: 2.8 },
  { cx: 24, cy: 308, rx: 1.8, ry: 2.5 },
  { cx: 20, cy: 365, rx: 2.2, ry: 3 },
  { cx: 23, cy: 428, rx: 1.5, ry: 2.1 },
  { cx: 238, cy: 200, rx: 2,   ry: 3 },
  { cx: 242, cy: 270, rx: 1.8, ry: 2.5 },
  { cx: 237, cy: 340, rx: 2.2, ry: 3.1 },
  { cx: 240, cy: 410, rx: 1.5, ry: 2.2 },
];

export default function GlassView({ targetY, onTap, locked, tapY }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [ripple, setRipple] = useState<{ x: number; y: number } | null>(null);

  function handleInteraction(clientX: number, clientY: number) {
    if (locked || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const relY  = (clientY - rect.top)  / rect.height;
    const topFrac = LIQUID_TOP / VB_H;
    const botFrac = LIQUID_BOT / VB_H;
    const clamped = Math.max(topFrac, Math.min(botFrac, relY));
    const normalizedY = (clamped - topFrac) / (botFrac - topFrac);
    setRipple({ x: (clientX - rect.left) / rect.width * VB_W, y: relY * VB_H });
    setTimeout(() => setRipple(null), 700);
    onTap(normalizedY);
  }

  const tVbY   = LIQUID_TOP + targetY * LIQUID_H;
  const tapVbY = tapY != null ? LIQUID_TOP + tapY * LIQUID_H : null;

  // Golf pin position (right of glass)
  const pinBaseX = outerRightX(tVbY) + 10;
  const flagPts  = `${pinBaseX},${tVbY - 32} ${pinBaseX + 16},${tVbY - 24} ${pinBaseX},${tVbY - 16}`;

  return (
    <div className="relative flex justify-center w-full select-none">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        className="touch-none"
        style={{
          width: "210px",
          maxHeight: "62vh",
          cursor: locked ? "default" : "crosshair",
          overflow: "visible",
          filter: "drop-shadow(0 12px 40px rgba(0,0,0,0.7))",
        }}
        onMouseUp={locked ? undefined : (e) => handleInteraction(e.clientX, e.clientY)}
        onTouchEnd={locked ? undefined : (e) => {
          const t = e.changedTouches[0];
          handleInteraction(t.clientX, t.clientY);
        }}
      >
        <defs>
          {/* Beer */}
          <linearGradient id="beerV" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor="#F0A828" />
            <stop offset="25%"  stopColor="#D4821A" />
            <stop offset="70%"  stopColor="#A05510" />
            <stop offset="100%" stopColor="#6A3008" />
          </linearGradient>
          <linearGradient id="beerLight" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%"   stopColor="#F4C040" stopOpacity="0" />
            <stop offset="40%"  stopColor="#FFD860" stopOpacity="0.3" />
            <stop offset="50%"  stopColor="#FFE080" stopOpacity="0.38" />
            <stop offset="60%"  stopColor="#FFD860" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#F4C040" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="beerEdge" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%"   stopColor="#3A1804" stopOpacity="0.55" />
            <stop offset="14%"  stopColor="#3A1804" stopOpacity="0" />
            <stop offset="86%"  stopColor="#3A1804" stopOpacity="0" />
            <stop offset="100%" stopColor="#3A1804" stopOpacity="0.55" />
          </linearGradient>

          {/* Foam */}
          <linearGradient id="foamBody" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor="#FEFCF5" />
            <stop offset="55%"  stopColor="#F8EDD8" />
            <stop offset="100%" stopColor="#E8D0A0" />
          </linearGradient>
          <radialGradient id="foamHighlight" cx="45%" cy="30%" r="55%">
            <stop offset="0%"  stopColor="white" stopOpacity="0.7" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>
          {/* Large surface bubbles on foam */}
          <radialGradient id="bigBubble" cx="35%" cy="30%" r="65%">
            <stop offset="0%"   stopColor="white" stopOpacity="0.9" />
            <stop offset="50%"  stopColor="#F8F0E0" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#E8D8B0" stopOpacity="0.2" />
          </radialGradient>

          {/* Glass walls */}
          <linearGradient id="wallHL" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%"   stopColor="white" stopOpacity="0.2" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="wallHR" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%"   stopColor="white" stopOpacity="0" />
            <stop offset="100%" stopColor="white" stopOpacity="0.12" />
          </linearGradient>

          {/* Condensation */}
          <radialGradient id="dropGrad" cx="35%" cy="30%" r="70%">
            <stop offset="0%"   stopColor="rgba(255,255,255,0.7)" />
            <stop offset="100%" stopColor="rgba(180,210,240,0.12)" />
          </radialGradient>

          {/* Clips */}
          <clipPath id="innerClip"><path d={INNER_CLIP_PATH} /></clipPath>
          <clipPath id="outerClip"><path d={OUTER_PATH} /></clipPath>

          {/* Filters */}
          <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.5" result="blur"/>
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          <filter id="softGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="blur"/>
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          <filter id="dropBlur">
            <feGaussianBlur stdDeviation="0.4"/>
          </filter>
        </defs>

        {/* ── Base ── */}
        <path
          d={`M 76,${BASE_TOP_Y} L 76,${BASE_BOT_Y} Q 130,522 184,${BASE_BOT_Y} L 184,${BASE_TOP_Y} Q 130,${BASE_TOP_Y + 5} 76,${BASE_TOP_Y} Z`}
          fill="rgba(180,160,120,0.18)"
          stroke="rgba(240,224,196,0.22)"
          strokeWidth="1"
        />

        {/* ── Beer Fill ── */}
        <rect x="0" y={FOAM_BASE_Y} width={VB_W} height={LIQUID_BOT - FOAM_BASE_Y}
          fill="url(#beerV)" clipPath="url(#innerClip)" />
        <rect x="0" y={FOAM_BASE_Y} width={VB_W} height={LIQUID_BOT - FOAM_BASE_Y}
          fill="url(#beerLight)" clipPath="url(#innerClip)" />
        <rect x="0" y={FOAM_BASE_Y} width={VB_W} height={LIQUID_BOT - FOAM_BASE_Y}
          fill="url(#beerEdge)" clipPath="url(#innerClip)" />

        {/* Beer meniscus at foam/beer interface */}
        <ellipse cx="130" cy={FOAM_BASE_Y} rx="74" ry="5"
          fill="#F4B030" opacity="0.5" clipPath="url(#innerClip)" />

        {/* Carbonation trails */}
        {[
          { x: 95,  ys: [460, 390, 320, 250, 195] },
          { x: 115, ys: [440, 365, 290, 220] },
          { x: 140, ys: [470, 400, 330, 260, 200] },
          { x: 162, ys: [420, 348, 278] },
          { x: 78,  ys: [450, 372, 300] },
        ].map((trail, ti) =>
          trail.ys.map((y, bi) => (
            <circle key={`b-${ti}-${bi}`}
              cx={trail.x} cy={y} r={1.1 + bi * 0.25}
              fill="rgba(255,215,90,0.32)" clipPath="url(#innerClip)" />
          ))
        )}

        {/* ════════════════════════════════════
            THRESHOLD ZONE LINES (above & below target)
            ════════════════════════════════════ */}
        {ZONE_LINES.map(({ label, offset, color, dash, opacity }) => {
          const delta = offset * LIQUID_H;
          const yAbove = tVbY - delta;
          const yBelow = tVbY + delta;
          const showAbove = yAbove >= LIQUID_TOP + 10;
          const showBelow = yBelow <= LIQUID_BOT - 10;
          const labelX = innerRightX(tVbY) + 6;

          return (
            <g key={label}>
              {/* Lines inside glass */}
              {showAbove && (
                <line
                  x1={innerLeftX(yAbove) + 2} y1={yAbove}
                  x2={innerRightX(yAbove) - 2} y2={yAbove}
                  stroke={color}
                  strokeWidth="1"
                  strokeDasharray={dash === "none" ? undefined : dash}
                  strokeLinecap="round"
                  opacity={opacity}
                  clipPath="url(#innerClip)"
                />
              )}
              {showBelow && (
                <line
                  x1={innerLeftX(yBelow) + 2} y1={yBelow}
                  x2={innerRightX(yBelow) - 2} y2={yBelow}
                  stroke={color}
                  strokeWidth="1"
                  strokeDasharray={dash === "none" ? undefined : dash}
                  strokeLinecap="round"
                  opacity={opacity}
                  clipPath="url(#innerClip)"
                />
              )}
              {/* Label to the left of glass — stacked by zone */}
              {(showAbove || showBelow) && (
                <text
                  x={outerLeftX(tVbY) - 4}
                  y={showAbove ? yAbove + 3 : yBelow + 3}
                  textAnchor="end"
                  fontSize="7.5"
                  fontFamily="Lora, Georgia, serif"
                  fontStyle="italic"
                  fill={color}
                  opacity={opacity + 0.1}
                >
                  {label.toLowerCase()}
                </text>
              )}
            </g>
          );
        })}

        {/* ════════════════════════════════════
            FOAM HEAD — organic bumpy top path
            ════════════════════════════════════ */}

        {/* Foam shadow/base — beer-foam interface */}
        <ellipse cx="130" cy={FOAM_BASE_Y - 6} rx="72" ry="8"
          fill="#C8902A" opacity="0.28" clipPath="url(#innerClip)" />

        {/* Main foam body — filled organic shape */}
        <path
          d={`
            M 43,${FOAM_BASE_Y}
            C 43,${FOAM_BASE_Y - 8}  48,${FOAM_BASE_Y - 14} 55,${FOAM_BASE_Y - 11}
            C 60,${FOAM_BASE_Y - 22} 68,${FOAM_BASE_Y - 34} 78,${FOAM_BASE_Y - 28}
            C 84,${FOAM_BASE_Y - 42} 94,${FOAM_BASE_Y - 52} 106,${FOAM_BASE_Y - 46}
            C 113,${FOAM_BASE_Y - 58} 122,${FOAM_BASE_Y - 64} 132,${FOAM_BASE_Y - 60}
            C 140,${FOAM_BASE_Y - 68} 150,${FOAM_BASE_Y - 60} 157,${FOAM_BASE_Y - 54}
            C 163,${FOAM_BASE_Y - 62} 171,${FOAM_BASE_Y - 56} 178,${FOAM_BASE_Y - 48}
            C 185,${FOAM_BASE_Y - 52} 193,${FOAM_BASE_Y - 44} 200,${FOAM_BASE_Y - 36}
            C 207,${FOAM_BASE_Y - 28} 214,${FOAM_BASE_Y - 20} 217,${FOAM_BASE_Y - 12}
            L 217,${FOAM_BASE_Y}
            Q 130,${FOAM_BASE_Y + 6} 43,${FOAM_BASE_Y}
            Z
          `}
          fill="url(#foamBody)"
          clipPath="url(#innerClip)"
        />

        {/* Foam highlight — bright area catches light from left-center */}
        <path
          d={`
            M 90,${FOAM_BASE_Y - 28}
            C 98,${FOAM_BASE_Y - 50} 112,${FOAM_BASE_Y - 62} 132,${FOAM_BASE_Y - 60}
            C 140,${FOAM_BASE_Y - 66} 148,${FOAM_BASE_Y - 58} 155,${FOAM_BASE_Y - 52}
            L 155,${FOAM_BASE_Y - 38}
            Q 122,${FOAM_BASE_Y - 36} 90,${FOAM_BASE_Y - 28}
            Z
          `}
          fill="url(#foamHighlight)"
          clipPath="url(#innerClip)"
        />

        {/* A few large individual surface bubbles — gives foam a "wet" quality */}
        {[
          { cx: 88,  cy: FOAM_BASE_Y - 42, r: 7 },
          { cx: 115, cy: FOAM_BASE_Y - 57, r: 8 },
          { cx: 143, cy: FOAM_BASE_Y - 56, r: 6.5 },
          { cx: 170, cy: FOAM_BASE_Y - 44, r: 5.5 },
          { cx: 62,  cy: FOAM_BASE_Y - 24, r: 5 },
          { cx: 198, cy: FOAM_BASE_Y - 28, r: 4.5 },
        ].map((b, i) => (
          <g key={i} clipPath="url(#innerClip)">
            <circle cx={b.cx} cy={b.cy} r={b.r}
              fill="url(#bigBubble)"
              stroke="rgba(255,255,255,0.3)"
              strokeWidth="0.6"
            />
            {/* Bubble specular highlight */}
            <circle cx={b.cx - b.r * 0.3} cy={b.cy - b.r * 0.35}
              r={b.r * 0.28}
              fill="white" opacity="0.7"
            />
          </g>
        ))}

        {/* Foam lace — thin creamy streaks on left glass wall */}
        {[FOAM_BASE_Y + 20, FOAM_BASE_Y + 48, FOAM_BASE_Y + 82].map((y, i) => (
          <path key={i}
            d={`M ${innerLeftX(y)},${y} Q ${innerLeftX(y) + 10},${y - 3} ${innerLeftX(y) + 18},${y}`}
            fill="none"
            stroke="rgba(248,240,218,0.35)"
            strokeWidth="1.5"
            strokeLinecap="round"
            clipPath="url(#innerClip)"
          />
        ))}

        {/* ── Glass Walls ── */}
        <path d={OUTER_PATH} fill="rgba(200,180,140,0.04)" />
        <path d={OUTER_PATH} fill="url(#wallHL)" />
        <path d={OUTER_PATH} fill="url(#wallHR)" />
        {/* Left narrow shine */}
        <path
          d={`M 37,${RIM_Y} C 37,75 29,92 29,${BULGE_Y} C 29,126 39,140 39,${BELOW_BULGE_Y}
              C 53,290 71,400 77,${BASE_TOP_Y} L 82,${BASE_TOP_Y}
              C 76,400 58,290 44,${BELOW_BULGE_Y} C 44,140 34,126 34,${BULGE_Y}
              C 34,92 40,75 40,${RIM_Y} Z`}
          fill="white" opacity="0.08"
        />
        <path d={OUTER_PATH} fill="none"
          stroke="rgba(240,224,196,0.5)" strokeWidth="1.5" strokeLinejoin="round" />
        {/* Rim highlight arc */}
        <path
          d={`M ${outerLeftX(RIM_Y)},${RIM_Y} Q 130,${RIM_Y - 5} ${outerRightX(RIM_Y)},${RIM_Y}`}
          fill="none" stroke="rgba(255,255,255,0.32)" strokeWidth="2" strokeLinecap="round" />

        {/* ── Condensation Drops ── */}
        {CONDENSATION.map((d, i) => (
          <g key={i} filter="url(#dropBlur)">
            <ellipse cx={d.cx} cy={d.cy} rx={d.rx} ry={d.ry}
              fill="url(#dropGrad)" stroke="rgba(255,255,255,0.28)" strokeWidth="0.4" />
            <ellipse cx={d.cx - d.rx * 0.3} cy={d.cy - d.ry * 0.3}
              rx={d.rx * 0.35} ry={d.ry * 0.3} fill="white" opacity="0.5" />
          </g>
        ))}

        {/* ── Target Line + Golf Flag ── */}
        <g filter="url(#glow)">
          <line
            x1={innerLeftX(tVbY) + 2} y1={tVbY}
            x2={innerRightX(tVbY) - 2} y2={tVbY}
            stroke="#C4882A" strokeWidth="2"
            strokeDasharray="6 3.5" strokeLinecap="round" opacity="0.92"
          />
        </g>
        {/* Golf pin */}
        <line x1={pinBaseX} y1={tVbY} x2={pinBaseX} y2={tVbY - 32}
          stroke="#C4882A" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx={pinBaseX} cy={tVbY} r="2.5" fill="#C4882A" />
        <polygon points={flagPts} fill="#C4882A" opacity="0.95" />
        <polygon points={flagPts} fill="white" opacity="0.14" />

        {/* ── Tap Dot ── */}
        {tapVbY != null && (
          <g filter="url(#softGlow)">
            <circle cx="130" cy={tapVbY} r="7" fill="#F0E0C4" opacity="0.95" />
            <circle cx="130" cy={tapVbY} r="12" fill="none"
              stroke="#F0E0C4" strokeWidth="1" opacity="0.3" />
            <circle cx="130" cy={tapVbY} r="2.5" fill="white" />
          </g>
        )}

        {/* ── Ripple ── */}
        {ripple && (
          <>
            <circle cx={ripple.x} cy={ripple.y} r="14" fill="none"
              stroke="#C4882A" strokeWidth="1.5" opacity="0.6" />
            <circle cx={ripple.x} cy={ripple.y} r="25" fill="none"
              stroke="#C4882A" strokeWidth="0.8" opacity="0.28" />
          </>
        )}
      </svg>
    </div>
  );
}
