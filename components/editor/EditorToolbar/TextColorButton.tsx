"use client";

import type { Editor } from "@tiptap/react";
import { Icon } from "@/components/ui";
import { TEXT_COLORS } from "./toolbar.config";
import { usePopover } from "./usePopover";

/** The "A" with a bar in the current text colour, opening a grid of colours. */
export function TextColorButton({ editor, color }: { editor: Editor; color: string | null }) {
  const { ref, open, anchor, toggle, close } = usePopover(248);

  function apply(value: string | null) {
    const c = editor.chain().focus();
    (value ? c.setColor(value) : c.unsetColor()).run();
    close();
  }

  return (
    <div ref={ref}>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="Text colour"
        title="Text colour"
        onMouseDown={(e) => e.preventDefault()}
        onClick={(e) => toggle(e.currentTarget)}
        className="tool-btn relative text-ink-soft hover:bg-black/5"
      >
        <Icon name="textColor" />
        <span aria-hidden="true" className="absolute bottom-1 left-1/2 h-1 w-4 -translate-x-1/2 rounded-sm" style={{ background: color ?? "#000" }} />
      </button>
      {open && (
        <div role="dialog" aria-label="Text colour" style={anchor} className="fixed z-40 w-62 animate-dialog-in rounded-lg border border-line bg-sheet p-3 shadow-lg">
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => apply(null)}
            className="mb-2 flex w-full items-center gap-2 rounded px-1 py-1.5 text-left text-sm text-ink hover:bg-desk"
          >
            <Icon name="clearFormat" size={16} />
            Reset
          </button>
          <div className="grid grid-cols-10 gap-1">
            {TEXT_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={c}
                title={c}
                aria-pressed={color?.toLowerCase() === c}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => apply(c)}
                style={{ background: c }}
                className="grid aspect-square place-items-center rounded-full border border-black/10 hover:scale-110 aria-pressed:ring-2 aria-pressed:ring-accent"
              >
                {color?.toLowerCase() === c && <Icon name="check" size={12} className={c === "#ffffff" || c === "#ffff00" ? "text-ink" : "text-white"} />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
