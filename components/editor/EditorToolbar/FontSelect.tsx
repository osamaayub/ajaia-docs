"use client";

import type { Editor } from "@tiptap/react";
import { Icon } from "@/components/ui";
import { DEFAULT_FONT, FONTS } from "./toolbar.config";
import { usePopover } from "./usePopover";

/** The font menu. Each name is shown in its own font; the document's default font clears the setting. */
export function FontSelect({ editor, font }: { editor: Editor; font: string }) {
  const { ref, open, anchor, toggle, close } = usePopover(192);

  function apply(name: string) {
    const c = editor.chain().focus();
    (name === DEFAULT_FONT ? c.unsetFontFamily() : c.setFontFamily(name)).run();
    close();
  }

  return (
    <div ref={ref}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Font: ${font}`}
        title="Font"
        onMouseDown={(e) => e.preventDefault()}
        onClick={(e) => toggle(e.currentTarget)}
        className="flex h-9 w-28 shrink-0 items-center justify-between gap-1 rounded px-2 text-sm text-ink-soft hover:bg-black/5 sm:h-8"
      >
        <span className="truncate">{font}</span>
        <Icon name="chevronDown" size={14} />
      </button>
      {open && (
        <ul role="listbox" aria-label="Font" style={anchor} className="fixed z-40 w-48 animate-dialog-in rounded-lg border border-line bg-sheet py-1.5 shadow-lg">
          {FONTS.map((name) => (
            <li key={name}>
              <button
                type="button"
                role="option"
                aria-selected={name === font}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => apply(name)}
                style={{ fontFamily: name }}
                className="flex w-full items-center gap-2 py-2.5 pl-3 pr-4 text-left text-sm text-ink hover:bg-desk sm:py-1.5"
              >
                <span className="w-4 shrink-0">{name === font && <Icon name="check" size={14} />}</span>
                {name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
