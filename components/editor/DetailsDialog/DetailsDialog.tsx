"use client";

import { useEffect } from "react";
import type { Editor } from "@tiptap/react";
import type { Role } from "@/types";
import { Icon, ROLE_LABELS } from "@/components/ui";

interface Props {
  editor: Editor;
  title: string;
  ownerName: string;
  role: Role;
  updatedAt: string;
  onClose: () => void;
}

/** File > Details: who owns the document, your access, when it changed and how long it is. */
export function DetailsDialog({ editor, title, ownerName, role, updatedAt, onClose }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const text = editor.getText();
  const rows: [string, string][] = [
    ["Title", title],
    ["Owner", ownerName],
    ["Your access", ROLE_LABELS[role]],
    ["Last modified when opened", new Date(updatedAt).toLocaleString()],
    ["Words", String(text.trim() ? text.trim().split(/\s+/).length : 0)],
    ["Characters", String(text.length)],
  ];

  return (
    <div className="modal print:hidden" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="details-title"
        onMouseDown={(e) => e.stopPropagation()}
        className="modal-panel max-w-md"
      >
        <div className="flex items-center justify-between">
          <h2 id="details-title" className="text-lg">Document details</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="icon-btn h-8 w-8">
            <Icon name="x" size={18} />
          </button>
        </div>
        <dl className="mt-4 divide-y divide-line text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 py-2">
              <dt className="shrink-0 text-muted">{label}</dt>
              <dd className="min-w-0 truncate text-right">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
