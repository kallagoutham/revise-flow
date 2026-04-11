import Groq from "groq-sdk";
import type { Flashcard } from "./types";

const MOCK_FLASHCARDS: Flashcard[] = [
  {
    id: "mock-1",
    question: "What is the powerhouse of the cell?",
    answer:
      "The mitochondria. They produce ATP through cellular respiration, providing energy for cellular functions.",
  },
  {
    id: "mock-2",
    question: "What does DNA stand for?",
    answer:
      "Deoxyribonucleic Acid — the molecule that carries genetic information in all living organisms.",
  },
  {
    id: "mock-3",
    question: "What is Newton's First Law of Motion?",
    answer:
      "An object at rest stays at rest, and an object in motion stays in motion, unless acted upon by an external force.",
  },
  {
    id: "mock-4",
    question: "What is the formula for kinetic energy?",
    answer: "KE = ½mv² where m is mass in kg and v is velocity in m/s.",
  },
  {
    id: "mock-5",
    question: "What is the difference between mitosis and meiosis?",
    answer:
      "Mitosis produces 2 identical diploid cells (for growth/repair). Meiosis produces 4 genetically unique haploid cells (for reproduction).",
  },
  {
    id: "mock-6",
    question: "What is photosynthesis?",
    answer:
      "The process by which plants convert light energy, CO₂, and water into glucose and oxygen. Equation: 6CO₂ + 6H₂O + light → C₆H₁₂O₆ + 6O₂",
  },
  {
    id: "mock-7",
    question: "What is Ohm's Law?",
    answer:
      "V = IR — Voltage equals Current multiplied by Resistance. Units: Volts, Amperes, Ohms.",
  },
  {
    id: "mock-8",
    question: "Define osmosis.",
    answer:
      "The movement of water molecules from a region of lower solute concentration to higher solute concentration through a semipermeable membrane.",
  },
];

const PROMPT = (title: string, text: string) =>
  `You are a study assistant. Generate concise revision flashcards from the following text.

Rules:
- Create 8–15 flashcards
- Each question should be short and specific
- Each answer should be clear and complete but not too long (2–4 sentences max)
- Cover key concepts, definitions, and facts from the text
- Avoid duplicate topics
- Return ONLY a valid JSON array, no markdown fences, no explanation, no extra text

Format:
[
  { "id": "1", "question": "...", "answer": "..." }
]

Text from "${title}":
${text.slice(0, 8000)}`;

export async function generateFlashcards(
  pdfText: string,
  title: string
): Promise<Flashcard[]> {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    console.log("No GROQ_API_KEY — returning mock flashcards");
    return MOCK_FLASHCARDS;
  }

  const groq = new Groq({ apiKey });

  const completion = await groq.chat.completions.create({
    model: "llama-3.1-8b-instant", // free tier, very fast
    messages: [{ role: "user", content: PROMPT(title, pdfText) }],
    temperature: 0.4,
    max_tokens: 2048,
  });

  const raw = completion.choices[0]?.message?.content?.trim() ?? "";
  const jsonStr = raw.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
  const cards = JSON.parse(jsonStr) as Flashcard[];

  return cards.map((card, i) => ({
    id: card.id ?? String(i + 1),
    question: card.question,
    answer: card.answer,
  }));
}
