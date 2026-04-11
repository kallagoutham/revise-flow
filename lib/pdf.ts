import { createRequire } from "node:module";
const require = createRequire(import.meta.url);

// Import from the internal lib path — avoids pdf-parse v1's known bug where
// the main index.js runs readFileSync on a test file at module load time,
// which crashes when bundled by Next.js/Turbopack.
const pdfParse = require("pdf-parse/lib/pdf-parse.js") as (
  buf: Buffer
) => Promise<{ text: string; numpages: number }>;

export async function extractTextFromPdf(buffer: Buffer): Promise<string> {
  const data = await pdfParse(buffer);
  const text = data.text.replace(/\n{3,}/g, "\n\n").trim();
  return text;
}
