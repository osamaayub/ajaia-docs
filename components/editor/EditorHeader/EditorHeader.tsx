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
      <div className="flex items-center gap-3 px-3 pt-2 sm:px-4">
        <Link href="/" aria-label="All documents" className="shrink-0 rounded p-1 hover:bg-black/5">
          <LogoMark size={32} />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-2">
            {title}
            {badges}
          </div>
          <div className="-ml-0.5 hidden sm:block">{menu}</div>
        </div>
        <div className="flex shrink-0 items-center gap-2">{actions}</div>
      </div>
    </header>
  );
}
