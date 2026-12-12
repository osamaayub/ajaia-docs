# Ajaia Docs

A lightweight collaborative document editor in the style of Google Docs. Create and format documents in the browser, import files, share them with teammates as editors or viewers, and pick up where you left off.

Built for the Ajaia **AI-Native Full Stack Developer** assignment.

| | |
| --- | --- |
| **Live app** | https://ajaia-docs-wine-sigma.vercel.app |
| **Source code** | https://github.com/osamaayub/ajaia-docs |
| **Walkthrough video** | see [`VIDEO_URL.txt`](VIDEO_URL.txt) |
| **Architecture note** | [`ARCHITECTURE.md`](ARCHITECTURE.md) |
| **AI workflow note** | [`AI_WORKFLOW.md`](AI_WORKFLOW.md) |
| **What is included** | [`SUBMISSION.md`](SUBMISSION.md) |

![Demo: create, format, share, open as a second user](screenshots/demo.gif)

## Contents

1. [Try it in 1 minute](#try-it-in-1-minute)
2. [Features](#features)
3. [Screenshots](#screenshots)
4. [Run locally](#run-locally)
5. [Environment variables](#environment-variables)
6. [Google sign-in setup](#google-sign-in-setup)
7. [Deploy to Vercel](#deploy-to-vercel)
8. [Tests and quality checks](#tests-and-quality-checks)
9. [How it works](#how-it-works)
10. [API reference](#api-reference)
11. [Project structure](#project-structure)
12. [Security and production readiness](#security-and-production-readiness)
13. [Scope: what is not built, and what is next](#scope-what-is-not-built-and-what-is-next)
14. [Troubleshooting](#troubleshooting)

## Try it in 1 minute

1. Open https://ajaia-docs-wine-sigma.vercel.app and **Sign in with Google**, or choose a **demo account** (no password).
2. Click **Blank document** or a template, type a heading, and try **bold**, lists and alignment. The status next to the title changes to **Saved**.
3. Click **Share** (top right), add `bob@ajaia.test`, and choose **Can view** or **Can edit**.
4. Open your avatar menu (top right), choose **Switch account**, and sign in as **Bob Smith**.
5. Open the **main menu** (☰, top left) and choose **Shared with me**. Bob sees the document, read-only if you chose Can view.

Tip: use a private window for the second account to stay signed in as both people at once.

### Demo accounts

| Name | Email | Use it to |
| --- | --- | --- |
| Alice Khan | alice@ajaia.test | Own documents and share them |
| Bob Smith | bob@ajaia.test | Receive shared documents |
| Carol Lee | carol@ajaia.test | A third person for access tests |

Sample files to try the import feature are in [`samples/`](samples): `kickoff.txt`, `meeting-notes.md`, `product-brief.docx`.

## Features

### Documents and editing
- Create a blank document or start from a template (Meeting notes, Project proposal, Weekly status, Product brief)
- Rename from the title box, from **File > Rename**, or from the ⋮ menu on the home screen
- Rich text: **bold**, *italic*, <u>underline</u>, ~~strikethrough~~, highlight, Normal text and Heading 1 to 3, bulleted, numbered and checklist lists, quotes, links, text alignment, horizontal lines, clear formatting
- Every command is available from the **toolbar**, the **File / Edit / View / Insert / Format / Tools / Extensions / Help** menus (laid out like Google Docs), and a **keyboard shortcut** (press **Ctrl+/** for the list)
- **Autosave** about a second after you stop typing, with a Saved / Saving / Not saved status and Retry. Ctrl+S saves at once. Opening a document never changes its "last modified" time.
- **Document tabs** panel on the left, styled after Google Docs' tab sidebar: a single "Tab 1" tab with the document's headings underneath (click to jump), hide/show with **Ctrl+Alt+H**, **zoom** from 50% to 200%, word count, **print** layout
- **Export** from File > Download as Markdown (.md) or web page (.html)

### File upload
- **Import a file as a new document** from the home screen, from File > Import, or by **dragging a file anywhere** on the home screen
- **Insert a file into the open document** from the toolbar or Insert > Content from a file
- Supported: **.txt, .md and .docx, up to 2 MB**. This limit is shown in the UI. Other types get a clear error message.

### Sharing
- Every document has one **owner**. The owner shares by email with **Can edit** or **Can view** access, changes access, or removes it, from the **Share** dialog.
- Sharing with an email that has never signed in creates an **invite**. When that person first signs in with Google using that email, the document is already shared with them.
- **Owned vs shared** is visible everywhere: the main menu and owner filter (Owned by me, Shared with me), a people icon with the owner's name and your access on shared cards, Access and Owner columns in list view, and an access badge in the editor.
- Viewers get a read-only page and a notice. Editing commands are turned off, and the server rejects any edit anyway.

### Home screen
- **Main menu** (☰), laid out like the Google Docs menu: All documents, Owned by me, Shared with me, Templates; Settings (default layout and sort, saved per browser), Help & feedback (shortcuts, docs, report a problem), Sign out; Source code; Documentation and Security links
- Search by title or text, owner filter, grid or list view (remembered per browser), A to Z sort
- Page thumbnails rendered from each document's real content
- ⋮ menu on each document: Open in new tab, Rename, Remove (owner only, with a confirmation dialog)

### Accounts
- **Sign in with Google** (Auth.js), shown when configured, plus three **demo accounts** for quick review
- **Sign out** and **Switch account** from the avatar menu, or Sign out from the main menu

## Screenshots

| | |
| --- | --- |
| ![Sign in](screenshots/0-login.png) **Sign in** | ![Home](screenshots/1-home.png) **Home with templates** |
| ![Editor](screenshots/3-editor.png) **Editor with document tabs** | ![Format menu](screenshots/4-format-menu.png) **Menus** |
| ![Share](screenshots/5-share-dialog.png) **Share dialog** | ![View only](screenshots/7-view-only.png) **View-only access** |
| ![Main menu](screenshots/10-main-menu.png) **Main menu** | ![Account menu](screenshots/9-account-menu.png) **Account menu and sign out** |
| ![Settings](screenshots/11-settings.png) **Settings** | ![List view](screenshots/2-home-list-view.png) **List view** |

More in [`screenshots/`](screenshots).

## Run locally

**Requirements:** Node.js 20 or newer, and a Postgres database (a free [Neon](https://neon.tech) database, or Postgres on your machine).

```bash
git clone https://github.com/osamaayub/ajaia-docs.git
cd ajaia-docs
npm install
cp .env.example .env.local      # then set DATABASE_URL (see below)
npm run dev                     # open http://localhost:3000
```

There is **no migration step**. On the first request the app creates its tables and the three demo accounts.

Using Postgres on your machine:

```bash
createdb ajaia
echo 'DATABASE_URL="postgresql://localhost/ajaia"' > .env.local
npm run dev
```

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` then `npm start` | Production build and server |
| `npm run check` | Lint, type check, and all unit and integration tests |
| `npm test` | Unit tests, plus integration tests when `DATABASE_URL` is set |
| `npm run test:e2e` | Browser tests with Playwright (run `npx playwright install chromium` once) |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript |

## Environment variables

| Name | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Postgres connection string. For Neon, use the string with `sslmode=require`. |
| `AUTH_SECRET` | Yes (production) | Signs sign-in sessions. Generate with `openssl rand -base64 32`. If missing, a key is derived from `DATABASE_URL` so the app still works. |
| `AUTH_GOOGLE_ID` | Optional | Google OAuth client ID. Turns on "Sign in with Google". |
| `AUTH_GOOGLE_SECRET` | Optional | Google OAuth client secret. |
| `NEXT_PUBLIC_SITE_URL` | Optional | Absolute site URL used for SEO metadata (Open Graph, sitemap, robots.txt). Defaults to `http://localhost:3000`. |

See [`.env.example`](.env.example). Never commit `.env.local`.

## Google sign-in setup

Google sign-in is **enabled on the live app**: open https://ajaia-docs-wine-sigma.vercel.app/login and click **Sign in with Google**. The demo accounts below the button work without a Google account.

**What happens on sign-in**

- Google always shows its account chooser, so you can switch between accounts.
- Only a Google account with a verified email is accepted.
- The first sign-in creates your user. Later sign-ins are matched by email.
- Documents already shared with that email appear under **Shared with me**.
- The session is a signed, httpOnly cookie that lasts 7 days. Sign out from the avatar menu.

**Set it up for your own deployment**

1. In [Google Cloud Console](https://console.cloud.google.com/apis/credentials), set up the **OAuth consent screen** (External, app name and support email). While its publishing status is **Testing**, only the addresses listed under **Test users** can sign in; publish the app to allow any Google account.
2. Click **Create credentials > OAuth client ID** and choose **Web application**.
3. Under **Authorized redirect URIs** add both:
   - `https://YOUR-DOMAIN/api/auth/callback/google`
   - `http://localhost:3000/api/auth/callback/google` (local development)
4. Set `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` and `AUTH_SECRET` in `.env.local`, or in Vercel > Settings > Environment Variables.
5. Restart the dev server, or redeploy on Vercel.

If the two Google variables are missing, the button is hidden and only the demo accounts are offered.

### Google secrets

| Variable | Where the value comes from |
| --- | --- |
| `AUTH_GOOGLE_ID` | The **Client ID** of your OAuth client (ends in `.apps.googleusercontent.com`). |
| `AUTH_GOOGLE_SECRET` | The **Client secret** of the same client. Google shows it in full only when it is created, so copy it then. |
| `AUTH_SECRET` | Not from Google. Generate your own with `openssl rand -base64 32` (or `npx auth secret`). |

**Local development:** copy `.env.example` to `.env.local` and fill in the values.

```bash
AUTH_SECRET="your-generated-secret"
AUTH_GOOGLE_ID="your-client-id.apps.googleusercontent.com"
AUTH_GOOGLE_SECRET="your-client-secret"
```

**Vercel:** open the project, go to **Settings > Environment Variables**, add the same three names for **Production**, mark the two secrets as **Sensitive**, then redeploy. New values only apply to new deployments.

**Keep them safe**

- Never commit real values. `.env.local` is in `.gitignore`, and `.env.example` holds empty placeholders only.
- Never prefix these names with `NEXT_PUBLIC_`, which would send the value to the browser.
- If a client secret leaks, add a new one to the OAuth client, update the variable, redeploy, then delete the old secret.
- Changing `AUTH_SECRET` signs everyone out.

## Deploy to Vercel

1. Import the GitHub repository in Vercel (preset: Next.js, no build settings to change).
2. Add `DATABASE_URL` and `AUTH_SECRET`. Add the two Google variables to enable Google sign-in.
3. Deploy. Every push to `main` deploys again.
4. Open `https://YOUR-DOMAIN/api/health`. It should return `{"status":"ok","database":"ok"}`.

Nothing here needs a paid plan: Vercel Hobby and Neon Free are enough.

## Tests and quality checks

**44 unit and integration tests and 5 browser tests, all passing.** GitHub Actions ([`ci.yml`](.github/workflows/ci.yml)) runs lint, type check, all tests against a Postgres service, the production build, and the browser tests on every push.

| Suite | What it covers |
| --- | --- |
| `tests/unit/access.test.ts` | Owner, editor and viewer permission rules |
| `tests/unit/validation.test.ts` | Title, content and share input validation |
| `tests/unit/importers.test.ts` | .txt, .md and .docx conversion; rejected types; a broken .docx |
| `tests/unit/sanitize.test.ts` | Scripts, event handlers, `javascript:` links and other styles are removed; alignment, highlight, links and checklists are kept |
| `tests/unit/export.test.ts` | Markdown and HTML export |
| `tests/unit/http.test.ts` | Error responses: status codes, readable messages, nothing internal leaked |
| `tests/unit/menus.test.ts` | Menu rules: delete only for owners, editing commands off for viewers |
| `tests/unit/outline.test.ts` | Document outline: heading order, levels and positions |
| `tests/unit/dashboard.test.ts` | Home list: owner filter, search, newest first, A to Z sort |
| `tests/unit/link.test.ts` | Link input: adds https, rejects `javascript:` and `data:` links |
| `tests/integration/sharing.test.ts` | Sharing on a real database: viewer, editor, revoke, invites matched on first sign-in |
| `tests/integration/api.test.ts` | Real API routes: 401 without a session, create, rename, save and reload with formatting, validation, sanitizing, owned vs shared, 403 for viewers, import, health |
| `tests/e2e/main-flow.spec.ts` | Real browser: create, format, rename, reload, share, open as a viewer; import and reject files; main menu, settings, list view, templates, outline, menus, Ctrl+K link, shortcuts, delete; sign out |

Integration and browser tests need `DATABASE_URL` and are skipped without it.

## How it works

```mermaid
flowchart LR
  UI["Browser<br/>Next.js pages + Tiptap editor"] -->|"typed api client"| API["API routes<br/>authedRoute()"]
  API --> Auth["Auth.js session<br/>Google or demo"]
  API --> Service["documents.service<br/>permission checks"]
  Service --> Repo["documents.repository<br/>parameterized SQL"]
  Repo --> DB[("Postgres<br/>Neon")]
  API --> Import["importers<br/>txt, md, docx to HTML"]
  Import --> Sanitize["sanitize<br/>HTML allow-list"]
  Service --> Sanitize
```

- **Data model:** `users`, `documents` (HTML content, owner), `document_shares` (document, user, role `viewer` or `editor`).
- **Permissions:** one pure module (`lib/access`) decides the role and what it allows. Every service function checks it before reading or writing. People without access get 404, so they cannot discover documents.
- **Editor:** Tiptap (ProseMirror). Content is stored as HTML and cleaned with an allow-list on every save and import.

More detail and the reasons behind each choice: [`ARCHITECTURE.md`](ARCHITECTURE.md).

## API reference

All routes return JSON. Errors look like `{ "error": "Readable message" }`.

| Method and path | Who | What |
| --- | --- | --- |
| `GET /api/documents` | Signed in | `{ owned, shared }` lists |
| `POST /api/documents` | Signed in | Create `{ title?, content? }`, returns `{ id }` |
| `GET /api/documents/:id` | Owner, editor, viewer | Document with your role and its shares |
| `PATCH /api/documents/:id` | Owner, editor | Update `{ title?, content? }` |
| `DELETE /api/documents/:id` | Owner | Delete the document |
| `POST /api/documents/:id/shares` | Owner | Share or change access `{ email, role }` |
| `DELETE /api/documents/:id/shares?userId=` | Owner | Remove access |
| `POST /api/import?mode=new` | Signed in | Upload a file (form field `file`), create a document |
| `POST /api/import?mode=convert` | Signed in | Upload a file, return `{ html }` to insert |
| `GET, POST /api/auth/*` | Anyone | Auth.js sign-in, callback and sign-out |
| `GET /api/health` | Anyone | App and database health |

## Project structure

Every module and component is a folder with an `index.ts`, so imports stay short: `import { Button, Menu } from "@/components/ui"`, `import { can } from "@/lib/access"`.

```
app/                          Pages and API routes (Next.js App Router)
  page.tsx  login/  docs/[id]/  not-found.tsx  error.tsx
  api/documents/              List, create, read, update, delete
  api/documents/[id]/shares/  Share, change access, remove access
  api/import/                 File upload and conversion
  api/auth/[...nextauth]/     Auth.js: Google, demo accounts, sign-out
  api/health/                 Health check (app and database)
components/
  ui/                         Button, Avatar, RoleBadge, Alert, Toast, ConfirmDialog, EmptyState,
                              Skeleton, Icon, Menu, PageThumbnail, FileUploadButton, ShortcutsDialog
  layout/                     AppHeader, NavDrawer (main menu), SettingsDialog, Logo, UserMenu
  auth/                       LoginForm (Google button and demo accounts)
  dashboard/                  Dashboard, SearchBar, StartStrip (templates), DashboardToolbar,
                              DocumentGrid, DocumentCard, DocumentRow, RenameDialog
  editor/                     DocEditor, EditorHeader, MenuBar, EditorToolbar, extensions,
                              DocumentOutline, LinkDialog, TitleInput, SaveIndicator,
                              SharePanel, WordCount
config/                       Limits, file types, autosave delay, templates
hooks/                        useAutosave (ordered, debounced saves with retry)
lib/                          Shared by browser and server (no secrets, no database)
  access/  validation/  sanitize/  export/  outline/  prefs/  api-client/  users/  format/
server/                       Server-only code (guarded with "server-only")
  auth/  session/  users/  documents/ (service + repository)  importers/  db/  route/  http/
types/                        Shared TypeScript types
tests/                        unit/, integration/ (Vitest), e2e/ (Playwright)
samples/                      Files to try the import feature
screenshots/                  Screenshots and demo GIF
.github/workflows/ci.yml      Continuous integration
```

**Layers:** API route → service (permission checks) → repository (SQL) → Postgres. Routes stay thin: they validate input with Zod and call one service function. The UI talks to the API only through `lib/api-client`.

## Security and production readiness

- **Sign-in:** Auth.js with Google OAuth (verified email required) and signed, httpOnly session cookies. Each request re-checks that the user exists.
- **Access control:** checked on the server for every request. Viewers cannot edit, only owners can share or delete, and people without access get 404.
- **Input safety:** Zod validation on every input, parameterized SQL, document HTML cleaned with an allow-list on every save and import, safe link schemes only.
- **Limits:** 2 MB uploads, 1 MB documents, 200 character titles (all in `config/`).
- **Headers:** no framing, nosniff, HSTS, strict referrer policy, no `X-Powered-By`.
- **Reliability:** ordered autosave with retry, a connection pool sized for serverless, idempotent schema setup under an advisory lock, `/api/health`, friendly error and not-found pages.
- **Demo accounts** stay on so reviewers can test sharing quickly. A company deployment would turn them off and allow only the company's Google domain.

## Scope: what is not built, and what is next

Deliberately not built, to keep depth in editing, file handling and sharing:
- Real-time co-editing (the last save wins), presence and cursors
- Comments, suggestion mode and version history
- Images and tables in documents, PDF export
- Email notifications for shares
- Multiple real document tabs and Gemini AI writing assistance. The menu bar and the left panel match Google Docs' **Tools**, **Extensions** and **Document tabs** look, but the "+" on a tab and the Tools/Extensions items are visual only, with no AI generation behind them

Next, with 2 to 4 more hours:
1. Version history: a snapshot on each save, with view and restore
2. A conflict warning when someone else saved first
3. Restrict Google sign-in to the company domain and turn off demo accounts in production
4. API rate limiting

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `DATABASE_URL is not set` | Create `.env.local` from `.env.example` and set `DATABASE_URL`. |
| `/api/health` returns 503 | The database is unreachable. Check the connection string and that the Neon project is not paused. |
| The Google button is missing | Set `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET`, then restart or redeploy. |
| Google shows `redirect_uri_mismatch` | Add `https://YOUR-DOMAIN/api/auth/callback/google` exactly to the OAuth client. |
| Browser tests cannot find Chrome | Run `npx playwright install chromium`, or set `CHROME_PATH` to an installed Chrome. |
| A file will not import | Only .txt, .md and .docx up to 2 MB are supported. |
