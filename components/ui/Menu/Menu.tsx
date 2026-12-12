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
export function Menu({ label, trigger, actions, align = "right", below = false }: {
  label: string;
  trigger: ReactNode;
  actions: MenuAction[];
  align?: "left" | "right";
  /** Open under the button (near the top of a page) instead of over it. */
  below?: boolean;
}) {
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
        className="icon-btn h-10 w-10 sm:h-8 sm:w-8"
      >
        {trigger}
      </button>
      {open && (
        // Phones: a backdrop and a sheet from the bottom of the screen, which never runs off the edge.
        <div
          aria-hidden="true"
          className="scrim z-40 sm:hidden"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setOpen(false);
          }}
        />
      )}
      {open && (
        <div
          role="menu"
          aria-label={label}
          className={`z-50 max-sm:bottom-sheet max-sm:pt-2 sm:popover sm:absolute sm:z-40 sm:min-w-48 ${below ? "sm:top-full sm:mt-1" : "sm:bottom-full sm:mb-1"} ${align === "right" ? "sm:right-0" : "sm:left-0"}`}
        >
          <p className="truncate border-b border-line px-5 pb-2 text-xs text-muted sm:hidden">{label}</p>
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
              className={`menu-item gap-3 ${a.danger ? "text-danger" : "text-ink"}`}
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
