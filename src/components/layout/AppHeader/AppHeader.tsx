import Link from "next/link";
import type { ReactNode } from "react";
import type { User } from "@/types";
import { Logo } from "../Logo";
import { UserMenu } from "../UserMenu";

export function AppHeader({ user, children }: { user: User; children?: ReactNode }) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-sheet/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4">
        <Link href="/" aria-label="All documents" className="rounded">
          <Logo />
        </Link>
        <div className="min-w-0 flex-1">{children}</div>
        <UserMenu user={user} />
      </div>
    </header>
  );
}
