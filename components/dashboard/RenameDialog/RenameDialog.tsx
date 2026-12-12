"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { MAX_TITLE_LENGTH } from "@/config";
import { Button } from "@/components/ui";

interface Props {
  open: boolean;
  initialTitle: string;
  busy?: boolean;
  error?: string | null;
  onSubmit: (title: string) => void;
  onClose: () => void;
}

export function RenameDialog({ open, initialTitle, busy, error, onSubmit, onClose }: Props) {
  const [title, setTitle] = useState(initialTitle);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setTitle(initialTitle);
    setTimeout(() => input.current?.select(), 0);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, initialTitle, onClose]);

  if (!open) return null;
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit(title.trim());
  };

  return (
    <div className="modal" onMouseDown={onClose}>
      <form
        role="dialog"
        aria-modal="true"
        aria-label="Rename document"
        onSubmit={submit}
        onMouseDown={(e) => e.stopPropagation()}
        className="modal-panel max-w-sm"
      >
        <h2 className="text-lg">Rename</h2>
        <label htmlFor="rename-title" className="mt-4 block text-sm text-ink-soft">Please enter a new name for the item:</label>
        <input
          ref={input}
          id="rename-title"
          value={title}
          maxLength={MAX_TITLE_LENGTH}
          onChange={(e) => setTitle(e.target.value)}
          className="field mt-1"
        />
        {error && <p className="mt-1.5 text-xs text-danger">{error}</p>}
        <div className="mt-5 flex justify-end gap-2">
          <Button onClick={onClose} disabled={busy}>Cancel</Button>
          <Button type="submit" variant="primary" disabled={busy || !title.trim()}>{busy ? "Saving..." : "OK"}</Button>
        </div>
      </form>
    </div>
  );
}
