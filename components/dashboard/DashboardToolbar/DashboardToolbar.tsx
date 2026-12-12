"use client";

export type DocFilter = "all" | "owned" | "shared";

const TABS: { id: DocFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "owned", label: "Owned by me" },
  { id: "shared", label: "Shared with me" },
];

interface Props {
  filter: DocFilter;
  onFilter: (f: DocFilter) => void;
  query: string;
  onQuery: (q: string) => void;
  counts: Record<DocFilter, number>;
}

export function DashboardToolbar({ filter, onFilter, query, onQuery, counts }: Props) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div role="tablist" aria-label="Filter documents" className="inline-flex rounded-lg border border-line bg-sheet p-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            type="button"
            aria-selected={filter === t.id}
            onClick={() => onFilter(t.id)}
            className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
              filter === t.id ? "bg-ink text-white" : "text-ink-soft hover:bg-desk"
            }`}
          >
            {t.label} <span className={filter === t.id ? "text-white/60" : "text-muted"}>{counts[t.id]}</span>
          </button>
        ))}
      </div>
      <label className="relative block sm:w-64">
        <span className="sr-only">Search documents</span>
        <svg className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          type="search"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder="Search by title or text"
          className="h-9 w-full rounded-lg border border-line bg-sheet pl-9 pr-3 text-sm placeholder:text-muted focus:border-accent focus:outline-none"
        />
      </label>
    </div>
  );
}
