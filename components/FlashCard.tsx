"use client";

type Props = {
  question: string;
  answer: string;
  isFlipped: boolean;
  onFlip: () => void;
};

export function FlashCard({ question, answer, isFlipped, onFlip }: Props) {
  return (
    <div
      className="perspective w-full cursor-pointer select-none"
      style={{ height: 300 }}
      onClick={!isFlipped ? onFlip : undefined}
    >
      <div className={`card-inner w-full h-full ${isFlipped ? "flipped" : ""}`}>
        {/* Front */}
        <div className="card-face w-full h-full rounded-3xl bg-white shadow-xl border border-[#2a9d8f]/10 flex flex-col items-center justify-center p-8">
          <div className="w-10 h-1 rounded-full bg-[#2a9d8f]/20 mb-6" />
          <p className="text-[#0f3460] text-xl font-semibold text-center leading-snug">
            {question}
          </p>
          <p className="text-[#0f3460]/30 text-xs mt-6 flex items-center gap-1">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122"
              />
            </svg>
            Tap to reveal
          </p>
        </div>

        {/* Back */}
        <div className="card-face card-back w-full h-full rounded-3xl bg-gradient-to-br from-[#2a9d8f] to-[#3b82f6] shadow-xl flex flex-col items-center justify-center p-8">
          <div className="w-10 h-1 rounded-full bg-white/30 mb-6" />
          <p className="text-white text-lg font-medium text-center leading-relaxed">
            {answer}
          </p>
        </div>
      </div>
    </div>
  );
}
