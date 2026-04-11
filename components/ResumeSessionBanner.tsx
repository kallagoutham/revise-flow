"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { loadLastSessionId, loadStudyProgress } from "@/lib/store";

export function ResumeSessionBanner() {
  const router = useRouter();
  const [saved, setSaved] = useState<{ sessionId: string; title: string; currentIndex: number; totalCards: number } | null>(null);

  useEffect(() => {
    const id = loadLastSessionId();
    if (!id) return;
    const progress = loadStudyProgress(id);
    if (!progress) return;
    // Only show if session is genuinely in-progress (not just started)
    if (progress.currentIndex === 0 && progress.results.length === 0) return;
    setSaved({
      sessionId: id,
      title: progress.title,
      currentIndex: progress.currentIndex,
      totalCards: progress.totalCards,
    });
  }, []);

  if (!saved) return null;

  const pct = Math.round((saved.currentIndex / Math.max(saved.totalCards, 1)) * 100);

  return (
    <div className="mb-5 bg-white rounded-2xl border border-[#2a9d8f]/30 shadow-sm p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-bold text-[#2a9d8f] uppercase tracking-widest mb-1">
            Session in progress
          </p>
          <p className="text-[#0f3460] font-semibold text-sm truncate">{saved.title}</p>
          <p className="text-[#0f3460]/40 text-xs mt-0.5">
            Card {saved.currentIndex} of {saved.totalCards} · {pct}% done
          </p>
          {/* Mini progress bar */}
          <div className="mt-2 h-1.5 bg-[#2a9d8f]/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#2a9d8f] to-[#3b82f6] rounded-full"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
        <button
          onClick={() => router.push(`/session/${saved.sessionId}`)}
          className="flex-shrink-0 px-4 py-2 bg-gradient-to-r from-[#2a9d8f] to-[#3b82f6] rounded-xl text-white text-sm font-semibold shadow hover:scale-105 transition-all"
        >
          Resume →
        </button>
      </div>
    </div>
  );
}
