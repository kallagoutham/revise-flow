# ReviseFlow

A last-minute revision app for students with short attention spans. Upload a PDF, get AI-generated flashcards, study fast — with a water sort mini-game for breaks.

## Stack

- **Next.js 15** (App Router)
- **TypeScript**
- **Tailwind CSS v4**
- **Prisma 7 + SQLite** (via libsql adapter)
- **Anthropic Claude** (Haiku) for flashcard generation
- **pdf-parse** for PDF text extraction

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Copy env file and add your API key (optional — app works with mock cards without it)
cp .env.example .env.local

# 3. Push database schema
npx prisma db push

# 4. Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `ANTHROPIC_API_KEY` | Optional | Claude API key for AI flashcard generation. Without it, the app uses 8 built-in mock flashcards. |

## Features

- **PDF Upload** — drag-and-drop or click to browse (max 25MB)
- **AI Flashcards** — Claude Haiku generates 8–15 concise study cards from your PDF
- **Revision Mode** — flip cards, mark correct/wrong, wrong cards re-queue automatically
- **Session Timer** — 10-minute countdown keeps sessions focused
- **Score & Streak** — live feedback on performance
- **Water Sort Game** — 3-level colour-sort puzzle as a brain break
- **Demo Mode** — works fully without any PDF or API key

## Project Structure

```
app/
  page.tsx              # Landing page
  upload/page.tsx       # PDF upload UI
  session/[id]/page.tsx # Revision session
  play/page.tsx         # Water sort game
  profile/page.tsx      # Profile stub
  api/
    upload/route.ts     # PDF → flashcard pipeline
    sessions/[id]/route.ts

components/
  FlashCard.tsx         # Flippable card with CSS 3D
  SessionClient.tsx     # Full revision session logic
  UploadDropzone.tsx    # react-dropzone + progress
  WaterSortGame.tsx     # Playable water sort puzzle
  BottomNav.tsx         # Tab navigation
  TopBar.tsx            # Header with score/streak
  Bubbles.tsx           # Floating bubble animation
  WaveBackground.tsx    # SVG wave layers

lib/
  db.ts                 # Prisma singleton (libsql adapter)
  llm.ts                # Anthropic Claude integration + mock fallback
  pdf.ts                # pdf-parse wrapper
  waterSort.ts          # Game logic (pour, validate, solve detection)
  types.ts              # Shared TypeScript types
```

## Swapping the LLM

Edit `lib/llm.ts`. The `generateFlashcards(pdfText, title)` function is the only integration point. It returns `Flashcard[]`.

## Design

Water / ocean theme throughout: soft gradients (`#0f3460` → `#2a9d8f`), rounded cards, floating bubbles, SVG wave backgrounds, mobile-first layout.
