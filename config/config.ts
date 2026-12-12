// App-wide constants. Change limits here, not in the code that uses them.

export const APP_NAME = "Ajaia Docs";
export const DEFAULT_DOC_TITLE = "Untitled document";


// Documents
export const MAX_TITLE_LENGTH = 200;
export const MAX_CONTENT_BYTES = 1_000_000; // about 1 MB of HTML
export const AUTOSAVE_DELAY_MS = 800;

// File import
export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB
export const SUPPORTED_IMPORT_EXTENSIONS = [".txt", ".md", ".docx"] as const;
export const ACCEPTED_FILE_INPUT = SUPPORTED_IMPORT_EXTENSIONS.join(",");
export const SUPPORTED_IMPORT_LABEL = ".txt, .md and .docx files up to 2 MB";

// Per-browser preferences (Settings in the main menu)
export const PREF_VIEW_KEY = "ajaia-docs:view";
export const PREF_SORT_KEY = "ajaia-docs:sort";
export const PREFS_CHANGED_EVENT = "ajaia-docs:prefs-changed";
export const REPO_URL = "https://github.com/osamaayub/ajaia-docs";
