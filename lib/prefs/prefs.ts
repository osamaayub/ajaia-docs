import { PREF_SORT_KEY, PREF_VIEW_KEY, PREFS_CHANGED_EVENT } from "@/config";

export type ViewPref = "grid" | "list";
export type SortPref = "modified" | "title";
export interface Prefs {
  view: ViewPref;
  sort: SortPref;
}

export const DEFAULT_PREFS: Prefs = { view: "grid", sort: "modified" };

/** Reads saved preferences. Storage can be unavailable (private modes, embedded views), so fall back to defaults. */
export function readPrefs(): Prefs {
  try {
    const view = localStorage.getItem(PREF_VIEW_KEY);
    const sort = localStorage.getItem(PREF_SORT_KEY);
    return {
      view: view === "list" ? "list" : "grid",
      sort: sort === "title" ? "title" : "modified",
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function writePrefs(patch: Partial<Prefs>) {
  try {
    if (patch.view) localStorage.setItem(PREF_VIEW_KEY, patch.view);
    if (patch.sort) localStorage.setItem(PREF_SORT_KEY, patch.sort);
  } catch {}
  window.dispatchEvent(new Event(PREFS_CHANGED_EVENT));
}
