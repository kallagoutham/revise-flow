"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";

type Props = {
  score?: number;
  streak?: number;
  showSettings?: boolean;
  title?: string;
};

export function TopBar({ score, streak, showSettings, title }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const isHome = pathname === "/";

  return (
    <header className="flex items-center justify-between px-5 pt-4 pb-2">
      <div className="flex items-center gap-2">
        {/* Back button — shown on every page except home */}
        {!isHome && (
          <button
            onClick={() => router.push("/")}
            className="w-8 h-8 rounded-xl bg-white/70 border border-[#2a9d8f]/20 flex items-center justify-center text-[#0f3460]/60 hover:bg-white hover:text-[#0f3460] transition-all shadow-sm mr-1"
            aria-label="Back to home"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
        )}

        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#2a9d8f] to-[#3b82f6] flex items-center justify-center shadow-sm">
            <span className="text-white text-sm font-bold">≋</span>
          </div>
          <span className="text-[#0f3460] font-bold text-sm tracking-widest uppercase">
            {title ?? "Deep Dive"}
          </span>
        </Link>
      </div>

      <div className="flex items-center gap-3">
        {score !== undefined && (
          <span className="text-[#0f3460] font-bold text-sm">
            {score.toLocaleString()}
          </span>
        )}
        {streak !== undefined && (
          <span className="flex items-center gap-1 font-bold text-sm text-[#0f3460]">
            {streak}
            <span>🔥</span>
          </span>
        )}
        {showSettings && (
          <button className="w-9 h-9 rounded-full bg-white/60 border border-[#2a9d8f]/20 flex items-center justify-center text-[#0f3460]/50 hover:bg-white transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
              />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
        )}
      </div>
    </header>
  );
}
