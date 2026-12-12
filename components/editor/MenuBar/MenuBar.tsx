"use client";

import { useEffect, useRef, useState } from "react";
import { Glyph } from "@/components/ui";
import type { Menu, MenuEntry, MenuItem } from "./menus";

/** Word-processor style menu bar. Click opens a menu; hovering moves between open menus. */
export function MenuBar({ menus }: { menus: Menu[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [subId, setSubId] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  // A fly-out never stays open after its menu closes or changes.
  useEffect(() => setSubId(null), [openId]);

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

  function select(item: MenuItem) {
    setOpenId(null);
    item.onSelect();
  }

  function renderEntries(entries: MenuEntry[]) {
    return entries.map((item, i) => {
      if (item === "separator") return <hr key={`sep-${i}`} className="my-1.5 border-line" />;
      const nested = item.submenu;
      const inFlyout = !entries.some((e) => e !== "separator" && e.submenu);
      return (
        // Hover opens fly-outs for a mouse only; on touch a tap toggles them.
        <div key={item.id} className="relative" onPointerEnter={(e) => e.pointerType === "mouse" && !inFlyout && setSubId(nested ? item.id : null)}>
          <button
            type="button"
            role="menuitem"
            aria-haspopup={nested ? "menu" : undefined}
            aria-expanded={nested ? subId === item.id : undefined}
            disabled={item.disabled}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => (nested ? setSubId(subId === item.id ? null : item.id) : select(item))}
            className="menu-item justify-between gap-6 text-ink disabled:text-muted/50 disabled:hover:bg-transparent disabled:[&_svg]:opacity-40 sm:pl-3"
          >
            <span className="flex items-center gap-3.5 whitespace-nowrap">
              {/* The icon column: a tick for a chosen option, otherwise the item's icon. */}
              <span className="grid w-5 shrink-0 place-items-center text-ink-soft" aria-hidden="true">
                {item.checked ? <Glyph name="check" size={20} /> : item.icon ? <Glyph name={item.icon} size={20} /> : null}
              </span>
              {item.label}
            </span>
            {item.shortcut && <span className="hidden text-sm text-muted sm:inline">{item.shortcut}</span>}
            {nested && (
              <Glyph name="arrowRight" size={20} className={`-mr-1 shrink-0 text-ink-soft transition-transform max-sm:rotate-90 ${subId === item.id ? "max-sm:-rotate-90" : ""}`} />
            )}
          </button>
          {nested && subId === item.id && (
            // Phones: the fly-out opens in place, indented under its item.
            <div
              role="menu"
              aria-label={item.label}
              className="max-sm:bg-desk max-sm:pl-4 sm:popover sm:absolute sm:left-full sm:top-0 sm:z-50 sm:min-w-64"
            >
              {renderEntries(nested)}
            </div>
          )}
        </div>
      );
    });
  }

  return (
    // On phones the bar scrolls sideways and each menu opens as a sheet from the bottom of the screen.
    <div
      ref={ref}
      role="menubar"
      aria-label="Document menu"
      className="scrollbar-none flex items-center overflow-x-auto sm:overflow-visible"
    >
      {openId && <div aria-hidden="true" className="scrim z-40 sm:hidden" onMouseDown={() => setOpenId(null)} />}
      {menus.map((menu) => (
        <div key={menu.id} className="relative shrink-0">
          <button
            type="button"
            role="menuitem"
            aria-haspopup="menu"
            aria-expanded={openId === menu.id}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setOpenId(openId === menu.id ? null : menu.id)}
            onPointerEnter={(e) => e.pointerType === "mouse" && openId && setOpenId(menu.id)}
            className={`rounded px-2.5 py-1.5 text-sm text-ink-soft hover:bg-black/5 sm:px-2 sm:py-0.5 ${openId === menu.id ? "bg-black/5" : ""}`}
          >
            {menu.label}
          </button>
          {openId === menu.id && (
            <div
              role="menu"
              aria-label={menu.label}
              className="z-50 max-sm:bottom-sheet sm:popover sm:absolute sm:left-0 sm:top-full sm:mt-1 sm:min-w-72"
            >
              <div className="sticky top-0 flex items-center justify-between border-b border-line bg-sheet px-5 py-3 sm:hidden">
                <span className="text-base font-medium text-ink">{menu.label}</span>
                <button type="button" onClick={() => setOpenId(null)} className="text-sm font-medium text-accent">
                  Done
                </button>
              </div>
              {renderEntries(menu.items)}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
