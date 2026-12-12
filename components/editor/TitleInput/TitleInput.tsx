"use client";

import { useState, type Ref } from "react";
import { api, endpoints, errorMessage } from "@/lib/api-client";
import { MAX_TITLE_LENGTH } from "@/config";

interface Props {
  docId: string;
  initialTitle: string;
  editable: boolean;
  onSaved?: (title: string) => void;
  inputRef?: Ref<HTMLInputElement>;
}

/** Inline document title. Saves on blur or Enter, and reverts if the save fails. */
export function TitleInput({ docId, initialTitle, editable, onSaved, inputRef }: Props) {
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
    <div className="min-w-0 max-w-full">
      <input
        ref={inputRef}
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
        placeholder="Untitled document"
        size={Math.max(8, Math.min(title.length + 1, 48))}
        className="max-w-full truncate rounded border border-transparent px-1.5 py-0.5 text-[18px] text-ink hover:border-ink-soft/60 focus:border-accent focus:outline-none read-only:hover:border-transparent"
      />
      {error && <p className="px-1.5 text-xs text-danger">{error}</p>}
    </div>
  );
}
