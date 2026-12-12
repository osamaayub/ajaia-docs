import Link from "next/link";
import type { ReactNode } from "react";
import { LogoMark } from "@/components/layout";

interface Props {
  title: ReactNode;
  badges?: ReactNode;
  menu: ReactNode;
  actions: ReactNode;
}

/** Document header: product mark, title with status on the first line, menu bar on the second. */
export function EditorHeader({ title, badges, menu, actions }: Props) {
  return (
    <header className="sticky top-0 z-30 bg-desk print:hidden">
      <div className="flex items-center gap-2 px-2 pt-2 sm:gap-3 sm:px-4">
        <Link href="/" aria-label="All documents" className="shrink-0 self-start rounded p-1 hover:bg-black/5 sm:self-center">
          <LogoMark size={32} />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-2">
            {title}
            {badges}
          </div>
          {/* Same two rows on every screen, so the toolbar below always starts at the same height. */}
          <div className="-ml-0.5">{menu}</div>
        </div>
        <div className="flex shrink-0 items-center gap-0.5 self-start sm:gap-2 sm:self-center">{actions}</div>
      </div>
    </header>
  );
}
