# Architecture Note

## Goal and approach

The brief asks for the strongest working slice of a Google Docs-style editor in a few hours. I chose to go deep on the core loop (write, format, save, reopen, share) and to make access rules correct, instead of covering many features shallowly.

## Stack

| Layer | Choice | Why |
| --- | --- | --- |
| App | Next.js 15 (App Router), TypeScript | One codebase for UI and API, easy Vercel deploy |
| Editor | Tiptap 3 (ProseMirror) | Reliable rich text, schema-based, good keyboard shortcuts |
| Storage | Postgres via `pg` (Neon in production) | Real relational data for users, documents and shares. Free tier, nothing for reviewers to pay for |
| Validation | Zod | One schema per input, shared by client and server |
| Styling | Tailwind CSS | Fast, consistent UI |
| Tests | Vitest | Fast unit and integration tests |

## Data model

```
users            (id, name, email)
documents        (id uuid, title, content html, owner_id -> users, created_at, updated_at)
document_shares  (document_id -> documents ON DELETE CASCADE, user_id -> users, role 'viewer' | 'editor')
                 primary key (document_id, user_id)
```

- Content is stored as the HTML that Tiptap produces. Formatting survives save and reload, and the editor re-parses it through its schema on load, so unknown or unsafe markup is dropped.
- Tables and seed users are created on first request inside a transaction with an advisory lock. Reviewers do not need a migration step, and concurrent cold starts are safe.

## Access control

- All permission logic is in one pure module, `lib/access`: `resolveRole()` decides owner, editor, viewer or none, and `can(role, action)` decides what each role may do.
- Owner: view, edit, rename, share, delete. Editor: view, edit, rename. Viewer: view only.
- Every data function in `server/documents` loads the document, resolves the role and checks it before doing anything. The UI hides controls too, but the server is the source of truth.
- A user with no access gets **404, not 403**, so they cannot discover which documents exist.

## Key decisions and tradeoffs

- **Auth.js with Google sign-in plus demo accounts.** Google OAuth gives real identities; users are created on first sign-in and matched by verified email. Sessions are signed JWT cookies, and every request re-checks that the user exists. Three password-less demo accounts stay on so reviewers can test sharing without two Google accounts; a company deployment would switch them off.
- **Invites by email.** Sharing with an unknown email creates an invited user, so a teammate who has never signed in sees the document on their first Google sign-in.
- **Autosave instead of a Save button.** Debounced (800 ms), one request at a time, latest content wins, failed saves keep the content and show Retry. Ctrl/Cmd+S saves at once, and the browser warns before closing with unsaved changes.
- **Last write wins.** There is no real-time co-editing. If two people edit the same document at once, the last save wins. Real-time collaboration (Yjs plus a websocket server) was the biggest feature I chose not to build.
- **File upload converts to editable content** instead of storing attachments. It is the most useful product behaviour and needs no file storage service. Supported: .txt, .md, .docx up to 2 MB.
- **`pg` instead of an ORM.** A handful of explicit SQL queries, parameterized against injection, and no binary engine to download at build time.
- **Layered and reusable code.**
  - Routes are thin. `authedRoute()` wraps every handler with auth and consistent JSON errors.
  - `documents.service.ts` holds the permission checks, and `documents.repository.ts` holds only SQL.
  - One `config` module holds all limits, so the UI and server never disagree (for example, the accepted upload types).
  - The UI calls the API only through a typed `api` client and one `endpoints` map.
  - The editor toolbar is driven by a config array, so adding a button is one entry.
  - Every module and component is a folder with an `index.ts` barrel, for short imports.
  - Server modules import `server-only`, so they can never be bundled into the browser by mistake.

## Security and production basics

- HTML is sanitized with an allow-list on every save and import, so stored documents cannot carry scripts.
- Security headers on every response, a `/api/health` check, error and not-found pages, and a connection pool sized for serverless.
- CI runs lint, type check, unit, integration and browser tests against Postgres on every push.

## UI and UX

- The layout follows the patterns people already know from Google Docs, so there is nothing to learn: a ☰ main menu, search in the top bar, "Start a new document", recent documents in grid or list view, starter templates, page thumbnails of real content, a File / Edit / View / Insert / Format / Help menu bar, a pill-shaped toolbar with zoom and print, a document outline, a page on a light canvas, and a share dialog. The logo and name are our own.
- Visual identity: a blue accent, light-blue active states and selection, and Arial at 11pt on the page, the default people expect in a document.
- Every command is reachable three ways: menu, toolbar, and keyboard shortcut (Ctrl+/ lists them).
- Feedback for every action: save status (Saved, Saving, Not saved with Retry), toasts for share, import, export and delete, and a confirmation dialog before deleting.
- Clear access: role badges on every card and in the editor, owner avatars on shared documents, a view-only notice, and avatars of everyone with access.
- Accessibility: keyboard shortcuts, visible focus, labelled buttons, aria-live status, Escape closes dialogs, and reduced motion is respected.

## What I deprioritized

- Real-time collaboration, presence and cursors
- Comments, suggestions and version history
- Email notifications for shares, and domain restrictions for sign-in
- Images, tables and links in the editor
- Export to PDF or Word (Markdown and HTML export are included)

## What I would build next with 2 to 4 more hours

1. Version history: save a snapshot on each save, with a list to view and restore
2. Conflict detection: send `updatedAt` with each save and warn if someone else saved first
3. Export to PDF
4. Rate limiting on the API
5. Restrict Google sign-in to the company domain and turn off demo accounts in production
