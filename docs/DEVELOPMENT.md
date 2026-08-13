# ReviseFlow — Development Guide

## Prerequisites

- Node.js 20 or newer (Next.js 16 requirement)
- npm
- A Groq API key — free at [console.groq.com](https://console.groq.com) — **optional**

## Setup

```bash
git clone https://github.com/kallagoutham/revise-flow.git
cd revise-flow
npm install

cp .env.example .env.local     # then paste your GROQ_API_KEY
npx prisma db push             # creates prisma/dev.db from the schema
npm run dev
```

Open <http://localhost:3000>.

**Without a key the app still works end to end** — `lib/llm.ts` detects the missing
`GROQ_API_KEY` and returns 8 built-in mock flashcards instead of calling the API. Every
feature except real PDF comprehension is exercisable offline.

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `GROQ_API_KEY` | No | Enables real flashcard generation via `llama-3.1-8b-instant`. Absent → mock deck. |

The SQLite connection string is **not** an environment variable. Prisma 7 moved it: the CLI
reads `datasource.url` from [`prisma.config.ts`](../prisma.config.ts), and the runtime client
builds it in [`lib/db.ts`](../lib/db.ts) from `process.cwd()`.

## Scripts

| Command | Effect |
|---|---|
| `npm run dev` | Next dev server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint (`eslint-config-next`) |
| `npx prisma db push` | Sync `schema.prisma` → `prisma/dev.db` |
| `npx prisma studio` | Browse the SQLite data |

There is no test runner configured.

## Working on the code

Read [`ARCHITECTURE.md`](./ARCHITECTURE.md) first — particularly §1 (the server-state /
client-state split) and §5.2 (the re-queue algorithm), which are the two decisions that
explain most of the codebase.

| I want to change… | Start here |
|---|---|
| Prompt, model, temperature, mock deck | [`lib/llm.ts`](../lib/llm.ts) |
| PDF text extraction | [`lib/pdf.ts`](../lib/pdf.ts) |
| Study loop, timer, re-queue interval | [`components/SessionClient.tsx`](../components/SessionClient.tsx) |
| Credit rate, stats, any persisted key | [`lib/store.ts`](../lib/store.ts) |
| Puzzle rules or levels | [`lib/waterSort.ts`](../lib/waterSort.ts) |
| Schema | [`prisma/schema.prisma`](../prisma/schema.prisma), then `npx prisma db push` |
| Ocean scenes / mascot | `components/DayScene.tsx`, `NightScene.tsx`, `DiverMascot.tsx` |

Tunable constants worth knowing:

```ts
SESSION_DURATION = 10 * 60   // components/SessionClient.tsx — session length, seconds
REQUEUE_AFTER    = 3         // components/SessionClient.tsx — positions ahead to reinsert a missed card
CORRECT_PER_CREDIT = 3       // lib/store.ts — correct answers per game credit
MAX_LEVEL = 3                // components/WaterSortGame.tsx — matches LEVELS in lib/waterSort.ts
text.slice(0, 8000)          // lib/llm.ts — characters of PDF sent to the model
25 * 1024 * 1024             // app/api/upload/route.ts — upload size cap
```

## Troubleshooting

**`ENOENT` mentioning `test/data/05-versions-space.pdf` on startup**
`pdf-parse@1.1.1`'s package entry point reads a bundled test PDF at import time, which fails
under Turbopack. Import the internal path instead — this is why `lib/pdf.ts` uses
`createRequire` + `pdf-parse/lib/pdf-parse.js`. Don't "fix" it back to a bare import.

**`Environment variable not found: DATABASE_URL`**
You're on a pre-7 Prisma workflow. Prisma 7 dropped `url` from the `datasource` block; the
value lives in `prisma.config.ts` for the CLI and in the libSQL adapter for the runtime.

**Unique constraint failure on `Flashcard.id`**
Something is passing the model's `"1"/"2"/"3"` ids (or the fixed `mock-*` ids) straight into
`db.flashcard.create`. The upload route deliberately drops `c.id` and lets Prisma mint a
`cuid`; `order: i` preserves sequence.

**Flashcards only cover the start of a long PDF**
Expected. `lib/llm.ts` truncates at 8000 characters — there is no chunking pass yet.

**Session progress vanished**
Progress lives in `localStorage` under `rf_*` keys, per-browser and per-origin. Clearing site
data, a different browser, or private mode all reset it. The flashcards themselves are safe in
SQLite and reachable at `/session/{id}`.

## Deployment note

`lib/db.ts` resolves SQLite to `prisma/dev.db` on the local filesystem, so a serverless
deployment with an ephemeral disk will lose data between invocations. The adapter is already
libSQL, so hosting means pointing `PrismaLibSql` at a Turso URL plus auth token instead of a
`file:` path — a config change, not a rewrite.
