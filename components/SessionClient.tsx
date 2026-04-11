"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Flashcard } from "@/lib/types";
import { FlashCard } from "./FlashCard";
import { TopBar } from "./TopBar";
import { BottomNav } from "./BottomNav";

const SESSION_DURATION = 10 * 60; // 10 minutes in seconds
const REQUEUE_AFTER = 3; // re-insert wrong cards after this many cards

type CardResult = { cardId: string; correct: boolean };

type Props = {
  sessionId: string;
  title: string;
  flashcards: Flashcard[];
};

export function SessionClient({ title, flashcards }: Props) {
  const router = useRouter();

  // Build queue: we'll track indices into a mutable queue array
  const [queue, setQueue] = useState<Flashcard[]>(() => [...flashcards]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [results, setResults] = useState<CardResult[]>([]);
  const [isFlipped, setIsFlipped] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [timeLeft, setTimeLeft] = useState(SESSION_DURATION);
  const [finished, setFinished] = useState(false);
  const [exitingDirection, setExitingDirection] = useState<"left" | "right" | null>(null);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Countdown timer
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current!);
          setFinished(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current!);
  }, []);

  const currentCard = queue[currentIndex];

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60)
      .toString()
      .padStart(2, "0");
    const s = (secs % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const correctCount = results.filter((r) => r.correct).length;
  const totalAnswered = results.length;
  const score = totalAnswered > 0 ? Math.round((correctCount / totalAnswered) * 100) : 0;
  const streak = results.length > 0
    ? (() => {
        let s = 0;
        for (let i = results.length - 1; i >= 0; i--) {
          if (results[i].correct) s++;
          else break;
        }
        return s;
      })()
    : 0;

  const advance = useCallback(
    (correct: boolean) => {
      if (!currentCard || !revealed) return;

      setResults((prev) => [...prev, { cardId: currentCard.id, correct }]);
      setExitingDirection(correct ? "right" : "left");

      setTimeout(() => {
        setQueue((prev) => {
          const next = [...prev];
          if (!correct) {
            // Re-insert wrong card REQUEUE_AFTER positions ahead
            const insertAt = Math.min(currentIndex + REQUEUE_AFTER, next.length);
            next.splice(insertAt, 0, currentCard);
          }
          return next;
        });

        const nextIndex = currentIndex + 1;
        if (nextIndex >= queue.length && correct) {
          // Check if queue is exhausted (no more pending wrong cards)
          const remaining = queue.length - 1;
          if (remaining <= currentIndex) {
            setFinished(true);
            clearInterval(timerRef.current!);
            return;
          }
        }

        setCurrentIndex((i) => i + 1);
        setIsFlipped(false);
        setRevealed(false);
        setExitingDirection(null);
      }, 350);
    },
    [currentCard, currentIndex, queue.length, revealed]
  );

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === " " || e.key === "Enter") {
        if (!revealed) {
          setIsFlipped(true);
          setRevealed(true);
        }
      }
      if (revealed) {
        if (e.key === "ArrowRight" || e.key === "1") advance(true);
        if (e.key === "ArrowLeft" || e.key === "2") advance(false);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [revealed, advance]);

  if (finished || !currentCard) {
    return <ResultsScreen score={score} correct={correctCount} total={totalAnswered} onRestart={() => router.push("/upload")} />;
  }

  const progress = Math.min((currentIndex / Math.max(queue.length, 1)) * 100, 100);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#e8f4f8] to-[#dbeafe] pb-24 flex flex-col">
      <TopBar score={correctCount * 180} streak={streak} />

      {/* Subject label + timer */}
      <div className="px-5 pt-2 pb-1 text-center">
        <span className="text-[#2a9d8f] text-xs font-bold tracking-widest uppercase">
          {title}
        </span>
      </div>

      {/* Progress bar */}
      <div className="mx-5 h-1 bg-[#2a9d8f]/10 rounded-full overflow-hidden mb-6">
        <div
          className="h-full bg-gradient-to-r from-[#2a9d8f] to-[#3b82f6] rounded-full transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Timer */}
      <div className="text-center mb-4">
        <span
          className={`text-2xl font-bold tabular-nums ${
            timeLeft < 60 ? "text-red-500" : "text-[#0f3460]"
          }`}
        >
          {formatTime(timeLeft)}
        </span>
      </div>

      {/* Card */}
      <div className="flex-1 flex flex-col items-center justify-center px-5">
        <div
          className={`w-full max-w-sm transition-all duration-300 ${
            exitingDirection === "right"
              ? "translate-x-full opacity-0"
              : exitingDirection === "left"
              ? "-translate-x-full opacity-0"
              : "translate-x-0 opacity-100"
          }`}
        >
          <FlashCard
            question={currentCard.question}
            answer={currentCard.answer}
            isFlipped={isFlipped}
            onFlip={() => {
              setIsFlipped(true);
              setRevealed(true);
            }}
          />
        </div>

        {/* Card counter */}
        <p className="text-[#0f3460]/40 text-xs mt-4">
          CARD {currentIndex + 1} OF {queue.length} · TAP TO COMPLETE
        </p>
      </div>

      {/* Action buttons */}
      <div className="px-5 pb-6">
        {!revealed ? (
          <button
            onClick={() => {
              setIsFlipped(true);
              setRevealed(true);
            }}
            className="w-full py-4 bg-gradient-to-r from-[#2a9d8f] to-[#3b82f6] rounded-2xl text-white font-semibold text-lg shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-200"
          >
            Reveal Answer
          </button>
        ) : (
          <div className="flex gap-3">
            <button
              onClick={() => advance(false)}
              className="flex-1 py-4 bg-white border-2 border-red-200 rounded-2xl text-red-500 font-semibold text-base shadow hover:bg-red-50 hover:scale-[1.02] transition-all duration-200 flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
              Wrong
            </button>
            <button
              onClick={() => advance(true)}
              className="flex-1 py-4 bg-gradient-to-r from-[#2a9d8f] to-[#10b981] rounded-2xl text-white font-semibold text-base shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-200 flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
              Correct
            </button>
            <button
              className="w-12 h-14 bg-white border-2 border-amber-200 rounded-2xl text-amber-500 flex items-center justify-center shadow hover:bg-amber-50 transition-colors"
              title="Flag for review"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9" />
              </svg>
            </button>
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}

function ResultsScreen({
  score,
  correct,
  total,
  onRestart,
}: {
  score: number;
  correct: number;
  total: number;
  onRestart: () => void;
}) {
  const router = useRouter();
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0f3460] via-[#16213e] to-[#0f3460] flex flex-col items-center justify-center px-5 text-center">
      <div className="text-6xl mb-6">
        {score >= 80 ? "🎉" : score >= 50 ? "💪" : "📚"}
      </div>
      <h1 className="text-3xl font-bold text-white mb-2">Session Complete!</h1>
      <p className="text-white/60 mb-8">Here&apos;s how you did</p>

      <div className="w-full max-w-xs bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-8 mb-8">
        <div className="text-6xl font-bold text-[#48cac0] mb-2">{score}%</div>
        <p className="text-white/60 text-sm">Accuracy</p>
        <div className="mt-6 grid grid-cols-2 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-white">{correct}</div>
            <div className="text-white/50 text-xs">Correct</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-white">{total - correct}</div>
            <div className="text-white/50 text-xs">Wrong</div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 w-full max-w-xs">
        <button
          onClick={onRestart}
          className="w-full py-4 bg-gradient-to-r from-[#2a9d8f] to-[#3b82f6] rounded-2xl text-white font-semibold shadow-lg hover:scale-[1.02] transition-all"
        >
          Study Another PDF
        </button>
        <button
          onClick={() => router.push("/play")}
          className="w-full py-4 bg-white/10 border border-white/20 rounded-2xl text-white font-semibold hover:bg-white/20 transition-all"
        >
          Take a Break — Play
        </button>
      </div>
    </div>
  );
}
