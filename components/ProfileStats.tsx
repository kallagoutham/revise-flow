"use client";

import { useEffect, useState } from "react";
import { loadStats, loadCredits } from "@/lib/store";
import type { Stats, Credits } from "@/lib/store";

export function ProfileStats() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [credits, setCredits] = useState<Credits | null>(null);

  useEffect(() => {
    setStats(loadStats());
    setCredits(loadCredits());
  }, []);

  const accuracy =
    stats && stats.totalAnswered > 0
      ? Math.round((stats.totalCorrect / stats.totalAnswered) * 100)
      : null;

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Avatar */}
      <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#2a9d8f] to-[#3b82f6] flex items-center justify-center shadow-lg">
        <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
          />
        </svg>
      </div>

      <div className="text-center">
        <h1 className="text-2xl font-bold text-[#0f3460]">Your Profile</h1>
        <p className="text-[#0f3460]/50 text-sm mt-1">Track your learning progress</p>
      </div>

      {/* Credit balance */}
      <div className="w-full bg-gradient-to-r from-[#2a9d8f] to-[#3b82f6] rounded-2xl p-5 flex items-center justify-between shadow-lg">
        <div>
          <p className="text-white/70 text-xs font-semibold uppercase tracking-widest">Game Credits</p>
          <p className="text-white text-3xl font-bold mt-0.5">{credits?.balance ?? 0}</p>
          <p className="text-white/60 text-xs mt-1">
            {credits?.correctSinceLastCredit ?? 0}/3 correct → next credit
          </p>
        </div>
        <div className="text-5xl">🎮</div>
      </div>

      {/* Stats grid */}
      <div className="w-full grid grid-cols-2 gap-3">
        <StatCard
          label="Sessions"
          value={stats?.totalSessions ?? 0}
          icon="📚"
        />
        <StatCard
          label="Cards Done"
          value={stats?.totalAnswered ?? 0}
          icon="🃏"
        />
        <StatCard
          label="Accuracy"
          value={accuracy !== null ? `${accuracy}%` : "—"}
          icon="🎯"
        />
        <StatCard
          label="Best Streak"
          value={stats?.bestStreak ?? 0}
          icon="🔥"
        />
      </div>

      {/* Correct vs wrong breakdown */}
      {stats && stats.totalAnswered > 0 && (
        <div className="w-full bg-white rounded-2xl border border-[#2a9d8f]/10 shadow-sm p-5">
          <p className="text-[#0f3460]/50 text-xs font-bold uppercase tracking-widest mb-3">
            Answers Breakdown
          </p>
          <div className="flex gap-2 h-3 rounded-full overflow-hidden mb-3">
            <div
              className="bg-[#2a9d8f] rounded-l-full transition-all"
              style={{ width: `${Math.round((stats.totalCorrect / stats.totalAnswered) * 100)}%` }}
            />
            <div className="bg-red-300 flex-1 rounded-r-full" />
          </div>
          <div className="flex justify-between text-sm">
            <span className="flex items-center gap-1.5 text-[#2a9d8f] font-semibold">
              <span className="w-2.5 h-2.5 rounded-full bg-[#2a9d8f] inline-block" />
              {stats.totalCorrect} correct
            </span>
            <span className="flex items-center gap-1.5 text-red-400 font-semibold">
              <span className="w-2.5 h-2.5 rounded-full bg-red-300 inline-block" />
              {stats.totalAnswered - stats.totalCorrect} wrong
            </span>
          </div>
        </div>
      )}

      {/* How credits work */}
      <div className="w-full bg-white rounded-2xl border border-[#2a9d8f]/10 shadow-sm p-5">
        <p className="text-[#0f3460]/50 text-xs font-bold uppercase tracking-widest mb-3">
          How Credits Work
        </p>
        <div className="flex flex-col gap-2.5">
          {[
            { icon: "✅", text: "Answer 3 questions correctly → earn 1 credit" },
            { icon: "🎮", text: "1 credit = 1 game level attempt" },
            { icon: "💡", text: "Wrong answers don't count toward credits" },
            { icon: "🔄", text: "Wrong cards are re-queued automatically" },
          ].map((item) => (
            <div key={item.text} className="flex items-start gap-2.5 text-sm text-[#0f3460]/70">
              <span className="text-base flex-shrink-0">{item.icon}</span>
              <span>{item.text}</span>
            </div>
          ))}
        </div>
      </div>

      {stats?.totalAnswered === 0 && (
        <p className="text-[#0f3460]/40 text-sm text-center pb-4">
          Upload a PDF and complete your first session to see stats here.
        </p>
      )}
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string; value: number | string; icon: string }) {
  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-[#2a9d8f]/10">
      <div className="text-2xl mb-1">{icon}</div>
      <div className="text-2xl font-bold text-[#0f3460]">{value}</div>
      <div className="text-[#0f3460]/40 text-xs mt-0.5">{label}</div>
    </div>
  );
}
