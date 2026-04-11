import { BottomNav } from "@/components/BottomNav";
import { TopBar } from "@/components/TopBar";
import { ProfileStats } from "@/components/ProfileStats";
import { DiverMascot } from "@/components/DiverMascot";

export default function ProfilePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#e8f4f8] to-[#dbeafe] pb-24">
      <TopBar />
      <main className="max-w-md mx-auto px-5 pt-6">
        <div className="flex items-end gap-4 mb-6">
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-[#0f3460] mb-1">Your dive log</h1>
            <p className="text-[#0f3460]/50 text-sm">Track your progress and streaks.</p>
          </div>
          <DiverMascot className="shrink-0 scale-100 origin-bottom-right" />
        </div>
        <ProfileStats />
      </main>
      <BottomNav />
    </div>
  );
}
