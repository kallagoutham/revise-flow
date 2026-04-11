import { BottomNav } from "@/components/BottomNav";
import { TopBar } from "@/components/TopBar";

export default function ProfilePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#e8f4f8] to-[#dbeafe] pb-24">
      <TopBar />
      <main className="max-w-md mx-auto px-5 pt-10 flex flex-col items-center gap-8">
        {/* Avatar */}
        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#2a9d8f] to-[#3b82f6] flex items-center justify-center shadow-lg">
          <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
            />
          </svg>
        </div>

        <div className="text-center">
          <h1 className="text-2xl font-bold text-[#0f3460]">Your Profile</h1>
          <p className="text-[#0f3460]/50 text-sm mt-1">Track your learning progress</p>
        </div>

        {/* Stats */}
        <div className="w-full grid grid-cols-3 gap-3">
          {[
            { label: "Sessions", value: "—" },
            { label: "Cards Done", value: "—" },
            { label: "Best Streak", value: "—" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-white rounded-2xl p-4 text-center shadow-sm border border-[#2a9d8f]/10"
            >
              <div className="text-2xl font-bold text-[#0f3460]">{stat.value}</div>
              <div className="text-[#0f3460]/40 text-xs mt-1">{stat.label}</div>
            </div>
          ))}
        </div>

        <p className="text-[#0f3460]/40 text-sm text-center">
          Complete revision sessions to see your stats here.
        </p>
      </main>
      <BottomNav />
    </div>
  );
}
