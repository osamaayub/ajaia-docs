# AI Workflow Note

> **Osama: review and edit this note before submitting. It must describe what you actually did. Reviewers will compare it with your video. Replace or remove anything in [brackets].**

## Tools used

- **Claude (Anthropic)** as a pair programmer: planning the scope, scaffolding the project, writing most of the first-draft code and tests, and drafting the documentation.
- [Add any other tools you used, for example VS Code with Copilot, ChatGPT, Cursor.]

## Where AI materially sped up the work

- Turning the brief into a scoped plan and a time budget in a few minutes
- Writing the boilerplate: API routes, SQL queries, Zod schemas, Tailwind UI components
- Writing the test cases for the permission rules, validation and file import
- First drafts of the README and architecture note

## What I changed or rejected from AI output

- **Rejected Prisma.** The first plan used Prisma. Its engine binaries could not be downloaded in the build environment, and the newest Prisma version also changed its setup. I switched to plain `pg` with a few parameterized SQL queries. It is simpler and has no binary step.
- **Rejected SQLite.** It was suggested as the simplest database, but Vercel does not keep files between requests, so documents would be lost. Chose hosted Postgres (Neon).
- **Restructured the code.** The first draft put all logic in flat files. I asked for a folder per module with `index.ts` files, a shared `authedRoute()` wrapper to remove repeated try/catch blocks, and a typed API client.
- **Removed Google Fonts.** The default template loaded fonts over the network at build time, which can fail. Switched to system fonts.
- **Changed 403 to 404** for documents a user cannot access, so the app does not reveal which documents exist.
- [Add anything you changed yourself while testing, for example UI wording or a bug you found.]

## How I verified correctness, UX and reliability

- **Automated tests:** 16 Vitest tests. The integration test runs the whole sharing flow against a real Postgres database: viewer cannot edit, editor can edit but cannot share or delete, revoking access works.
- **Type check, lint and production build** all pass with no errors.
- **API checks with curl:** empty titles rejected, unsupported file types rejected with a clear message, unauthenticated requests get 401, invalid ids get 404.
- **Browser click-through:** signed in as Alice, typed bold text, confirmed "All changes saved", reloaded and confirmed it persisted. Signed in as Bob and confirmed the document shows under "Shared with me" and opens read-only.
- **Manual testing on the live deployment:** [describe what you tested yourself on the live URL].

## My judgment calls

AI wrote much of the code quickly, but I decided the scope: depth in editing, autosave and correct permissions over breadth. I chose to leave out real-time collaboration and explain it, instead of shipping a fragile version.
