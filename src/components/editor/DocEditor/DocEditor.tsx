"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import type { DocDetail, ShareInfo, User } from "@/types";
import { can } from "@/lib/access";
import { api, endpoints, errorMessage } from "@/lib/api-client";
import { useAutosave } from "@/hooks";
import { AppHeader } from "@/components/layout";
import { Alert, AvatarStack, Button, FileUploadButton, RoleBadge, Skeleton, useToast } from "@/components/ui";
import { EditorToolbar } from "../EditorToolbar";
import { ExportMenu } from "../ExportMenu";
import { SaveIndicator } from "../SaveIndicator";
import { SharePanel } from "../SharePanel";
import { TitleInput } from "../TitleInput";
import { WordCount } from "../WordCount";

/** Loads the document, then hands it to the editor workspace. */
export function DocEditor({ id, user }: { id: string; user: User }) {
  const [doc, setDoc] = useState<DocDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.get<DocDetail>(endpoints.document(id)).then(setDoc, (e) => setError(errorMessage(e)));
  }, [id]);

  if (error) {
    return (
      <>
        <AppHeader user={user} />
        <div className="mx-auto max-w-md space-y-4 px-4 py-20 text-center">
          <h1 className="text-lg font-semibold">This document is not available</h1>
          <p className="text-sm text-muted">It may have been deleted, or the owner has not shared it with you.</p>
          <Link href="/" className="inline-block text-sm font-medium text-accent underline">Back to documents</Link>
        </div>
      </>
    );
  }
  if (!doc) {
    return (
      <>
        <AppHeader user={user}>
          <Skeleton className="h-4 w-48" />
        </AppHeader>
        <div className="mx-auto mt-14 max-w-[816px] rounded-sm bg-sheet p-16 shadow-[var(--shadow-sheet)]" aria-label="Loading document">
          <Skeleton className="h-7 w-1/2" />
          <Skeleton className="mt-6 h-4 w-full" />
          <Skeleton className="mt-3 h-4 w-11/12" />
          <Skeleton className="mt-3 h-4 w-4/5" />
        </div>
      </>
    );
  }
  return <EditorWorkspace doc={doc} user={user} />;
}

function EditorWorkspace({ doc, user }: { doc: DocDetail; user: User }) {
  const toast = useToast();
  const canEdit = can(doc.role, "edit");
  const isOwner = doc.role === "owner";
  const [shares, setShares] = useState<ShareInfo[]>(doc.shares);
  const [showShare, setShowShare] = useState(false);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState(doc.title);

  const saveContent = useCallback((content: string) => api.patch(endpoints.document(doc.id), { content }), [doc.id]);
  const autosave = useAutosave(saveContent);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] }, link: false }),
      Placeholder.configure({ placeholder: canEdit ? "Start writing, or import a file..." : "This document is empty." }),
    ],
    content: doc.content,
    editable: canEdit,
    immediatelyRender: false,
    editorProps: { attributes: { class: "doc-content focus:outline-none", "aria-label": "Document content" } },
    onUpdate: ({ editor: e }) => autosave.schedule(e.getHTML()),
  });

  // Ctrl/Cmd+S saves immediately instead of opening the browser's save dialog.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        autosave.flush();
      }
      if (e.key === "Escape") setShowShare(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [autosave]);

  async function insertFile(file: File) {
    if (!editor) return;
    setImporting(true);
    setError(null);
    try {
      const { html } = await api.upload<{ html: string }>(endpoints.importConvert, file);
      editor.chain().focus().insertContent(html).run();
      toast(`Inserted ${file.name}`);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setImporting(false);
    }
  }

  const people = [{ id: doc.ownerId, name: doc.ownerName }, ...shares.map((s) => ({ id: s.userId, name: s.name }))];

  return (
    <div className="min-h-screen pb-16">
      <AppHeader user={user}>
        <div className="flex min-w-0 items-center gap-3">
          <span className="hidden h-5 w-px bg-line sm:block" aria-hidden="true" />
          <div className="min-w-0">
            <TitleInput docId={doc.id} initialTitle={doc.title} editable={can(doc.role, "rename")} onSaved={setTitle} />
          </div>
          <span className="hidden sm:inline-flex"><RoleBadge role={doc.role} /></span>
          {canEdit && (
            <span className="hidden md:flex">
              <SaveIndicator status={autosave.status} error={autosave.error} onRetry={autosave.flush} />
            </span>
          )}
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden md:block"><AvatarStack people={people} /></span>
            <ExportMenu editor={editor} title={title} />
            <Button variant="primary" size="sm" className="rounded-full px-4" onClick={() => setShowShare(true)} aria-expanded={showShare}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
              Share
            </Button>
          </div>
        </div>
      </AppHeader>

      {canEdit && editor && (
        <div className="sticky top-14 z-20 bg-desk/95 px-3 pt-2 backdrop-blur">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 rounded-full bg-[#e3e9f1] px-3 py-1">
            <EditorToolbar editor={editor} />
            <FileUploadButton size="sm" variant="ghost" label="Insert from file" busy={importing} onFile={insertFile} />
          </div>
        </div>
      )}

      <div className="mx-auto max-w-[816px] px-3 pt-5 sm:pt-6">
        {!canEdit && (
          <p className="mb-4 rounded-lg border border-line bg-sheet px-4 py-2.5 text-sm text-ink-soft">
            You can view this document. Ask {doc.ownerName} for edit access.
          </p>
        )}
        <div className="mb-4"><Alert message={error} onClose={() => setError(null)} /></div>
        <article className="min-h-[70vh] rounded-sm bg-sheet px-6 py-10 shadow-[var(--shadow-sheet)] sm:px-[72px] sm:py-16">
          <EditorContent editor={editor} />
        </article>
      </div>

      {editor && (
        <footer className="fixed bottom-0 left-0 right-0 z-10 border-t border-line bg-sheet/90 backdrop-blur">
          <div className="mx-auto flex h-8 max-w-6xl items-center justify-between px-4">
            <WordCount editor={editor} />
            <span className="text-xs text-muted">{canEdit ? "Changes save automatically. Ctrl+S saves now." : "View only"}</span>
          </div>
        </footer>
      )}

      {showShare && (
        <div className="fixed inset-0 z-40" role="dialog" aria-modal="true" aria-label="Share document">
          <div className="absolute inset-0 bg-ink/30" onClick={() => setShowShare(false)} />
          <div className="animate-toast-in absolute bottom-0 right-0 top-0 w-full max-w-sm border-l border-line shadow-2xl">
            <SharePanel
              docId={doc.id}
              ownerId={doc.ownerId}
              ownerName={doc.ownerName}
              shares={shares}
              isOwner={isOwner}
              onChange={setShares}
              onClose={() => setShowShare(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
