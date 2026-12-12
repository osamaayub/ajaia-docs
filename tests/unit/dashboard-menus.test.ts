import { describe, expect, it, vi } from "vitest";
import { buildDashboardMenus, type DashboardMenuContext } from "@/components/dashboard/DashboardMenu/menus";
import type { MenuItem } from "@/components/editor/MenuBar/menus";

const actions = new Proxy({}, { get: () => vi.fn() }) as DashboardMenuContext["actions"];
const items = (ctx: Omit<DashboardMenuContext, "actions">) =>
  buildDashboardMenus({ ...ctx, actions })
    .flatMap((m) => m.items)
    .filter((i): i is MenuItem => i !== "separator");
const byId = (list: MenuItem[], id: string) => list.find((i) => i.id === id);

describe("dashboard menus", () => {
  it("has File, View and Help menus", () => {
    expect(buildDashboardMenus({ view: "grid", sort: "modified", actions }).map((m) => m.label)).toEqual([
      "File", "View", "Help",
    ]);
  });

  it("marks the active view and sort options as checked", () => {
    const list = items({ view: "list", sort: "title" });
    expect(byId(list, "view-list")?.checked).toBe(true);
    expect(byId(list, "view-grid")?.checked).toBe(false);
    expect(byId(list, "sort-title")?.checked).toBe(true);
    expect(byId(list, "sort-modified")?.checked).toBe(false);
  });
});
