"use client";

import { useState, useCallback } from "react";
import HomeScreen from "@/components/HomeScreen";
import FullScreenGlass from "@/components/FullScreenGlass";
import ScoreReveal from "@/components/ScoreReveal";
import Leaderboard from "@/components/Leaderboard";
import WinnerScreen from "@/components/WinnerScreen";
import LeaderboardModal from "@/components/LeaderboardModal";
import { HOLES, ScoreTier } from "@/lib/constants";
import { calcOffset, getTier } from "@/lib/scoring";
import { savePlayer, clearSession, PlayerResult } from "@/lib/storage";

type Screen = "home" | "playing" | "reveal" | "winner" | "leaderboard";

export default function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [showLeaderboardModal, setShowLeaderboardModal] = useState(false);

  // Player setup
  const [playerNames, setPlayerNames] = useState<string[]>([]);

  // Turn tracking
  const [holeIndex, setHoleIndex] = useState(0);
  const [playerIndex, setPlayerIndex] = useState(0);

  // Per-player per-hole scores: scores[playerIdx][holeIdx] = delta
  const [scores, setScores] = useState<number[][]>([]);

  const [lastTier, setLastTier] = useState<ScoreTier | null>(null);
  const [tapY, setTapY] = useState<number | null>(null);
  const [finalPlayers, setFinalPlayers] = useState<PlayerResult[]>([]);

  const currentHole = HOLES[holeIndex];
  const currentPlayer = playerNames[playerIndex] ?? "";
  const nextPlayerIndex = playerIndex + 1;
  const nextPlayerName = nextPlayerIndex < playerNames.length ? playerNames[nextPlayerIndex] : null;
  const isLastPlayerThisHole = playerIndex >= playerNames.length - 1;
  const isLastHole = holeIndex >= HOLES.length - 1;
  const isGameOver = isLastPlayerThisHole && isLastHole;

  // Build partial standings from current scores (for in-game peek)
  const partialPlayers: PlayerResult[] = playerNames.map((name, i) => ({
    name,
    scores: scores[i] ?? [],
    total: (scores[i] ?? []).reduce((s, d) => s + d, 0),
  }));

  function startGame(names: string[]) {
    setPlayerNames(names);
    setScores(names.map(() => []));
    setHoleIndex(0);
    setPlayerIndex(0);
    setTapY(null);
    setScreen("playing");
  }

  const handleTap = useCallback(
    (normalizedY: number) => {
      if (!currentHole) return;
      const offset = calcOffset(normalizedY, currentHole.targetY);
      const tier = getTier(offset);
      setTapY(normalizedY);
      setLastTier(tier);
      setTimeout(() => {
        setScreen("reveal");
      }, 1200);
    },
    [currentHole]
  );

  function handleNext() {
    if (!lastTier) return;

    const updatedScores = scores.map((playerScores, i) =>
      i === playerIndex ? [...playerScores, lastTier.delta] : playerScores
    );
    setScores(updatedScores);

    if (!isLastPlayerThisHole) {
      setPlayerIndex((i) => i + 1);
      setTapY(null);
      setScreen("playing");
    } else if (!isLastHole) {
      setHoleIndex((i) => i + 1);
      setPlayerIndex(0);
      setTapY(null);
      setScreen("playing");
    } else {
      const results: PlayerResult[] = playerNames.map((name, i) => {
        const playerScores = updatedScores[i];
        const total = playerScores.reduce((sum, d) => sum + d, 0);
        return { name, scores: playerScores, total };
      });
      results.forEach(savePlayer);
      setFinalPlayers(results);
      setScreen("winner");
    }
  }

  function handleNewGame() {
    setScreen("home");
  }

  function handleClear() {
    clearSession();
    setFinalPlayers([]);
  }

  return (
    <main className="h-[100dvh] w-screen overflow-hidden">
      {screen === "home" && (
        <div className="max-w-sm mx-auto h-full bg-stout flex flex-col">
          <HomeScreen onStart={startGame} />
        </div>
      )}

      {screen === "playing" && currentHole && (
        <FullScreenGlass
          targetY={currentHole.targetY}
          onTap={handleTap}
          locked={tapY !== null}
          tapY={tapY}
          holeIndex={holeIndex}
          totalHoles={HOLES.length}
          playerName={currentPlayer}
          playerIndex={playerIndex}
          totalPlayers={playerNames.length}
          onPeekLeaderboard={() => setShowLeaderboardModal(true)}
        />
      )}

      {screen === "reveal" && lastTier && (
        <div className="max-w-sm mx-auto h-full bg-stout flex flex-col">
          <ScoreReveal
            tier={lastTier}
            holeNumber={holeIndex + 1}
            totalHoles={HOLES.length}
            playerName={currentPlayer}
            nextPlayerName={isGameOver ? null : (nextPlayerName ?? null)}
            onNext={handleNext}
            onPeekLeaderboard={() => setShowLeaderboardModal(true)}
          />
        </div>
      )}

      {screen === "winner" && (
        <div className="max-w-sm mx-auto h-full bg-stout flex flex-col">
          <WinnerScreen
            players={finalPlayers}
            onSeeScorecard={() => setScreen("leaderboard")}
          />
        </div>
      )}

      {screen === "leaderboard" && (
        <div className="max-w-sm mx-auto h-full bg-stout flex flex-col overflow-hidden">
          <Leaderboard
            players={finalPlayers}
            onNewPlayer={handleNewGame}
            onClear={handleClear}
          />
        </div>
      )}

      {/* In-game leaderboard modal — available from playing + reveal screens */}
      {showLeaderboardModal && (
        <LeaderboardModal
          players={partialPlayers}
          currentHole={holeIndex}
          currentPlayerIndex={playerIndex}
          onClose={() => setShowLeaderboardModal(false)}
        />
      )}
    </main>
  );
}
