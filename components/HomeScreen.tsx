"use client";

import { useState } from "react";

interface Props {
  onStart: (names: string[]) => void;
}

const COUNT_OPTIONS = [1, 2, 3, 4, 5, 6];

export default function HomeScreen({ onStart }: Props) {
  const [playerCount, setPlayerCount] = useState(2);
  const [names, setNames] = useState<string[]>(["", ""]);

  function handleCountChange(n: number) {
    setPlayerCount(n);
    setNames((prev) => {
      const next = Array(n).fill("");
      for (let i = 0; i < Math.min(prev.length, n); i++) next[i] = prev[i];
      return next;
    });
  }

  function handleName(i: number, val: string) {
    setNames((prev) => prev.map((v, idx) => (idx === i ? val : v)));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const filled = names.map((n) => n.trim()).filter(Boolean);
    if (filled.length === playerCount) onStart(filled);
  }

  const allFilled = names.every((n) => n.trim().length > 0);

  return (
    <div className="flex flex-col items-center justify-between h-full px-8 py-10">

      {/* Top ornament */}
      <div className="flex flex-col items-center gap-1 w-full" style={{ animation: "fadeUp 0.6s ease forwards" }}>
        <p className="text-[10px] tracking-[0.35em] uppercase font-body" style={{ color: "var(--gold)", opacity: 0.7 }}>
          Est. Tonight
        </p>
        <div className="ruling w-full text-xs" style={{ color: "var(--gold)", opacity: 0.4 }}>✦</div>
      </div>

      {/* Center: title */}
      <div className="flex flex-col items-center gap-4 w-full" style={{ animation: "fadeUp 0.7s ease 0.1s both" }}>
        <div className="text-6xl" style={{ filter: "drop-shadow(0 0 24px rgba(196,136,42,0.5))", animation: "subtlePulse 3s ease-in-out infinite" }}>
          ⛳
        </div>
        <div className="text-center">
          <p className="text-[10px] tracking-[0.45em] uppercase mb-1 font-body" style={{ color: "var(--gold)", opacity: 0.6 }}>
            The Game of
          </p>
          <h1 className="font-display font-black leading-none" style={{ fontSize: "clamp(3rem, 13vw, 4.5rem)", color: "var(--foam)", letterSpacing: "-0.01em", textShadow: "0 2px 40px rgba(196,136,42,0.25)" }}>
            Beer
          </h1>
          <h1 className="font-display font-black leading-none" style={{ fontSize: "clamp(3rem, 13vw, 4.5rem)", color: "var(--gold-bright)", letterSpacing: "-0.01em", textShadow: "0 2px 40px rgba(224,168,58,0.4)" }}>
            Golf
          </h1>
          <p className="text-xs font-body italic mt-2" style={{ color: "var(--foam)", opacity: 0.4 }}>
            drink to score · lowest wins
          </p>
        </div>
      </div>

      {/* Player setup */}
      <form onSubmit={handleSubmit} className="w-full max-w-xs flex flex-col gap-4" style={{ animation: "fadeUp 0.7s ease 0.2s both" }}>

        {/* Player count */}
        <div className="flex flex-col gap-2">
          <p className="text-[10px] tracking-[0.3em] uppercase font-body text-center" style={{ color: "var(--gold)", opacity: 0.6 }}>
            Players
          </p>
          <div className="flex gap-2 justify-center">
            {COUNT_OPTIONS.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => handleCountChange(n)}
                className="w-10 h-10 font-display font-bold text-sm transition-all duration-150 active:scale-95"
                style={{
                  borderRadius: "4px",
                  background: n === playerCount
                    ? "linear-gradient(135deg, var(--gold) 0%, var(--gold-bright) 100%)"
                    : "rgba(240,224,196,0.06)",
                  color: n === playerCount ? "var(--stout)" : "rgba(240,224,196,0.45)",
                  border: n === playerCount ? "none" : "1px solid rgba(196,136,42,0.2)",
                  boxShadow: n === playerCount ? "0 2px 12px rgba(196,136,42,0.3)" : "none",
                }}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        {/* Name inputs */}
        <div className="flex flex-col gap-2">
          {names.map((name, i) => (
            <input
              key={i}
              type="text"
              placeholder={`Player ${i + 1}`}
              value={name}
              onChange={(e) => handleName(i, e.target.value)}
              maxLength={20}
              autoFocus={i === 0}
              className="w-full px-4 py-3 font-body text-center outline-none transition-all duration-200"
              style={{
                fontSize: "16px",
                background: "rgba(240,224,196,0.06)",
                border: "1px solid rgba(196,136,42,0.3)",
                borderRadius: "4px",
                color: "var(--foam)",
                letterSpacing: "0.04em",
              }}
              onFocus={(e) => {
                e.target.style.borderColor = "rgba(196,136,42,0.8)";
                e.target.style.background = "rgba(240,224,196,0.09)";
              }}
              onBlur={(e) => {
                e.target.style.borderColor = "rgba(196,136,42,0.3)";
                e.target.style.background = "rgba(240,224,196,0.06)";
              }}
            />
          ))}
        </div>

        <button
          type="submit"
          disabled={!allFilled}
          className="w-full py-4 font-display font-bold text-sm tracking-widest uppercase transition-all duration-200 active:scale-95"
          style={{
            background: allFilled
              ? "linear-gradient(135deg, var(--gold) 0%, var(--gold-bright) 50%, var(--gold) 100%)"
              : "rgba(196,136,42,0.2)",
            color: allFilled ? "var(--stout)" : "rgba(196,136,42,0.4)",
            borderRadius: "4px",
            letterSpacing: "0.2em",
            boxShadow: allFilled ? "0 4px 24px rgba(196,136,42,0.3)" : "none",
          }}
        >
          Tee Off
        </button>
      </form>

    </div>
  );
}
