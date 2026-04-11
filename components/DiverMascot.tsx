"use client";

import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";

const MESSAGES: Record<string, string[]> = {
  "/": [
    "Hey! Let's get you revised! 🤿",
    "The ocean of knowledge awaits!",
    "Dive deep, learn fast! 🌊",
  ],
  "/upload": [
    "Drop your notes, I'll dive in! 📄",
    "Any PDF will do — I'm a great reader!",
    "Let's turn those notes into gold! ✨",
  ],
  "/session": [
    "You've got this! Keep swimming! 💪",
    "Every card makes you smarter!",
    "3 correct = a game credit! 🎮",
    "Wrong answer? I'll bring it back!",
  ],
  "/play": [
    "Time to sort some colours! 🎮",
    "Earn credits by studying first! 📚",
    "Even deep-sea divers need a break!",
  ],
  "/profile": [
    "Check out your dive log! 📊",
    "Look how far you've come! 🏆",
    "Keep studying to unlock more!",
  ],
};

function getMessages(pathname: string) {
  if (pathname.startsWith("/session")) return MESSAGES["/session"];
  return MESSAGES[pathname] ?? MESSAGES["/"];
}

export function DiverMascot({ className = "" }: { className?: string }) {
  const pathname = usePathname();
  const msgs = getMessages(pathname);
  const [msgIdx, setMsgIdx] = useState(0);
  const [showBubble, setShowBubble] = useState(true);

  // Rotate messages every 4 seconds
  useEffect(() => {
    const iv = setInterval(() => {
      setShowBubble(false);
      setTimeout(() => {
        setMsgIdx((i) => (i + 1) % msgs.length);
        setShowBubble(true);
      }, 300);
    }, 4000);
    return () => clearInterval(iv);
  }, [msgs.length]);

  // Reset on page change
  useEffect(() => {
    setMsgIdx(0);
    setShowBubble(true);
  }, [pathname]);

  return (
    <div className={`relative flex flex-col items-center ${className}`}>
      {/* Speech bubble */}
      {showBubble && (
        <div className="animate-speech-pop absolute -top-16 left-1/2 -translate-x-1/2 w-max max-w-[200px]">
          <div className="bg-white rounded-2xl px-3 py-2 shadow-lg border border-[#2a9d8f]/20 text-center relative">
            <p className="text-[#0f3460] text-xs font-semibold leading-tight">{msgs[msgIdx]}</p>
            {/* Bubble tail */}
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-3 h-3 bg-white border-r border-b border-[#2a9d8f]/20 rotate-45" />
          </div>
        </div>
      )}

      {/* Diver SVG */}
      <div className="animate-diver-bob">
        <svg width="90" height="130" viewBox="0 0 90 130" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Oxygen tank */}
          <rect x="57" y="42" width="13" height="32" rx="6" fill="#48cac0" stroke="#2a9d8f" strokeWidth="1.5"/>
          <rect x="59" y="38" width="9" height="6" rx="3" fill="#2a9d8f"/>

          {/* Body / wetsuit */}
          <ellipse cx="43" cy="70" rx="17" ry="24" fill="#1a3a5c"/>
          {/* Wetsuit stripe */}
          <ellipse cx="43" cy="70" rx="10" ry="22" fill="#0f2744" opacity="0.5"/>
          {/* Belt */}
          <rect x="27" y="78" width="32" height="5" rx="2.5" fill="#2a9d8f" opacity="0.8"/>

          {/* Left arm — waving */}
          <g className="animate-diver-wave" style={{ transformOrigin: "29px 60px" }}>
            <path d="M29 60 Q14 65 10 78" stroke="#1a3a5c" strokeWidth="9" strokeLinecap="round"/>
            {/* Glove */}
            <circle cx="10" cy="79" r="5" fill="#2a9d8f"/>
          </g>

          {/* Right arm */}
          <path d="M57 60 Q70 65 73 74" stroke="#1a3a5c" strokeWidth="9" strokeLinecap="round"/>
          <circle cx="73" cy="75" r="5" fill="#2a9d8f"/>

          {/* Head */}
          <circle cx="43" cy="34" r="18" fill="#f4a261"/>

          {/* Diving mask glass */}
          <rect x="27" y="25" width="32" height="20" rx="8" fill="#48cac0" opacity="0.6"/>
          <rect x="28" y="26" width="30" height="18" rx="7" fill="white" opacity="0.25"/>

          {/* Left eye lens */}
          <ellipse cx="36" cy="34" rx="7" ry="6" fill="white" opacity="0.9"/>
          <ellipse cx="36" cy="34" rx="4" ry="4" fill="#023e8a"/>
          <circle cx="34" cy="32" r="1.5" fill="white"/>

          {/* Right eye lens */}
          <ellipse cx="51" cy="34" rx="7" ry="6" fill="white" opacity="0.9"/>
          <ellipse cx="51" cy="34" rx="4" ry="4" fill="#023e8a"/>
          <circle cx="49" cy="32" r="1.5" fill="white"/>

          {/* Mask frame */}
          <rect x="27" y="25" width="32" height="20" rx="8" fill="none" stroke="#2a9d8f" strokeWidth="2.5"/>
          {/* Nose bridge */}
          <rect x="40" y="26" width="6" height="18" fill="#48cac0" opacity="0.4"/>

          {/* Regulator / mouthpiece */}
          <rect x="36" y="43" width="14" height="6" rx="3" fill="#1a3a5c"/>
          <circle cx="43" cy="46" r="3" fill="#2a9d8f"/>

          {/* Head strap */}
          <path d="M27 34 Q20 28 25 20" stroke="#2a9d8f" strokeWidth="2" fill="none"/>
          <path d="M59 34 Q66 28 62 20" stroke="#2a9d8f" strokeWidth="2" fill="none"/>

          {/* Fins */}
          <ellipse cx="33" cy="96" rx="14" ry="7" fill="#2a9d8f" transform="rotate(-15 33 96)"/>
          <ellipse cx="53" cy="96" rx="14" ry="7" fill="#2a9d8f" transform="rotate(15 53 96)"/>

          {/* Bubbles from regulator */}
          <circle className="animate-bubble-rise" cx="49" cy="43" r="3" fill="none" stroke="white" strokeWidth="1.2" opacity="0.7" style={{ animationDelay: "0s", animationDuration: "1.8s" }}/>
          <circle className="animate-bubble-rise" cx="53" cy="40" r="2" fill="none" stroke="white" strokeWidth="1" opacity="0.6" style={{ animationDelay: "0.6s", animationDuration: "2.2s" }}/>
          <circle className="animate-bubble-rise" cx="46" cy="38" r="1.5" fill="none" stroke="white" strokeWidth="1" opacity="0.5" style={{ animationDelay: "1.1s", animationDuration: "1.5s" }}/>
        </svg>
      </div>
    </div>
  );
}
