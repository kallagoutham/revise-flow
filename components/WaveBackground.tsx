export function WaveBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Deep wave layers */}
      <svg
        className="absolute bottom-0 w-[200%] animate-wave"
        viewBox="0 0 1440 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ animationDuration: "8s" }}
      >
        <path
          d="M0,100 C240,160 480,40 720,100 C960,160 1200,40 1440,100 L1440,200 L0,200 Z"
          fill="rgba(42,157,143,0.15)"
        />
      </svg>
      <svg
        className="absolute bottom-0 w-[200%] animate-wave"
        viewBox="0 0 1440 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ animationDuration: "12s", animationDelay: "-4s" }}
      >
        <path
          d="M0,120 C360,60 720,160 1080,120 C1260,100 1360,130 1440,120 L1440,200 L0,200 Z"
          fill="rgba(59,130,246,0.1)"
        />
      </svg>
      {/* Radial glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full bg-[#2a9d8f]/10 blur-3xl" />
    </div>
  );
}
