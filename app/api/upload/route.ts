import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { extractTextFromPdf } from "@/lib/pdf";
import { generateFlashcards } from "@/lib/llm";

export const maxDuration = 60;

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get("content-type") ?? "";

    // Demo mode — create session with mock cards
    if (contentType.includes("application/json")) {
      const body = await request.json();
      if (body.demo) {
        const cards = await generateFlashcards("", "Demo Session");
        const session = await db.session.create({
          data: {
            title: "Demo Session",
            pdfName: "demo.pdf",
            flashcards: {
              create: cards.map((c, i) => ({
                // Never pass c.id — let Prisma generate it to avoid
                // unique constraint violations when mock IDs are reused
                question: c.question,
                answer: c.answer,
                order: i,
              })),
            },
          },
        });
        return Response.json({ sessionId: session.id });
      }
    }

    // PDF upload mode
    const formData = await request.formData();
    const file = formData.get("pdf") as File | null;

    if (!file) {
      return Response.json({ error: "No PDF file provided" }, { status: 400 });
    }
    if (file.type !== "application/pdf") {
      return Response.json({ error: "Only PDF files are supported" }, { status: 400 });
    }
    if (file.size > 25 * 1024 * 1024) {
      return Response.json({ error: "File exceeds 25MB limit" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const pdfText = await extractTextFromPdf(buffer);

    if (!pdfText.trim()) {
      return Response.json(
        { error: "Could not extract text from PDF. Is it a scanned image?" },
        { status: 422 }
      );
    }

    const title = file.name.replace(/\.pdf$/i, "").replace(/_/g, " ");
    const cards = await generateFlashcards(pdfText, title);

    const session = await db.session.create({
      data: {
        title,
        pdfName: file.name,
        flashcards: {
          create: cards.map((c, i) => ({
            question: c.question,
            answer: c.answer,
            order: i,
          })),
        },
      },
    });

    return Response.json({ sessionId: session.id });
  } catch (err) {
    console.error("Upload error:", err);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
