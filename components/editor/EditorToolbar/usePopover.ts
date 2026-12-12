"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A toolbar drop-down placed on the screen rather than inside the toolbar: the toolbar scrolls
 * sideways on small screens and would clip it. It closes on a click outside, Escape, a scroll
 * anywhere but inside it, or a resize, since it does not follow its button.
 * `width` is the panel's width in CSS pixels, to keep it on screen.
 */
export function usePopover(width: number) {
  const [anchor, setAnchor] = useState<{ top: number; left: number } | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const open = anchor !== null;

  useEffect(() => {
    if (!open) return;
    const inside = (target: EventTarget | null) => target instanceof Node && !!ref.current?.contains(target);
    const onDown = (e: MouseEvent) => !inside(e.target) && setAnchor(null);
    const onScroll = (e: Event) => !inside(e.target) && setAnchor(null);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setAnchor(null);
    const onResize = () => setAnchor(null);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  function toggle(button: HTMLElement) {
    if (open) return setAnchor(null);
    const r = button.getBoundingClientRect();
    setAnchor({ top: r.bottom + 4, left: Math.max(8, Math.min(r.left, window.innerWidth - width - 8)) });
  }

  return { ref, open, anchor: anchor ?? undefined, toggle, close: () => setAnchor(null) };
}
