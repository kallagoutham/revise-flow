/**
 * Client-side persistence via localStorage.
 * All keys are prefixed with "rf_" to avoid collisions.
 */

// ─── Types ────────────────────────────────────────────────────────────────────

import type { Flashcard } from "./types";

export type StudyProgress = {
  sessionId: string;
  title: string;
  totalCards: number;
  queue: Flashcard[];          // remaining queue (including re-queued wrong cards)
  currentIndex: number;
  results: { cardId: string; correct: boolean }[];
  timeLeft: number;            // seconds remaining
  savedAt: number;             // Date.now()
};

export type GameProgress = {
  level: number;
  tubes: { id: number; layers: string[] }[];
  moves: number;
  savedAt: number;
};

export type Credits = {
  balance: number;
  correctSinceLastCredit: number; // counts up to 3 then resets
};

export type Stats = {
  totalSessions: number;
  totalAnswered: number;
  totalCorrect: number;
  bestStreak: number;
  creditsEarned: number;
};

// ─── Study Progress ───────────────────────────────────────────────────────────

export function saveStudyProgress(p: StudyProgress) {
  try {
    localStorage.setItem(`rf_session_${p.sessionId}`, JSON.stringify(p));
    localStorage.setItem("rf_last_session_id", p.sessionId);
  } catch {}
}

export function loadStudyProgress(sessionId: string): StudyProgress | null {
  try {
    const raw = localStorage.getItem(`rf_session_${sessionId}`);
    return raw ? (JSON.parse(raw) as StudyProgress) : null;
  } catch {
    return null;
  }
}

export function clearStudyProgress(sessionId: string) {
  try {
    localStorage.removeItem(`rf_session_${sessionId}`);
  } catch {}
}

export function loadLastSessionId(): string | null {
  try {
    return localStorage.getItem("rf_last_session_id");
  } catch {
    return null;
  }
}

// ─── Game Progress ────────────────────────────────────────────────────────────

export function saveGameProgress(p: GameProgress) {
  try {
    localStorage.setItem("rf_game", JSON.stringify(p));
  } catch {}
}

export function loadGameProgress(): GameProgress | null {
  try {
    const raw = localStorage.getItem("rf_game");
    return raw ? (JSON.parse(raw) as GameProgress) : null;
  } catch {
    return null;
  }
}

export function clearGameProgress() {
  try {
    localStorage.removeItem("rf_game");
  } catch {}
}

// ─── Credits ──────────────────────────────────────────────────────────────────

const CORRECT_PER_CREDIT = 3;

export function loadCredits(): Credits {
  try {
    const raw = localStorage.getItem("rf_credits");
    return raw ? (JSON.parse(raw) as Credits) : { balance: 0, correctSinceLastCredit: 0 };
  } catch {
    return { balance: 0, correctSinceLastCredit: 0 };
  }
}

/** Call when a card is answered correctly. Returns new credits state. */
export function addCorrectAnswer(): Credits {
  const credits = loadCredits();
  const next = credits.correctSinceLastCredit + 1;
  if (next >= CORRECT_PER_CREDIT) {
    const updated: Credits = { balance: credits.balance + 1, correctSinceLastCredit: 0 };
    saveCredits(updated);
    return updated;
  }
  const updated: Credits = { ...credits, correctSinceLastCredit: next };
  saveCredits(updated);
  return updated;
}

/** Call when a game level is started. Returns false if insufficient credits. */
export function spendCredit(): boolean {
  const credits = loadCredits();
  if (credits.balance < 1) return false;
  saveCredits({ ...credits, balance: credits.balance - 1 });
  return true;
}

function saveCredits(c: Credits) {
  try {
    localStorage.setItem("rf_credits", JSON.stringify(c));
  } catch {}
}

// ─── Stats ────────────────────────────────────────────────────────────────────

export function loadStats(): Stats {
  try {
    const raw = localStorage.getItem("rf_stats");
    return raw
      ? (JSON.parse(raw) as Stats)
      : { totalSessions: 0, totalAnswered: 0, totalCorrect: 0, bestStreak: 0, creditsEarned: 0 };
  } catch {
    return { totalSessions: 0, totalAnswered: 0, totalCorrect: 0, bestStreak: 0, creditsEarned: 0 };
  }
}

export function saveStats(s: Stats) {
  try {
    localStorage.setItem("rf_stats", JSON.stringify(s));
  } catch {}
}

/** Merge a completed session into cumulative stats. */
export function recordSessionStats(results: { cardId: string; correct: boolean }[]) {
  const stats = loadStats();
  const correct = results.filter((r) => r.correct).length;

  // Calculate longest streak in this session
  let streak = 0;
  let maxStreak = 0;
  for (const r of results) {
    if (r.correct) { streak++; maxStreak = Math.max(maxStreak, streak); }
    else streak = 0;
  }

  saveStats({
    totalSessions: stats.totalSessions + 1,
    totalAnswered: stats.totalAnswered + results.length,
    totalCorrect: stats.totalCorrect + correct,
    bestStreak: Math.max(stats.bestStreak, maxStreak),
    creditsEarned: stats.creditsEarned + Math.floor(correct / 3),
  });
}
