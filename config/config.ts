// App-wide constants. Change limits here, not in the code that uses them.

export const APP_NAME = "Ajaia Docs";
export const DEFAULT_DOC_TITLE = "Untitled document";


// Documents
export const MAX_TITLE_LENGTH = 200;
export const MAX_CONTENT_BYTES = 1_000_000; // about 1 MB of HTML
export const AUTOSAVE_DELAY_MS = 800;

// Version history: saves by one person within this window are merged into one version.
export const VERSION_WINDOW_SECONDS = 120;
export const MAX_AUTO_VERSIONS = 50; // named and restored versions are always kept
export const MAX_VERSION_NAME_LENGTH = 80;

// Comments
export const MAX_COMMENT_LENGTH = 2000;
export const MAX_QUOTE_LENGTH = 500;

// Co-editing over HTTP: how often an open document checks in (faster when someone else is in it),
// and when a person counts as gone.
export const SYNC_PEERS_MS = 1000;
export const SYNC_ALONE_MS = 3000;
export const PRESENCE_TTL_SECONDS = 12;
export const MAX_SYNC_UPDATE_CHARS = 3_000_000;
export const COMPACT_AFTER_UPDATES = 300;

// Images
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB
export const ACCEPTED_IMAGE_INPUT = ".png,.jpg,.jpeg,.gif,.webp";

// Requests allowed per signed-in user per minute
export const RATE_LIMITS = { sync: 900, write: 240, share: 20, upload: 40 } as const;
export type RateBucket = keyof typeof RATE_LIMITS;

// File import
export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB
export const SUPPORTED_IMPORT_EXTENSIONS = [".txt", ".md", ".docx"] as const;
export const ACCEPTED_FILE_INPUT = SUPPORTED_IMPORT_EXTENSIONS.join(",");
export const SUPPORTED_IMPORT_LABEL = ".txt, .md and .docx files up to 2 MB";

// Per-browser preferences (Settings in the main menu)
export const PREF_VIEW_KEY = "ajaia-docs:view";
export const PREF_SORT_KEY = "ajaia-docs:sort";
export const PREF_TEMPLATES_KEY = "ajaia-docs:templates";
export const RECENT_TEMPLATES_KEY = "ajaia-docs:recent-templates";
export const PREFS_CHANGED_EVENT = "ajaia-docs:prefs-changed";
export const REPO_URL = "https://github.com/osamaayub/ajaia-docs";
