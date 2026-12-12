"use client";

import type { Editor } from "@tiptap/react";
import { Icon } from "@/components/ui";
import { BLOCK_TYPES } from "./toolbar.config";
import { usePopover } from "./usePopover";

export function BlockTypeSelect({ editor, activeId }: { editor: Editor; activeId: string }) {
  const { ref, open, anchor, toggle, close } = usePopover(192);
  const active = BLOCK_TYPES.find((b) => b.id === activeId) ?? BLOCK_TYPES[0];

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Text style: ${active.label}`}
        onMouseDown={(e) => e.preventDefault()}
        onClick={(e) => toggle(e.currentTarget)}
        className="flex h-9 w-31 shrink-0 items-center justify-between sm:h-8 rounded px-2 text-sm text-ink-soft hover:bg-black/5"
      >
        {active.label}
        <Icon name="chevronDown" size={14} />
      </button>
      {open && (
        <ul
          role="listbox"
          aria-label="Text style"
          style={anchor}
          className="fixed z-40 w-48 animate-dialog-in rounded-lg border border-line bg-sheet p-1 shadow-lg"
        >
          {BLOCK_TYPES.map((b) => (
            <li key={b.id}>
              <button
                type="button"
                role="option"
                aria-selected={b.id === active.id}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  b.apply(editor);
                  close();
                }}
                className={`flex w-full items-center justify-between rounded-md px-3 py-2.5 text-left hover:bg-desk sm:py-1.5 ${b.className}`}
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
