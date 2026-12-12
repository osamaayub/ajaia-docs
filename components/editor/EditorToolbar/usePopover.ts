"use client";

import { useEffect, useRef, useState } from "react";

type Anchor = { top: number; left: number };

/**
 * A toolbar drop-down placed on the screen rather than inside the toolbar: the toolbar scrolls
 * sideways on small screens and would clip it. It closes on a click outside or Escape. On a scroll
 * or resize it moves with its button, and closes only once the button has left the screen.
 * `width` is the panel's width in CSS pixels, to keep it on screen.
 */
export function usePopover(width: number) {
  const [anchor, setAnchor] = useState<Anchor | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLElement | null>(null);
  const open = anchor !== null;

  function place(el: HTMLElement): Anchor | null {
    const r = el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight || r.right < 0 || r.left > window.innerWidth) return null;
    return { top: r.bottom + 4, left: Math.max(8, Math.min(r.left, window.innerWidth - width - 8)) };
  }

  useEffect(() => {
    if (!open) return;
    const inside = (target: EventTarget | null) => target instanceof Node && !!ref.current?.contains(target);
    const onDown = (e: MouseEvent) => !inside(e.target) && setAnchor(null);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setAnchor(null);
    const follow = (e: Event) => {
      if (inside(e.target) || !button.current) return;
      const next = place(button.current);
      setAnchor((prev) => (next && prev && next.top === prev.top && next.left === prev.left ? prev : next));
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", follow, true);
    window.addEventListener("resize", follow);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", follow, true);
      window.removeEventListener("resize", follow);
    };
    // place only reads its argument and width
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, width]);

  function toggle(el: HTMLElement) {
    if (open) return setAnchor(null);
    button.current = el;
    setAnchor(place(el));
  }

  return { ref, open, anchor: anchor ?? undefined, toggle, close: () => setAnchor(null) };
}
