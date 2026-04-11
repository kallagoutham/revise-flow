import { BottomNav } from "@/components/BottomNav";
import { TopBar } from "@/components/TopBar";
import { UploadDropzone } from "@/components/UploadDropzone";
import { ResumeSessionBanner } from "@/components/ResumeSessionBanner";
import { DiverMascot } from "@/components/DiverMascot";

export default function UploadPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#e8f4f8] to-[#dbeafe] pb-24">
      <TopBar />
      <main className="max-w-md mx-auto px-5 pt-8">
        <div className="flex items-end gap-4 mb-6">
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-[#0f3460] mb-1">Start a session</h1>
            <p className="text-[#0f3460]/50 text-sm">
              Upload a PDF and we'll generate revision flashcards instantly.
            </p>
          </div>
          <DiverMascot className="shrink-0 scale-100 origin-bottom-right" />
        </div>
        {/* Resume banner — shows if a session was saved */}
        <ResumeSessionBanner />
        <UploadDropzone />
      </main>
      <BottomNav />
    </div>
  );
}
