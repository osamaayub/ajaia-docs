import { FEATURED_TEMPLATES, type DocTemplate } from "@/config/templates";
import type { GlyphName } from "@/components/ui/Glyph";

// Builds the File / Edit / Insert / Format / Help menus from what the user may do.
// Pure function, so menu rules can be unit tested without a browser.

export interface MenuItem {
  id: string;
  label: string;
  /** Shown in the icon column at the left, as in a word processor's menus. */
  icon?: GlyphName;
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

export type EditorMode = "editing" | "suggesting" | "viewing";

export interface MenuContext {
  canEdit: boolean;
  isOwner: boolean;
  canComment?: boolean;
  mode?: EditorMode;
  actions: {
    newDocument: () => void;
    newFromTemplate: (template: DocTemplate) => void;
    templateGallery: () => void;
    openDocument: () => void;
    makeCopy: () => void;
    details: () => void;
    importAsNew: () => void;
    insertFile: () => void;
    rename: () => void;
    share: () => void;
    exportMarkdown: () => void;
    exportHtml: () => void;
    exportPdf: () => void;
    exportDocx: () => void;
    comment: () => void;
    showReview: () => void;
    versionHistory: () => void;
    setMode: (mode: EditorMode) => void;
    insertImage: () => void;
    insertTable: () => void;
    deleteDocument: () => void;
    undo: () => void;
    redo: () => void;
    selectAll: () => void;
    horizontalRule: () => void;
    bold: () => void;
    italic: () => void;
    underline: () => void;
    strike: () => void;
    quote: () => void;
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

export function buildMenus(context: MenuContext): Menu[] {
  const { canEdit, isOwner, actions: a, outlineVisible = false, zoom = 100, canComment = context.canEdit, mode = "editing" } = context;
  // Formatting and inserting need Editing mode: suggestions track text only.
  const ro = !canEdit || mode !== "editing";
  const noUndo = !canEdit || mode === "viewing";
  const noop = () => {};
  const file: MenuEntry[] = [
    {
      id: "new",
      icon: "description",
      label: "New",
      onSelect: noop,
      submenu: [
        { id: "new-document", icon: "description", label: "Document", onSelect: a.newDocument },
        "separator",
        ...FEATURED_TEMPLATES.map((t) => ({ id: `new-${t.id}`, icon: "description" as const, label: `From template: ${t.name}`, onSelect: () => a.newFromTemplate(t) })),
        "separator",
        { id: "template-gallery", icon: "dashboard", label: "From template gallery", onSelect: a.templateGallery },
      ],
    },
    { id: "open", icon: "folder", label: "Open", shortcut: "Ctrl+O", onSelect: a.openDocument },
    { id: "copy", icon: "contentCopy", label: "Make a copy", onSelect: a.makeCopy },
    { id: "import", icon: "upload", label: "Import file as new document", onSelect: a.importAsNew },
    "separator",
    { id: "share", icon: "personAdd", label: "Share", onSelect: a.share },
    {
      id: "download",
      icon: "download",
      label: "Download",
      onSelect: noop,
      submenu: [
        { id: "export-pdf", label: "PDF (.pdf)", onSelect: a.exportPdf },
        { id: "export-docx", label: "Microsoft Word (.docx)", onSelect: a.exportDocx },
        { id: "export-md", label: "Markdown (.md)", onSelect: a.exportMarkdown },
        { id: "export-html", label: "Web page (.html)", onSelect: a.exportHtml },
      ],
    },
    "separator",
    { id: "history", icon: "history", label: "Version history", shortcut: "Ctrl+Alt+Shift+H", disabled: !canEdit, onSelect: a.versionHistory },
    { id: "rename", icon: "edit", label: "Rename", disabled: !canEdit, onSelect: a.rename },
  ];
  if (isOwner) file.push({ id: "delete", icon: "delete", label: "Move to trash", onSelect: a.deleteDocument });
  file.push(
    "separator",
    { id: "details", icon: "info", label: "Details", onSelect: a.details },
    { id: "print", icon: "print", label: "Print", shortcut: "Ctrl+P", onSelect: a.print },
  );

  return [
    { id: "file", label: "File", items: file },
    {
      id: "edit",
      label: "Edit",
      items: [
        { id: "undo", icon: "undo", label: "Undo", shortcut: "Ctrl+Z", disabled: noUndo, onSelect: a.undo },
        { id: "redo", icon: "redo", label: "Redo", shortcut: "Ctrl+Shift+Z", disabled: noUndo, onSelect: a.redo },
        "separator",
        { id: "select-all", icon: "selectAll", label: "Select all", shortcut: "Ctrl+A", onSelect: a.selectAll },
      ],
    },
    {
      id: "view",
      label: "View",
      items: [
        { id: "outline", icon: "toc", label: outlineVisible ? "Hide document tabs" : "Show document tabs", shortcut: "Ctrl+Alt+H", checked: outlineVisible, onSelect: a.toggleOutline },
        { id: "review", icon: "commentList", label: "Comments and suggestions", onSelect: a.showReview },
        "separator",
        { id: "mode-editing", icon: "edit", label: "Editing mode", checked: canEdit && mode === "editing", disabled: !canEdit, onSelect: () => a.setMode("editing") },
        { id: "mode-suggesting", icon: "rateReview", label: "Suggesting mode", checked: canEdit && mode === "suggesting", disabled: !canEdit, onSelect: () => a.setMode("suggesting") },
        { id: "mode-viewing", icon: "visibility", label: "Viewing mode", checked: !canEdit || mode === "viewing", onSelect: () => a.setMode("viewing") },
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
        { id: "comment", icon: "addComment", label: "Comment", shortcut: "Ctrl+Alt+M", disabled: !canComment, onSelect: a.comment },
        { id: "image", icon: "image", label: "Image from your computer", disabled: ro, onSelect: a.insertImage },
        { id: "table", icon: "tableChart", label: "Table", disabled: ro, onSelect: a.insertTable },
        { id: "link", icon: "link", label: "Link", shortcut: "Ctrl+K", disabled: ro, onSelect: a.link },
        { id: "checklist", icon: "checklist", label: "Checklist", shortcut: "Ctrl+Shift+9", disabled: ro, onSelect: a.checklist },
        { id: "insert-file", icon: "upload", label: "Content from a file (.txt, .md, .docx)", disabled: ro, onSelect: a.insertFile },
        { id: "hr", icon: "horizontalRule", label: "Horizontal line", disabled: ro, onSelect: a.horizontalRule },
      ],
    },
    {
      id: "format",
      label: "Format",
      items: [
        { id: "bold", icon: "formatBold", label: "Bold", shortcut: "Ctrl+B", disabled: ro, onSelect: a.bold },
        { id: "italic", icon: "formatItalic", label: "Italic", shortcut: "Ctrl+I", disabled: ro, onSelect: a.italic },
        { id: "underline", icon: "formatUnderlined", label: "Underline", shortcut: "Ctrl+U", disabled: ro, onSelect: a.underline },
        { id: "strike", icon: "strikethrough", label: "Strikethrough", shortcut: "Ctrl+Shift+S", disabled: ro, onSelect: a.strike },
        { id: "highlight", icon: "highlighter", label: "Highlight", shortcut: "Ctrl+Shift+H", disabled: ro, onSelect: a.highlight },
        "separator",
        { id: "align-left", icon: "alignLeft", label: "Align left", shortcut: "Ctrl+Shift+L", disabled: ro, onSelect: () => a.align("left") },
        { id: "align-center", icon: "alignCenter", label: "Align center", shortcut: "Ctrl+Shift+E", disabled: ro, onSelect: () => a.align("center") },
        { id: "align-right", icon: "alignRight", label: "Align right", shortcut: "Ctrl+Shift+R", disabled: ro, onSelect: () => a.align("right") },
        { id: "align-justify", icon: "alignJustify", label: "Justify", shortcut: "Ctrl+Shift+J", disabled: ro, onSelect: () => a.align("justify") },
        "separator",
        { id: "paragraph", icon: "title", label: "Normal text", shortcut: "Ctrl+Alt+0", disabled: ro, onSelect: a.paragraph },
        { id: "h1", label: "Heading 1", shortcut: "Ctrl+Alt+1", disabled: ro, onSelect: () => a.heading(1) },
        { id: "h2", label: "Heading 2", shortcut: "Ctrl+Alt+2", disabled: ro, onSelect: () => a.heading(2) },
        { id: "h3", label: "Heading 3", shortcut: "Ctrl+Alt+3", disabled: ro, onSelect: () => a.heading(3) },
        "separator",
        { id: "bullets", icon: "bulletList", label: "Bulleted list", shortcut: "Ctrl+Shift+8", disabled: ro, onSelect: a.bulletList },
        { id: "numbers", icon: "numberedList", label: "Numbered list", shortcut: "Ctrl+Shift+7", disabled: ro, onSelect: a.orderedList },
        { id: "quote", icon: "formatQuote", label: "Quote", disabled: ro, onSelect: a.quote },
        "separator",
        { id: "clear", icon: "formatClear", label: "Clear formatting", shortcut: "Ctrl+\\", disabled: ro, onSelect: a.clearFormatting },
      ],
    },
    {
      id: "tools",
      label: "Tools",
      items: [
        { id: "tools-spelling", icon: "spellcheck", label: "Spelling and grammar", disabled: true, onSelect: () => {} },
        { id: "tools-wordcount", icon: "info", label: "Word count", onSelect: a.details },
      ],
    },
    {
      id: "extensions",
      label: "Extensions",
      items: [{ id: "extensions-addons", icon: "extension", label: "Add-ons", disabled: true, onSelect: () => {} }],
    },
    {
      id: "help",
      label: "Help",
      items: [{ id: "shortcuts", icon: "keyboard", label: "Keyboard shortcuts", shortcut: "Ctrl+/", onSelect: a.shortcuts }],
    },
  ];
}
