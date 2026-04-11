"use client";

const BUBBLES = [
  { size: 8, left: "10%", delay: "0s", duration: "4s" },
  { size: 12, left: "25%", delay: "1.2s", duration: "5s" },
  { size: 6, left: "40%", delay: "0.5s", duration: "3.5s" },
  { size: 10, left: "60%", delay: "2s", duration: "4.5s" },
  { size: 14, left: "75%", delay: "0.8s", duration: "6s" },
  { size: 7, left: "88%", delay: "1.5s", duration: "4s" },
  { size: 9, left: "50%", delay: "3s", duration: "5.5s" },
];

export function Bubbles() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {BUBBLES.map((b, i) => (
        <div
          key={i}
          className="absolute bottom-0 rounded-full border border-white/20 bg-white/5 animate-float-up"
          style={{
            width: b.size,
            height: b.size,
            left: b.left,
            animationDelay: b.delay,
            animationDuration: b.duration,
          }}
        />
      ))}
    </div>
  );
}
