"use client";

import Link from "next/link";
import { useTheme } from "@/lib/themeContext";
import { DayScene } from "@/components/DayScene";
import { NightScene } from "@/components/NightScene";
import { DiverMascot } from "@/components/DiverMascot";

export default function Home() {
  const { theme, toggle } = useTheme();
  const isNight = theme === "night";

  return (
    <div
      className="relative min-h-screen overflow-hidden flex flex-col items-center justify-center px-4 transition-colors duration-1000"
      style={{
        background: isNight
          ? "linear-gradient(180deg, #03071e 0%, #061a40 40%, #023e8a 100%)"
          : "linear-gradient(180deg, #48cae4 0%, #00b4d8 40%, #0077b6 100%)",
      }}
    >
      {/* Creature scene */}
      {isNight ? <NightScene /> : <DayScene />}

      {/* ── Theme toggle ──────────────────────────────────── */}
      <button
        onClick={toggle}
        className="absolute top-5 right-5 z-20 flex items-center gap-2 px-4 py-2 rounded-full border border-white/30 backdrop-blur-sm transition-all duration-300 hover:scale-105"
        style={{ background: isNight ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.15)" }}
        aria-label="Toggle day/night"
      >
        <span className="text-xl">{isNight ? "🌙" : "☀️"}</span>
        <span className="text-white text-xs font-semibold">
          {isNight ? "Night" : "Day"}
        </span>
        {/* Toggle track */}
        <div className={`w-10 h-5 rounded-full relative transition-colors duration-300 ${isNight ? "bg-indigo-600" : "bg-yellow-400"}`}>
          <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all duration-300 ${isNight ? "left-5" : "left-0.5"}`}/>
        </div>
      </button>

      {/* ── Brand ───────────────────────────────────────────── */}
      <div className="relative z-10 text-center mb-6 mt-4">
        <div className="flex items-center justify-center gap-2 mb-4">
          <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center shadow-lg">
            <span className="text-white text-xl font-bold">≋</span>
          </div>
          <span className="text-white/90 text-sm font-bold tracking-widest uppercase">
            Deep Dive
          </span>
        </div>

        <h1 className="text-4xl sm:text-5xl font-bold text-white leading-tight mb-3 drop-shadow-lg">
          Turn long notes into
          <br />
          <span className={isNight ? "text-[#a8edff]" : "text-[#caf0f8]"}>
            fast flashcards.
          </span>
        </h1>
        <p className="text-white/70 text-base max-w-xs mx-auto leading-relaxed">
          {isNight
            ? "Study in the deep dark depths. No excuses."
            : "Absorb knowledge like a deep-sea sponge. Simple, fast, and weightless."}
        </p>
      </div>

      {/* ── Diver mascot — fixed bottom-right ───────────────── */}
      <div className="fixed bottom-6 right-20 z-30">
        <DiverMascot className="scale-125 origin-bottom-right" />
      </div>

      {/* ── Upload card ──────────────────────────────────────── */}
      <div className="relative z-10 w-full max-w-sm">
        <div
          className="rounded-3xl border border-white/25 p-8 shadow-2xl backdrop-blur-md"
          style={{ background: isNight ? "rgba(6,26,64,0.7)" : "rgba(255,255,255,0.18)" }}
        >
          <div className="flex flex-col items-center text-center gap-5">
            <div className="w-20 h-20 rounded-2xl border border-white/25 flex items-center justify-center"
              style={{ background: isNight ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.2)" }}>
              <svg className="w-10 h-10 text-white/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <div>
              <p className="text-white font-semibold text-base">Drop your PDF here</p>
              <p className="text-white/50 text-sm mt-0.5">Maximum file size 25MB</p>
            </div>
            <Link
              href="/upload"
              className="w-full py-4 rounded-2xl text-white font-bold text-base shadow-lg hover:shadow-xl hover:scale-[1.03] transition-all duration-200 text-center"
              style={{
                background: isNight
                  ? "linear-gradient(135deg, #4361ee, #3a0ca3)"
                  : "linear-gradient(135deg, #2a9d8f, #3b82f6)",
              }}
            >
              Upload PDF
            </Link>
          </div>
        </div>

        {/* Feature pills */}
        <div className="flex justify-center gap-2 mt-5 flex-wrap">
          {["🤖 AI Powered", "⚡ Instant", "🎮 Game Mode"].map((f) => (
            <span
              key={f}
              className="px-3 py-1.5 backdrop-blur-sm border border-white/20 rounded-full text-white/80 text-xs font-medium"
              style={{ background: "rgba(255,255,255,0.1)" }}
            >
              {f}
            </span>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="relative z-10 mt-10 flex gap-8 text-white/30 text-xs">
        <span>Privacy</span>
        <span>Terms</span>
        <span>Support</span>
      </div>
    </div>
  );
}
