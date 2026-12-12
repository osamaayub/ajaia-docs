# Ajaia Docs

A lightweight collaborative document editor, built for the Ajaia AI-Native Full Stack Developer assignment.

**Live app:** LIVE_URL_HERE
**Walkthrough video:** see `VIDEO_URL.txt`

## What it does

- **Documents:** create, rename, edit in the browser, autosave, reopen
- **Rich text:** bold, italic, underline, strikethrough, H1 to H3, bulleted and numbered lists, quotes, undo and redo
- **File upload:** import a `.txt`, `.md` or `.docx` file (max 2 MB) as a new document, or insert a file into the open document
- **Sharing:** the owner shares by email with "Can edit" or "Can view" access, changes access, or removes it
- **Owned vs shared:** the home page lists "My documents" and "Shared with me" separately, with role badges
- **Export:** download any document as Markdown (.md) or a web page (.html)
- **Persistence:** documents and shares are stored in Postgres and survive refreshes and redeploys

## Demo accounts

Login is mocked. Pick a seeded user on the login page. No password is needed.

| Name | Email |
| --- | --- |
| Alice Khan | alice@ajaia.test |
| Bob Smith | bob@ajaia.test |
| Carol Lee | carol@ajaia.test |

**To review sharing:** sign in as Alice, create a document and share it with `bob@ajaia.test`. Then click "Switch user", sign in as Bob, and open it from "Shared with me". Using a second browser or a private window lets you stay signed in as both users at once.

Sample files to test import are in `samples/`.

## Run locally

Requirements: Node 20+ and a Postgres database (a free [Neon](https://neon.tech) database works, or local Postgres).

```bash
npm install
cp .env.example .env.local     # then set DATABASE_URL
npm run dev                    # http://localhost:3000
```

There is no migration step. Tables and the three demo users are created automatically on the first request.

Local Postgres example:

```bash
createdb ajaia
echo 'DATABASE_URL="postgresql://localhost/ajaia"' > .env.local
```

## Tests and checks

```bash
npm test            # unit tests, plus the sharing integration test when DATABASE_URL is set
npm run typecheck
npm run lint
npm run build
```

- `tests/access.test.ts`: role and permission rules
- `tests/validation.test.ts`: input validation
- `tests/importers.test.ts`: .txt, .md and .docx conversion and rejection of bad files
- `tests/export.test.ts`: Markdown and HTML export
- `tests/sharing.integration.test.ts`: the full sharing flow against a real database (owner, viewer, editor, revoke). It is skipped when no database is configured.

To run the integration test: `DATABASE_URL="postgresql://..." npm test`

## Deploy (Vercel)

1. Import the GitHub repo in Vercel.
2. Add the environment variable `DATABASE_URL` (your Neon connection string).
3. Deploy. No other setup is needed.

## Project structure

```
src/
  app/                 Pages and API routes (Next.js App Router)
    api/documents/     List, create, read, update, delete, share
    api/import/        File upload and conversion
    api/session/       Mock sign-in and sign-out
  components/
    editor/            DocEditor, toolbar, title, save status, share panel
    dashboard/         Document lists
    layout/            App header
    ui/                Reusable Button, Badge, Alert, FileUploadButton
  hooks/               useAutosave
  lib/                 Code shared by client and server
    access/            Pure permission rules
    validation/        Zod schemas
    users/             Seeded demo users
    api-client/        Typed fetch wrapper
    format/            Date formatting
    export/            Markdown and HTML export
  server/              Server-only code
    db/                Postgres pool and auto schema setup
    documents/         Data access with permission checks
    importers/         File to HTML conversion
    route/             Route wrapper for auth and consistent errors
    session/           Cookie session
    http/              HttpError and error responses
  types/               Shared TypeScript types
tests/                 Vitest tests
samples/               Files to try the import feature
```

Each module is a folder with an `index.ts`, so imports stay short, for example `import { can } from "@/lib/access"`.

## Supported upload types

`.txt`, `.md` and `.docx`, up to 2 MB. Other types are rejected with a clear message in the UI. `.docx` import keeps headings, bold, italic and lists. Images and complex Word layouts are not imported.

See `ARCHITECTURE.md` for design decisions and `AI_WORKFLOW.md` for how AI tools were used.
