"use client";

import { useEffect, useRef, useState } from "react";
import type { User } from "@/types";
import { signOut } from "next-auth/react";
import { Avatar } from "@/components/ui";

export function UserMenu({ user }: { user: User }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  const [signingOut, setSigningOut] = useState(false);
  const handleSignOut = (redirectTo: string) => {
    setSigningOut(true);
    signOut({ redirectTo }).catch(() => setSigningOut(false));
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Account: ${user.name}`}
        className="rounded-full p-1 hover:bg-black/5"
      >
        <Avatar name={user.name} seed={user.id} />
      </button>
      {open && (
        <div role="menu" aria-label="Account" className="animate-dialog-in absolute right-0 z-40 mt-2 w-[min(18rem,calc(100vw-1rem))] rounded-3xl bg-[#e9eef6] p-2 shadow-lg">
          <div className="flex flex-col items-center rounded-2xl bg-sheet px-4 py-5 text-center">
            <Avatar name={user.name} seed={user.id} size="lg" />
            <p className="mt-3 text-base text-ink">Hi, {user.name.split(" ")[0]}!</p>
            <p className="text-sm text-muted">{user.email}</p>
            <button
              role="menuitem"
              type="button"
              disabled={signingOut}
              onClick={() => handleSignOut("/login")}
              className="mt-4 rounded-full border border-ink-soft/40 px-5 py-2 text-sm font-medium text-accent hover:bg-accent-soft/50 disabled:opacity-60"
            >
              Switch account
            </button>
          </div>
          <button
            role="menuitem"
            type="button"
            disabled={signingOut}
            onClick={() => handleSignOut("/login")}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-sheet px-4 py-3 text-sm font-medium text-ink hover:bg-sheet/70 disabled:opacity-60"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11" />
            </svg>
            {signingOut ? "Signing out..." : "Sign out"}
          </button>
        </div>
      )}
    </div>
  );
}
