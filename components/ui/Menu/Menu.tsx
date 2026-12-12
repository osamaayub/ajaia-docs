"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export interface MenuAction {
  id: string;
  label: string;
  icon?: ReactNode;
  danger?: boolean;
  onSelect: () => void;
}

/** Small popup menu opened by a trigger button (for "more actions" buttons). */
export function Menu({ label, trigger, actions, align = "right" }: { label: string; trigger: ReactNode; actions: MenuAction[]; align?: "left" | "right" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label={label}
        title={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className="grid h-8 w-8 place-items-center rounded-full text-ink-soft hover:bg-black/10"
      >
        {trigger}
      </button>
      {open && (
        <div role="menu" aria-label={label} className={`animate-dialog-in absolute bottom-full z-40 mb-1 min-w-48 rounded-md border border-line bg-sheet py-1.5 shadow-lg ${align === "right" ? "right-0" : "left-0"}`}>
          {actions.map((a) => (
            <button
              key={a.id}
              type="button"
              role="menuitem"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setOpen(false);
                a.onSelect();
              }}
              className={`flex w-full items-center gap-3 px-4 py-2 text-left text-sm hover:bg-black/5 ${a.danger ? "text-danger" : "text-ink"}`}
            >
              {a.icon}
              {a.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
