import type { ReactNode } from "react";

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-line bg-sheet/60 px-6 py-10 text-center">
      <svg width="40" height="48" viewBox="0 0 40 48" aria-hidden="true" className="mb-3">
        <path d="M4 2h22l10 10v32a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" fill="#fff" stroke="#c5ccd6" strokeWidth="2" />
        <path d="M26 2v10h10" fill="none" stroke="#c5ccd6" strokeWidth="2" />
        <rect x="9" y="20" width="18" height="4" rx="2" fill="#ffe46b" />
        <rect x="9" y="29" width="22" height="2" rx="1" fill="#dbe0e7" />
        <rect x="9" y="35" width="16" height="2" rx="1" fill="#dbe0e7" />
      </svg>
      <p className="font-medium text-ink">{title}</p>
      <p className="mt-1 max-w-xs text-sm text-muted">{body}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
