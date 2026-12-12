// Builds the File / View / Help menus for the dashboard, Google Docs style.
// Pure function, so menu rules can be unit tested without a browser.

import type { Menu, MenuItem } from "@/components/editor/MenuBar/menus";
import type { DocSort, DocView } from "../DashboardToolbar";

export interface DashboardMenuContext {
  view: DocView;
  sort: DocSort;
  actions: {
    newDocument: () => void;
    importFile: () => void;
    setView: (view: DocView) => void;
    setSort: (sort: DocSort) => void;
    shortcuts: () => void;
  };
}

export function buildDashboardMenus({ view, sort, actions: a }: DashboardMenuContext): Menu[] {
  const viewItem = (v: DocView, label: string): MenuItem => ({
    id: `view-${v}`,
    label,
    checked: view === v,
    onSelect: () => a.setView(v),
  });
  const sortItem = (s: DocSort, label: string): MenuItem => ({
    id: `sort-${s}`,
    label,
    checked: sort === s,
    onSelect: () => a.setSort(s),
  });

  return [
    {
      id: "file",
      label: "File",
      items: [
        { id: "new", label: "New document", onSelect: a.newDocument },
        { id: "import", label: "Import file as new document", onSelect: a.importFile },
      ],
    },
    {
      id: "view",
      label: "View",
      items: [
        viewItem("grid", "Grid view"),
        viewItem("list", "List view"),
        "separator",
        sortItem("modified", "Last modified"),
        sortItem("title", "Title A to Z"),
      ],
    },
    {
      id: "help",
      label: "Help",
      items: [{ id: "shortcuts", label: "Keyboard shortcuts", shortcut: "Ctrl+/", onSelect: a.shortcuts }],
    },
  ];
}
