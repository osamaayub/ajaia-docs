# AI Workflow Note

## Tools used

- **Claude (Anthropic)** as a pair programmer: planning the scope, scaffolding the project, writing most of the first-draft code and tests, and drafting the documentation.
- Claude's browser tools were also used to set up the GitHub repository and the Vercel project.

## Where AI materially sped up the work

- Turning the brief into a scoped plan and a time budget in a few minutes
- Writing the boilerplate: API routes, SQL queries, Zod schemas, Tailwind UI components
- Writing the test cases for the permission rules, validation and file import
- First drafts of the README and architecture note

## What I changed or rejected from AI output

- **Rejected Prisma.** The first plan used Prisma. Its engine binaries could not be downloaded in the build environment, and the newest Prisma version also changed its setup. I switched to plain `pg` with a few parameterized SQL queries. It is simpler and has no binary step.
- **Rejected SQLite.** It was suggested as the simplest database, but Vercel does not keep files between requests, so documents would be lost. Chose hosted Postgres (Neon).
- **Restructured the code, twice.** The first draft put logic in flat files. I asked for a folder per module and per component with `index.ts` barrels, short imports, and reusable patterns. That led to the `authedRoute()` wrapper, the typed API client and endpoint map, the service and repository split, and the config-driven toolbar. I then asked to drop the `src/` folder and use a root-level `app/` structure.
- **Asked for a closer match to a familiar word processor.** After the second design, I asked for the layout people already know from Google Docs: a menu bar (File, Edit, Insert, Format, Help), a share dialog, search in the top bar, and grid and list views, with our own logo and no copied branding. I used the real Google Docs home screen as the reference. The menu rules, the outline builder, the home list filtering and the link check are pure functions so they could be unit tested.
- **Rejected the first UI.** The first version was a plain Tailwind layout. I asked for a better UI and UX modelled on Google Docs: a document home screen with "Start a new document", a page-style editor with a formatting bar, a share drawer, toasts, and a real confirmation dialog instead of the browser's `confirm()` popup.
- **Removed Google Fonts.** The default template loaded fonts over the network at build time, which can fail. Switched to system fonts.
- **Replaced mock sign-in with real Google sign-in.** I asked for Google sign-in like Google Docs while keeping the demo accounts for reviewers. Claude suggested keeping both because reviewers would otherwise need two Google accounts to test sharing. Sign-in uses Auth.js, users are matched by verified email, and sharing with a new email creates an invite.
- **Changed 403 to 404** for documents a user cannot access, so the app does not reveal which documents exist.
- **Caught a real bug while testing:** opening a document triggered a save, which changed its "last modified" time. A browser check counting save requests confirmed it, and the editor now saves only real changes.
- **Fixed issues found while testing:** the editor showed a focus box around the whole writing area, and the export menu did not close when clicking outside it. Both were fixed.

## How I verified correctness, UX and reliability

- **Automated tests:** 44 Vitest tests and 4 Playwright browser tests. The integration tests call the real API routes against a real Postgres database (sharing, viewer read-only, sanitizing, import), and the browser tests click through create, format, reload, share and open as the second user.
- **Type check, lint and production build** all pass with no errors.
- **API checks with curl:** empty titles rejected, unsupported file types rejected with a clear message, unauthenticated requests get 401, invalid ids get 404.
- **Browser click-through:** signed in as Alice, typed bold text, confirmed "All changes saved", reloaded and confirmed it persisted. Signed in as Bob and confirmed the document shows under "Shared with me" and opens read-only.
- **Screenshots** of every main screen were taken from a real browser run and reviewed before each commit (see `screenshots/`).
- **Live deployment:** after deploying to Vercel with a Neon Postgres database, the main flows were checked again on the live URL: sign in, create, format, refresh, share, and open as the second user.

## My judgment calls

AI wrote much of the code quickly, but I decided the scope: depth in editing, autosave and correct permissions over breadth. I chose to leave out real-time collaboration and explain it, instead of shipping a fragile version.
