"use client";

import { Suspense, useState, type ReactNode } from "react";
import Link from "next/link";
import type { User } from "@/types";
import { Glyph, ShortcutsDialog } from "@/components/ui";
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
      <div className="flex h-16 items-center gap-1 px-1 sm:gap-2 sm:px-3">
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="Main menu"
          aria-expanded={menuOpen}
          className="icon-btn h-12 w-12"
        >
          <Glyph name="menu" />
        </button>
        <Link href="/" aria-label="All documents" className="shrink-0 rounded pr-2 lg:w-52">
          <Logo />
        </Link>
        <div className="flex min-w-0 flex-1 justify-center lg:justify-start">{children}</div>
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
