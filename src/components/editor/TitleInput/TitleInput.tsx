"use client";

import { useState } from "react";
import { api, endpoints, errorMessage } from "@/lib/api-client";
import { MAX_TITLE_LENGTH } from "@/config";

interface Props {
  docId: string;
  initialTitle: string;
  editable: boolean;
  onSaved?: (title: string) => void;
}

/** Inline document title. Saves on blur or Enter, and reverts if the save fails. */
export function TitleInput({ docId, initialTitle, editable, onSaved }: Props) {
  const [title, setTitle] = useState(initialTitle);
  const [saved, setSaved] = useState(initialTitle);
  const [error, setError] = useState<string | null>(null);

  async function commit() {
    const next = title.trim();
    if (next === saved) return setTitle(saved);
    if (!next) {
      setError("Title cannot be empty");
      return setTitle(saved);
    }
    try {
      const res = await api.patch<{ title: string }>(endpoints.document(docId), { title: next });
      setSaved(res.title);
      setTitle(res.title);
      setError(null);
      onSaved?.(res.title);
    } catch (e) {
      setError(errorMessage(e));
      setTitle(saved);
    }
  }

  return (
    <div className="min-w-0 flex-1">
      <input
        value={title}
        readOnly={!editable}
        maxLength={MAX_TITLE_LENGTH}
        aria-label="Document title"
        onChange={(e) => setTitle(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
          if (e.key === "Escape") {
            setTitle(saved);
            e.currentTarget.blur();
          }
        }}
        className="w-full truncate rounded px-1 py-0.5 text-lg font-medium text-gray-900 hover:bg-gray-50 focus:bg-white focus:outline-blue-500 read-only:hover:bg-transparent"
      />
      {error && <p className="px-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
