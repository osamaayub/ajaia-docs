"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { DocLists, DocSummary, User } from "@/types";
import { api, endpoints, errorMessage } from "@/lib/api-client";
import { ACCEPTED_FILE_INPUT, DEFAULT_DOC_TITLE, PREFS_CHANGED_EVENT, SUPPORTED_IMPORT_LABEL, type DocTemplate } from "@/config";
import { readPrefs, rememberTemplate, writePrefs } from "@/lib/prefs";
import { AppHeader } from "@/components/layout";
import { TemplateGallery } from "@/components/templates";
import { Alert, Button, ConfirmDialog, EmptyState, useToast } from "@/components/ui";
import { DashboardToolbar, type DocFilter, type DocSort, type DocView } from "../DashboardToolbar";
import { DocumentGrid, DocumentGridSkeleton } from "../DocumentGrid";
import { RenameDialog } from "../RenameDialog";
import { SearchBar } from "../SearchBar";
import { StartStrip } from "../StartStrip";
import { selectDocuments } from "./selectDocuments";


const toFilter = (v: string | null): DocFilter => (v === "owned" || v === "shared" ? v : "all");

export function Dashboard({ user }: { user: User }) {
  const router = useRouter();
  const params = useSearchParams();
  const toast = useToast();
  const [lists, setLists] = useState<DocLists | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [uploading, setUploading] = useState(false);
  // The filter lives in the URL, so the main menu links and the back button work. Changing it
  // only rewrites the address: the lists are already in the browser, so no server request is needed.
  const filter = toFilter(params.get("filter"));
  const setFilter = (f: DocFilter) => window.history.replaceState(null, "", f === "all" ? "/" : `/?filter=${f}`);
  // The template gallery opens in place, like a word processor's; the address keeps the back button working.
  const gallery = params.get("gallery") === "1";
  const openGallery = () => {
    window.history.pushState(null, "", "/?gallery=1");
    window.scrollTo(0, 0);
  };
  const closeGallery = () => window.history.pushState(null, "", "/");
  const [query, setQuery] = useState("");
  const [sort, setSortState] = useState<DocSort>("modified");
  const [view, setViewState] = useState<DocView>("grid");
  const [pendingDelete, setPendingDelete] = useState<DocSummary | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [renaming, setRenaming] = useState<DocSummary | null>(null);
  const [renameBusy, setRenameBusy] = useState(false);
  const [renameError, setRenameError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [showTemplates, setShowTemplates] = useState(true);
  const importInput = useRef<HTMLInputElement>(null);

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

  // Layout and sort come from Settings (per browser) and stay in sync when they change.
  useEffect(() => {
    const apply = () => {
      const p = readPrefs();
      setViewState(p.view);
      setSortState(p.sort);
      setShowTemplates(p.showTemplates);
    };
    apply();
    window.addEventListener(PREFS_CHANGED_EVENT, apply);
    return () => window.removeEventListener(PREFS_CHANGED_EVENT, apply);
  }, []);
  const setView = (view: DocView) => {
    setViewState(view);
    writePrefs({ view });
  };
  const setSort = (sort: DocSort) => {
    setSortState(sort);
    writePrefs({ sort });
  };

  const docs = useMemo(() => (lists ? selectDocuments(lists, filter, query, sort) : []), [lists, filter, query, sort]);

  async function createDoc(template?: DocTemplate) {
    setCreating(true);
    setError(null);
    try {
      const { id } = await api.post<{ id: string }>(endpoints.documents, {
        title: template?.title ?? DEFAULT_DOC_TITLE,
        content: template?.html ?? "",
      });
      if (template) rememberTemplate(template.id);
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

  if (gallery) return <TemplateGallery onBack={closeGallery} />;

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
      <input
        ref={importInput}
        type="file"
        accept={ACCEPTED_FILE_INPUT}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) importFile(file);
        }}
      />

      <h1 className="sr-only">Documents</h1>
      {showTemplates && <StartStrip busy={creating} onCreate={createDoc} onHide={() => writePrefs({ showTemplates: false })} onOpenGallery={openGallery} />}

      <div className="mx-auto max-w-home space-y-4 px-4 py-4 sm:space-y-5 sm:px-6 sm:py-6 lg:px-0">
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
              onOpenFile={() => importInput.current?.click()}
              opening={uploading}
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
