# Ajaia Docs

A lightweight collaborative document editor, built for the Ajaia AI-Native Full Stack Developer assignment.

**Live app:** https://ajaia-docs-wine-sigma.vercel.app
**Source code:** https://github.com/osamaayub/ajaia-docs
**Walkthrough video:** see `VIDEO_URL.txt`

## What it does

- **Documents:** create, rename, edit in the browser, autosave, reopen
- **Rich text:** bold, italic, underline, strikethrough, highlight, Heading 1 to 3, bulleted, numbered and checklist lists, quotes, links, text alignment, clear formatting, undo and redo
- **File upload:** import a `.txt`, `.md` or `.docx` file (max 2 MB) as a new document, or insert a file into the open document
- **Sharing:** the owner shares by email with "Can edit" or "Can view" access, changes access, or removes it
- **Owned vs shared:** an owner filter (Owned by anyone, Owned by me, Shared with me); shared documents show a people icon, the owner and your access, and the list view has Access and Owner columns
- **Familiar word-processor layout:**
  - Home: search bar, "Start a new document" with a blank page, 4 starter templates and file import, "Recent documents" with real page thumbnails, an owner filter, grid or list view, A to Z sort, and a "more" menu on each document (open in new tab, rename, remove); drag a file anywhere to import
  - Editor: title with save status, a working **File / Edit / View / Insert / Format / Help** menu bar, a full toolbar (undo, redo, print, zoom, text style, marks, link, alignment, lists, clear formatting), a document outline of headings, a page on a light canvas, word count, print layout
  - Share dialog with people, access levels, general access and copy link; keyboard shortcuts dialog (Ctrl+/); toasts and confirmation dialogs
- **Export:** download any document as Markdown (.md) or a web page (.html)
- **Persistence:** documents and shares are stored in Postgres and survive refreshes and redeploys

## Demo accounts

Login is mocked. Pick a seeded user on the login page. No password is needed.

| Name | Email |
| --- | --- |
| Alice Khan | alice@ajaia.test |
| Bob Smith | bob@ajaia.test |
| Carol Lee | carol@ajaia.test |

**To review sharing:** sign in as Alice, create a document and click **Share** (top right) to share it with `bob@ajaia.test`. Then open the account menu (avatar, top right), click "Switch user", sign in as Bob, and choose "Shared with me" in the owner filter. Shared documents show a people icon, the owner's name and your access on their card. Using a second browser or a private window lets you stay signed in as both users at once.

Sample files to test import are in `samples/`. A short demo of the full flow is in `screenshots/demo.gif`.

![Demo](screenshots/demo.gif)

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
npm run check       # lint + type check + all unit and integration tests
npm test            # unit tests, plus integration tests when DATABASE_URL is set
npm run test:e2e    # browser tests (Playwright); run `npx playwright install chromium` once first
npm run build
```

| Suite | What it covers |
| --- | --- |
| `tests/unit/access.test.ts` | Owner, editor and viewer permission rules |
| `tests/unit/validation.test.ts` | Title, content and share input validation |
| `tests/unit/importers.test.ts` | .txt, .md and .docx conversion, rejected types, bad .docx |
| `tests/unit/sanitize.test.ts` | Unsafe HTML (scripts, event handlers, javascript: links, other styles) is stripped; alignment, highlight, links and checklists are kept |
| `tests/unit/export.test.ts` | Markdown and HTML export |
| `tests/unit/http.test.ts` | Error responses: status codes, readable messages, no leaked internals |
| `tests/unit/menus.test.ts` | Menu bar rules: delete only for owners, editing commands disabled for viewers |
| `tests/unit/outline.test.ts` | Document outline: heading order, levels and positions |
| `tests/unit/dashboard.test.ts` | Home list: owner filter, search, newest first, A to Z sort |
| `tests/unit/link.test.ts` | Link input: adds https, rejects javascript: and data: links |
| `tests/integration/sharing.test.ts` | Full sharing flow on a real database: viewer, editor, revoke |
| `tests/integration/api.test.ts` | Real API route handlers: 401 without a session, create, rename, save and reload with formatting, validation errors, sanitizing, owned vs shared lists, 403 for viewers, import, health |
| `tests/e2e/main-flow.spec.ts` | Real browser: create, format, rename, reload (persistence), share as viewer, open as Bob read-only, import a .md file, reject an unsupported file, list view, start from a template, outline, menu bar, Ctrl+K link, shortcuts dialog, delete from the File menu |

44 unit and integration tests and 4 browser tests, all passing. Integration and browser tests need `DATABASE_URL`; they are skipped otherwise.

GitHub Actions (`.github/workflows/ci.yml`) runs lint, type check, all tests against a Postgres service, the production build, and the browser tests on every push.

## Production readiness

- **Security:** server-side permission checks on every request, 404 (not 403) for documents you cannot see, HTML sanitized on save and import with an allow-list, parameterized SQL, httpOnly SameSite cookies, and security headers (no framing, nosniff, HSTS, strict referrer).
- **Reliability:** autosave with ordered saves and retry (and no save when nothing changed, so opening a document never changes its "last modified"), a small connection pool sized for serverless, idempotent schema setup under an advisory lock, a `/api/health` endpoint that checks the database, and friendly error and not-found pages.
- **Validation:** Zod schemas on every input, a 2 MB upload limit, a 1 MB document limit and a 200 character title limit, all in `config/`.
- **Not production-grade on purpose:** sign-in is mocked with seeded users, as the brief allows. Real auth is the first thing to add.

## Deploy (Vercel)

1. Import the GitHub repo in Vercel.
2. Add the environment variable `DATABASE_URL` (your Neon connection string).
3. Deploy. No other setup is needed.

## Project structure

Every module and component is a folder with an `index.ts` barrel, so imports stay short:
`import { Button, RoleBadge } from "@/components/ui"`, `import { can } from "@/lib/access"`.

```
app/                          Pages and API routes (Next.js App Router)
  api/documents/              List, create, read, update, delete
  api/documents/[id]/shares/  Share, change access, remove access
  api/import/                 File upload and conversion
  api/session/                Mock sign-in and sign-out
  api/health/                 Health check (app and database)
config/                       App-wide constants (limits, file types, cookie, autosave delay) and templates
types/                        Shared TypeScript types
components/
  ui/                         Reusable building blocks
    Button/  Avatar/  RoleBadge/  Alert/  Toast/  ConfirmDialog/
    EmptyState/  Skeleton/  FileUploadButton/  Icon/  Menu/  PageThumbnail/
  editor/                     Document editing screen
    DocEditor/  EditorHeader/  MenuBar/ (menus built by a pure, tested function)
    EditorToolbar/ (config-driven, with ZoomSelect and BlockTypeSelect)  extensions/
    DocumentOutline/  LinkDialog/  TitleInput/  SaveIndicator/  SharePanel/
    ShortcutsDialog/  WordCount/
  dashboard/                  Dashboard/  SearchBar/  StartStrip/ (templates)  DashboardToolbar/
                              DocumentGrid/  DocumentCard/  DocumentRow/  RenameDialog/
  layout/                     AppHeader/  Logo/  UserMenu/
hooks/
  useAutosave/                Debounced, ordered autosave with retry
lib/                          Shared by client and server (no secrets, no database)
  access/                     Pure permission rules (owner, editor, viewer)
  validation/                 Zod schemas
  users/                      Seeded demo users
  api-client/                 Typed fetch wrapper and the endpoint map
  export/                     Markdown and HTML export
  sanitize/                   HTML allow-list applied on save and import
  outline/                    Headings outline from the editor document
  format/                     Date formatting
server/                       Server-only code (guarded with "server-only")
  db/                         pool.ts, schema.ts (auto setup), client.ts
  documents/                  documents.repository.ts (SQL) and documents.service.ts (permission checks)
  importers/                  converters.ts (txt, md, docx) and importers.ts (validation, routing)
  route/                      authedRoute() wrapper: auth plus consistent JSON errors
  session/                    Cookie session
  http/                       HttpError and error responses
tests/                        unit/, integration/ (Vitest) and e2e/ (Playwright)
.github/workflows/ci.yml      CI: lint, type check, tests, build, browser tests
samples/                        Files to try the import feature
screenshots/                    App screenshots
```

### Layers

`API route` -> `service` (permission checks) -> `repository` (SQL) -> Postgres.
Routes stay thin: they parse input with Zod and call one service function. The UI calls the API only through `lib/api-client`.

## Supported upload types

`.txt`, `.md` and `.docx`, up to 2 MB. Other types are rejected with a clear message in the UI. `.docx` import keeps headings, bold, italic and lists. Images and complex Word layouts are not imported.

See `ARCHITECTURE.md` for design decisions and `AI_WORKFLOW.md` for how AI tools were used.
