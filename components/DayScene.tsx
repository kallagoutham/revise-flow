"use client";

/* ── Day underwater scene: tropical fish, manta ray, coral, sun rays ── */

export function DayScene() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* ── Surface shimmer ─────────────────────────────────── */}
      <div
        className="absolute top-0 left-0 w-[200%] h-12 opacity-30 animate-shimmer"
        style={{ animationDuration: "4s", background: "linear-gradient(180deg, rgba(255,255,255,0.5) 0%, transparent 100%)" }}
      />

      {/* ── Sun rays ────────────────────────────────────────── */}
      {[
        { left: "15%", deg: -15, delay: "0s", dur: "4s" },
        { left: "30%", deg: -8,  delay: "1s", dur: "5s" },
        { left: "55%", deg: 5,   delay: "0.5s", dur: "4.5s" },
        { left: "72%", deg: 12,  delay: "1.5s", dur: "3.8s" },
        { left: "88%", deg: 20,  delay: "0.8s", dur: "5.2s" },
      ].map((ray, i) => (
        <div
          key={i}
          className="absolute top-0 animate-sun-ray"
          style={{
            left: ray.left,
            width: 60,
            height: "55%",
            background: "linear-gradient(180deg, rgba(255,236,153,0.4) 0%, transparent 100%)",
            transform: `rotate(${ray.deg}deg)`,
            transformOrigin: "top center",
            animationDelay: ray.delay,
            animationDuration: ray.dur,
          }}
        />
      ))}

      {/* ── Tropical fish 1 — Clownfish (orange/white) ─────── */}
      <div
        className="absolute animate-fish-swim"
        style={{ top: "22%", animationDuration: "18s", animationDelay: "0s" }}
      >
        <ClownFish size={38} />
      </div>

      {/* ── Tropical fish 2 — Blue tang ────────────────────── */}
      <div
        className="absolute animate-fish-rtl"
        style={{ top: "38%", animationDuration: "22s", animationDelay: "-6s" }}
      >
        <BlueTang size={44} />
      </div>

      {/* ── Tropical fish 3 — Yellow fish ──────────────────── */}
      <div
        className="absolute animate-fish-swim"
        style={{ top: "55%", animationDuration: "16s", animationDelay: "-10s" }}
      >
        <YellowFish size={30} />
      </div>

      {/* ── Tropical fish 4 — small purple ─────────────────── */}
      <div
        className="absolute animate-fish-rtl"
        style={{ top: "68%", animationDuration: "20s", animationDelay: "-3s" }}
      >
        <PurpleFish size={26} />
      </div>

      {/* ── School of small fish ────────────────────────────── */}
      <div
        className="absolute animate-school"
        style={{ top: "32%", right: "0", animationDuration: "28s", animationDelay: "-12s" }}
      >
        <SchoolOfFish />
      </div>

      {/* ── Manta ray ───────────────────────────────────────── */}
      <div
        className="absolute animate-manta"
        style={{ top: "42%", animationDuration: "25s", animationDelay: "-8s" }}
      >
        <MantaRay />
      </div>

      {/* ── Seaweed (bottom) ────────────────────────────────── */}
      {[8, 20, 35, 52, 67, 80, 92].map((left, i) => (
        <div
          key={i}
          className="absolute bottom-0 animate-seaweed"
          style={{
            left: `${left}%`,
            animationDuration: `${2.5 + (i % 3) * 0.8}s`,
            animationDelay: `${(i * 0.4) % 2}s`,
          }}
        >
          <Seaweed height={60 + (i % 3) * 30} />
        </div>
      ))}

      {/* ── Coral ───────────────────────────────────────────── */}
      {[5, 25, 45, 65, 85].map((left, i) => (
        <div key={i} className="absolute bottom-0" style={{ left: `${left}%` }}>
          <Coral variant={i % 3} />
        </div>
      ))}

      {/* ── Bubbles ─────────────────────────────────────────── */}
      {[10, 25, 40, 60, 75, 88].map((left, i) => (
        <div
          key={i}
          className="absolute bottom-8 animate-float-up"
          style={{
            left: `${left}%`,
            animationDuration: `${3 + (i % 3)}s`,
            animationDelay: `${(i * 0.7) % 3}s`,
          }}
        >
          <div
            className="rounded-full border border-white/50 bg-white/10"
            style={{ width: 6 + (i % 4) * 3, height: 6 + (i % 4) * 3 }}
          />
        </div>
      ))}
    </div>
  );
}

/* ── Fish SVGs ──────────────────────────────────────────────────────────── */

function ClownFish({ size }: { size: number }) {
  return (
    <svg width={size * 1.4} height={size} viewBox="0 0 56 40" fill="none">
      {/* Body */}
      <ellipse cx="26" cy="20" rx="22" ry="14" fill="#ff6b2b"/>
      {/* White stripes */}
      <ellipse cx="26" cy="20" rx="4" ry="12" fill="white" opacity="0.9"/>
      <ellipse cx="38" cy="20" rx="3" ry="11" fill="white" opacity="0.8"/>
      {/* Black outlines */}
      <ellipse cx="26" cy="20" rx="22" ry="14" fill="none" stroke="#1a1a1a" strokeWidth="1.5"/>
      {/* Eye */}
      <circle cx="42" cy="16" r="4" fill="white"/>
      <circle cx="43" cy="16" r="2.5" fill="#1a1a1a"/>
      <circle cx="44" cy="15" r="1" fill="white"/>
      {/* Tail */}
      <path d="M4 10 L0 20 L4 30 Z" fill="#ff6b2b" stroke="#1a1a1a" strokeWidth="1"/>
      {/* Top fin */}
      <path d="M20 6 Q30 0 40 6" stroke="#ff6b2b" strokeWidth="5" fill="none" strokeLinecap="round"/>
      {/* Bottom fin */}
      <path d="M22 32 Q30 38 38 34" stroke="#ff6b2b" strokeWidth="4" fill="none" strokeLinecap="round"/>
    </svg>
  );
}

function BlueTang({ size }: { size: number }) {
  return (
    <svg width={size * 1.4} height={size} viewBox="0 0 64 44" fill="none">
      <ellipse cx="30" cy="22" rx="24" ry="16" fill="#1e6fc5"/>
      <ellipse cx="30" cy="22" rx="18" ry="10" fill="#2a9d8f" opacity="0.5"/>
      <path d="M6 12 L0 22 L6 32 Z" fill="#1e6fc5"/>
      <circle cx="47" cy="17" r="5" fill="white"/>
      <circle cx="48" cy="17" r="3" fill="#0a1628"/>
      <circle cx="49" cy="16" r="1.2" fill="white"/>
      <path d="M18 6 Q30 0 44 6" stroke="#1e6fc5" strokeWidth="6" fill="none" strokeLinecap="round"/>
      <path d="M20 36 Q30 43 42 38" stroke="#1e6fc5" strokeWidth="5" fill="none" strokeLinecap="round"/>
      {/* Yellow tail accent */}
      <path d="M6 16 L2 22 L6 28" fill="#f9c74f"/>
    </svg>
  );
}

function YellowFish({ size }: { size: number }) {
  return (
    <svg width={size * 1.4} height={size} viewBox="0 0 52 36" fill="none">
      <ellipse cx="24" cy="18" rx="20" ry="13" fill="#f9c74f"/>
      <path d="M4 8 L0 18 L4 28 Z" fill="#f9c74f"/>
      <ellipse cx="24" cy="18" rx="20" ry="13" fill="none" stroke="#e07b00" strokeWidth="1.5"/>
      <circle cx="38" cy="14" r="4" fill="white"/>
      <circle cx="39" cy="14" r="2.5" fill="#1a1a1a"/>
      <circle cx="40" cy="13" r="1" fill="white"/>
      <path d="M14 5 Q24 0 35 5" stroke="#f9c74f" strokeWidth="4" fill="none" strokeLinecap="round"/>
      <path d="M15 30 Q24 35 34 30" stroke="#f9c74f" strokeWidth="3.5" fill="none" strokeLinecap="round"/>
    </svg>
  );
}

function PurpleFish({ size }: { size: number }) {
  return (
    <svg width={size * 1.4} height={size} viewBox="0 0 48 34" fill="none">
      <ellipse cx="22" cy="17" rx="18" ry="12" fill="#9b5de5"/>
      <path d="M4 8 L0 17 L4 26 Z" fill="#9b5de5"/>
      <ellipse cx="22" cy="17" rx="18" ry="12" fill="none" stroke="#6a0dad" strokeWidth="1.5"/>
      <circle cx="34" cy="13" r="4" fill="white"/>
      <circle cx="35" cy="13" r="2.5" fill="#1a1a1a"/>
      <circle cx="36" cy="12" r="1" fill="white"/>
      <ellipse cx="22" cy="17" rx="5" ry="10" fill="white" opacity="0.2"/>
    </svg>
  );
}

function SchoolOfFish() {
  const positions = [
    [0, 0], [20, -8], [40, 4], [14, 12], [34, 16], [55, -4], [28, -16],
  ];
  return (
    <svg width="100" height="60" viewBox="0 0 100 60" fill="none">
      {positions.map(([x, y], i) => (
        <g key={i} transform={`translate(${x},${y})`}>
          <ellipse cx="7" cy="5" rx="7" ry="4" fill="#90e0ef" opacity="0.85"/>
          <path d="M0 2 L-3 5 L0 8 Z" fill="#90e0ef" opacity="0.85"/>
          <circle cx="11" cy="4" r="1.5" fill="#023e8a"/>
        </g>
      ))}
    </svg>
  );
}

function MantaRay() {
  return (
    <svg width="180" height="80" viewBox="0 0 180 80" fill="none" opacity="0.8">
      {/* Body */}
      <path d="M90 40 Q140 10 170 30 Q150 40 140 50 Q120 60 90 40 Z" fill="#1a3a5c"/>
      <path d="M90 40 Q40 10 10 30 Q30 40 40 50 Q60 60 90 40 Z" fill="#1a3a5c"/>
      {/* Center body */}
      <ellipse cx="90" cy="42" rx="25" ry="18" fill="#0f2744"/>
      {/* Tail */}
      <path d="M90 55 Q92 70 88 80" stroke="#1a3a5c" strokeWidth="5" strokeLinecap="round"/>
      {/* Eyes */}
      <circle cx="80" cy="38" r="3" fill="white" opacity="0.6"/>
      <circle cx="100" cy="38" r="3" fill="white" opacity="0.6"/>
      {/* Belly markings */}
      <ellipse cx="90" cy="42" rx="12" ry="8" fill="white" opacity="0.12"/>
    </svg>
  );
}

function Seaweed({ height }: { height: number }) {
  return (
    <svg width="20" height={height} viewBox={`0 0 20 ${height}`} fill="none">
      {Array.from({ length: Math.floor(height / 15) }).map((_, i) => {
        const y = height - i * 15;
        const curve = i % 2 === 0 ? 1 : -1;
        return (
          <path
            key={i}
            d={`M10 ${y} Q${10 + curve * 8} ${y - 8} 10 ${y - 15}`}
            stroke="#2d9b6a"
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
            opacity={0.7 + (i % 3) * 0.1}
          />
        );
      })}
    </svg>
  );
}

function Coral({ variant }: { variant: number }) {
  if (variant === 0) {
    return (
      <svg width="50" height="50" viewBox="0 0 50 50" fill="none">
        <path d="M25 50 L25 30" stroke="#e07b00" strokeWidth="5" strokeLinecap="round"/>
        <circle cx="25" cy="25" r="8" fill="#f4845f" opacity="0.9"/>
        <circle cx="14" cy="32" r="6" fill="#f4845f" opacity="0.8"/>
        <circle cx="36" cy="32" r="6" fill="#f4845f" opacity="0.8"/>
        <circle cx="25" cy="15" r="5" fill="#ff6b6b" opacity="0.9"/>
      </svg>
    );
  }
  if (variant === 1) {
    return (
      <svg width="45" height="55" viewBox="0 0 45 55" fill="none">
        <path d="M22 55 L22 35" stroke="#9b5de5" strokeWidth="4" strokeLinecap="round"/>
        <path d="M22 45 L10 28" stroke="#9b5de5" strokeWidth="3" strokeLinecap="round"/>
        <path d="M22 40 L34 25" stroke="#9b5de5" strokeWidth="3" strokeLinecap="round"/>
        <circle cx="22" cy="25" r="7" fill="#c77dff"/>
        <circle cx="10" cy="23" r="5" fill="#c77dff"/>
        <circle cx="34" cy="20" r="5" fill="#c77dff"/>
      </svg>
    );
  }
  return (
    <svg width="40" height="48" viewBox="0 0 40 48" fill="none">
      {[12, 20, 28].map((x, i) => (
        <g key={i}>
          <path d={`M${x} 48 L${x} ${30 - i * 4}`} stroke="#f72585" strokeWidth="4" strokeLinecap="round"/>
          <ellipse cx={x} cy={26 - i * 4} rx="6" ry="4" fill="#ff4d9f" opacity="0.9"/>
        </g>
      ))}
    </svg>
  );
}
