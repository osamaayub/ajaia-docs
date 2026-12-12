"use client";

import { useCallback, useEffect, useState } from "react";
import type { DocDetail, SyncResponse } from "@/types";
import { can } from "@/lib/access";
import { api, endpoints, errorMessage } from "@/lib/api-client";
import { SyncProvider } from "@/lib/sync";
import { seedFromHtml } from "./extensions/seed";

export interface DocumentSession {
  doc: DocDetail;
  provider: SyncProvider;
  /** Changes on every reload, so the editor is rebuilt from scratch. */
  key: number;
}

let sessions = 0;

/** Loads the document and joins its shared editing state. Reloads after a restore or a change of access. */
export function useDocumentSession(id: string) {
  const [session, setSession] = useState<DocumentSession | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const reload = useCallback(() => {
    setSession(null); // nobody types into an editor that is about to be replaced
    setAttempt((n) => n + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    let provider: SyncProvider | null = null;

    (async () => {
      const doc = await api.get<DocDetail>(endpoints.document(id));
      if (cancelled) return;
      const canEdit = can(doc.role, "edit");
      provider = new SyncProvider(doc.epoch, canEdit, (body) => api.post<SyncResponse>(endpoints.sync(id), body));
      provider.onReset = reload;
      provider.onGone = () => setError("Document not found");
      await provider.connect(() => seedFromHtml(doc.content));
      if (cancelled) return provider.destroy();
      provider.start();
      setError(null);
      setSession({ doc, provider, key: ++sessions });
    })().catch((e) => !cancelled && setError(errorMessage(e)));

    return () => {
      cancelled = true;
      provider?.destroy();
    };
  }, [id, attempt, reload]);

  return { session, error, reload };
}
