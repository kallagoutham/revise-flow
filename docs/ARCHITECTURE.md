# ReviseFlow — Technical Architecture

> Companion document to the [Devpost submission](https://devpost.com/software/reviseflow)
> (Code-A-Site hackathon — ShreyasReddy2401 Gaddampally, Goutham Kalla).
> The Devpost page describes *what* ReviseFlow does; this document describes *how* it is built.

---

## 1. System overview

ReviseFlow is a single Next.js application — there is no separate backend service. Everything
runs in one process: React Server Components render the pages, two Route Handlers expose the
API, and a local SQLite file holds the durable data.

```
┌──────────────────────── Browser ─────────────────────────┐
│  React 19 client components                              │
│  ├─ UploadDropzone      (react-dropzone, multipart POST)  │
│  ├─ SessionClient       (study loop, timer, requeue)      │
│  ├─ WaterSortGame       (credit-gated puzzle)             │
│  ├─ ProfileStats        (aggregate stats)                 │
│  └─ ThemeProvider       (day/night context)               │
│                                                           │
│  localStorage  ── rf_* keys: progress, credits, stats,    │
│                   game state, theme                       │
└───────────────┬───────────────────────────────────────────┘
                │ fetch / RSC payload
┌───────────────▼─────────── Next.js 16 (App Router) ───────┐
│  Server Components                                        │
│  └─ app/session/[id]/page.tsx  → direct Prisma read       │
│                                                           │
│  Route Handlers (Node.js runtime)                         │
│  ├─ POST /api/upload           → ingest pipeline          │
│  └─ GET  /api/sessions/[id]    → session JSON             │
│                                                           │
│  lib/pdf.ts ──► pdf-parse ──► plain text                  │
│  lib/llm.ts ──► Groq SDK ────► llama-3.1-8b-instant       │
│  lib/db.ts  ──► Prisma 7 + @prisma/adapter-libsql         │
└───────────────┬───────────────────────────────────────────┘
                │ file:./prisma/dev.db
        ┌───────▼────────┐          ┌──────────────────┐
        │  SQLite        │          │  Groq API        │
        │  Session       │          │  (external LLM)  │
        │  Flashcard     │          └──────────────────┘
        └────────────────┘
```

### Deliberate split: server state vs. client state

The single most important architectural decision is that **content lives on the server and
progress lives in the browser**.

| Concern | Where | Why |
|---|---|---|
| Generated flashcards, session title, PDF name | SQLite via Prisma | Immutable once generated; must survive a shared URL and be re-fetchable |
| Study queue position, timer, per-card results | `localStorage` | High-frequency writes (every second, every answer); no auth system exists to key them to a user |
| Credits, cumulative stats, game board | `localStorage` | Same reason — per-device, no login |
| Day/night theme | `localStorage` + `data-theme` attribute | Must apply before paint |

There is no user table and no auth. A session is addressable purely by its `cuid`, which
keeps the hackathon scope small: anyone with the URL can study the deck, and their *own*
progress through it is private to their browser. The cost of this trade is that progress does
not roam across devices — see [§8](#8-known-limitations).

---

## 2. Technology stack

| Layer | Choice | Version (from `package.json`) |
|---|---|---|
| Framework | Next.js, App Router | `16.2.3` |
| UI runtime | React / React DOM | `19.2.4` |
| Language | TypeScript | `^5` |
| Styling | Tailwind CSS (PostCSS plugin) | `^4` |
| ORM | Prisma Client + `@prisma/adapter-libsql` | `^7.7.0` |
| Database | SQLite (libSQL driver adapter) | `@libsql/client ^0.17.2` |
| LLM | Groq SDK → `llama-3.1-8b-instant` | `groq-sdk ^1.1.2` |
| PDF text extraction | `pdf-parse` | `1.1.1` |
| File input | `react-dropzone` | `^15.0.0` |
| Animation | CSS keyframes + hand-authored SVG | — |

> **Note on versions.** The Devpost write-up says "Next.js 15"; the committed lockfile is on
> Next.js 16.2.3 with React 19. The Prisma driver-adapter setup below only exists because of
> the Prisma 7 changes described in [§4](#4-persistence-layer).

`framer-motion`, `@anthropic-ai/sdk` and `@google/generative-ai` are present in
`package.json` as residue from the build (the Gemini→Groq pivot noted on Devpost). Only
`groq-sdk` is on the live code path.

---

## 3. The ingest pipeline — `POST /api/upload`

This is the only write path in the application. It is a Route Handler with
`export const maxDuration = 60`, because PDF parsing plus a Groq completion can exceed the
default serverless budget.

```
multipart/form-data  ─┐
                      ├─► validate ──► Buffer ──► extractTextFromPdf ──► generateFlashcards ──► db.session.create ──► { sessionId }
application/json     ─┘   (demo mode skips parse + LLM, uses mock deck)
```

### 3.1 Content-type branching

The handler serves two shapes on one endpoint:

- `application/json` with `{ "demo": true }` → creates a session from the built-in mock deck,
  with no file and no LLM call. This is what makes the app demoable without a Groq key.
- `multipart/form-data` with a `pdf` field → the real pipeline.

### 3.2 Validation gates

Enforced server-side in [`app/api/upload/route.ts`](../app/api/upload/route.ts), and mirrored
client-side in [`components/UploadDropzone.tsx`](../components/UploadDropzone.tsx) for fast
feedback:

| Check | Failure response |
|---|---|
| File present | `400 No PDF file provided` |
| `file.type === "application/pdf"` | `400 Only PDF files are supported` |
| `file.size ≤ 25 MB` | `400 File exceeds 25MB limit` |
| Extracted text non-empty | `422 Could not extract text from PDF. Is it a scanned image?` |

The `422` is the meaningful one: `pdf-parse` succeeds on a scanned/image-only PDF but returns
an empty string, so the emptiness check is what distinguishes "unparseable" from "broken".

### 3.3 PDF extraction — the Turbopack workaround

[`lib/pdf.ts`](../lib/pdf.ts) does not import `pdf-parse` normally:

```ts
const require = createRequire(import.meta.url);
const pdfParse = require("pdf-parse/lib/pdf-parse.js");
```

`pdf-parse@1.1.1`'s `index.js` executes a `readFileSync` against a bundled test PDF at module
load time when it detects it isn't running under its own test harness. Under Turbopack that
file isn't in the bundle output, so a plain `import pdfParse from "pdf-parse"` crashes the
route at import time — before any request is handled. Requiring the internal
`lib/pdf-parse.js` entry point bypasses the debug block entirely.

After extraction the text is normalised — runs of 3+ newlines collapse to 2 — to strip page
gutters that would otherwise waste prompt tokens.

### 3.4 Flashcard generation

[`lib/llm.ts`](../lib/llm.ts) holds the whole LLM integration in ~100 lines.

**Model parameters:**

| Parameter | Value | Rationale |
|---|---|---|
| `model` | `llama-3.1-8b-instant` | Free Groq tier; sub-second generation keeps upload→study under the perceived-wait threshold |
| `temperature` | `0.4` | Low enough for factual extraction, high enough to avoid near-duplicate questions |
| `max_tokens` | `2048` | Comfortably fits 15 cards at 2–4 sentences per answer |

**Input truncation.** The prompt slices the document at `text.slice(0, 8000)` characters
(~2k tokens). This is a hard cap, not a summarisation step — beyond that point the tail of a
long PDF is simply not seen by the model. See [§8](#8-known-limitations).

**Prompt contract.** The system asks for 8–15 cards as a bare JSON array with `id`,
`question`, `answer`, explicitly forbidding markdown fences. Because instruct models fence
JSON anyway, the response is defensively de-fenced before parsing:

```ts
const jsonStr = raw.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
const cards = JSON.parse(jsonStr) as Flashcard[];
```

Card IDs are then re-derived positionally (`card.id ?? String(i + 1)`) so a model that omits
`id` still yields a well-formed deck.

**Graceful degradation.** If `GROQ_API_KEY` is unset, `generateFlashcards` returns
`MOCK_FLASHCARDS` — 8 hand-written science cards — instead of throwing. The app is fully
functional with zero configuration, which is what makes the demo path work for a judge who
clones the repo cold.

### 3.5 Persistence and the ID collision trap

Cards are written in a single nested `create`, so the session and its flashcards land in one
transaction:

```ts
const session = await db.session.create({
  data: {
    title, pdfName,
    flashcards: { create: cards.map((c, i) => ({ question: c.question, answer: c.answer, order: i })) },
  },
});
```

Note what is *not* passed: `c.id`. The LLM's `"1"`, `"2"`, `"3"` ids (and the fixed
`mock-1…mock-8` ids) would collide on `Flashcard.id`'s primary key across repeat uploads.
Dropping them lets Prisma mint a fresh `cuid` per card, and `order: i` preserves the model's
intended sequence independently of ID generation.

---

## 4. Persistence layer

### 4.1 Schema — [`prisma/schema.prisma`](../prisma/schema.prisma)

```prisma
model Session {
  id         String      @id @default(cuid())
  title      String
  createdAt  DateTime    @default(now())
  updatedAt  DateTime    @updatedAt
  pdfName    String
  flashcards Flashcard[]
}

model Flashcard {
  id        String   @id @default(cuid())
  sessionId String
  session   Session  @relation(fields: [sessionId], references: [id], onDelete: Cascade)
  question  String
  answer    String
  order     Int
  createdAt DateTime @default(now())
}
```

Two tables, one relation. `onDelete: Cascade` means deleting a session reaps its cards.
`order` is an explicit integer rather than relying on insertion order, because SQLite gives
no ordering guarantee without an `ORDER BY` — every read uses
`orderBy: { order: "asc" }`.

### 4.2 Prisma 7 driver adapters

Prisma 7 removed the `url` field from the `datasource` block; the connection is supplied at
runtime through a driver adapter instead. [`lib/db.ts`](../lib/db.ts):

```ts
const dbPath = path.join(process.cwd(), "prisma", "dev.db");
const adapter = new PrismaLibSql({ url: `file:${dbPath}` });
return new PrismaClient({ adapter } as never);
```

Two consequences worth knowing:

1. **`prisma.config.ts` is the CLI's source of truth.** The schema file has no URL, so
   `prisma db push` reads `datasource.url` from
   [`prisma.config.ts`](../prisma.config.ts) — this replaced the old `.env` +
   `env("DATABASE_URL")` convention, and is the "Prisma v7 environment file structure" change
   called out on Devpost.
2. **The path is resolved absolutely.** `process.cwd()` + `prisma/dev.db` avoids the
   relative-path ambiguity between the Next dev server's CWD and the Prisma CLI's.

The client is memoised on `globalThis` outside production so Next.js hot reload doesn't leak
a new connection pool on every file save.

---

## 5. The study loop — [`components/SessionClient.tsx`](../components/SessionClient.tsx)

The session page is a **Server Component that reads Prisma directly** — no `fetch` to the
API route — and hands a plain array of cards to a client component:

```
app/session/[id]/page.tsx   (server)  ── db.session.findUnique ──► SessionClient (client)
```

`GET /api/sessions/[id]` exists in parallel for clients that need the deck as JSON, but the
page itself skips the HTTP hop.

### 5.1 State model

```ts
queue:        Flashcard[]   // mutable working queue, grows when answers are wrong
currentIndex: number        // pointer into queue
results:      { cardId, correct }[]   // append-only answer log
timeLeft:     number        // seconds, ticks down from 600
```

Everything derived — accuracy, streak, progress bar — is computed from `results` on each
render rather than stored, so there is exactly one source of truth per fact.

### 5.2 The re-queue algorithm

This is ReviseFlow's version of spaced repetition, and it is deliberately simple:

```ts
const REQUEUE_AFTER = 3;
// on a wrong answer:
const insertAt = Math.min(currentIndex + REQUEUE_AFTER, next.length);
next.splice(insertAt, 0, currentCard);
```

A missed card is spliced back in **three positions ahead of the current pointer**, not pushed
to the end. The effect is a short, bounded interval — long enough that you aren't answering
the same card twice in a row from working memory, short enough that you meet it again inside
the same 10-minute session. Since the queue is a plain array and the pointer only moves
forward, a card missed repeatedly keeps re-inserting, and the queue lengthens until it is
answered correctly.

Termination has two paths:

- **Queue exhausted** — `currentIndex + 1 >= queue.length` on a *correct* answer. The
  `correct` guard is what makes it correct: a wrong answer at the tail has just extended the
  queue, so the session must continue.
- **Timer expiry** — the 600-second countdown hits zero and forces `finished`.

Both paths call `recordSessionStats(results)` and then `clearStudyProgress(sessionId)`, so a
completed session stops offering itself for resume.

`queueRef` mirrors `queue` in a ref because the length check runs inside a `setTimeout`
callback fired 350 ms later (to let the card's exit animation play), by which point the
closed-over `queue` value is stale.

### 5.3 Auto-save

A `useEffect` writes the full `StudyProgress` object to `localStorage` on every state change
— including each timer tick, so a mid-session reload restores the countdown to the second.
Writes are skipped once `finished` is true so a completed session isn't resurrected.

On mount, `SessionClient` reads saved progress *during initial render* (guarded by
`typeof window !== "undefined"`) and seeds `useState` from it, avoiding a flash of the
default queue before restoration.

---

## 6. The credit economy — [`lib/store.ts`](../lib/store.ts)

The reward loop is 3 correct answers → 1 credit → 1 puzzle level.

```
answer correct ──► addCorrectAnswer()
                     correctSinceLastCredit++
                     └─ at 3 ──► balance++, counter := 0, "+1 Credit" toast
                                    │
/play  ──► startGame(level) ──► spendCredit()  ──► balance-- (or refuse if 0)
```

`addCorrectAnswer()` and `spendCredit()` are the only mutators, and both read-modify-write
the `rf_credits` key. `spendCredit()` returns `false` on an empty balance, which is the gate
`WaterSortGame` checks before constructing a board — the game cannot be entered without
paying.

One nuance: **a saved game is resumable for free.** On mount, `WaterSortGame` restores
`rf_game` if present and calls `resumeGame()`, which bypasses `spendCredit()`. Credits buy a
*new* level, not each visit to the page. Solving a level clears `rf_game`, so the next level
costs a credit again.

### 6.1 localStorage key map

All keys are `rf_`-prefixed to avoid collisions on shared origins.

| Key | Shape | Written by |
|---|---|---|
| `rf_session_<sessionId>` | `StudyProgress` | `SessionClient` auto-save |
| `rf_last_session_id` | `string` | `saveStudyProgress` |
| `rf_credits` | `{ balance, correctSinceLastCredit }` | `addCorrectAnswer`, `spendCredit` |
| `rf_stats` | `{ totalSessions, totalAnswered, totalCorrect, bestStreak, creditsEarned }` | `recordSessionStats` |
| `rf_game` | `GameProgress` | `WaterSortGame` effect |
| `rf_theme` | `"day" \| "night"` | `ThemeProvider` |

Every accessor is wrapped in `try/catch` returning a default. This is not defensive
decoration — Safari private mode throws on `localStorage.setItem`, and a malformed value from
an older build would otherwise throw during render and blank the page.

`rf_last_session_id` is what powers `ResumeSessionBanner` on the landing page: it is the
single pointer that lets the app offer "continue where you left off" without a session index.

### 6.2 Stats aggregation

`recordSessionStats()` folds a finished session's `results` into the cumulative `rf_stats`
record. `bestStreak` is computed by a single forward pass over `results` tracking the longest
run of `correct: true`, then `Math.max`'d against the stored all-time best — so the stat is
"longest streak ever", not "streak in the last session".

---

## 7. Water Sort — [`lib/waterSort.ts`](../lib/waterSort.ts)

The mini-game is pure functions over an immutable `Tube[]`, which is what makes it trivially
serialisable to `localStorage` and trivially testable.

```ts
type Tube = { id: number; layers: string[] };   // bottom → top, max 4
```

Three levels are declared as literal arrays. The rules:

- **`canPour(from, to)`** — source non-empty, destination below the 4-layer cap, and either
  destination empty or its top colour matches the source's top colour.
- **`pourLiquid(tubes, fromId, toId)`** — counts the consecutive same-colour run from the top
  of the source, moves `min(run, spaceInDestination)` layers, and returns a **new** array
  (`tubes.map(t => ({...t, layers: [...t.layers]}))`) rather than mutating.
- **`isSolved(tubes)`** — every tube is either empty or holds exactly 4 layers of one colour.

Because `pourLiquid` never mutates, React state updates are plain `setGame(next)` with no
manual change detection, and the persisted board is always a consistent snapshot.

---

## 8. Known limitations

Honest constraints of the hackathon build, in rough order of impact:

1. **8000-character prompt cap.** Long PDFs are truncated, not chunked or summarised —
   flashcards only ever cover the beginning of a large document.
2. **No per-user isolation.** Session URLs are unauthenticated `cuid`s; anyone with the link
   reads the deck. Progress is per-browser, so it doesn't roam across devices, and clearing
   site data erases all credits and stats.
3. **SQLite on local disk.** `lib/db.ts` points at `prisma/dev.db` under `process.cwd()`,
   which does not survive a serverless deploy with an ephemeral filesystem. A hosted
   deployment needs libSQL/Turso over HTTP — the adapter is already libSQL, so this is a URL
   change plus credentials, not a rewrite.
4. **Unvalidated LLM output.** `JSON.parse` on the de-fenced completion has no schema check
   and no retry; a malformed response surfaces as a `500` from the upload route.
5. **Simulated upload progress.** `UploadDropzone` animates 0→85 % on a timer because `fetch`
   exposes no upload progress events; the bar is a perceived-latency device, not a
   measurement.
6. **No test suite.** `lib/waterSort.ts` and the re-queue logic are the two pure-ish units
   that most deserve one.
7. **Unused dependencies.** `framer-motion`, `@anthropic-ai/sdk`, `@google/generative-ai`,
   `better-sqlite3` and `uuid` remain in `package.json` after the Gemini→Groq pivot.

---

## 9. Roadmap (from the Devpost submission)

- DOCX and image (OCR) ingestion alongside PDF
- Multi-day spaced-repetition scheduling — the interval constant becomes a per-card schedule
- Multiplayer study rooms with real-time competition
- Additional mini-games spending the same credit balance

Each of these pushes on the same architectural seam: **items 2 and 3 require moving
`localStorage` state into the database behind real user accounts**, which is the single
largest refactor the current design implies.
