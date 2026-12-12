import type { Editor } from "@tiptap/react";
import type { IconName } from "@/components/ui";

/** Actions the toolbar needs from the page (dialogs, printing). */
export interface ToolbarUi {
  openLink: () => void;
  print: () => void;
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

/** Toolbar buttons grouped by divider. The text style menu and zoom sit after the first group. */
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
    { id: "strike", label: "Strikethrough (Ctrl+Shift+S)", icon: "strike", run: (e) => chain(e).toggleStrike().run(), isActive: (e) => e.isActive("strike") },
    { id: "highlight", label: "Highlight (Ctrl+Shift+H)", icon: "highlight", run: (e) => chain(e).toggleHighlight().run(), isActive: (e) => e.isActive("highlight") },
  ],
  [{ id: "link", label: "Insert link (Ctrl+K)", icon: "link", run: (_e, ui) => ui.openLink(), isActive: (e) => e.isActive("link") }],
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
    { id: "blockquote", label: "Quote", icon: "quote", run: (e) => chain(e).toggleBlockquote().run(), isActive: (e) => e.isActive("blockquote") },
  ],
  [{ id: "clear", label: "Clear formatting (Ctrl+\\)", icon: "clearFormat", run: (e) => chain(e).unsetAllMarks().clearNodes().run() }],
];

export const ZOOM_LEVELS = [50, 75, 90, 100, 125, 150, 200] as const;
