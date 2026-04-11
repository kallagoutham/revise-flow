"use client";

/* ── Night deep-sea scene: sharks, jellyfish, anglerfish, bioluminescence ── */

export function NightScene() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* ── Moon shimmer at top ──────────────────────────────── */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 rounded-full animate-pulse-soft"
        style={{
          background: "radial-gradient(ellipse at center, rgba(202,240,248,0.15) 0%, transparent 70%)",
          animationDuration: "4s",
        }}
      />

      {/* ── Sharks ──────────────────────────────────────────── */}
      <div
        className="absolute animate-shark"
        style={{ top: "28%", animationDuration: "20s", animationDelay: "0s" }}
      >
        <Shark size={120} />
      </div>
      <div
        className="absolute animate-shark"
        style={{ top: "55%", animationDuration: "28s", animationDelay: "-14s", opacity: 0.7 }}
      >
        <Shark size={80} />
      </div>

      {/* ── Jellyfish ────────────────────────────────────────── */}
      {[
        { left: "12%", top: "20%", size: 70, color: "#b5e1ff", dur: "4s", delay: "0s" },
        { left: "35%", top: "50%", size: 50, color: "#ff9ef0", dur: "5s", delay: "1s" },
        { left: "58%", top: "25%", size: 80, color: "#a8edff", dur: "3.5s", delay: "0.5s" },
        { left: "78%", top: "60%", size: 45, color: "#c8b6ff", dur: "4.5s", delay: "2s" },
        { left: "88%", top: "35%", size: 55, color: "#ff9ef0", dur: "6s", delay: "1.5s" },
      ].map((j, i) => (
        <div
          key={i}
          className="absolute animate-jelly-float"
          style={{ left: j.left, top: j.top, animationDuration: j.dur, animationDelay: j.delay }}
        >
          <Jellyfish size={j.size} color={j.color} />
        </div>
      ))}

      {/* ── Anglerfish ───────────────────────────────────────── */}
      <div
        className="absolute animate-angler"
        style={{ bottom: "18%", left: "8%", animationDuration: "7s" }}
      >
        <Anglerfish />
      </div>

      {/* ── Bioluminescent particles ─────────────────────────── */}
      {Array.from({ length: 30 }).map((_, i) => (
        <div
          key={i}
          className="absolute animate-particle"
          style={{
            left: `${(i * 37 + 5) % 100}%`,
            bottom: `${(i * 17) % 40}%`,
            animationDuration: `${8 + (i % 5) * 2}s`,
            animationDelay: `${(i * 0.4) % 8}s`,
          }}
        >
          <div
            className="rounded-full animate-bio-glow"
            style={{
              width: 3 + (i % 4),
              height: 3 + (i % 4),
              background: ["#00f5d4", "#a8edff", "#ff9ef0", "#c8b6ff", "#39ff14"][i % 5],
              boxShadow: `0 0 6px 2px ${["#00f5d4", "#a8edff", "#ff9ef0", "#c8b6ff", "#39ff14"][i % 5]}`,
              animationDuration: `${1.5 + (i % 3) * 0.8}s`,
              animationDelay: `${(i * 0.3) % 2}s`,
            }}
          />
        </div>
      ))}

      {/* ── Glow orbs (larger bioluminescent patches) ─────────── */}
      {[
        { left: "20%", bottom: "35%", size: 80, color: "#00f5d4" },
        { left: "65%", bottom: "55%", size: 60, color: "#ff9ef0" },
        { left: "45%", bottom: "20%", size: 100, color: "#a8edff" },
      ].map((orb, i) => (
        <div
          key={i}
          className="absolute animate-bio-glow"
          style={{
            left: orb.left,
            bottom: orb.bottom,
            width: orb.size,
            height: orb.size,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${orb.color}22 0%, transparent 70%)`,
            animationDuration: `${3 + i}s`,
            animationDelay: `${i * 1.2}s`,
          }}
        />
      ))}

      {/* ── Deep dark ground layer ────────────────────────────── */}
      <div
        className="absolute bottom-0 left-0 right-0 h-24"
        style={{ background: "linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.5) 100%)" }}
      />

      {/* ── Eerie dark rocks silhouette ───────────────────────── */}
      <svg className="absolute bottom-0 left-0 w-full" viewBox="0 0 400 60" fill="none" preserveAspectRatio="none">
        <path d="M0 60 L0 40 Q20 20 40 35 Q60 50 80 30 Q100 15 120 28 Q140 40 160 25 Q180 12 200 30 Q220 45 240 22 Q260 8 280 28 Q300 42 320 18 Q340 5 360 22 Q380 38 400 15 L400 60 Z"
          fill="rgba(0,0,0,0.6)"/>
      </svg>
    </div>
  );
}

/* ── Night creature SVGs ──────────────────────────────────────────────── */

function Shark({ size }: { size: number }) {
  const s = size / 100;
  return (
    <svg width={size * 1.8} height={size} viewBox="0 0 180 100" fill="none" opacity="0.85">
      {/* Body */}
      <path d="M160 50 Q120 20 60 35 Q20 45 10 50 Q20 55 60 65 Q120 80 160 50 Z" fill="#1a2744"/>
      {/* Belly */}
      <path d="M140 50 Q110 42 70 47 Q40 50 20 50 Q40 53 70 53 Q110 58 140 50 Z" fill="#2d3d6b" opacity="0.6"/>
      {/* Dorsal fin */}
      <path d="M100 35 L115 5 L130 35 Z" fill="#0f1a38"/>
      {/* Pectoral fins */}
      <path d="M90 45 Q75 30 55 40 Z" fill="#0f1a38"/>
      <path d="M90 55 Q75 70 55 60 Z" fill="#0f1a38"/>
      {/* Tail */}
      <path d="M10 50 Q0 35 5 25 L18 48 Z" fill="#0f1a38"/>
      <path d="M10 50 Q0 65 5 75 L18 52 Z" fill="#0f1a38"/>
      {/* Eye — glowing */}
      <circle cx="145" cy="47" r="5" fill="#fff" opacity="0.9"/>
      <circle cx="146" cy="47" r="3" fill="#0a0a0a"/>
      <circle cx="147" cy="46" r="1.5" fill="white"/>
      {/* Gill slits */}
      {[118, 110, 102].map((x, i) => (
        <path key={i} d={`M${x} 38 Q${x + 2} 50 ${x} 62`} stroke="#0f1a38" strokeWidth="2" fill="none" opacity="0.6"/>
      ))}
      {/* Teeth hint */}
      <path d="M155 50 Q158 46 162 48 Q158 54 155 50 Z" fill="white" opacity="0.7"/>
    </svg>
  );
}

function Jellyfish({ size, color }: { size: number; color: string }) {
  return (
    <svg width={size} height={size * 1.5} viewBox="0 0 80 120" fill="none">
      {/* Bell — pulsing */}
      <g className="animate-jelly-pulse" style={{ transformOrigin: "40px 30px" }}>
        <ellipse cx="40" cy="30" rx="32" ry="28" fill={color} opacity="0.35"/>
        <ellipse cx="40" cy="30" rx="28" ry="24" fill={color} opacity="0.25"/>
        {/* Highlight */}
        <ellipse cx="32" cy="20" rx="10" ry="8" fill="white" opacity="0.15"/>
        {/* Inner glow */}
        <ellipse cx="40" cy="32" rx="18" ry="15" fill={color} opacity="0.2"
          style={{ filter: `drop-shadow(0 0 8px ${color})` }}/>
      </g>
      {/* Tentacles */}
      {[20, 28, 36, 44, 52, 60].map((x, i) => (
        <path
          key={i}
          d={`M${x} 54 Q${x + (i % 2 ? 8 : -8)} ${70 + i * 5} ${x + (i % 2 ? -4 : 4)} ${85 + i * 5} Q${x + (i % 2 ? 4 : -4)} ${100 + i * 3} ${x} 115`}
          stroke={color}
          strokeWidth="1.5"
          fill="none"
          opacity={0.5 + (i % 3) * 0.15}
          className="animate-tentacle"
          style={{ animationDelay: `${i * 0.2}s`, animationDuration: `${2 + i * 0.3}s` }}
        />
      ))}
      {/* Glow effect */}
      <ellipse cx="40" cy="30" rx="32" ry="28"
        fill="none"
        stroke={color}
        strokeWidth="1"
        opacity="0.4"
        style={{ filter: `drop-shadow(0 0 6px ${color})` }}
      />
    </svg>
  );
}

function Anglerfish() {
  return (
    <svg width="120" height="90" viewBox="0 0 120 90" fill="none">
      {/* Body */}
      <ellipse cx="55" cy="50" rx="38" ry="28" fill="#0a1628"/>
      <ellipse cx="55" cy="50" rx="34" ry="24" fill="#0d1f3c"/>
      {/* Big mouth */}
      <path d="M88 40 Q100 50 88 62 Q75 70 60 65 Q50 62 55 55 Q65 50 60 40 Q75 32 88 40 Z" fill="#061020"/>
      {/* Teeth */}
      {[[65,42],[72,38],[79,36],[86,40],[88,48],[85,56],[78,62],[71,65],[64,63]].map(([x,y],i) => (
        <ellipse key={i} cx={x} cy={y} rx="2.5" ry="4" fill="white" opacity="0.85"
          transform={`rotate(${(x-76)*3} ${x} ${y})`}/>
      ))}
      {/* Lure stalk */}
      <path d="M40 22 Q35 8 45 0 Q50 -5 52 5" stroke="#0d1f3c" strokeWidth="3" strokeLinecap="round" fill="none"/>
      {/* Lure light — glowing green */}
      <circle cx="52" cy="5" r="8" fill="#39ff14" className="animate-lure" opacity="0.9"/>
      <circle cx="52" cy="5" r="5" fill="#90ff60"/>
      <circle cx="50" cy="3" r="2" fill="white" opacity="0.8"/>
      {/* Eye */}
      <circle cx="78" cy="44" r="7" fill="white" opacity="0.85"/>
      <circle cx="79" cy="44" r="5" fill="#0a0a0a"/>
      <circle cx="77" cy="42" r="2" fill="white"/>
      {/* Spines on back */}
      {[30,42,54].map((x,i) => (
        <path key={i} d={`M${x} ${26-i*2} L${x-4} ${14-i*3}`} stroke="#1a2f50" strokeWidth="2.5" strokeLinecap="round"/>
      ))}
      {/* Tail */}
      <path d="M17 42 L5 28 L5 62 Z" fill="#0a1628"/>
      {/* Pectoral fins */}
      <path d="M50 60 Q35 72 22 65" stroke="#0d1f3c" strokeWidth="8" strokeLinecap="round" fill="none"/>
    </svg>
  );
}
