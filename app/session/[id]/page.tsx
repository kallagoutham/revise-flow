import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import { SessionClient } from "@/components/SessionClient";

export default async function SessionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const session = await db.session.findUnique({
    where: { id },
    include: { flashcards: { orderBy: { order: "asc" } } },
  });

  if (!session) notFound();

  const flashcards = session.flashcards.map((c) => ({
    id: c.id,
    question: c.question,
    answer: c.answer,
  }));

  return (
    <SessionClient
      sessionId={session.id}
      title={session.title}
      flashcards={flashcards}
    />
  );
}
