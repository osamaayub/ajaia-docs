import { describe, expect, it, vi } from "vitest";
import { buildMenus, type MenuContext, type MenuEntry, type MenuItem } from "@/components/editor/MenuBar/menus";

const actions = new Proxy({}, { get: () => vi.fn() }) as MenuContext["actions"];
const flatten = (entries: MenuEntry[]): MenuItem[] =>
  entries.flatMap((i) => (i === "separator" ? [] : [i, ...flatten(i.submenu ?? [])]));
const items = (ctx: Omit<MenuContext, "actions">) => flatten(buildMenus({ ...ctx, actions }).flatMap((m) => m.items));
const byId = (list: MenuItem[], id: string) => list.find((i) => i.id === id);

describe("document menus", () => {
  it("has File, Edit, View, Insert, Format, Tools, Extensions and Help menus", () => {
    expect(buildMenus({ canEdit: true, isOwner: true, actions }).map((m) => m.label)).toEqual([
      "File", "Edit", "View", "Insert", "Format", "Tools", "Extensions", "Help",
    ]);
  });

  it("offers File > New with a blank document and templates, like a word processor", () => {
    const list = items({ canEdit: true, isOwner: true });
    expect(byId(list, "new")?.submenu).toBeDefined();
    for (const id of ["new-document", "new-meeting-notes", "template-gallery", "open", "copy", "details"]) expect(byId(list, id)).toBeDefined();
  });

  it("lets a viewer start a new document or take a copy", () => {
    const viewer = items({ canEdit: false, isOwner: false });
    for (const id of ["new-document", "open", "copy", "details"]) expect(byId(viewer, id)?.disabled).toBeFalsy();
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
