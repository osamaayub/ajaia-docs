import Link from "next/link";
import type { User } from "@/types";
import { APP_NAME } from "@/config";

export function AppHeader({ user }: { user: User }) {
  return (
    <header className="sticky top-0 z-20 border-b border-gray-200 bg-white">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-semibold text-gray-900">
          <span className="grid h-7 w-7 place-items-center rounded bg-blue-600 text-sm text-white">A</span>
          {APP_NAME}
        </Link>
        <div className="flex items-center gap-3 text-sm">
          <span className="text-gray-600">
            Signed in as <strong className="text-gray-900">{user.name}</strong>
          </span>
          <Link href="/login" className="rounded-md border border-gray-300 px-3 py-1.5 hover:bg-gray-50">
            Switch user
          </Link>
        </div>
      </div>
    </header>
  );
}
