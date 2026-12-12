"use client";

import { Glyph } from "@/components/ui";

export type DocFilter = "all" | "owned" | "shared";
export type DocView = "grid" | "list";
export type DocSort = "modified" | "title";

const FILTERS: { id: DocFilter; label: string }[] = [
  { id: "all", label: "Owned by anyone" },
  { id: "owned", label: "Owned by me" },
  { id: "shared", label: "Shared with me" },
];

interface Props {
  filter: DocFilter;
  onFilter: (f: DocFilter) => void;
  view: DocView;
  onView: (v: DocView) => void;
  sort: DocSort;
  onSort: (s: DocSort) => void;
  /** Opens a file from the computer as a new document. */
  onOpenFile: () => void;
  /** A file is being imported. */
  opening?: boolean;
}

const iconBtn = (on: boolean) => `grid h-10 w-10 place-items-center rounded-full ${on ? "bg-accent-soft text-accent-strong" : "text-ink-soft hover:bg-black/5"}`;

export function DashboardToolbar({ filter, onFilter, view, onView, sort, onSort, onOpenFile, opening = false }: Props) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-base font-medium text-ink">Recent documents</h2>
      <div className="flex items-center gap-1">
        <label className="sr-only" htmlFor="owner-filter">Filter by owner</label>
        <span className="relative mr-1 sm:mr-16">
          <select
            id="owner-filter"
            value={filter}
            onChange={(e) => onFilter(e.target.value as DocFilter)}
            className="h-10 max-w-[11rem] appearance-none rounded bg-transparent pl-2 pr-7 text-sm font-medium text-ink hover:bg-black/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:max-w-none"
          >
            {FILTERS.map((f) => (
              <option key={f.id} value={f.id}>{f.label}</option>
            ))}
          </select>
          <Glyph name="arrowDropDown" className="pointer-events-none absolute right-0.5 top-1/2 -translate-y-1/2 text-ink-soft" />
        </span>
        <button
          type="button"
          onClick={() => onView(view === "grid" ? "list" : "grid")}
          aria-label={view === "grid" ? "List view" : "Grid view"}
          title={view === "grid" ? "List view" : "Grid view"}
          className={iconBtn(false)}
        >
          <Glyph name={view === "grid" ? "viewList" : "viewGrid"} />
        </button>
        <button
          type="button"
          onClick={() => onSort(sort === "modified" ? "title" : "modified")}
          aria-label={sort === "title" ? "Sorted by title. Sort by last modified" : "Sort by title"}
          title={sort === "title" ? "Sorted A to Z. Click to sort by last modified" : "Sort A to Z"}
          aria-pressed={sort === "title"}
          className={iconBtn(sort === "title")}
        >
          <Glyph name="sortAlpha" />
        </button>
        <button type="button" onClick={onOpenFile} disabled={opening} aria-busy={opening} aria-label="Open a file" title="Open a file from your computer (.txt, .md or .docx)" className={iconBtn(false)}>
          <Glyph name="folder" />
        </button>
      </div>
    </div>
  );
}
