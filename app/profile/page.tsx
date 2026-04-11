import { BottomNav } from "@/components/BottomNav";
import { TopBar } from "@/components/TopBar";
import { ProfileStats } from "@/components/ProfileStats";

export default function ProfilePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#e8f4f8] to-[#dbeafe] pb-24">
      <TopBar />
      <main className="max-w-md mx-auto px-5 pt-8">
        <ProfileStats />
      </main>
      <BottomNav />
    </div>
  );
}
