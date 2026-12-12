import { DOC_TEMPLATES, type DocTemplate } from "@/config/templates";

// Builds the File / Edit / Insert / Format / Help menus from what the user may do.
// Pure function, so menu rules can be unit tested without a browser.

export interface MenuItem {
  id: string;
  label: string;
  shortcut?: string;
  disabled?: boolean;
  checked?: boolean;
  onSelect: () => void;
  /** Nested items, shown in a fly-out to the right. */
  submenu?: MenuEntry[];
}
export type MenuEntry = MenuItem | "separator";
export interface Menu {
  id: string;
  label: string;
  items: MenuEntry[];
}

export interface MenuContext {
  canEdit: boolean;
  isOwner: boolean;
  actions: {
    newDocument: () => void;
    newFromTemplate: (template: DocTemplate) => void;
    openDocument: () => void;
    makeCopy: () => void;
    details: () => void;
    importAsNew: () => void;
    insertFile: () => void;
    rename: () => void;
    share: () => void;
    exportMarkdown: () => void;
    exportHtml: () => void;
    deleteDocument: () => void;
    undo: () => void;
    redo: () => void;
    selectAll: () => void;
    horizontalRule: () => void;
    bold: () => void;
    italic: () => void;
    underline: () => void;
    strike: () => void;
    paragraph: () => void;
    heading: (level: 1 | 2 | 3) => void;
    bulletList: () => void;
    orderedList: () => void;
    clearFormatting: () => void;
    shortcuts: () => void;
    link: () => void;
    checklist: () => void;
    highlight: () => void;
    align: (value: "left" | "center" | "right" | "justify") => void;
    toggleOutline: () => void;
    zoom: (value: number) => void;
    print: () => void;
  };
  outlineVisible?: boolean;
  zoom?: number;
}

export function buildMenus({ canEdit, isOwner, actions: a, outlineVisible = false, zoom = 100 }: MenuContext): Menu[] {
  const ro = !canEdit;
  const noop = () => {};
  const file: MenuEntry[] = [
    {
      id: "new",
      label: "New",
      onSelect: noop,
      submenu: [
        { id: "new-document", label: "Document", onSelect: a.newDocument },
        "separator",
        ...DOC_TEMPLATES.map((t) => ({ id: `new-${t.id}`, label: `From template: ${t.name}`, onSelect: () => a.newFromTemplate(t) })),
      ],
    },
    { id: "open", label: "Open", shortcut: "Ctrl+O", onSelect: a.openDocument },
    { id: "copy", label: "Make a copy", onSelect: a.makeCopy },
    { id: "import", label: "Import file as new document", onSelect: a.importAsNew },
    "separator",
    { id: "share", label: "Share", onSelect: a.share },
    {
      id: "download",
      label: "Download",
      onSelect: noop,
      submenu: [
        { id: "export-md", label: "Markdown (.md)", onSelect: a.exportMarkdown },
        { id: "export-html", label: "Web page (.html)", onSelect: a.exportHtml },
        { id: "export-pdf", label: "PDF (through the print dialog)", onSelect: a.print },
      ],
    },
    "separator",
    { id: "rename", label: "Rename", disabled: ro, onSelect: a.rename },
  ];
  if (isOwner) file.push({ id: "delete", label: "Move to trash", onSelect: a.deleteDocument });
  file.push(
    "separator",
    { id: "details", label: "Details", onSelect: a.details },
    { id: "print", label: "Print", shortcut: "Ctrl+P", onSelect: a.print },
  );

  return [
    { id: "file", label: "File", items: file },
    {
      id: "edit",
      label: "Edit",
      items: [
        { id: "undo", label: "Undo", shortcut: "Ctrl+Z", disabled: ro, onSelect: a.undo },
        { id: "redo", label: "Redo", shortcut: "Ctrl+Shift+Z", disabled: ro, onSelect: a.redo },
        "separator",
        { id: "select-all", label: "Select all", shortcut: "Ctrl+A", onSelect: a.selectAll },
      ],
    },
    {
      id: "view",
      label: "View",
      items: [
        { id: "outline", label: outlineVisible ? "Hide document tabs" : "Show document tabs", shortcut: "Ctrl+Alt+H", checked: outlineVisible, onSelect: a.toggleOutline },
        "separator",
        { id: "zoom-100", label: "Zoom 100%", checked: zoom === 100, onSelect: () => a.zoom(100) },
        { id: "zoom-125", label: "Zoom 125%", checked: zoom === 125, onSelect: () => a.zoom(125) },
        { id: "zoom-150", label: "Zoom 150%", checked: zoom === 150, onSelect: () => a.zoom(150) },
      ],
    },
    {
      id: "insert",
      label: "Insert",
      items: [
        { id: "link", label: "Link", shortcut: "Ctrl+K", disabled: ro, onSelect: a.link },
        { id: "checklist", label: "Checklist", shortcut: "Ctrl+Shift+9", disabled: ro, onSelect: a.checklist },
        { id: "insert-file", label: "Content from a file (.txt, .md, .docx)", disabled: ro, onSelect: a.insertFile },
        { id: "hr", label: "Horizontal line", disabled: ro, onSelect: a.horizontalRule },
      ],
    },
    {
      id: "format",
      label: "Format",
      items: [
        { id: "bold", label: "Bold", shortcut: "Ctrl+B", disabled: ro, onSelect: a.bold },
        { id: "italic", label: "Italic", shortcut: "Ctrl+I", disabled: ro, onSelect: a.italic },
        { id: "underline", label: "Underline", shortcut: "Ctrl+U", disabled: ro, onSelect: a.underline },
        { id: "strike", label: "Strikethrough", shortcut: "Ctrl+Shift+S", disabled: ro, onSelect: a.strike },
        { id: "highlight", label: "Highlight", shortcut: "Ctrl+Shift+H", disabled: ro, onSelect: a.highlight },
        "separator",
        { id: "align-left", label: "Align left", shortcut: "Ctrl+Shift+L", disabled: ro, onSelect: () => a.align("left") },
        { id: "align-center", label: "Align center", shortcut: "Ctrl+Shift+E", disabled: ro, onSelect: () => a.align("center") },
        { id: "align-right", label: "Align right", shortcut: "Ctrl+Shift+R", disabled: ro, onSelect: () => a.align("right") },
        { id: "align-justify", label: "Justify", shortcut: "Ctrl+Shift+J", disabled: ro, onSelect: () => a.align("justify") },
        "separator",
        { id: "paragraph", label: "Normal text", shortcut: "Ctrl+Alt+0", disabled: ro, onSelect: a.paragraph },
        { id: "h1", label: "Heading 1", shortcut: "Ctrl+Alt+1", disabled: ro, onSelect: () => a.heading(1) },
        { id: "h2", label: "Heading 2", shortcut: "Ctrl+Alt+2", disabled: ro, onSelect: () => a.heading(2) },
        { id: "h3", label: "Heading 3", shortcut: "Ctrl+Alt+3", disabled: ro, onSelect: () => a.heading(3) },
        "separator",
        { id: "bullets", label: "Bulleted list", shortcut: "Ctrl+Shift+8", disabled: ro, onSelect: a.bulletList },
        { id: "numbers", label: "Numbered list", shortcut: "Ctrl+Shift+7", disabled: ro, onSelect: a.orderedList },
        "separator",
        { id: "clear", label: "Clear formatting", shortcut: "Ctrl+\\", disabled: ro, onSelect: a.clearFormatting },
      ],
    },
    {
      id: "tools",
      label: "Tools",
      items: [
        { id: "tools-spelling", label: "Spelling and grammar", disabled: true, onSelect: () => {} },
        { id: "tools-wordcount", label: "Word count", onSelect: a.details },
      ],
    },
    {
      id: "extensions",
      label: "Extensions",
      items: [{ id: "extensions-addons", label: "Add-ons", disabled: true, onSelect: () => {} }],
    },
    {
      id: "help",
      label: "Help",
      items: [{ id: "shortcuts", label: "Keyboard shortcuts", shortcut: "Ctrl+/", onSelect: a.shortcuts }],
    },
  ];
}
