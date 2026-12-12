"use client";

import { useEffect } from "react";
import type { Editor } from "@tiptap/react";
import type { Role } from "@/types";
import { Icon } from "@/components/ui";

interface Props {
  editor: Editor;
  title: string;
  ownerName: string;
  role: Role;
  updatedAt: string;
  onClose: () => void;
}

const ACCESS: Record<Role, string> = { owner: "Owner", editor: "Can edit", viewer: "Can view" };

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
    ["Your access", ACCESS[role]],
    ["Last modified when opened", new Date(updatedAt).toLocaleString()],
    ["Words", String(text.trim() ? text.trim().split(/\s+/).length : 0)],
    ["Characters", String(text.length)],
  ];

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4 print:hidden" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="details-title"
        onMouseDown={(e) => e.stopPropagation()}
        className="animate-dialog-in w-full max-w-md rounded-2xl bg-sheet p-6 shadow-xl"
      >
        <div className="flex items-center justify-between">
          <h2 id="details-title" className="text-lg">Document details</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="grid h-8 w-8 place-items-center rounded-full hover:bg-black/5">
            <Icon name="x" size={18} />
          </button>
        </div>
        <dl className="mt-4 divide-y divide-line text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 py-2">
              <dt className="text-muted">{label}</dt>
              <dd className="truncate">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
