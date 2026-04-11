import { BottomNav } from "@/components/BottomNav";
import { TopBar } from "@/components/TopBar";
import { UploadDropzone } from "@/components/UploadDropzone";
import { ResumeSessionBanner } from "@/components/ResumeSessionBanner";

export default function UploadPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#e8f4f8] to-[#dbeafe] pb-24">
      <TopBar />
      <main className="max-w-md mx-auto px-5 pt-8">
        <h1 className="text-2xl font-bold text-[#0f3460] mb-2">Start a session</h1>
        <p className="text-[#0f3460]/50 text-sm mb-6">
          Upload a PDF and we'll generate revision flashcards instantly.
        </p>
        {/* Resume banner — shows if a session was saved */}
        <ResumeSessionBanner />
        <UploadDropzone />
      </main>
      <BottomNav />
    </div>
  );
}
