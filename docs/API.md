# ReviseFlow — API Reference

Two Route Handlers under `app/api/`. Both run on the Node.js runtime (they touch the
filesystem via SQLite and use `Buffer`). There is no authentication layer.

Base URL in development: `http://localhost:3000`

---

## `POST /api/upload`

Creates a study session. This is the only write endpoint.
Source: [`app/api/upload/route.ts`](../app/api/upload/route.ts) · `maxDuration = 60`

The handler branches on `Content-Type`.

### Mode A — PDF upload (`multipart/form-data`)

| Field | Type | Required | Constraints |
|---|---|---|---|
| `pdf` | `File` | yes | MIME `application/pdf`, ≤ 25 MB |

```bash
curl -X POST http://localhost:3000/api/upload \
  -F "pdf=@lecture-notes.pdf"
```

Pipeline: extract text (`pdf-parse`) → generate 8–15 flashcards
(`llama-3.1-8b-instant` via Groq) → insert `Session` + `Flashcard[]` in one nested write.

The session title is derived from the filename: `.pdf` stripped, underscores → spaces.

### Mode B — demo session (`application/json`)

```bash
curl -X POST http://localhost:3000/api/upload \
  -H "Content-Type: application/json" \
  -d '{"demo": true}'
```

Creates a session titled `Demo Session` from the 8 built-in mock flashcards. No file, no
Groq call. Useful for exercising the study loop without an API key or a document.

> A JSON body without `demo: true` falls through to the multipart branch and will fail on
> `formData()`.

### Responses

| Status | Body | Cause |
|---|---|---|
| `200` | `{ "sessionId": "clx..." }` | Success — navigate to `/session/{sessionId}` |
| `400` | `{ "error": "No PDF file provided" }` | Missing `pdf` field |
| `400` | `{ "error": "Only PDF files are supported" }` | `file.type !== "application/pdf"` |
| `400` | `{ "error": "File exceeds 25MB limit" }` | Size cap |
| `422` | `{ "error": "Could not extract text from PDF. Is it a scanned image?" }` | Parse succeeded but yielded no text |
| `500` | `{ "error": "Internal server error" }` | Groq failure, malformed JSON from the model, or a DB error |

The `500` is a catch-all: the underlying error is logged server-side as `Upload error:` and
deliberately not echoed to the client.

---

## `GET /api/sessions/[id]`

Returns a session and its ordered flashcards.
Source: [`app/api/sessions/[id]/route.ts`](../app/api/sessions/[id]/route.ts)

```bash
curl http://localhost:3000/api/sessions/clx8f2k9a0000abcd1234efgh
```

### `200` response

```json
{
  "id": "clx8f2k9a0000abcd1234efgh",
  "title": "Organic Chemistry Ch4",
  "pdfName": "Organic_Chemistry_Ch4.pdf",
  "flashcards": [
    {
      "id": "clx8f2k9b0001abcd5678ijkl",
      "question": "What is a nucleophile?",
      "answer": "An electron-rich species that donates an electron pair to form a covalent bond."
    }
  ]
}
```

Flashcards are always sorted by the `order` column ascending. `createdAt`, `updatedAt` and
`sessionId` are intentionally not exposed — the response is shaped for the study client.

### `404` response

```json
{ "error": "Session not found" }
```

---

## Not an HTTP endpoint: the session page

[`app/session/[id]/page.tsx`](../app/session/[id]/page.tsx) is a Server Component that queries
Prisma directly rather than calling `GET /api/sessions/[id]`, and calls `notFound()` on a
miss. The route handler exists for external/JSON consumers; the page skips the network hop.

---

## Error handling contract

- Every error response is JSON with a single `error` string — never HTML, never a bare status.
- Client-side validation in `UploadDropzone` mirrors the server's size and MIME checks so the
  common failures never make a round trip. The server checks are the authoritative ones.
- `lib/store.ts` accessors never throw: each `localStorage` read/write is wrapped in
  `try/catch` returning a sane default, because Safari private mode throws on `setItem`.
