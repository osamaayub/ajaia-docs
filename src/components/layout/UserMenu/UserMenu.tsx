"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { User } from "@/types";
import { api, endpoints } from "@/lib/api-client";
import { Avatar } from "@/components/ui";

export function UserMenu({ user }: { user: User }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  async function signOut() {
    await api.del(endpoints.session).catch(() => {});
    router.push("/login");
    router.refresh();
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-full py-1 pl-1 pr-3 hover:bg-desk"
      >
        <Avatar name={user.name} seed={user.id} />
        <span className="hidden text-sm font-medium sm:inline">{user.name}</span>
      </button>
      {open && (
        <div role="menu" className="animate-dialog-in absolute right-0 z-40 mt-2 w-60 rounded-lg border border-line bg-sheet p-1.5 shadow-lg">
          <div className="px-2.5 py-2">
            <p className="text-sm font-medium">{user.name}</p>
            <p className="text-xs text-muted">{user.email}</p>
          </div>
          <hr className="my-1 border-line" />
          <button role="menuitem" type="button" onClick={signOut} className="w-full rounded-md px-2.5 py-2 text-left text-sm hover:bg-desk">
            Switch user
          </button>
        </div>
      )}
    </div>
  );
}
