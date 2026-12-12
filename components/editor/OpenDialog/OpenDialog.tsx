"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { DocLists } from "@/types";
import { api, endpoints, errorMessage } from "@/lib/api-client";
import { Alert, Icon, Skeleton } from "@/components/ui";

interface Props {
  open: boolean;
  currentId: string;
  onUpload: () => void;
  onClose: () => void;
}

/** "Open a document" picker: every document the user can see, searchable, plus file upload. */
export function OpenDialog({ open, currentId, onUpload, onClose }: Props) {
  const [lists, setLists] = useState<DocLists | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) return;
    setError(null);
    setQuery("");
    api.get<DocLists>(endpoints.documents).then(setLists, (e) => setError(errorMessage(e)));
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  const docs = lists
    ? [...lists.owned, ...lists.shared].filter((d) => d.id !== currentId && d.title.toLowerCase().includes(query.trim().toLowerCase()))
    : [];

  return (
    <div className="modal print:hidden" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="open-title"
        onMouseDown={(e) => e.stopPropagation()}
        className="modal-panel flex max-w-lg flex-col"
      >
        <div className="flex items-center justify-between">
          <h2 id="open-title" className="text-lg">Open a document</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="icon-btn h-8 w-8">
            <Icon name="x" size={18} />
          </button>
        </div>
        <input
          autoFocus
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search your documents"
          aria-label="Search your documents"
          className="field mt-3"
        />
        {error && (
          <div className="mt-3">
            <Alert message={error} onClose={() => setError(null)} />
          </div>
        )}
        <ul className="mt-3 min-h-24 flex-1 divide-y divide-line overflow-y-auto">
          {!lists && !error && <Skeleton className="h-9 w-full" />}
          {docs.map((d) => (
            <li key={d.id}>
              <Link href={`/docs/${d.id}`} className="flex items-center justify-between gap-4 px-2 py-3 text-sm hover:bg-black/5 sm:py-2.5">
                <span className="truncate">{d.title}</span>
                <span className="shrink-0 text-xs text-muted">{d.role === "owner" ? "Owned by me" : d.ownerName}</span>
              </Link>
            </li>
          ))}
          {lists && docs.length === 0 && <li className="px-2 py-3 text-sm text-muted">No documents found.</li>}
        </ul>
        <button
          type="button"
          onClick={() => {
            onClose();
            onUpload();
          }}
          className="mt-4 self-start text-sm font-medium text-accent hover:underline"
        >
          Upload a .txt, .md or .docx file
        </button>
      </div>
    </div>
  );
}
