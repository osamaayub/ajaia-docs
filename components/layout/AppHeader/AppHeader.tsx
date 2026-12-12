import Link from "next/link";
import type { ReactNode } from "react";
import type { User } from "@/types";
import { Logo } from "../Logo";
import { UserMenu } from "../UserMenu";

/** Top bar for the home screen: logo, an optional centre slot (search), and the account menu. */
export function AppHeader({ user, children }: { user: User; children?: ReactNode }) {
  return (
    <header className="sticky top-0 z-30 bg-sheet">
      <div className="flex h-16 items-center gap-4 px-4 sm:px-6">
        <Link href="/" aria-label="All documents" className="shrink-0 rounded">
          <Logo />
        </Link>
        <div className="flex min-w-0 flex-1 justify-center">{children}</div>
        <UserMenu user={user} />
      </div>
    </header>
  );
}
