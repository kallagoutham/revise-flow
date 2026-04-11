"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { useRouter } from "next/navigation";

type UploadState =
  | { status: "idle" }
  | { status: "uploading"; progress: number }
  | { status: "processing" }
  | { status: "error"; message: string };

export function UploadDropzone() {
  const [state, setState] = useState<UploadState>({ status: "idle" });
  const router = useRouter();

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (!file) return;

      if (file.type !== "application/pdf") {
        setState({ status: "error", message: "Only PDF files are supported." });
        return;
      }
      if (file.size > 25 * 1024 * 1024) {
        setState({ status: "error", message: "File must be under 25MB." });
        return;
      }

      setState({ status: "uploading", progress: 0 });

      const formData = new FormData();
      formData.append("pdf", file);

      try {
        // Simulate upload progress
        const progressInterval = setInterval(() => {
          setState((prev) => {
            if (prev.status !== "uploading") return prev;
            const next = Math.min(prev.progress + 15, 85);
            return { status: "uploading", progress: next };
          });
        }, 200);

        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        clearInterval(progressInterval);

        if (!res.ok) {
          const err = await res.json().catch(() => ({ error: "Upload failed" }));
          throw new Error(err.error ?? "Upload failed");
        }

        setState({ status: "processing" });

        const { sessionId } = await res.json();
        router.push(`/session/${sessionId}`);
      } catch (err) {
        setState({
          status: "error",
          message: err instanceof Error ? err.message : "Something went wrong.",
        });
      }
    },
    [router]
  );

  const isProcessing = state.status === "processing";

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [".pdf"] },
    maxFiles: 1,
    disabled: state.status === "uploading" || isProcessing,
  });

  if (isProcessing) {
    return (
      <div className="rounded-3xl bg-white shadow-lg p-10 flex flex-col items-center gap-5 text-center">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 rounded-full border-4 border-[#2a9d8f]/20" />
          <div className="absolute inset-0 rounded-full border-4 border-[#2a9d8f] border-t-transparent animate-spin" />
        </div>
        <div>
          <p className="font-semibold text-[#0f3460] text-lg">Generating your cards…</p>
          <p className="text-[#0f3460]/50 text-sm mt-1">
            Our AI is reading your notes. Hang tight!
          </p>
        </div>
        {/* Animated dots */}
        <div className="flex gap-2">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-2 h-2 rounded-full bg-[#2a9d8f] animate-pulse-soft"
              style={{ animationDelay: `${i * 0.3}s` }}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div
        {...getRootProps()}
        className={`rounded-3xl border-2 border-dashed transition-all duration-200 cursor-pointer p-10 flex flex-col items-center gap-4 text-center ${
          isDragActive
            ? "border-[#2a9d8f] bg-[#2a9d8f]/10 scale-[1.02]"
            : "border-[#2a9d8f]/30 bg-white hover:border-[#2a9d8f]/60 hover:bg-[#2a9d8f]/5"
        } ${state.status === "uploading" ? "opacity-70 cursor-not-allowed" : ""}`}
      >
        <input {...getInputProps()} />

        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#2a9d8f]/10 to-[#3b82f6]/10 border border-[#2a9d8f]/20 flex items-center justify-center">
          {state.status === "uploading" ? (
            <div className="relative w-8 h-8">
              <div className="absolute inset-0 rounded-full border-3 border-[#2a9d8f]/20" />
              <div className="absolute inset-0 rounded-full border-3 border-[#2a9d8f] border-t-transparent animate-spin" />
            </div>
          ) : (
            <svg
              className="w-8 h-8 text-[#2a9d8f]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          )}
        </div>

        {state.status === "uploading" ? (
          <div className="w-full">
            <p className="text-[#0f3460] font-medium mb-3">Uploading…</p>
            <div className="w-full h-2 bg-[#2a9d8f]/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#2a9d8f] to-[#3b82f6] rounded-full transition-all duration-300"
                style={{ width: `${state.progress}%` }}
              />
            </div>
            <p className="text-[#0f3460]/40 text-xs mt-2">{state.progress}%</p>
          </div>
        ) : (
          <>
            <div>
              <p className="text-[#0f3460] font-semibold">
                {isDragActive ? "Release to upload" : "Drop your PDF here"}
              </p>
              <p className="text-[#0f3460]/40 text-sm mt-1">Maximum file size 25MB</p>
            </div>
            <button className="px-6 py-2.5 bg-gradient-to-r from-[#2a9d8f] to-[#3b82f6] rounded-xl text-white text-sm font-semibold shadow hover:shadow-md hover:scale-105 transition-all duration-200">
              Browse files
            </button>
          </>
        )}
      </div>

      {state.status === "error" && (
        <div className="flex items-center gap-3 px-4 py-3 bg-red-50 border border-red-200 rounded-2xl text-red-600 text-sm">
          <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <span>{state.message}</span>
          <button
            onClick={() => setState({ status: "idle" })}
            className="ml-auto text-red-400 hover:text-red-600"
          >
            ✕
          </button>
        </div>
      )}

      {/* Demo button */}
      <div className="text-center">
        <p className="text-[#0f3460]/30 text-xs mb-2">or try a demo</p>
        <button
          onClick={async () => {
            setState({ status: "processing" });
            try {
              const res = await fetch("/api/upload", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ demo: true }),
              });
              if (!res.ok) throw new Error("Demo failed");
              const { sessionId } = await res.json();
              router.push(`/session/${sessionId}`);
            } catch {
              setState({ status: "error", message: "Demo failed. Try again." });
            }
          }}
          disabled={isProcessing}
          className="text-[#2a9d8f] text-sm font-medium hover:underline disabled:opacity-40"
        >
          Start with sample flashcards →
        </button>
      </div>
    </div>
  );
}
