import { WaterSortGame } from "@/components/WaterSortGame";
import { BottomNav } from "@/components/BottomNav";
import { TopBar } from "@/components/TopBar";
import { DiverMascot } from "@/components/DiverMascot";

export default function PlayPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#e8f4f8] to-[#c9e8f5] pb-24 flex flex-col">
      <TopBar showSettings />
      <div className="flex justify-center pt-2 pb-0">
        <DiverMascot className="scale-100 origin-bottom" />
      </div>
      <main className="flex-1 flex flex-col max-w-md mx-auto w-full px-5 pt-2">
        <WaterSortGame />
      </main>
      <BottomNav />
    </div>
  );
}
