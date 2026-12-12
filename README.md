# Ajaia Docs

A lightweight collaborative document editor in the style of Google Docs. Create and format documents in the browser, write in the same document at the same time as your teammates, discuss it in comments, suggest changes, go back to any earlier version, and share it as an editor, commenter or viewer.

Built for the Ajaia **AI-Native Full Stack Developer** assignment.

| | |
| --- | --- |
| **Live app** | https://ajaia-docs-wine-sigma.vercel.app |
| **Source code** | https://github.com/osamaayub/ajaia-docs |
| **Walkthrough video** | https://youtu.be/9b1sodconoA (4 min, unlisted) |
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
7. [Share emails setup](#share-emails-setup)
8. [Deploy to Vercel](#deploy-to-vercel)
9. [Tests and quality checks](#tests-and-quality-checks)
10. [How it works](#how-it-works)
11. [API reference](#api-reference)
12. [Project structure](#project-structure)
13. [Security and production readiness](#security-and-production-readiness)
14. [Scope: what is not built](#scope-what-is-not-built)
15. [Troubleshooting](#troubleshooting)

## Try it in 1 minute

1. Open https://ajaia-docs-wine-sigma.vercel.app and choose a **demo account** (no password), or **Sign in with Google** if it is enabled.
2. Click **Blank document** or a template, type a heading, and try **bold**, lists, a table or a picture. The status next to the title changes to **Saved**.
3. Click **Share** (top right), add `bob@ajaia.test`, and choose **Can edit**, **Can comment** or **Can view**.
4. Open the same document as **Bob Smith** in a private window (sign in as Bob, then **☰ > Shared with me**). Type in both windows: each person sees the other's text and cursor within about a second.
5. Select some text and press **Ctrl+Alt+M** to comment, switch the mode to **Suggesting** to propose changes, or open **File > Version history** to go back in time.

Tip: a private window keeps you signed in as two people at once.

### Demo accounts

| Name | Email | Use it to |
| --- | --- | --- |
| Alice Khan | alice@ajaia.test | Own documents and share them |
| Bob Smith | bob@ajaia.test | Receive shared documents, edit alongside Alice |
| Carol Lee | carol@ajaia.test | A third person for access tests |

A company deployment can turn the demo accounts off with `DISABLE_DEMO_ACCOUNTS=true` (see [Environment variables](#environment-variables)).

Sample files to try the import feature are in [`samples/`](samples): `kickoff.txt`, `meeting-notes.md`, `product-brief.docx`.

## Features

### Documents and editing
- Create a blank document or start from a template (Meeting notes, Project proposal, Weekly status, Product brief)
- Rename from the title box, from **File > Rename**, or from the ⋮ menu on the home screen
- Rich text: **bold**, *italic*, <u>underline</u>, ~~strikethrough~~, highlight, Normal text and Heading 1 to 3, bulleted, numbered and checklist lists, quotes, links, text alignment, horizontal lines, clear formatting
- **Tables:** insert from the toolbar or **Insert > Table**. A table bar appears while the cursor is in a table, to add or delete rows and columns, merge or split cells, or delete the table.
- **Pictures:** insert PNG, JPEG, GIF or WebP files up to 2 MB from the toolbar or **Insert > Image**, or paste or drop them into the page. Pictures inside an imported .docx are kept.
- Every command is available from the **toolbar**, the **File / Edit / View / Insert / Format / Tools / Extensions / Help** menus (laid out like Google Docs), and a **keyboard shortcut** (press **Ctrl+/** for the list)
- **Autosave** about a second after you stop typing, with a Saved / Saving / Not saved status and Retry. Ctrl+S saves at once. Opening a document never changes its "last modified" time.
- **Document tabs** panel on the left, styled after Google Docs' tab sidebar: a single "Tab 1" tab with the document's headings underneath (click to jump), hide/show with **Ctrl+Alt+H**, **zoom** from 50% to 200%, word count, **print** layout
- **Download** from **File > Download** as **PDF**, **Microsoft Word (.docx)**, Markdown (.md) or web page (.html). Downloads include tables and pictures, and leave out suggestions nobody has accepted yet.

### Working together
- **Real-time co-editing:** several people can type in the same document at once. Changes merge automatically (no "last save wins"), and each person sees the others' changes within about a second.
- **Presence and cursors:** the avatars of everyone who has the document open appear in the header, and each editor's cursor and selection show in their colour with their name.
- **Comments:** select text and choose **Insert > Comment** (Ctrl+Alt+M) or the comment button. Comments sit in a side panel, stay attached to their text as the document changes, and can be replied to, resolved, reopened and deleted. The text they refer to is highlighted.
- **Suggestion mode:** choose **Suggesting** in the mode menu next to the toolbar (or **View > Suggesting mode**). Typed text appears underlined and deleted text struck through, in the author's colour, without changing the document. The owner and editors accept or reject each suggestion, or all at once, from the side panel. **Viewing** mode turns editing off for yourself.
- **Version history:** **File > Version history** (Ctrl+Alt+Shift+H) lists earlier versions by person and time. Open one to read it, give the current version a name, or restore an older one. A restore is itself a new version, so it can be undone, and everyone with the document open moves to the restored text.
- **Conflict protection:** an older save can never overwrite newer text. A document restored or replaced while you had it open reloads with the current text rather than overwriting it.

### File upload
- **Import a file as a new document** from the home screen, from File > Import, or by **dragging a file anywhere** on the home screen
- **Insert a file into the open document** from the toolbar or Insert > Content from a file
- Supported: **.txt, .md and .docx, up to 2 MB**. This limit is shown in the UI. Other types get a clear error message.

### Sharing
- Every document has one **owner**. The owner shares by email with **Can edit**, **Can comment** or **Can view** access, changes access, or removes it, from the **Share** dialog.

  | | Read | Comment | Edit, suggest, rename, history | Share, delete |
  | --- | --- | --- | --- | --- |
  | Owner | Yes | Yes | Yes | Yes |
  | Can edit | Yes | Yes | Yes | No |
  | Can comment | Yes | Yes | No | No |
  | Can view | Yes | No | No | No |

- **Share emails:** when email is set up, people get an email with a link the first time a document is shared with them. The Share dialog says whether the email was sent.
- Sharing with an email that has never signed in creates an **invite**. When that person first signs in with Google using that email, the document is already shared with them.
- **Owned vs shared** is visible everywhere: the main menu and owner filter (Owned by me, Shared with me), a people icon with the owner's name and your access on shared cards, Access and Owner columns in list view, and an access badge in the editor.
- Viewers and commenters get a read-only page and a notice. Editing commands are turned off, and the server rejects any edit anyway. A change of access applies to an open document within seconds.

### Home screen
- **Main menu** (☰), laid out like the Google Docs menu: All documents, Owned by me, Shared with me, Templates; Settings (default layout and sort, saved per browser), Help & feedback (shortcuts, docs, report a problem), Sign out; Source code; Documentation and Security links
- Search by title or text, owner filter, grid or list view (remembered per browser), A to Z sort
- Page thumbnails rendered from each document's real content
- ⋮ menu on each document: Open in new tab, Rename, Remove (owner only, with a confirmation dialog)

### Accounts
- **Sign in with Google** (Auth.js), shown when configured, plus three **demo accounts** for quick review
- **Company sign-in rules:** `ALLOWED_EMAIL_DOMAINS` limits Google sign-in to your domains, and `DISABLE_DEMO_ACCOUNTS=true` turns the demo accounts off. Both also apply to people who are already signed in.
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

There is **no migration step**. On the first request the app creates or updates its tables and adds the three demo accounts. An existing database from an earlier version is upgraded in place.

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
| `NEXT_PUBLIC_SITE_URL` | Optional | Absolute site URL, used for SEO metadata (Open Graph, sitemap, robots.txt) and for links in share emails. Defaults to `http://localhost:3000`. |
| `SMTP_URL` | Optional | SMTP server for share emails, for example `smtps://USER:PASSWORD@smtp.example.com:465`. Works with any provider (Resend, SendGrid, Postmark, Amazon SES, Gmail). Emails are sent only when this and `EMAIL_FROM` are both set. |
| `EMAIL_FROM` | Optional | Sender of share emails, for example `Ajaia Docs <docs@example.com>`. |
| `ALLOWED_EMAIL_DOMAINS` | Optional | Comma-separated list of domains allowed to sign in with Google, for example `ajaia.com,ajaia.co.uk`. Empty means any verified Google account. |
| `DISABLE_DEMO_ACCOUNTS` | Optional | `true` hides the demo accounts and signs out anyone using one. |

See [`.env.example`](.env.example). Never commit `.env.local`. With only `DATABASE_URL` and `AUTH_SECRET` set, the app works fully except for share emails.

## Google sign-in setup

1. In [Google Cloud Console > Credentials](https://console.cloud.google.com/apis/credentials), click **Create credentials > OAuth client ID**, type **Web application**. If asked, set up the OAuth consent screen first (External, your app name and email).
2. Under **Authorized redirect URIs** add:
   - `https://ajaia-docs-wine-sigma.vercel.app/api/auth/callback/google` (or your own domain)
   - `http://localhost:3000/api/auth/callback/google` for local development
3. Put the client ID and secret into `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET` (in `.env.local`, or in Vercel > Settings > Environment Variables) and redeploy.
4. Optional: set `ALLOWED_EMAIL_DOMAINS` to your company's domain, and `DISABLE_DEMO_ACCOUNTS=true`.

Without the Google variables the Google button is hidden and the demo accounts still work.

## Share emails setup

1. Create an account with any email provider that offers SMTP and verify your sending domain or address.
2. Set `SMTP_URL` (the provider's SMTP host, port, user and password in one URL) and `EMAIL_FROM` (a verified sender).
3. Set `NEXT_PUBLIC_SITE_URL` to your site's address so the link in the email points to it. On Vercel the deployment address is used if it is not set.
4. Redeploy, then share a document with someone new. The Share dialog shows "Email sent".

An email that cannot be sent never blocks sharing: the document is shared and the dialog simply does not say "Email sent".

## Deploy to Vercel

1. Import the GitHub repository in Vercel (preset: Next.js, no build settings to change).
2. Add `DATABASE_URL` and `AUTH_SECRET`. Add the two Google variables to enable Google sign-in, and the optional variables above as needed.
3. Deploy. Every push to `main` deploys again.
4. Open `https://YOUR-DOMAIN/api/health`. It should return `{"status":"ok","database":"ok"}`.

Nothing here needs a paid plan: Vercel Hobby and Neon Free are enough. Co-editing uses ordinary HTTP requests, so it needs no WebSocket server or extra service.

## Tests and quality checks

**76 unit and integration tests and 11 browser tests.** GitHub Actions ([`ci.yml`](.github/workflows/ci.yml)) runs lint, type check, all tests against a Postgres service, the production build, and the browser tests on every push and pull request.

| Suite | What it covers |
| --- | --- |
| `tests/unit/access.test.ts` | Owner, editor, commenter and viewer permission rules |
| `tests/unit/validation.test.ts` | Title, content and share input validation |
| `tests/unit/importers.test.ts` | .txt, .md and .docx conversion; rejected types; a broken .docx |
| `tests/unit/sanitize.test.ts` | Scripts, event handlers, `javascript:` links and other styles are removed; alignment, highlight, links and checklists are kept |
| `tests/unit/export.test.ts` | Markdown and HTML export |
| `tests/unit/office-export.test.ts` | PDF and Word export with tables and pictures, tables in Markdown |
| `tests/unit/suggestions.test.ts` | Suggestion mode: typed and deleted text, replacements, accept and reject, exports leave suggestions out |
| `tests/unit/comments.test.ts` | Comments stay attached to their text when it moves, and report when it is gone |
| `tests/unit/policy.test.ts` | Sign-in rules, commenter access, rate limit buckets, email escaping, image type checks, tables and pictures kept by the sanitizer |
| `tests/unit/http.test.ts` | Error responses: status codes, readable messages, nothing internal leaked |
| `tests/unit/menus.test.ts`, `dashboard-menus.test.ts` | Menu rules: delete only for owners, editing commands off for viewers |
| `tests/unit/outline.test.ts` | Document outline: heading order, levels and positions |
| `tests/unit/dashboard.test.ts` | Home list: owner filter, search, newest first, A to Z sort |
| `tests/unit/link.test.ts` | Link input: adds https, rejects `javascript:` and `data:` links |
| `tests/integration/sharing.test.ts` | Sharing on a real database: viewer, editor, revoke, invites matched on first sign-in |
| `tests/integration/api.test.ts` | Real API routes: 401 without a session, create, rename, save and reload with formatting, validation, sanitizing, owned vs shared, 403 for viewers, import, health |
| `tests/integration/collaboration.test.ts` | Two editors merging edits, no older save overwriting a newer one, read-only roles, version history and restore, comment permissions, image access, share emails (against a test SMTP server), rate limits |
| `tests/e2e/main-flow.spec.ts` | Real browser: create, format, rename, reload, share, open as a viewer; import and reject files; main menu, settings, list view, templates, outline, menus, Ctrl+K link, shortcuts, delete; sign out |
| `tests/e2e/collaboration.spec.ts` | Two people in two browsers: typing at the same time with cursors; suggestions and comments; a commenter; version history restore; tables, pictures, PDF, Word and Markdown downloads |

Integration and browser tests need `DATABASE_URL` and are skipped without it.

## How it works

```mermaid
flowchart LR
  UI["Browser<br/>Next.js pages + Tiptap editor<br/>Yjs document"] -->|"typed api client"| API["API routes<br/>authedRoute(): session + rate limit"]
  API --> Auth["Auth.js session<br/>Google or demo, sign-in rules"]
  API --> Service["documents services<br/>permission checks"]
  Service --> Repo["repositories<br/>parameterized SQL"]
  Repo --> DB[("Postgres<br/>Neon")]
  API --> Import["importers<br/>txt, md, docx to HTML"]
  Import --> Sanitize["sanitize<br/>HTML allow-list"]
  Service --> Sanitize
  API --> Email["email<br/>SMTP, optional"]
```

- **Data model:** `users`; `documents` (HTML content, owner); `document_shares` (document, user, role `viewer`, `commenter` or `editor`); `document_versions`; `document_comments`; `document_updates` and `document_presence` (co-editing); `document_images`; `rate_limits`.
- **Permissions:** one pure module (`lib/access`) decides the role and what it allows. Every service function checks it before reading or writing. People without access get 404, so they cannot discover documents.
- **Editor:** Tiptap (ProseMirror). Content is stored as HTML and cleaned with an allow-list on every save and import.
- **Co-editing:** each open editor holds a [Yjs](https://yjs.dev) document, a data structure that merges concurrent edits without conflicts. The browser sends its changes and receives everyone else's with one small request a second while others are present (every 3 seconds when alone), which also carries cursors and who is here. The server stores the changes in Postgres, so it works on serverless hosting with no WebSocket server. The saved HTML is still written on autosave, and is what search, thumbnails, exports and version history use.
- **Suggestions and comments:** suggestions are insertion and deletion marks in the document, so they travel with co-editing. Comments are stored separately with the text they refer to, and are drawn as highlights, so commenting never changes the document.

More detail and the reasons behind each choice: [`ARCHITECTURE.md`](ARCHITECTURE.md).

## API reference

All routes return JSON. Errors look like `{ "error": "Readable message" }`. Write requests are rate limited per person; over the limit they return 429.

| Method and path | Who | What |
| --- | --- | --- |
| `GET /api/documents` | Signed in | `{ owned, shared }` lists |
| `POST /api/documents` | Signed in | Create `{ title?, content? }`, returns `{ id }` |
| `GET /api/documents/:id` | Anyone with access | Document with your role and its shares |
| `PATCH /api/documents/:id` | Owner, editor | Update `{ title?, content? }`. Returns 409 if the document was restored meanwhile. |
| `DELETE /api/documents/:id` | Owner | Delete the document |
| `POST /api/documents/:id/shares` | Owner | Share or change access `{ email, role }`, emails people added for the first time |
| `DELETE /api/documents/:id/shares?userId=` | Owner | Remove access |
| `POST /api/documents/:id/sync` | Anyone with access | Co-editing: send your changes and cursor, receive everyone else's and who is here |
| `GET, POST /api/documents/:id/comments` | Read: anyone with access. Write: owner, editor, commenter | List comments, or add `{ body, quote?, position?, parentId? }` |
| `PATCH, DELETE /api/documents/:id/comments/:commentId` | Owner, editor, commenter (delete: the author or the owner) | Resolve or reopen `{ resolved }`, or delete |
| `GET, POST /api/documents/:id/versions` | Owner, editor | List versions, or name the current one `{ label }` |
| `GET /api/documents/:id/versions/:versionId` | Owner, editor | One version's content |
| `POST /api/documents/:id/versions/:versionId/restore` | Owner, editor | Restore a version |
| `POST /api/documents/:id/images` | Owner, editor | Upload a picture (form field `file`), returns `{ src }` |
| `GET /api/images/:imageId` | Anyone with access to its document | The picture |
| `POST /api/import?mode=new` | Signed in | Upload a file (form field `file`), create a document |
| `POST /api/import?mode=convert&documentId=` | Signed in (with `documentId`: its owner or editors) | Upload a file, return `{ html }` to insert. With `documentId`, pictures in a .docx are stored with that document. |
| `GET, POST /api/auth/*` | Anyone | Auth.js sign-in, callback and sign-out |
| `GET /api/health` | Anyone | App and database health |

## Project structure

Every module and component is a folder with an `index.ts`, so imports stay short: `import { Button, Menu } from "@/components/ui"`, `import { can } from "@/lib/access"`.

```
app/                          Pages and API routes (Next.js App Router)
  page.tsx  login/  docs/[id]/  not-found.tsx  error.tsx
  api/documents/              List, create, read, update, delete
  api/documents/[id]/shares/  Share, change access, remove access
  api/documents/[id]/sync/    Co-editing changes, cursors and presence
  api/documents/[id]/comments/  versions/  images/
  api/images/[imageId]/       Pictures, checked against the document's access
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
  editor/                     DocEditor, useDocumentSession, EditorHeader, MenuBar, EditorToolbar,
                              extensions (tables, pictures, suggestions, comments, co-editing),
                              PresenceBar, ReviewPanel, VersionHistory, TableControls,
                              DocumentOutline, LinkDialog, TitleInput, SaveIndicator, SharePanel, WordCount
config/                       Limits, file types, autosave delay, co-editing timing, rate limits, templates
hooks/                        useAutosave (ordered, debounced saves with retry)
lib/                          Shared by browser and server (no secrets, no database)
  access/  validation/  sanitize/  export/ (Markdown, HTML, PDF, Word)  sync/ (co-editing client)
  suggestions/  comments/  outline/  prefs/  api-client/  users/  format/
server/                       Server-only code (guarded with "server-only")
  auth/  session/  users/  documents/ (services + repositories: documents, content, versions,
  comments, sync)  images/  email/  policy/  ratelimit/  importers/  db/  route/  http/
types/                        Shared TypeScript types
tests/                        unit/, integration/ (Vitest), e2e/ (Playwright)
samples/                      Files to try the import feature
screenshots/                  Screenshots and demo GIF
.github/workflows/ci.yml      Continuous integration
```

**Layers:** API route → service (permission checks) → repository (SQL) → Postgres. Routes stay thin: they validate input with Zod and call one service function. The UI talks to the API only through `lib/api-client`.

## Security and production readiness

- **Sign-in:** Auth.js with Google OAuth (verified email required) and signed, httpOnly session cookies. Each request re-checks that the user exists and is still allowed in (domain rules, demo accounts on or off).
- **Access control:** checked on the server for every request, including every co-editing request. Viewers and commenters cannot change the text, only owners can share or delete, and people without access get 404.
- **Input safety:** Zod validation on every input, parameterized SQL, document HTML cleaned with an allow-list on every save and import, safe link schemes only. Pictures must be uploaded to the app: outside picture links are removed, and a file's type is checked from its content, not its name.
- **Rate limiting:** per person and per minute, stored in Postgres so it holds across serverless instances: 240 saves and edits, 20 shares, 40 uploads and 900 co-editing requests. Reading is not limited.
- **Limits:** 2 MB uploads and pictures, 1 MB documents, 200 character titles, 2,000 character comments (all in `config/`).
- **Headers:** no framing, nosniff, HSTS, strict referrer policy, no `X-Powered-By`.
- **Reliability:** ordered autosave with retry, co-editing that keeps unsent changes and retries when offline, a connection pool sized for serverless, idempotent schema setup under an advisory lock, `/api/health`, friendly error and not-found pages.
- **Demo accounts** stay on in the live app so reviewers can test sharing quickly. A company deployment sets `DISABLE_DEMO_ACCOUNTS=true` and `ALLOWED_EMAIL_DOMAINS`.

## Scope: what is not built

- **Multiple real document tabs and Gemini AI writing assistance.** The menu bar and the left panel match Google Docs' **Tools**, **Extensions** and **Document tabs** look, but the "+" on a tab and the Tools/Extensions items are visual only, with no AI generation behind them.
- **Instant co-editing.** Changes arrive within about a second, through requests the browser repeats, rather than instantly over a WebSocket. This keeps hosting to Vercel and Postgres alone. A WebSocket service would cut the delay without changing the editor.
- **Comment notifications.** Share emails are sent, but there are no emails or @mentions for comments.
- **Offline editing.** Changes made while offline are kept and sent when the connection returns, but only while the page stays open.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `DATABASE_URL is not set` | Create `.env.local` from `.env.example` and set `DATABASE_URL`. |
| `/api/health` returns 503 | The database is unreachable. Check the connection string and that the Neon project is not paused. |
| The Google button is missing | Set `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET`, then restart or redeploy. |
| Google shows `redirect_uri_mismatch` | Add `https://YOUR-DOMAIN/api/auth/callback/google` exactly to the OAuth client. |
| Google sign-in says access is denied | The email's domain is not in `ALLOWED_EMAIL_DOMAINS`, or the Google email is not verified. |
| The demo accounts are missing | `DISABLE_DEMO_ACCOUNTS` is set to `true`. |
| Share emails are not sent | Set both `SMTP_URL` and `EMAIL_FROM`, and check the sender is verified with your provider. The server log shows the SMTP error. |
| "Too many requests" | A rate limit was reached. Wait a minute. The limits are in `config/config.ts`. |
| Browser tests cannot find Chrome | Run `npx playwright install chromium`, or set `CHROME_PATH` to an installed Chrome. |
| A file will not import | Only .txt, .md and .docx up to 2 MB are supported. |
