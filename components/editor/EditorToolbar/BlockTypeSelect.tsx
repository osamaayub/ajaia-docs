"use client";

import { useEffect, useRef, useState } from "react";
import type { Editor } from "@tiptap/react";
import { Icon } from "@/components/ui";
import { BLOCK_TYPES } from "./toolbar.config";

export function BlockTypeSelect({ editor, activeId }: { editor: Editor; activeId: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const active = BLOCK_TYPES.find((b) => b.id === activeId) ?? BLOCK_TYPES[0];

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Text style: ${active.label}`}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => setOpen((v) => !v)}
        className="flex h-8 w-[124px] items-center justify-between rounded px-2 text-sm text-ink-soft hover:bg-black/5"
      >
        {active.label}
        <Icon name="chevronDown" size={14} />
      </button>
      {open && (
        <ul role="listbox" aria-label="Text style" className="animate-dialog-in absolute left-0 z-40 mt-1 w-48 rounded-lg border border-line bg-sheet p-1 shadow-lg">
          {BLOCK_TYPES.map((b) => (
            <li key={b.id}>
              <button
                type="button"
                role="option"
                aria-selected={b.id === active.id}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  b.apply(editor);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-md px-3 py-1.5 text-left hover:bg-desk ${b.className}`}
              >
                {b.label}
                {b.id === active.id && <Icon name="check" size={14} className="text-accent" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
