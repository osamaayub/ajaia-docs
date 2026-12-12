"use client";

import { useState } from "react";
import type { Editor } from "@tiptap/react";
import { Icon } from "@/components/ui";
import { MAX_FONT_SIZE } from "./toolbar.config";

/** "− 11 +": the size in points of the text at the cursor, which can be stepped or typed. */
export function FontSizeControl({ editor, size }: { editor: Editor; size: number }) {
  // What is being typed, until Enter or leaving the box applies it.
  const [draft, setDraft] = useState<string | null>(null);

  function apply(value: number, focusEditor = true) {
    setDraft(null);
    if (!Number.isFinite(value)) return;
    const pt = Math.min(MAX_FONT_SIZE, Math.max(1, Math.round(value)));
    const c = focusEditor ? editor.chain().focus() : editor.chain();
    c.setFontSize(`${pt}pt`).run();
  }

  const step = "grid h-9 w-7 shrink-0 place-items-center rounded text-ink-soft hover:bg-black/5 disabled:opacity-40 sm:h-8";
  return (
    <div role="group" aria-label="Font size" className="flex shrink-0 items-center">
      <button type="button" aria-label="Decrease font size" title="Decrease font size" disabled={size <= 1} onMouseDown={(e) => e.preventDefault()} onClick={() => apply(size - 1)} className={step}>
        <Icon name="minus" size={16} />
      </button>
      <input
        aria-label="Font size in points"
        inputMode="numeric"
        value={draft ?? String(size)}
        onFocus={(e) => e.currentTarget.select()}
        onChange={(e) => setDraft(e.target.value.replace(/[^\d]/g, "").slice(0, 3))}
        onBlur={() => draft !== null && apply(Number(draft), false)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            apply(Number(draft ?? size));
          } else if (e.key === "Escape") {
            setDraft(null);
            editor.commands.focus();
          }
        }}
        className="h-7 w-9 rounded border border-ink-soft/40 bg-transparent text-center text-base text-ink focus:border-2 focus:border-accent focus:outline-none sm:h-6 sm:text-sm"
      />
      <button type="button" aria-label="Increase font size" title="Increase font size" disabled={size >= MAX_FONT_SIZE} onMouseDown={(e) => e.preventDefault()} onClick={() => apply(size + 1)} className={step}>
        <Icon name="plus" size={16} />
      </button>
    </div>
  );
}
