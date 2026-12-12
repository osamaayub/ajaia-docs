"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import type { DocDetail, ShareInfo } from "@/types";
import { can } from "@/lib/access";
import { api, endpoints, errorMessage } from "@/lib/api-client";
import { useAutosave } from "@/hooks";
import { Alert, Button, FileUploadButton, RoleBadge } from "@/components/ui";
import { EditorToolbar } from "../EditorToolbar";
import { ExportMenu } from "../ExportMenu";
import { SaveIndicator } from "../SaveIndicator";
import { SharePanel } from "../SharePanel";
import { TitleInput } from "../TitleInput";

/** Loads the document, then hands it to the editor workspace. */
export function DocEditor({ id }: { id: string }) {
  const [doc, setDoc] = useState<DocDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.get<DocDetail>(endpoints.document(id)).then(setDoc, (e) => setError(errorMessage(e)));
  }, [id]);

  if (error) {
    return (
      <div className="mx-auto max-w-md space-y-4 py-16 text-center">
        <Alert message={error} />
        <p className="text-sm text-gray-600">The document may have been deleted, or you no longer have access.</p>
        <Link href="/" className="text-sm text-blue-600 underline">
          Back to documents
        </Link>
      </div>
    );
  }
  if (!doc) return <p className="py-16 text-center text-sm text-gray-500">Loading document...</p>;
  return <EditorWorkspace doc={doc} />;
}

function EditorWorkspace({ doc }: { doc: DocDetail }) {
  const canEdit = can(doc.role, "edit");
  const isOwner = doc.role === "owner";
  const [shares, setShares] = useState<ShareInfo[]>(doc.shares);
  const [showShare, setShowShare] = useState(isOwner);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState(doc.title);

  const saveContent = useCallback(
    (content: string) => api.patch(endpoints.document(doc.id), { content }),
    [doc.id],
  );
  const autosave = useAutosave(saveContent);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] }, link: false }),
      Placeholder.configure({ placeholder: canEdit ? "Start writing..." : "This document is empty." }),
    ],
    content: doc.content,
    editable: canEdit,
    immediatelyRender: false,
    editorProps: {
      attributes: { class: "doc-content focus:outline-none", "aria-label": "Document content" },
    },
    onUpdate: ({ editor: e }) => autosave.schedule(e.getHTML()),
  });

  // Ctrl/Cmd+S saves immediately instead of opening the browser's save dialog.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        autosave.flush();
      }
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
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setImporting(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <Link href="/" className="text-sm text-gray-500 hover:text-gray-800" aria-label="Back to documents">
          ← Docs
        </Link>
        <TitleInput docId={doc.id} initialTitle={doc.title} editable={can(doc.role, "rename")} onSaved={setTitle} />
        <RoleBadge role={doc.role} />
        {canEdit && <SaveIndicator status={autosave.status} error={autosave.error} onRetry={autosave.flush} />}
        <ExportMenu editor={editor} title={title} />
        <Button onClick={() => setShowShare((v) => !v)} aria-expanded={showShare}>
          {showShare ? "Hide sharing" : `Share${shares.length ? ` (${shares.length})` : ""}`}
        </Button>
      </div>

      {!canEdit && (
        <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">
          You have view-only access. {doc.ownerName} owns this document.
        </p>
      )}
      <Alert message={error} onClose={() => setError(null)} />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
        <div className="min-w-0 flex-1 rounded-lg border border-gray-200 bg-white">
          {canEdit && editor && (
            <div className="sticky top-14 z-10 flex flex-wrap items-center justify-between gap-2 rounded-t-lg border-b border-gray-200 bg-white/95 px-2 py-1.5 backdrop-blur">
              <EditorToolbar editor={editor} />
              <FileUploadButton label="Insert from file" busy={importing} onFile={insertFile} />
            </div>
          )}
          <div className="mx-auto max-w-3xl px-6 py-8 sm:px-12">
            <EditorContent editor={editor} />
          </div>
        </div>

        {showShare && (
          <div className="w-full lg:w-80">
            <SharePanel
              docId={doc.id}
              ownerId={doc.ownerId}
              ownerName={doc.ownerName}
              shares={shares}
              isOwner={isOwner}
              onChange={setShares}
            />
          </div>
        )}
      </div>
    </div>
  );
}
