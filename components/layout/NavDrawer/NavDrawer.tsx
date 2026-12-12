"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { signOut } from "next-auth/react";
import { DEFAULT_DOC_TITLE, REPO_URL } from "@/config";
import { api, endpoints, errorMessage } from "@/lib/api-client";
import { useToast } from "@/components/ui";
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
  { href: "/#templates", label: "Templates", filter: "__templates", icon: <Tile color="#7b1fa2"><path d="M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z" /></Tile> },
] as const;

interface Props {
  open: boolean;
  onClose: () => void;
  onHelp: () => void;
  onSettings: () => void;
}

/** Slide-in main menu opened from the ☰ button. */
export function NavDrawer({ open, onClose, onHelp, onSettings }: Props) {
  const pathname = usePathname();
  const params = useSearchParams();
  const router = useRouter();
  const toast = useToast();
  const [creating, setCreating] = useState(false);
  const current = pathname === "/" ? (params.get("filter") ?? null) : "__none";

  async function newDocument() {
    setCreating(true);
    try {
      const { id } = await api.post<{ id: string }>(endpoints.documents, { title: DEFAULT_DOC_TITLE });
      onClose();
      router.push(`/docs/${id}`);
    } catch (e) {
      toast(errorMessage(e), "error");
      setCreating(false);
    }
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  const item = "flex h-12 w-full items-center gap-6 rounded-r-full pl-6 pr-4 text-left text-sm font-medium";

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Main menu">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <nav className="animate-drawer-in absolute bottom-0 left-0 top-0 flex w-[280px] flex-col bg-sheet shadow-2xl">
        <div className="flex h-[72px] items-center px-6">
          <Link href="/" onClick={onClose} aria-label="All documents">
            <Logo />
          </Link>
        </div>
        <hr className="border-line" />
        <ul className="py-2 pr-2">
          <li>
            <button
              type="button"
              onClick={newDocument}
              disabled={creating}
              className={`${item} text-ink hover:bg-black/5 disabled:opacity-60`}
            >
              <Tile color="#0b57d0"><path d="M12 5v14M5 12h14" /></Tile>
              {creating ? "Creating..." : "New document"}
            </button>
          </li>
          {NAV.map((n) => {
            const active = current === n.filter;
            return (
              <li key={n.href}>
                <Link
                  href={n.href}
                  onClick={(e) => {
                    // On the home page a filter is a change of address only: the documents are already loaded.
                    if (pathname === "/" && n.filter !== "__templates" && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
                      e.preventDefault();
                      window.history.pushState(null, "", n.href);
                    }
                    onClose();
                  }}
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
            <button type="button" onClick={() => { onClose(); onSettings(); }} className={`${item} text-ink hover:bg-black/5`}>
              <Line><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" /></Line>
              Settings
            </button>
          </li>
          <li>
            <button type="button" onClick={() => { onClose(); onHelp(); }} className={`${item} text-ink hover:bg-black/5`}>
              <Line><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01" /></Line>
              Help &amp; feedback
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
            <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className={`${item} text-ink hover:bg-black/5`}>
              <Tile color="#1f1f1f"><path d="M9 19c-4 1.3-4-2-6-2.5M15 21v-3.5a3 3 0 0 0-.8-2.3c2.7-.3 5.5-1.3 5.5-6a4.7 4.7 0 0 0-1.3-3.2 4.3 4.3 0 0 0-.1-3.2s-1-.3-3.4 1.3a11.6 11.6 0 0 0-6 0C6.5 2.5 5.5 2.8 5.5 2.8a4.3 4.3 0 0 0-.1 3.2A4.7 4.7 0 0 0 4 9.2c0 4.7 2.8 5.7 5.5 6a3 3 0 0 0-.8 2.3V21" /></Tile>
              Source code
            </a>
          </li>
        </ul>
        <hr className="border-line" />
        <p className="mt-auto flex items-center justify-center gap-2 pb-6 text-xs text-ink-soft">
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
