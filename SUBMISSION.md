# Submission: AI-Native Full Stack Developer Assignment

**Candidate:** Osama Ayub
**Live app:** https://ajaia-docs-wine-sigma.vercel.app
**Source code:** https://github.com/osamaayub/ajaia-docs (also included in this folder)
**Walkthrough video:** https://youtu.be/9b1sodconoA (4 min, unlisted, AI-narrated; also in `VIDEO_URL.txt`)
**Google Drive folder (all deliverables):** https://drive.google.com/drive/folders/1pKizKqQ0et51tSvM6l3cTOxfuHPdc16A

## Included

| Item | Location |
| --- | --- |
| Source code | `app/`, `components/`, `lib/`, `server/`, `hooks/`, `config/`, `types/`, `tests/` |
| Setup and run instructions | `README.md` |
| Architecture note | `ARCHITECTURE.md` |
| AI workflow note | `AI_WORKFLOW.md` |
| This file | `SUBMISSION.md` |
| Walkthrough video | https://youtu.be/9b1sodconoA (link also in `VIDEO_URL.txt`; `Ajaia-Docs-Walkthrough.mp4` in the Drive folder) |
| Source code archive (Drive folder) | `ajaia-docs-source.zip` |
| Sample files for upload testing | `samples/` (.txt, .md, .docx) |
| Automated tests | `tests/unit`, `tests/integration`, `tests/e2e` |
| CI workflow | `.github/workflows/ci.yml` |
| Screenshots and demo GIF | `screenshots/`: login, sign-in, home with templates (grid and list), editor with outline, Format menu, share dialog, shared with me, view-only, shortcuts, account menu with sign out, and `demo.gif` (create, format, share, open as Bob) |

## Sign-in and test accounts

**Sign in with Google** is available when its OAuth client is configured (see README). For quick review, use the demo accounts below.

No passwords. Pick a user on the login page:

- Alice Khan: alice@ajaia.test
- Bob Smith: bob@ajaia.test
- Carol Lee: carol@ajaia.test

Quick review path: sign in as Alice, create a blank document, format some text, and click **Share** to add bob@ajaia.test. Open the avatar menu, click "Switch account", sign in as Bob, choose "Shared with me" in the owner filter, and open the document.

## Status

**Working end to end**
- Create, rename, edit, autosave and reopen documents
- Bold, italic, underline, strikethrough, highlight, Heading 1 to 3, bulleted, numbered and checklist lists, quotes, links, alignment
- Import .txt, .md and .docx as a new document, or insert into the open document
- Sharing by email with editor or viewer access, change access, remove access
- Sign in with Google (when configured) or a demo account; sign out and switch account from the avatar menu
- Main menu (☰) like Google Docs: All documents, Owned by me, Shared with me, Templates, Settings, Help & feedback, Sign out, Source code
- Owner filter (Owned by anyone, Owned by me, Shared with me); shared documents show a people icon, the owner and your access
- Viewer access is read-only, enforced on the server
- Postgres persistence (Neon), input validation, error messages
- 44 unit and integration tests plus 5 Playwright browser tests, and a GitHub Actions CI workflow
- Production basics: HTML sanitizing, security headers, health check at `/api/health`, error pages
- Stretch: role-based sharing (editor vs viewer)
- Stretch: export to Markdown (.md) and HTML (File > Download)
- Word-processor UI modelled on Google Docs: File / Edit / View / Insert / Format / Help menus, full toolbar with zoom and print, document outline, share dialog, starter templates, page thumbnails, grid and list views, sort, search, rename and remove from the home screen, drag-and-drop import, keyboard shortcuts

**Not built (intentional scope cuts)**
- Real-time co-editing (last save wins)
- Comments, version history, PDF export
- Email notifications when something is shared

**Next 2 to 4 hours**
1. Version history with restore
2. Warn when someone else saved first (conflict detection)
3. Export to PDF
4. Rate limiting on the API, and restricting sign-in to the company domain
