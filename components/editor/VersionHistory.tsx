"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { VersionDetail, VersionSummary } from "@/types";
import { api, endpoints, errorMessage } from "@/lib/api-client";
import { Alert, Button, Icon, Skeleton, useToast } from "@/components/ui";

const when = (iso: string) => new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
const DEFAULT_LABEL = { original: "Original", auto: null, named: null, restore: null } as const;

/** File > Version history: preview any saved version and bring it back. */
export function VersionHistory({ docId, onRestored, onClose }: { docId: string; onRestored: () => void; onClose: () => void }) {
  const toast = useToast();
  const [versions, setVersions] = useState<VersionSummary[] | null>(null);
  const [selected, setSelected] = useState<VersionDetail | null>(null);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const open = (id: number) => api.get<VersionDetail>(endpoints.version(docId, id)).then(setSelected, (e) => setError(errorMessage(e)));

  useEffect(() => {
    api.get<{ versions: VersionSummary[] }>(endpoints.versions(docId)).then(
      ({ versions }) => {
        setVersions(versions);
        if (versions[0]) api.get<VersionDetail>(endpoints.version(docId, versions[0].id)).then(setSelected, () => {});
      },
      (e) => setError(errorMessage(e)),
    );
  }, [docId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function saveName(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      setVersions((await api.post<{ versions: VersionSummary[] }>(endpoints.versions(docId), { label: name })).versions);
      setName("");
      toast("Version named");
    } catch (err) {
      setError(errorMessage(err));
    }
    setBusy(false);
  }

  async function restore() {
    if (!selected) return;
    setBusy(true);
    try {
      await api.post(endpoints.restoreVersion(docId, selected.id));
      toast("Version restored");
      onRestored();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <div role="dialog" aria-modal="true" aria-label="Version history" className="fixed inset-0 z-50 flex flex-col bg-desk print:hidden">
      <div className="flex items-center gap-2 border-b border-line bg-sheet px-2 py-2 sm:gap-3 sm:px-4">
        <button type="button" onClick={onClose} aria-label="Close version history" className="icon-btn h-9 w-9">
          <Icon name="arrowLeft" size={20} />
        </button>
        <h2 className="min-w-0 flex-1 truncate text-base sm:text-lg">{selected ? when(selected.createdAt) : "Version history"}</h2>
        <Button variant="primary" className="shrink-0 rounded-full px-4 sm:px-5" disabled={!selected || busy} onClick={restore}>
          Restore<span className="hidden sm:inline">&nbsp;this version</span>
        </Button>
      </div>
      <Alert message={error} onClose={() => setError(null)} />
      <div className="flex min-h-0 flex-1 flex-col-reverse md:flex-row">
        <div className="min-h-0 flex-1 overflow-y-auto p-2 sm:p-4">
          {selected ? (
            <article className="mx-auto min-h-[60dvh] max-w-page bg-sheet px-5 py-8 sm:min-h-150 sm:px-24 sm:py-10 shadow-[var(--shadow-sheet)]">
              {/* Sanitized by the server. */}
              <div className="doc-content" data-testid="version-preview" dangerouslySetInnerHTML={{ __html: selected.content }} />
            </article>
          ) : (
            versions?.length !== 0 && <Skeleton className="mx-auto h-96 max-w-page" />
          )}
        </div>
        <nav aria-label="Versions" className="flex max-h-[40dvh] shrink-0 flex-col border-b border-line bg-sheet md:max-h-none md:border-b-0 md:w-80 md:border-l">
          <form onSubmit={saveName} className="flex gap-2 border-b border-line p-3">
            <input aria-label="Name the current version" placeholder="Name the current version" maxLength={80} value={name} onChange={(e) => setName(e.target.value)} className="h-9 min-w-0 flex-1 rounded-md border border-line px-2 text-base sm:h-8 sm:text-sm focus:border-accent focus:outline-none" />
            <Button size="sm" type="submit" disabled={busy || !name.trim()}>Save</Button>
          </form>
          <ul className="min-h-0 flex-1 overflow-y-auto">
            {versions?.map((v) => (
              <li key={v.id}>
                <button
                  type="button"
                  onClick={() => open(v.id)}
                  aria-current={selected?.id === v.id}
                  className={`block w-full border-b border-line px-4 py-2.5 text-left hover:bg-black/5 ${selected?.id === v.id ? "bg-accent-soft" : ""}`}
                >
                  <span className="block text-sm font-medium">{v.label ?? DEFAULT_LABEL[v.kind] ?? when(v.createdAt)}</span>
                  <span className="block text-xs text-muted">{v.label || v.kind === "original" ? `${when(v.createdAt)} · ` : ""}{v.authorName}</span>
                </button>
              </li>
            ))}
          </ul>
          {versions?.length === 0 && <p className="p-4 text-sm text-muted">No versions yet. They appear as the document is edited.</p>}
        </nav>
      </div>
    </div>
  );
}
