"use client";

import { useEffect, useRef, useState, type Ref } from "react";
import { api, endpoints, errorMessage } from "@/lib/api-client";
import { MAX_TITLE_LENGTH } from "@/config";

interface Props {
  docId: string;
  initialTitle: string;
  editable: boolean;
  onSaved?: (title: string) => void;
  inputRef?: Ref<HTMLInputElement>;
  /** The title as the server has it now, so a rename by someone else shows up. */
  remoteTitle?: string | null;
}

/** Inline document title. Saves on blur or Enter, and reverts if the save fails. */
export function TitleInput({ docId, initialTitle, editable, onSaved, inputRef, remoteTitle }: Props) {
  const [title, setTitle] = useState(initialTitle);
  const [saved, setSaved] = useState(initialTitle);
  const [error, setError] = useState<string | null>(null);

  const focused = useRef(false);
  const seen = useRef(initialTitle);

  useEffect(() => {
    // Only react to a title that changed on the server, and never while it is being typed.
    if (!remoteTitle || remoteTitle === seen.current || focused.current) return;
    seen.current = remoteTitle;
    setTitle(remoteTitle);
    setSaved(remoteTitle);
    onSaved?.(remoteTitle);
  }, [remoteTitle, onSaved]);

  async function commit() {
    focused.current = false;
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
        onFocus={() => (focused.current = true)}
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
