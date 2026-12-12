"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { DocLists, DocSummary, User } from "@/types";
import { api, endpoints, errorMessage } from "@/lib/api-client";
import { DEFAULT_DOC_TITLE, SUPPORTED_IMPORT_LABEL, type DocTemplate } from "@/config";
import { AppHeader } from "@/components/layout";
import { Alert, Button, ConfirmDialog, EmptyState, useToast } from "@/components/ui";
import { DashboardToolbar, type DocFilter, type DocSort, type DocView } from "../DashboardToolbar";
import { DocumentGrid, DocumentGridSkeleton } from "../DocumentGrid";
import { RenameDialog } from "../RenameDialog";
import { SearchBar } from "../SearchBar";
import { StartStrip } from "../StartStrip";

const VIEW_KEY = "ajaia-docs:view";

const matches = (d: DocSummary, q: string) => !q || d.title.toLowerCase().includes(q) || d.preview.toLowerCase().includes(q);

/** Filters, searches and sorts the two lists. Exported for unit tests. */
export function selectDocuments(lists: DocLists, filter: DocFilter, query: string, sort: DocSort): DocSummary[] {
  const q = query.trim().toLowerCase();
  const pool = filter === "owned" ? lists.owned : filter === "shared" ? lists.shared : [...lists.owned, ...lists.shared];
  const found = pool.filter((d) => matches(d, q));
  return sort === "title"
    ? found.sort((a, b) => a.title.localeCompare(b.title, undefined, { sensitivity: "base" }))
    : found.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function Dashboard({ user, initialFilter = "all" }: { user: User; initialFilter?: DocFilter }) {
  const router = useRouter();
  const toast = useToast();
  const [lists, setLists] = useState<DocLists | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [filter, setFilterState] = useState<DocFilter>(initialFilter);
  // Keep the filter in the URL so the main menu links and the back button work.
  const setFilter = (f: DocFilter) => {
    setFilterState(f);
    router.replace(f === "all" ? "/" : `/?filter=${f}`, { scroll: false });
  };
  useEffect(() => setFilterState(initialFilter), [initialFilter]);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<DocSort>("modified");
  const [view, setViewState] = useState<DocView>("grid");
  const [pendingDelete, setPendingDelete] = useState<DocSummary | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [renaming, setRenaming] = useState<DocSummary | null>(null);
  const [renameBusy, setRenameBusy] = useState(false);
  const [renameError, setRenameError] = useState<string | null>(null);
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

  const docs = useMemo(() => (lists ? selectDocuments(lists, filter, query, sort) : []), [lists, filter, query, sort]);
  const counts = {
    all: (lists?.owned.length ?? 0) + (lists?.shared.length ?? 0),
    owned: lists?.owned.length ?? 0,
    shared: lists?.shared.length ?? 0,
  };

  async function createDoc(template?: DocTemplate) {
    setCreating(true);
    setError(null);
    try {
      const { id } = await api.post<{ id: string }>(endpoints.documents, {
        title: template?.title ?? DEFAULT_DOC_TITLE,
        content: template?.html ?? "",
      });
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

  async function rename(title: string) {
    if (!renaming) return;
    if (!title) return setRenameError("Title cannot be empty");
    setRenameBusy(true);
    setRenameError(null);
    try {
      await api.patch(endpoints.document(renaming.id), { title });
      toast(`Renamed to "${title}"`);
      setRenaming(null);
      await load();
    } catch (e) {
      setRenameError(errorMessage(e));
    } finally {
      setRenameBusy(false);
    }
  }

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

  const empty = query.trim() ? (
    <EmptyState title="No matches" body={`Nothing matches "${query}". Try another word.`} />
  ) : filter === "shared" ? (
    <EmptyState title="Nothing shared with you yet" body="When someone shares a document with you, it appears here." />
  ) : (
    <EmptyState
      title="No documents yet"
      body="Start a blank document, pick a template, or import a .txt, .md or .docx file."
      action={
        <Button variant="primary" onClick={() => createDoc()} disabled={creating}>
          Blank document
        </Button>
      }
    />
  );

  return (
    <div className="relative min-h-screen" {...dropHandlers}>
      {dragging && (
        <div className="pointer-events-none fixed inset-0 z-40 grid place-items-center bg-accent/10 p-6">
          <div className="rounded-xl border-2 border-dashed border-accent bg-sheet px-8 py-6 text-center shadow-lg">
            <p className="font-medium">Drop to import</p>
            <p className="mt-1 text-sm text-muted">{SUPPORTED_IMPORT_LABEL}</p>
          </div>
        </div>
      )}
      <AppHeader user={user}>
        <SearchBar value={query} onChange={setQuery} />
      </AppHeader>

      <h1 className="sr-only">Documents</h1>
      <StartStrip busy={creating} importing={uploading} onCreate={createDoc} onImport={importFile} />

      <div className="mx-auto max-w-[1100px] space-y-5 px-4 py-6 sm:px-6">
        <Alert message={error} onClose={() => setError(null)} />
        {!lists ? (
          !error && <DocumentGridSkeleton />
        ) : (
          <>
            <DashboardToolbar
              filter={filter}
              onFilter={setFilter}
              view={view}
              onView={setView}
              sort={sort}
              onSort={setSort}
              counts={counts}
            />
            <DocumentGrid docs={docs} view={view} empty={empty} onDelete={setPendingDelete} onRename={setRenaming} />
            <p className="pt-2 text-xs text-muted">
              Import {SUPPORTED_IMPORT_LABEL}, or drag a file anywhere on this page. Shared documents show the owner&apos;s
              name and your access.
            </p>
          </>
        )}
      </div>

      <RenameDialog
        open={renaming !== null}
        initialTitle={renaming?.title ?? ""}
        busy={renameBusy}
        error={renameError}
        onSubmit={rename}
        onClose={() => {
          setRenaming(null);
          setRenameError(null);
        }}
      />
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
