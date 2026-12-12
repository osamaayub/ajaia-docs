"use client";

import { Suspense, useState, type ReactNode } from "react";
import Link from "next/link";
import type { User } from "@/types";
import { ShortcutsDialog } from "@/components/ui";
import { Logo } from "../Logo";
import { NavDrawer } from "../NavDrawer";
import { SettingsDialog } from "../SettingsDialog";
import { UserMenu } from "../UserMenu";

/** Top bar for the home screen: main menu, logo, an optional centre slot (search), and the account menu. */
export function AppHeader({ user, children }: { user: User; children?: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  return (
    <header className="sticky top-0 z-30 bg-sheet">
      <div className="flex h-16 items-center gap-2 px-2 sm:gap-4 sm:px-4">
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="Main menu"
          aria-expanded={menuOpen}
          className="grid h-12 w-12 shrink-0 place-items-center rounded-full text-ink-soft hover:bg-black/5"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 6h18v2H3zM3 11h18v2H3zM3 16h18v2H3z" /></svg>
        </button>
        <Link href="/" aria-label="All documents" className="shrink-0 rounded">
          <Logo />
        </Link>
        <div className="flex min-w-0 flex-1 justify-center">{children}</div>
        <UserMenu user={user} />
      </div>
      <Suspense fallback={null}>
        <NavDrawer open={menuOpen} onClose={() => setMenuOpen(false)} onHelp={() => setShortcutsOpen(true)} onSettings={() => setSettingsOpen(true)} />
      </Suspense>
      <ShortcutsDialog open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
      <SettingsDialog open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </header>
  );
}
