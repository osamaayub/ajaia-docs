import type { Editor } from "@tiptap/react";
import type { IconName } from "@/components/ui";

/** Actions the toolbar needs from the page (dialogs, printing). */
export interface ToolbarUi {
  openLink: () => void;
  print: () => void;
  addComment: () => void;
  insertImage: () => void;
}

export interface ToolbarItem {
  id: string;
  label: string;
  icon: IconName;
  run: (editor: Editor, ui: ToolbarUi) => void;
  isActive?: (editor: Editor) => boolean;
  isDisabled?: (editor: Editor) => boolean;
}

export interface BlockType {
  id: string;
  label: string;
  className: string;
  apply: (editor: Editor) => void;
  isActive: (editor: Editor) => boolean;
}

const chain = (e: Editor) => e.chain().focus();
// Indenting works on list items: the kind of item at the cursor.
const listItem = (e: Editor) => (e.isActive("taskItem") ? "taskItem" : "listItem");

/** The document's own font, used when no font is set. */
export const DEFAULT_FONT = "Arial";
/** Fonts every computer has, so a document looks the same wherever it is opened. */
export const FONTS = [DEFAULT_FONT, "Georgia", "Times New Roman", "Courier New", "Verdana", "Trebuchet MS", "Tahoma"];
export const MAX_FONT_SIZE = 400;
/** Size in points of text with no size set, by paragraph style (matches globals.css). */
export const BLOCK_FONT_SIZES: Record<string, number> = { paragraph: 11, h1: 20, h2: 16, h3: 14 };
/** The text colour grid: greys, bright colours, then deep ones. */
export const TEXT_COLORS = [
  "#000000", "#434343", "#666666", "#999999", "#b7b7b7", "#cccccc", "#d9d9d9", "#efefef", "#f3f3f3", "#ffffff",
  "#980000", "#ff0000", "#ff9900", "#ffff00", "#00ff00", "#00ffff", "#4a86e8", "#0000ff", "#9900ff", "#ff00ff",
  "#e6b8af", "#f4cccc", "#fce5cd", "#fff2cc", "#d9ead3", "#d0e0e3", "#c9daf8", "#cfe2f3", "#d9d2e9", "#ead1dc",
  "#cc4125", "#e06666", "#f6b26b", "#ffd966", "#93c47d", "#76a5af", "#6d9eeb", "#6fa8dc", "#8e7cc3", "#c27ba0",
  "#85200c", "#990000", "#b45f06", "#bf9000", "#38761d", "#134f5c", "#1155cc", "#0b5394", "#351c75", "#741b47",
];
const align = (value: "left" | "center" | "right" | "justify", label: string, icon: IconName, keys: string): ToolbarItem => ({
  id: `align-${value}`,
  label: `${label} (${keys})`,
  icon,
  run: (e) => chain(e).setTextAlign(value).run(),
  isActive: (e) => (value === "left" ? !["center", "right", "justify"].some((v) => e.isActive({ textAlign: v })) : e.isActive({ textAlign: value })),
});

/** Paragraph style menu, like "Normal text / Heading 1" in a word processor. */
export const BLOCK_TYPES: BlockType[] = [
  { id: "paragraph", label: "Normal text", className: "text-sm", apply: (e) => chain(e).setParagraph().run(), isActive: (e) => e.isActive("paragraph") },
  ...([1, 2, 3] as const).map((level) => ({
    id: `h${level}`,
    label: `Heading ${level}`,
    className: ["", "text-2xl", "text-xl", "text-lg text-ink-soft"][level],
    apply: (e: Editor) => chain(e).toggleHeading({ level }).run(),
    isActive: (e: Editor) => e.isActive("heading", { level }),
  })),
];

/** Toolbar buttons grouped by divider, in a word processor's order. Zoom, the text style, font and size
 * controls sit after the first group, and the text colour button just before highlight. */
export const TOOLBAR_GROUPS: ToolbarItem[][] = [
  [
    { id: "undo", label: "Undo (Ctrl+Z)", icon: "undo", run: (e) => chain(e).undo().run(), isDisabled: (e) => !e.can().undo() },
    { id: "redo", label: "Redo (Ctrl+Shift+Z)", icon: "redo", run: (e) => chain(e).redo().run(), isDisabled: (e) => !e.can().redo() },
    { id: "print", label: "Print (Ctrl+P)", icon: "print", run: (_e, ui) => ui.print() },
  ],
  [
    { id: "bold", label: "Bold (Ctrl+B)", icon: "bold", run: (e) => chain(e).toggleBold().run(), isActive: (e) => e.isActive("bold") },
    { id: "italic", label: "Italic (Ctrl+I)", icon: "italic", run: (e) => chain(e).toggleItalic().run(), isActive: (e) => e.isActive("italic") },
    { id: "underline", label: "Underline (Ctrl+U)", icon: "underline", run: (e) => chain(e).toggleUnderline().run(), isActive: (e) => e.isActive("underline") },
    { id: "highlight", label: "Highlight (Ctrl+Shift+H)", icon: "highlight", run: (e) => chain(e).toggleHighlight().run(), isActive: (e) => e.isActive("highlight") },
  ],
  [
    { id: "link", label: "Insert link (Ctrl+K)", icon: "link", run: (_e, ui) => ui.openLink(), isActive: (e) => e.isActive("link") },
    { id: "comment", label: "Add comment (Ctrl+Alt+M)", icon: "commentAdd", run: (_e, ui) => ui.addComment() },
    { id: "image", label: "Insert image", icon: "image", run: (_e, ui) => ui.insertImage() },
    { id: "table", label: "Insert table", icon: "table", run: (e) => chain(e).insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run() },
  ],
  [
    align("left", "Left align", "alignLeft", "Ctrl+Shift+L"),
    align("center", "Center align", "alignCenter", "Ctrl+Shift+E"),
    align("right", "Right align", "alignRight", "Ctrl+Shift+R"),
    align("justify", "Justify", "alignJustify", "Ctrl+Shift+J"),
  ],
  [
    { id: "taskList", label: "Checklist (Ctrl+Shift+9)", icon: "checklist", run: (e) => chain(e).toggleTaskList().run(), isActive: (e) => e.isActive("taskList") },
    { id: "bulletList", label: "Bulleted list (Ctrl+Shift+8)", icon: "bulletList", run: (e) => chain(e).toggleBulletList().run(), isActive: (e) => e.isActive("bulletList") },
    { id: "orderedList", label: "Numbered list (Ctrl+Shift+7)", icon: "orderedList", run: (e) => chain(e).toggleOrderedList().run(), isActive: (e) => e.isActive("orderedList") },
    { id: "outdent", label: "Decrease indent (Shift+Tab)", icon: "outdent", run: (e) => chain(e).liftListItem(listItem(e)).run(), isDisabled: (e) => !e.can().liftListItem(listItem(e)) },
    { id: "indent", label: "Increase indent (Tab)", icon: "indent", run: (e) => chain(e).sinkListItem(listItem(e)).run(), isDisabled: (e) => !e.can().sinkListItem(listItem(e)) },
  ],
  [{ id: "clear", label: "Clear formatting (Ctrl+\\)", icon: "clearFormat", run: (e) => chain(e).unsetAllMarks().clearNodes().run() }],
];

export const ZOOM_LEVELS = [50, 75, 90, 100, 125, 150, 200] as const;
