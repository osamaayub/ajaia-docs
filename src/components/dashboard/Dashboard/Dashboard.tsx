"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { DocLists, DocSummary } from "@/types";
import { api, endpoints, errorMessage } from "@/lib/api-client";
import { DEFAULT_DOC_TITLE, SUPPORTED_IMPORT_LABEL } from "@/config";
import { Alert, Button, FileUploadButton } from "@/components/ui";
import { DocumentList } from "../DocumentList";

export function Dashboard() {
  const router = useRouter();
  const [lists, setLists] = useState<DocLists | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [uploading, setUploading] = useState(false);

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
      router.push(`/docs/${id}`);
    } catch (e) {
      setError(errorMessage(e));
      setUploading(false);
    }
  }

  async function deleteDoc(doc: DocSummary) {
    if (!window.confirm(`Delete "${doc.title}"? This cannot be undone.`)) return;
    try {
      await api.del(endpoints.document(doc.id));
      await load();
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Documents</h1>
        <div className="flex flex-wrap items-center gap-2">
          <FileUploadButton label="Import file" busy={uploading} onFile={importFile} />
          <Button variant="primary" onClick={createDoc} disabled={creating}>
            {creating ? "Creating..." : "+ New document"}
          </Button>
        </div>
      </div>
      <p className="-mt-4 text-xs text-gray-500">Import supports {SUPPORTED_IMPORT_LABEL}.</p>

      <Alert message={error} onClose={() => setError(null)} />

      {!lists ? (
        !error && <p className="text-sm text-gray-500">Loading documents...</p>
      ) : (
        <>
          <DocumentList
            title="My documents"
            docs={lists.owned}
            emptyText="No documents yet. Create one or import a file."
            onDelete={deleteDoc}
          />
          <DocumentList
            title="Shared with me"
            docs={lists.shared}
            emptyText="Nothing has been shared with you yet."
          />
        </>
      )}
    </div>
  );
}
