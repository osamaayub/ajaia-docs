"use client";

import { Icon, type IconName } from "@/components/ui";
import type { EditorMode } from "../MenuBar";
import { usePopover } from "./usePopover";

const MODES: { value: EditorMode; label: string; hint: string; icon: IconName }[] = [
  { value: "editing", label: "Editing", hint: "Edit document directly", icon: "pencil" },
  { value: "suggesting", label: "Suggesting", hint: "Edits become suggestions", icon: "commentAdd" },
  { value: "viewing", label: "Viewing", hint: "Read or print final document", icon: "eye" },
];

/** The mode switch at the end of the toolbar: an icon and name, opening a menu that says what each mode does. */
export function ModeSelect({ mode, onChange }: { mode: EditorMode; onChange: (mode: EditorMode) => void }) {
  const { ref, open, anchor, toggle, close } = usePopover(288);
  const current = MODES.find((m) => m.value === mode) ?? MODES[0];

  return (
    <div ref={ref}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Editing mode: ${current.label}`}
        title="Editing mode"
        onMouseDown={(e) => e.preventDefault()}
        onClick={(e) => toggle(e.currentTarget)}
        className="flex h-9 shrink-0 items-center gap-1.5 rounded px-2 text-sm text-ink-soft hover:bg-black/5 sm:h-8"
      >
        <Icon name={current.icon} size={16} />
        <span className="hidden md:inline">{current.label}</span>
        <Icon name="chevronDown" size={14} />
      </button>
      {open && (
        <ul role="menu" aria-label="Editing mode" style={anchor} className="fixed z-40 w-72 animate-dialog-in rounded-lg border border-line bg-sheet py-2 shadow-lg">
          {MODES.map((m) => (
            <li key={m.value} role="none">
              <button
                type="button"
                role="menuitemradio"
                aria-checked={m.value === mode}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  onChange(m.value);
                  close();
                }}
                className={`flex w-full items-center gap-4 px-4 py-2.5 text-left hover:bg-desk ${m.value === mode ? "bg-accent-soft/60" : ""}`}
              >
                <Icon name={m.icon} size={20} className="shrink-0 text-ink-soft" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm text-ink">{m.label}</span>
                  <span className="block text-xs text-muted">{m.hint}</span>
                </span>
                {m.value === mode && <Icon name="check" size={16} className="shrink-0 text-accent" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
