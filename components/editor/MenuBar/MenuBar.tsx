"use client";

import { useEffect, useRef, useState } from "react";
import type { Menu } from "./menus";

/** Word-processor style menu bar. Click opens a menu; hovering moves between open menus. */
export function MenuBar({ menus }: { menus: Menu[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!openId) return;
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpenId(null);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenId(null);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [openId]);

  return (
    <div ref={ref} role="menubar" aria-label="Document menu" className="flex items-center">
      {menus.map((menu) => (
        <div key={menu.id} className="relative">
          <button
            type="button"
            role="menuitem"
            aria-haspopup="menu"
            aria-expanded={openId === menu.id}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setOpenId(openId === menu.id ? null : menu.id)}
            onMouseEnter={() => openId && setOpenId(menu.id)}
            className={`rounded px-2 py-0.5 text-sm text-ink-soft hover:bg-black/5 ${openId === menu.id ? "bg-black/5" : ""}`}
          >
            {menu.label}
          </button>
          {openId === menu.id && (
            <div role="menu" aria-label={menu.label} className="animate-dialog-in absolute left-0 top-full z-50 mt-1 min-w-64 rounded-md border border-line bg-sheet py-1.5 shadow-lg">
              {menu.items.map((item, i) =>
                item === "separator" ? (
                  <hr key={`sep-${i}`} className="my-1.5 border-line" />
                ) : (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitem"
                    disabled={item.disabled}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      setOpenId(null);
                      item.onSelect();
                    }}
                    className="flex w-full items-center justify-between gap-6 px-4 py-1.5 text-left text-sm text-ink hover:bg-black/5 disabled:text-muted/50 disabled:hover:bg-transparent"
                  >
                    <span className="flex items-center gap-2">
                      <span className={`w-3 text-accent ${item.checked ? "" : "invisible"}`} aria-hidden="true">✓</span>
                      {item.label}
                    </span>
                    {item.shortcut && <span className="text-xs text-muted">{item.shortcut}</span>}
                  </button>
                ),
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
