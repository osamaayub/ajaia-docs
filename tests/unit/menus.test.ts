import { describe, expect, it, vi } from "vitest";
import { buildMenus, type MenuContext, type MenuItem } from "@/components/editor/MenuBar/menus";

const actions = new Proxy({}, { get: () => vi.fn() }) as MenuContext["actions"];
const items = (ctx: Omit<MenuContext, "actions">) =>
  buildMenus({ ...ctx, actions })
    .flatMap((m) => m.items)
    .filter((i): i is MenuItem => i !== "separator");
const byId = (list: MenuItem[], id: string) => list.find((i) => i.id === id);

describe("document menus", () => {
  it("has File, Edit, View, Insert, Format, Tools, Extensions and Help menus", () => {
    expect(buildMenus({ canEdit: true, isOwner: true, actions }).map((m) => m.label)).toEqual([
      "File", "Edit", "View", "Insert", "Format", "Tools", "Extensions", "Help",
    ]);
  });

  it("only offers delete to the owner", () => {
    expect(byId(items({ canEdit: true, isOwner: true }), "delete")).toBeDefined();
    expect(byId(items({ canEdit: true, isOwner: false }), "delete")).toBeUndefined();
  });

  it("disables editing commands for viewers but keeps export and share", () => {
    const viewer = items({ canEdit: false, isOwner: false });
    for (const id of ["bold", "h1", "bullets", "insert-file", "rename", "undo", "link", "checklist", "align-center", "highlight"]) {
      expect(byId(viewer, id)?.disabled).toBe(true);
    }
    for (const id of ["export-md", "export-html", "share", "shortcuts", "print", "outline", "zoom-100"]) {
      expect(byId(viewer, id)?.disabled).toBeFalsy();
    }
  });
});
