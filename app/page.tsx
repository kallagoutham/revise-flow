import Link from "next/link";
import { Bubbles } from "@/components/Bubbles";
import { WaveBackground } from "@/components/WaveBackground";

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-[#0f3460] via-[#16213e] to-[#0f3460] flex flex-col items-center justify-center px-4">
      <WaveBackground />
      <Bubbles />

      {/* Logo / brand */}
      <div className="relative z-10 text-center mb-8">
        <div className="flex items-center justify-center gap-2 mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#2a9d8f] to-[#48cac0] flex items-center justify-center shadow-lg">
            <span className="text-white text-xl font-bold">≋</span>
          </div>
          <span className="text-white/80 text-sm font-semibold tracking-widest uppercase">
            Deep Dive
          </span>
        </div>

        <h1 className="text-4xl sm:text-5xl font-bold text-white leading-tight mb-4">
          Turn long notes into
          <br />
          <span className="text-[#48cac0]">fast flashcards.</span>
        </h1>
        <p className="text-white/60 text-lg max-w-sm mx-auto leading-relaxed">
          Absorb knowledge like a deep-sea sponge. Simple, fast, and
          weightless.
        </p>
      </div>

      {/* Upload card */}
      <div className="relative z-10 w-full max-w-sm">
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-8 shadow-2xl">
          <div className="flex flex-col items-center text-center gap-5">
            <div className="w-20 h-20 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center">
              <svg
                className="w-10 h-10 text-white/70"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <div>
              <p className="text-white font-medium mb-1">Drop your PDF here</p>
              <p className="text-white/40 text-sm">Maximum file size 25MB</p>
            </div>
            <Link
              href="/upload"
              className="w-full py-4 bg-gradient-to-r from-[#2a9d8f] to-[#3b82f6] rounded-2xl text-white font-semibold text-base shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-200 text-center"
            >
              Upload PDF
            </Link>
          </div>
        </div>

        {/* Feature pills */}
        <div className="flex justify-center gap-3 mt-6 flex-wrap">
          {["AI Powered", "Instant", "Smart Cards"].map((f) => (
            <span
              key={f}
              className="px-4 py-1.5 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full text-white/70 text-xs font-medium"
            >
              {f}
            </span>
          ))}
        </div>
      </div>

      {/* Bottom nav hint */}
      <div className="relative z-10 mt-12 flex gap-8 text-white/40 text-xs">
        <span>Privacy</span>
        <span>Terms</span>
        <span>Support</span>
      </div>
    </div>
  );
}
