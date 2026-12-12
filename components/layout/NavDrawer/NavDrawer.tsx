"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { signOut } from "next-auth/react";
import { Logo } from "../Logo";

/** Filled, coloured tile icons, in the style of a product suite menu. */
const Tile = ({ color, children }: { color: string; children: ReactNode }) => (
  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md text-white" style={{ backgroundColor: color }} aria-hidden="true">
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  </span>
);
const Line = ({ children }: { children: ReactNode }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0 text-ink-soft">
    {children}
  </svg>
);

const NAV = [
  { href: "/", label: "All documents", filter: null, icon: <Tile color="#0b57d0"><path d="M7 4h7l4 4v12H7zM10 12h5M10 16h5" /></Tile> },
  { href: "/?filter=owned", label: "Owned by me", filter: "owned", icon: <Tile color="#188038"><path d="M12 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM5.5 20c0-3.3 2.9-5.5 6.5-5.5s6.5 2.2 6.5 5.5" /></Tile> },
  { href: "/?filter=shared", label: "Shared with me", filter: "shared", icon: <Tile color="#e37400"><path d="M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3.5 19.5c0-3 2.5-5 5.5-5s5.5 2 5.5 5M16 5.5a3 3 0 0 1 0 5.6M18 14.6c1.6.7 2.6 2.4 2.6 4.9" /></Tile> },
] as const;

interface Props {
  open: boolean;
  onClose: () => void;
  onShortcuts: () => void;
}

/** Slide-in main menu opened from the ☰ button. */
export function NavDrawer({ open, onClose, onShortcuts }: Props) {
  const pathname = usePathname();
  const params = useSearchParams();
  const current = pathname === "/" ? (params.get("filter") ?? null) : "__none";

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  const item = "flex h-12 w-full items-center gap-5 rounded-r-full pl-6 pr-4 text-left text-[15px]";

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Main menu">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <nav className="animate-drawer-in absolute bottom-0 left-0 top-0 flex w-[280px] flex-col bg-sheet shadow-2xl">
        <div className="flex h-16 items-center px-6">
          <Link href="/" onClick={onClose} aria-label="All documents">
            <Logo />
          </Link>
        </div>
        <hr className="border-line" />
        <ul className="py-2 pr-2">
          {NAV.map((n) => {
            const active = current === n.filter;
            return (
              <li key={n.href}>
                <Link
                  href={n.href}
                  onClick={onClose}
                  aria-current={active ? "page" : undefined}
                  className={`${item} ${active ? "bg-accent-soft font-medium text-accent-strong" : "text-ink hover:bg-black/5"}`}
                >
                  {n.icon}
                  {n.label}
                </Link>
              </li>
            );
          })}
        </ul>
        <hr className="border-line" />
        <ul className="py-2 pr-2">
          <li>
            <button type="button" onClick={() => { onClose(); onShortcuts(); }} className={`${item} text-ink hover:bg-black/5`}>
              <Line><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01" /></Line>
              Keyboard shortcuts
            </button>
          </li>
          <li>
            <button type="button" onClick={() => signOut({ redirectTo: "/login" })} className={`${item} text-ink hover:bg-black/5`}>
              <Line><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11" /></Line>
              Sign out
            </button>
          </li>
        </ul>
        <hr className="border-line" />
        <ul className="py-2 pr-2">
          <li>
            <a href="https://github.com/osamaayub/ajaia-docs#readme" target="_blank" rel="noopener noreferrer" className={`${item} text-ink hover:bg-black/5`}>
              <Line><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></Line>
              About and documentation
            </a>
          </li>
        </ul>
        <p className="mt-auto px-6 pb-5 text-xs leading-relaxed text-muted">
          Import supports .txt, .md and .docx files up to 2 MB.
        </p>
      </nav>
    </div>
  );
}
