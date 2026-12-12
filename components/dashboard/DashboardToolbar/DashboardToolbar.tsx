"use client";

export type DocFilter = "all" | "owned" | "shared";
export type DocView = "grid" | "list";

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
  counts: Record<DocFilter, number>;
}

const GridIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" /></svg>
);
const ListIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 5h18v3H3zM3 10.5h18v3H3zM3 16h18v3H3z" /></svg>
);

export function DashboardToolbar({ filter, onFilter, view, onView, counts }: Props) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-base font-medium text-ink">Recent documents</h2>
      <div className="flex items-center gap-2">
        <label className="sr-only" htmlFor="owner-filter">Filter by owner</label>
        <select
          id="owner-filter"
          value={filter}
          onChange={(e) => onFilter(e.target.value as DocFilter)}
          className="h-9 rounded-md bg-transparent px-2 text-sm text-ink hover:bg-black/5 focus:outline-none"
        >
          {FILTERS.map((f) => (
            <option key={f.id} value={f.id}>
              {f.label} ({counts[f.id]})
            </option>
          ))}
        </select>
        <div role="radiogroup" aria-label="Layout" className="flex">
          {(["grid", "list"] as const).map((v) => (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={view === v}
              aria-label={v === "grid" ? "Grid view" : "List view"}
              title={v === "grid" ? "Grid view" : "List view"}
              onClick={() => onView(v)}
              className={`grid h-9 w-9 place-items-center rounded-full ${view === v ? "bg-accent-soft text-accent-strong" : "text-ink-soft hover:bg-black/5"}`}
            >
              {v === "grid" ? <GridIcon /> : <ListIcon />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
