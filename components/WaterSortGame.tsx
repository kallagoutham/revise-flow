"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  canPour, pourLiquid, isSolved, createInitialGameState, COLORS, type ColorKey,
} from "@/lib/waterSort";
import type { GameState, Tube } from "@/lib/types";
import {
  loadGameProgress, saveGameProgress, clearGameProgress,
  loadCredits, spendCredit,
} from "@/lib/store";

const MAX_LEVEL = 3;

export function WaterSortGame() {
  const [credits, setCredits] = useState(() => loadCredits());
  // null = not yet decided whether to spend a credit (gate screen)
  const [gameStarted, setGameStarted] = useState(false);
  const [game, setGame] = useState<GameState | null>(null);

  // On mount: restore saved game if it exists, otherwise show gate
  useEffect(() => {
    const saved = loadGameProgress();
    if (saved) {
      setGame({
        tubes: saved.tubes,
        selected: null,
        moves: saved.moves,
        solved: isSolved(saved.tubes as Tube[]),
        level: saved.level,
      });
      setGameStarted(true);
    }
    setCredits(loadCredits());
  }, []);

  // Persist game state whenever it changes
  useEffect(() => {
    if (!game || !gameStarted) return;
    if (game.solved) {
      clearGameProgress();
    } else {
      saveGameProgress({ level: game.level, tubes: game.tubes, moves: game.moves, savedAt: Date.now() });
    }
  }, [game, gameStarted]);

  const startGame = useCallback((level: number) => {
    const ok = spendCredit();
    if (!ok) return;
    const fresh = createInitialGameState(level);
    setGame(fresh);
    setGameStarted(true);
    setCredits(loadCredits());
  }, []);

  const resumeGame = useCallback(() => {
    // Already loaded from localStorage — just mark as started
    setGameStarted(true);
  }, []);

  const selectTube = useCallback((tubeId: number) => {
    if (!game || game.solved) return;
    setGame((prev) => {
      if (!prev) return prev;
      if (prev.selected === null) {
        if (prev.tubes[tubeId].layers.length === 0) return prev;
        return { ...prev, selected: tubeId };
      }
      if (prev.selected === tubeId) return { ...prev, selected: null };

      const from = prev.tubes[prev.selected];
      const to = prev.tubes[tubeId];
      if (!canPour(from, to)) {
        if (prev.tubes[tubeId].layers.length > 0) return { ...prev, selected: tubeId };
        return { ...prev, selected: null };
      }
      const newTubes = pourLiquid(prev.tubes, prev.selected, tubeId);
      return { ...prev, tubes: newTubes, selected: null, moves: prev.moves + 1, solved: isSolved(newTubes) };
    });
  }, [game]);

  const restart = () => {
    if (!game) return;
    clearGameProgress();
    setGame(createInitialGameState(game.level));
  };

  const addExtraTube = () => {
    if (!game) return;
    setGame((prev) => prev ? { ...prev, tubes: [...prev.tubes, { id: prev.tubes.length, layers: [] }] } : prev);
  };

  const nextLevel = () => {
    if (!game) return;
    const next = Math.min(game.level + 1, MAX_LEVEL);
    clearGameProgress();
    // Next level costs a credit too
    const ok = spendCredit();
    if (!ok) {
      setCredits(loadCredits());
      setGame({ ...createInitialGameState(next) });
      setGameStarted(false);
      return;
    }
    setGame(createInitialGameState(next));
    setCredits(loadCredits());
  };

  // ── Credit gate ──────────────────────────────────────────────────────────────
  if (!gameStarted) {
    const hasSaved = game !== null; // restored from localStorage
    return (
      <CreditGate
        credits={credits.balance}
        hasSavedGame={hasSaved}
        savedLevel={game?.level}
        onResume={resumeGame}
        onStart={startGame}
      />
    );
  }

  if (!game) return null;

  return (
    <div className="flex flex-col items-center gap-6 pt-2">
      <div className="text-center">
        <p className="text-[#2a9d8f] text-xs font-bold tracking-widest uppercase mb-1">Memory Challenge</p>
        <h2 className="text-3xl font-bold text-[#0f3460]">Level {game.level}</h2>
        <p className="text-[#0f3460]/40 text-sm mt-1">Moves: {game.moves}</p>
      </div>

      <Link
        href="/upload"
        className="flex items-center gap-2 px-5 py-2.5 bg-[#0f3460] rounded-2xl text-white text-sm font-semibold shadow hover:bg-[#16213e] transition-colors"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
          />
        </svg>
        Back to Study
      </Link>

      {game.solved && (
        <div className="w-full bg-gradient-to-r from-[#2a9d8f] to-[#10b981] rounded-2xl p-5 text-center text-white shadow-lg animate-slide-up">
          <div className="text-3xl mb-2">🎉</div>
          <p className="font-bold text-lg">Level Solved!</p>
          <p className="text-white/80 text-sm mb-4">Completed in {game.moves} moves</p>
          {game.level < MAX_LEVEL ? (
            <button onClick={nextLevel} className="px-6 py-2 bg-white text-[#2a9d8f] font-semibold rounded-xl hover:bg-white/90 transition-colors">
              Next Level →
            </button>
          ) : (
            <button onClick={restart} className="px-6 py-2 bg-white text-[#2a9d8f] font-semibold rounded-xl hover:bg-white/90 transition-colors">
              Play Again
            </button>
          )}
        </div>
      )}

      <div className="w-full">
        <TubesGrid tubes={game.tubes} selected={game.selected} onSelect={selectTube} />
      </div>

      <div className="flex flex-col gap-3 w-full max-w-xs">
        <button onClick={restart} className="flex items-center justify-center gap-2 py-3.5 bg-white border border-[#2a9d8f]/20 rounded-2xl text-[#0f3460] font-medium text-sm shadow-sm hover:bg-[#2a9d8f]/5 transition-colors">
          <svg className="w-4 h-4 text-[#2a9d8f]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Restart Level
        </button>
        <button onClick={addExtraTube} className="flex items-center justify-center gap-2 py-3.5 bg-white border border-[#2a9d8f]/20 rounded-2xl text-[#0f3460] font-medium text-sm shadow-sm hover:bg-[#2a9d8f]/5 transition-colors">
          <svg className="w-4 h-4 text-[#2a9d8f]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Extra Tube
        </button>
        <button
          onClick={() => { clearGameProgress(); setGameStarted(false); setGame(null); setCredits(loadCredits()); }}
          className="flex items-center justify-center gap-2 py-3.5 bg-white border border-[#2a9d8f]/20 rounded-2xl text-[#0f3460] font-medium text-sm shadow-sm hover:bg-[#2a9d8f]/5 transition-colors"
        >
          <svg className="w-4 h-4 text-[#2a9d8f]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
          </svg>
          Change Level
        </button>
      </div>
    </div>
  );
}

// ── Credit gate screen ────────────────────────────────────────────────────────

function CreditGate({
  credits, hasSavedGame, savedLevel, onResume, onStart,
}: {
  credits: number;
  hasSavedGame: boolean;
  savedLevel?: number;
  onResume: () => void;
  onStart: (level: number) => void;
}) {
  const [selectedLevel, setSelectedLevel] = useState(savedLevel ?? 1);

  return (
    <div className="flex flex-col items-center gap-6 pt-4 w-full">
      <div className="text-center">
        <div className="text-4xl mb-3">🎮</div>
        <h2 className="text-2xl font-bold text-[#0f3460]">Water Sort</h2>
        <p className="text-[#0f3460]/50 text-sm mt-1">Sort the colours to solve each level</p>
      </div>

      {/* Credit balance */}
      <div className="w-full max-w-xs bg-white rounded-2xl border border-[#2a9d8f]/20 shadow-sm p-5 text-center">
        <div className="text-4xl font-bold text-[#2a9d8f]">{credits}</div>
        <div className="text-[#0f3460]/50 text-sm mt-1">
          Game credit{credits !== 1 ? "s" : ""} available
        </div>
        <p className="text-[#0f3460]/40 text-xs mt-3 leading-relaxed">
          Answer 3 questions correctly in study mode to earn 1 credit.
          Each level attempt costs 1 credit.
        </p>
      </div>

      {/* Resume saved game */}
      {hasSavedGame && (
        <button
          onClick={onResume}
          className="w-full max-w-xs py-4 bg-gradient-to-r from-[#2a9d8f] to-[#3b82f6] rounded-2xl text-white font-semibold shadow-lg hover:scale-[1.02] transition-all"
        >
          Resume Level {savedLevel} →
        </button>
      )}

      {/* Start new level */}
      {credits > 0 ? (
        <div className="w-full max-w-xs flex flex-col gap-3">
          <p className="text-[#0f3460]/60 text-xs text-center font-medium">Start a new level (costs 1 credit)</p>
          <div className="flex gap-2 justify-center">
            {[1, 2, 3].map((lvl) => (
              <button
                key={lvl}
                onClick={() => setSelectedLevel(lvl)}
                className={`w-14 h-14 rounded-2xl font-bold text-lg border-2 transition-all ${
                  selectedLevel === lvl
                    ? "bg-[#0f3460] border-[#0f3460] text-white"
                    : "bg-white border-[#2a9d8f]/20 text-[#0f3460]"
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
          <button
            onClick={() => onStart(selectedLevel)}
            className="w-full py-4 bg-[#0f3460] rounded-2xl text-white font-semibold shadow hover:bg-[#16213e] transition-colors"
          >
            Play Level {selectedLevel} (–1 credit)
          </button>
        </div>
      ) : (
        <div className="w-full max-w-xs text-center">
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 mb-4">
            <div className="text-2xl mb-2">📚</div>
            <p className="text-amber-800 font-semibold text-sm">No credits left</p>
            <p className="text-amber-600 text-xs mt-1">Answer 3 more questions correctly to earn a credit</p>
          </div>
          <Link
            href="/upload"
            className="block w-full py-4 bg-gradient-to-r from-[#2a9d8f] to-[#3b82f6] rounded-2xl text-white font-semibold shadow-lg text-center"
          >
            Go Study to Earn Credits
          </Link>
        </div>
      )}
    </div>
  );
}

// ── Tube rendering ────────────────────────────────────────────────────────────

function TubesGrid({ tubes, selected, onSelect }: { tubes: Tube[]; selected: number | null; onSelect: (id: number) => void }) {
  const rows: Tube[][] = [];
  for (let i = 0; i < tubes.length; i += 4) rows.push(tubes.slice(i, i + 4));
  return (
    <div className="flex flex-col gap-6 items-center">
      {rows.map((row, rowIdx) => (
        <div key={rowIdx} className="flex gap-4 justify-center">
          {row.map((tube) => (
            <TubeView key={tube.id} tube={tube} isSelected={selected === tube.id} onClick={() => onSelect(tube.id)} />
          ))}
        </div>
      ))}
    </div>
  );
}

function TubeView({ tube, isSelected, onClick }: { tube: Tube; isSelected: boolean; onClick: () => void }) {
  const TUBE_HEIGHT = 140;
  const LAYER_HEIGHT = TUBE_HEIGHT / 4;
  return (
    <div className="flex flex-col items-center gap-1">
      {isSelected && <span className="text-[10px] font-bold text-[#2a9d8f] tracking-widest uppercase">Selected</span>}
      <button
        onClick={onClick}
        className={`relative flex flex-col-reverse items-center transition-all duration-200 ${isSelected ? "-translate-y-3 drop-shadow-lg" : "hover:-translate-y-1"}`}
        style={{ width: 52 }}
      >
        <div
          className={`relative rounded-b-full overflow-hidden border-2 transition-colors duration-200 ${isSelected ? "border-[#2a9d8f] shadow-lg shadow-[#2a9d8f]/30" : "border-[#0f3460]/20"}`}
          style={{ width: 48, height: TUBE_HEIGHT, backgroundColor: "rgba(255,255,255,0.6)", backdropFilter: "blur(4px)" }}
        >
          {tube.layers.map((color, i) => (
            <div
              key={i}
              className="absolute left-0 right-0 transition-all duration-300"
              style={{ bottom: i * LAYER_HEIGHT, height: LAYER_HEIGHT, backgroundColor: COLORS[color as ColorKey], opacity: 0.9 }}
            />
          ))}
        </div>
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-1 rounded-full" style={{ backgroundColor: "rgba(255,255,255,0.5)" }} />
      </button>
    </div>
  );
}
