"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui";

interface Props {
  open: boolean;
  initialUrl: string;
  onApply: (url: string) => void;
  onRemove: () => void;
  onClose: () => void;
}

/** Normalizes what people type ("example.com") into a safe link, or returns null. */
export function normalizeUrl(raw: string): string | null {
  const value = raw.trim();
  if (!value) return null;
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(value) ? value : `https://${value}`;
  try {
    const url = new URL(withScheme);
    return ["http:", "https:", "mailto:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

export function LinkDialog({ open, initialUrl, onApply, onRemove, onClose }: Props) {
  const [url, setUrl] = useState(initialUrl);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  // Read through refs: the page re-renders while the dialog is open (for example when
  // someone else edits), and that must not clear what is being typed.
  const latest = useRef({ initialUrl, onClose });
  latest.current = { initialUrl, onClose };

  useEffect(() => {
    if (!open) return;
    setUrl(latest.current.initialUrl);
    setError(null);
    setTimeout(() => input.current?.select(), 0);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && latest.current.onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;

  function submit(e: FormEvent) {
    e.preventDefault();
    const href = normalizeUrl(url);
    if (!href) return setError("Enter a web address (https://...) or an email link (mailto:...)");
    onApply(href);
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onMouseDown={onClose}>
      <form
        role="dialog"
        aria-modal="true"
        aria-label="Insert link"
        onSubmit={submit}
        onMouseDown={(e) => e.stopPropagation()}
        className="animate-dialog-in w-full max-w-md rounded-2xl bg-sheet p-6 shadow-xl"
      >
        <h2 className="text-lg">{initialUrl ? "Edit link" : "Insert link"}</h2>
        <label htmlFor="link-url" className="mt-4 block text-sm text-ink-soft">Link</label>
        <input
          ref={input}
          id="link-url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Paste or type a link, e.g. example.com"
          className="mt-1 h-11 w-full rounded-md border border-ink-soft/40 px-3 text-sm focus:border-2 focus:border-accent focus:outline-none"
        />
        {error && <p className="mt-1.5 text-xs text-danger">{error}</p>}
        <div className="mt-5 flex items-center justify-between">
          {initialUrl ? <Button variant="danger" onClick={onRemove}>Remove link</Button> : <span />}
          <div className="flex gap-2">
            <Button onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="primary">Apply</Button>
          </div>
        </div>
      </form>
    </div>
  );
}
