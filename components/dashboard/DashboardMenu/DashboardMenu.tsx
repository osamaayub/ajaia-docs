"use client";

import { MenuBar } from "@/components/editor/MenuBar";
import type { Menu } from "@/components/editor/MenuBar/menus";

/** Google Docs-style dropdown bar shown under the dashboard header. */
export function DashboardMenu({ menus }: { menus: Menu[] }) {
  return (
    <div className="border-b border-line bg-sheet">
      <div className="mx-auto max-w-[1100px] px-2 sm:px-4">
        <MenuBar menus={menus} />
      </div>
    </div>
  );
}
