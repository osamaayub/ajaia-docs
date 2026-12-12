"use client";

import { useEffect } from "react";
import { REPO_URL } from "@/config";
import { Icon } from "../Icon";

const SHORTCUTS: [string, string][] = [
  ["Save now", "Ctrl+S"],
  ["Open a document", "Ctrl+O"],
  ["Bold / Italic / Underline", "Ctrl+B / I / U"],
  ["Strikethrough", "Ctrl+Shift+S"],
  ["Highlight", "Ctrl+Shift+H"],
  ["Insert link", "Ctrl+K"],
  ["Align left / center / right / justify", "Ctrl+Shift+L / E / R / J"],
  ["Checklist", "Ctrl+Shift+9"],
  ["Show or hide outline", "Ctrl+Alt+H"],
  ["Print", "Ctrl+P"],
  ["Normal text", "Ctrl+Alt+0"],
  ["Heading 1 / 2 / 3", "Ctrl+Alt+1 / 2 / 3"],
  ["Numbered / bulleted list", "Ctrl+Shift+7 / 8"],
  ["Clear formatting", "Ctrl+\\"],
  ["Undo / Redo", "Ctrl+Z / Ctrl+Shift+Z"],
  ["Comment on selected text", "Ctrl+Alt+M"],
  ["Version history", "Ctrl+Alt+Shift+H"],
  ["Keyboard shortcuts", "Ctrl+/"],
];

export function ShortcutsDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="shortcuts-title"
        onMouseDown={(e) => e.stopPropagation()}
        className="animate-dialog-in w-full max-w-md rounded-2xl bg-sheet p-6 shadow-xl"
      >
        <div className="flex items-center justify-between">
          <h2 id="shortcuts-title" className="text-lg">Keyboard shortcuts</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="grid h-8 w-8 place-items-center rounded-full hover:bg-black/5">
            <Icon name="x" size={18} />
          </button>
        </div>
        <p className="mt-1 text-xs text-muted">On a Mac, use Cmd instead of Ctrl.</p>
        <dl className="mt-4 divide-y divide-line text-sm">
          {SHORTCUTS.map(([label, keys]) => (
            <div key={label} className="flex justify-between py-2">
              <dt>{label}</dt>
              <dd className="font-medium text-ink-soft">{keys}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-4 text-sm">
          <a href={`${REPO_URL}#readme`} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">Read the documentation</a>
          <a href={`${REPO_URL}/issues/new`} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">Send feedback or report a problem</a>
        </div>
      </div>
    </div>
  );
}
