"use client";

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
  counts: Record<DocFilter, number>;
}

const GridIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" /></svg>
);
const ListIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 5h18v3H3zM3 10.5h18v3H3zM3 16h18v3H3z" /></svg>
);
const SortIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 11 6 3l3 8M4 8.5h4M14 4h6l-6 7h6M17 14v7m0 0-3-3m3 3 3-3" />
  </svg>
);

const iconBtn = (on: boolean) => `grid h-10 w-10 place-items-center rounded-full ${on ? "bg-accent-soft text-accent-strong" : "text-ink-soft hover:bg-black/5"}`;

export function DashboardToolbar({ filter, onFilter, view, onView, sort, onSort, counts }: Props) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-base font-medium text-ink">Recent documents</h2>
      <div className="flex items-center gap-1">
        <label className="sr-only" htmlFor="owner-filter">Filter by owner</label>
        <select
          id="owner-filter"
          value={filter}
          onChange={(e) => onFilter(e.target.value as DocFilter)}
          className="mr-2 h-9 rounded-md bg-transparent px-2 text-sm text-ink hover:bg-black/5 focus:outline-none"
        >
          {FILTERS.map((f) => (
            <option key={f.id} value={f.id}>{f.label} ({counts[f.id]})</option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => onView(view === "grid" ? "list" : "grid")}
          aria-label={view === "grid" ? "List view" : "Grid view"}
          title={view === "grid" ? "List view" : "Grid view"}
          className={iconBtn(false)}
        >
          {view === "grid" ? <ListIcon /> : <GridIcon />}
        </button>
        <button
          type="button"
          onClick={() => onSort(sort === "modified" ? "title" : "modified")}
          aria-label={sort === "title" ? "Sorted by title. Sort by last modified" : "Sort by title"}
          title={sort === "title" ? "Sorted A to Z. Click to sort by last modified" : "Sort A to Z"}
          aria-pressed={sort === "title"}
          className={iconBtn(sort === "title")}
        >
          <SortIcon />
        </button>
      </div>
    </div>
  );
}
