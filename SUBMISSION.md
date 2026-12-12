# Submission: AI-Native Full Stack Developer Assignment

**Candidate:** Osama Ayub
**Live app:** https://ajaia-docs-wine-sigma.vercel.app
**Source code:** https://github.com/osamaayub/ajaia-docs (also included in this folder)
**Walkthrough video:** see `VIDEO_URL.txt`

## Included

| Item | Location |
| --- | --- |
| Source code | `app/`, `components/`, `lib/`, `server/`, `hooks/`, `config/`, `types/`, `tests/` |
| Setup and run instructions | `README.md` |
| Architecture note | `ARCHITECTURE.md` |
| AI workflow note | `AI_WORKFLOW.md` |
| This file | `SUBMISSION.md` |
| Walkthrough video link | `VIDEO_URL.txt` |
| Sample files for upload testing | `samples/` (.txt, .md, .docx) |
| Automated tests | `tests/unit`, `tests/integration`, `tests/e2e` |
| CI workflow | `.github/workflows/ci.yml` |
| Screenshots and demo GIF | `screenshots/` (`demo.gif` shows the full flow: create, format, share, open as Bob) |

## Test accounts

No passwords. Pick a user on the login page:

- Alice Khan: alice@ajaia.test
- Bob Smith: bob@ajaia.test
- Carol Lee: carol@ajaia.test

Quick review path: sign in as Alice, create a document, format some text, share it with bob@ajaia.test. Click "Switch user", sign in as Bob, and open it from "Shared with me".

## Status

**Working end to end**
- Create, rename, edit, autosave and reopen documents
- Bold, italic, underline, strikethrough, headings, bulleted and numbered lists, quotes
- Import .txt, .md and .docx as a new document, or insert into the open document
- Sharing by email with editor or viewer access, change access, remove access
- Separate "My documents" and "Shared with me" lists with role badges
- Viewer access is read-only, enforced on the server
- Postgres persistence (Neon), input validation, error messages
- 31 unit and integration tests plus 3 Playwright browser tests, and a GitHub Actions CI workflow
- Production basics: HTML sanitizing, security headers, health check at `/api/health`, error pages
- Stretch: role-based sharing (editor vs viewer)
- Stretch: export to Markdown (.md) and HTML

**Not built (intentional scope cuts)**
- Real-time co-editing (last save wins)
- Comments, version history, PDF export
- Real authentication

**Next 2 to 4 hours**
1. Version history with restore
2. Warn when someone else saved first (conflict detection)
3. Export to PDF
4. Rate limiting on the API and real authentication
