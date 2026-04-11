import { NextRequest } from "next/server";
import { db } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const session = await db.session.findUnique({
    where: { id },
    include: {
      flashcards: { orderBy: { order: "asc" } },
    },
  });

  if (!session) {
    return Response.json({ error: "Session not found" }, { status: 404 });
  }

  return Response.json({
    id: session.id,
    title: session.title,
    pdfName: session.pdfName,
    flashcards: session.flashcards.map((c) => ({
      id: c.id,
      question: c.question,
      answer: c.answer,
    })),
  });
}
