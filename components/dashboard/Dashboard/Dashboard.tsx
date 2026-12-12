"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { DocLists, DocSummary, User } from "@/types";
import { api, endpoints, errorMessage } from "@/lib/api-client";
import { DEFAULT_DOC_TITLE, SUPPORTED_IMPORT_LABEL } from "@/config";
import { Alert, Button, ConfirmDialog, EmptyState, useToast } from "@/components/ui";
import { StartStrip } from "../StartStrip";
import { AppHeader } from "@/components/layout";
import { DashboardToolbar, type DocFilter, type DocView } from "../DashboardToolbar";
import { SearchBar } from "../SearchBar";
import { DocumentGrid, DocumentGridSkeleton } from "../DocumentGrid";

const matches = (d: DocSummary, q: string) =>
  !q || d.title.toLowerCase().includes(q) || d.preview.toLowerCase().includes(q);

const VIEW_KEY = "ajaia-docs:view";

export function Dashboard({ user }: { user: User }) {
  const router = useRouter();
  const toast = useToast();
  const [lists, setLists] = useState<DocLists | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [filter, setFilter] = useState<DocFilter>("all");
  const [query, setQuery] = useState("");
  const [view, setViewState] = useState<DocView>("grid");
  const [pendingDelete, setPendingDelete] = useState<DocSummary | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [dragging, setDragging] = useState(false);

  const load = useCallback(async () => {
    try {
      setLists(await api.get<DocLists>(endpoints.documents));
    } catch (e) {
      setError(errorMessage(e));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Remember grid or list view per browser (best effort; storage can be unavailable).
  useEffect(() => {
    try {
      const saved = localStorage.getItem(VIEW_KEY);
      if (saved === "grid" || saved === "list") setViewState(saved);
    } catch {}
  }, []);
  const setView = (v: DocView) => {
    setViewState(v);
    try {
      localStorage.setItem(VIEW_KEY, v);
    } catch {}
  };

  const q = query.trim().toLowerCase();
  const owned = useMemo(() => lists?.owned.filter((d) => matches(d, q)) ?? [], [lists, q]);
  const shared = useMemo(() => lists?.shared.filter((d) => matches(d, q)) ?? [], [lists, q]);
  const counts = { all: owned.length + shared.length, owned: owned.length, shared: shared.length };

  async function createDoc() {
    setCreating(true);
    setError(null);
    try {
      const { id } = await api.post<{ id: string }>(endpoints.documents, { title: DEFAULT_DOC_TITLE });
      router.push(`/docs/${id}`);
    } catch (e) {
      setError(errorMessage(e));
      setCreating(false);
    }
  }

  async function importFile(file: File) {
    setUploading(true);
    setError(null);
    try {
      const { id } = await api.upload<{ id: string }>(endpoints.importAsNew, file);
      toast(`Imported ${file.name}`);
      router.push(`/docs/${id}`);
    } catch (e) {
      setError(errorMessage(e));
      setUploading(false);
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await api.del(endpoints.document(pendingDelete.id));
      toast(`Deleted "${pendingDelete.title}"`);
      setPendingDelete(null);
      await load();
    } catch (e) {
      toast(errorMessage(e), "error");
    } finally {
      setDeleting(false);
    }
  }

  const noResults = <EmptyState title="No matches" body={`Nothing matches "${query}". Try another word.`} />;

  // Drag a file anywhere on the page to import it.
  const dropHandlers = {
    onDragOver: (e: React.DragEvent) => {
      if (!e.dataTransfer.types.includes("Files")) return;
      e.preventDefault();
      setDragging(true);
    },
    onDragLeave: (e: React.DragEvent) => {
      if (e.currentTarget === e.target) setDragging(false);
    },
    onDrop: (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files?.[0];
      if (file) importFile(file);
    },
  };

  return (
    <div className="relative min-h-screen" {...dropHandlers}>
      <AppHeader user={user}>
        <SearchBar value={query} onChange={setQuery} />
      </AppHeader>
      {dragging && (
        <div className="pointer-events-none fixed inset-0 z-40 grid place-items-center bg-accent/10 p-6">
          <div className="rounded-xl border-2 border-dashed border-accent bg-sheet px-8 py-6 text-center shadow-lg">
            <p className="font-semibold">Drop to import</p>
            <p className="mt-1 text-sm text-muted">{SUPPORTED_IMPORT_LABEL}</p>
          </div>
        </div>
      )}
      <h1 className="sr-only">Documents</h1>
      <StartStrip creating={creating} importing={uploading} onCreate={createDoc} onImport={importFile} />

      <div className="mx-auto max-w-[1100px] space-y-6 px-4 py-6 sm:px-6">
        <p className="text-sm text-muted">Import {SUPPORTED_IMPORT_LABEL}, or drag a file anywhere on this page.</p>

        <Alert message={error} onClose={() => setError(null)} />

        {!lists ? (
          !error && <DocumentGridSkeleton />
        ) : (
          <>
            <DashboardToolbar filter={filter} onFilter={setFilter} view={view} onView={setView} counts={counts} />
            {filter !== "shared" && (
              <DocumentGrid
                heading="Owned by me"
                description="Documents you created. Only you can share or delete them."
                docs={owned}
                view={view}
                onDelete={setPendingDelete}
                empty={
                  q ? (
                    noResults
                  ) : (
                    <EmptyState
                      title="Start your first document"
                      body="Create a blank page, or import a .txt, .md or .docx file."
                      action={
                        <Button variant="primary" onClick={createDoc} disabled={creating}>
                          New document
                        </Button>
                      }
                    />
                  )
                }
              />
            )}
            {filter !== "owned" && (
              <DocumentGrid
                heading="Shared with me"
                description="Documents other people gave you access to."
                docs={shared}
                view={view}
                empty={
                  q ? (
                    noResults
                  ) : (
                    <EmptyState
                      title="Nothing shared yet"
                      body="When someone shares a document with you, it appears here."
                    />
                  )
                }
              />
            )}
          </>
        )}
      </div>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Move to trash?"
        description={`"${pendingDelete?.title}" will be deleted for everyone it is shared with. This cannot be undone.`}
        confirmLabel="Delete document"
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
