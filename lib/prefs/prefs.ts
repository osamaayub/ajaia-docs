import { PREF_SORT_KEY, PREF_TEMPLATES_KEY, PREF_VIEW_KEY, PREFS_CHANGED_EVENT, RECENT_TEMPLATES_KEY } from "@/config";

export type ViewPref = "grid" | "list";
export type SortPref = "modified" | "title";
export interface Prefs {
  view: ViewPref;
  sort: SortPref;
  /** Show "Start a new document" on the home screen. */
  showTemplates: boolean;
}

export const DEFAULT_PREFS: Prefs = { view: "grid", sort: "modified", showTemplates: true };

/** Reads saved preferences. Storage can be unavailable (private modes, embedded views), so fall back to defaults. */
export function readPrefs(): Prefs {
  try {
    const view = localStorage.getItem(PREF_VIEW_KEY);
    const sort = localStorage.getItem(PREF_SORT_KEY);
    return {
      view: view === "list" ? "list" : "grid",
      sort: sort === "title" ? "title" : "modified",
      showTemplates: localStorage.getItem(PREF_TEMPLATES_KEY) !== "hidden",
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function writePrefs(patch: Partial<Prefs>) {
  try {
    if (patch.view) localStorage.setItem(PREF_VIEW_KEY, patch.view);
    if (patch.sort) localStorage.setItem(PREF_SORT_KEY, patch.sort);
    if (patch.showTemplates !== undefined) localStorage.setItem(PREF_TEMPLATES_KEY, patch.showTemplates ? "shown" : "hidden");
  } catch {}
  window.dispatchEvent(new Event(PREFS_CHANGED_EVENT));
}

const MAX_RECENT_TEMPLATES = 6;

/** Template ids this browser used most recently, newest first (for "Recently used templates"). */
export function readRecentTemplates(): string[] {
  try {
    const ids: unknown = JSON.parse(localStorage.getItem(RECENT_TEMPLATES_KEY) ?? "[]");
    return Array.isArray(ids) ? ids.filter((id): id is string => typeof id === "string").slice(0, MAX_RECENT_TEMPLATES) : [];
  } catch {
    return [];
  }
}

/** Remembers that a template was just used to start a document. */
export function rememberTemplate(id: string) {
  try {
    const ids = [id, ...readRecentTemplates().filter((x) => x !== id)].slice(0, MAX_RECENT_TEMPLATES);
    localStorage.setItem(RECENT_TEMPLATES_KEY, JSON.stringify(ids));
  } catch {}
}
