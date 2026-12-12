"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { REPO_URL } from "@/config";
import { Glyph } from "@/components/ui";
import { Logo, LogoMark } from "../Logo";

// Coloured icons without a backing tile, as in a product suite's main menu.
const NAV = [
  { href: "/", label: "All documents", filter: null, icon: <span className="flex w-6 shrink-0 justify-center"><LogoMark size={24} /></span> },
  { href: "/?filter=owned", label: "Owned by me", filter: "owned", icon: <Glyph name="person" className="text-[#188038]" /> },
  { href: "/?filter=shared", label: "Shared with me", filter: "shared", icon: <Glyph name="people" className="text-[#e37400]" /> },
  { href: "/?gallery=1", label: "Templates", filter: "__templates", icon: <Glyph name="dashboard" className="text-[#7b1fa2]" /> },
] as const;

interface Props {
  open: boolean;
  onClose: () => void;
  onHelp: () => void;
  onSettings: () => void;
}

/** Slide-in main menu opened from the ☰ button, laid out like a word processor's: logo, where to go,
 * settings and help, then outside links. New documents start from the home strip, and signing out
 * is in the account menu. */
export function NavDrawer({ open, onClose, onHelp, onSettings }: Props) {
  const pathname = usePathname();
  const params = useSearchParams();
  const current = pathname !== "/" ? "__none" : params.get("gallery") === "1" ? "__templates" : (params.get("filter") ?? null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  const item = "flex h-10 w-full items-center gap-4 rounded-r-full pl-6 pr-4 text-left text-sm font-medium";

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Main menu">
      <div className="scrim" onClick={onClose} />
      <nav className="animate-drawer-in absolute bottom-0 left-0 top-0 flex w-70 max-w-[85vw] flex-col overflow-y-auto bg-sheet shadow-2xl">
        <div className="flex h-[4.375rem] shrink-0 items-center px-6">
          <Link href="/" onClick={onClose} aria-label="Home">
            <Logo />
          </Link>
        </div>
        <hr className="border-line" />
        <ul className="py-1.5 pr-2">
          {NAV.map((n) => {
            const active = current === n.filter;
            return (
              <li key={n.href}>
                <Link
                  href={n.href}
                  onClick={(e) => {
                    // On the home page a filter or the template gallery is a change of address only: everything is already loaded.
                    if (pathname === "/" && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
                      e.preventDefault();
                      window.history.pushState(null, "", n.href);
                    }
                    onClose();
                  }}
                  aria-current={active ? "page" : undefined}
                  className={`${item} ${active ? "bg-accent-soft text-accent-strong" : "text-ink hover:bg-black/5"}`}
                >
                  {n.icon}
                  {n.label}
                </Link>
              </li>
            );
          })}
        </ul>
        <hr className="border-line" />
        <ul className="py-1.5 pr-2">
          <li>
            <button type="button" onClick={() => { onClose(); onSettings(); }} className={`${item} text-ink hover:bg-black/5`}>
              <Glyph name="settings" className="shrink-0 text-ink-soft" />
              Settings
            </button>
          </li>
          <li>
            <button type="button" onClick={() => { onClose(); onHelp(); }} className={`${item} text-ink hover:bg-black/5`}>
              <Glyph name="help" className="shrink-0 text-ink-soft" />
              Help &amp; Feedback
            </button>
          </li>
        </ul>
        <hr className="border-line" />
        <ul className="py-1.5 pr-2">
          <li>
            <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className={`${item} text-ink hover:bg-black/5`}>
              <Glyph name="code" className="shrink-0 text-ink" />
              Source code
            </a>
          </li>
        </ul>
        <p className="mt-auto flex items-center justify-center gap-2 pb-6 pt-4 text-xs text-ink-soft">
          <a href={`${REPO_URL}#readme`} target="_blank" rel="noopener noreferrer" className="hover:underline">
            Documentation
          </a>
          <span aria-hidden="true">·</span>
          <a href={`${REPO_URL}#security-and-production-readiness`} target="_blank" rel="noopener noreferrer" className="hover:underline">
            Security
          </a>
        </p>
      </nav>
    </div>
  );
}
