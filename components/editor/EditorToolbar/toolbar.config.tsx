import type { Editor } from "@tiptap/react";
import type { IconName } from "@/components/ui";

export interface ToolbarItem {
  id: string;
  label: string;
  icon: IconName;
  run: (editor: Editor) => void;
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

/** Paragraph style menu, like "Normal text / Heading 1" in a word processor. */
export const BLOCK_TYPES: BlockType[] = [
  { id: "paragraph", label: "Normal text", className: "text-sm", apply: (e) => chain(e).setParagraph().run(), isActive: (e) => e.isActive("paragraph") },
  ...([1, 2, 3] as const).map((level) => ({
    id: `h${level}`,
    label: `Heading ${level}`,
    className: ["", "text-xl font-bold", "text-lg font-semibold", "text-base font-semibold"][level],
    apply: (e: Editor) => chain(e).toggleHeading({ level }).run(),
    isActive: (e: Editor) => e.isActive("heading", { level }),
  })),
];

/** Toolbar buttons grouped by divider. Add a button by adding an entry here. */
export const TOOLBAR_GROUPS: ToolbarItem[][] = [
  [
    { id: "undo", label: "Undo (Ctrl+Z)", icon: "undo", run: (e) => chain(e).undo().run(), isDisabled: (e) => !e.can().undo() },
    { id: "redo", label: "Redo (Ctrl+Shift+Z)", icon: "redo", run: (e) => chain(e).redo().run(), isDisabled: (e) => !e.can().redo() },
  ],
  [
    { id: "bold", label: "Bold (Ctrl+B)", icon: "bold", run: (e) => chain(e).toggleBold().run(), isActive: (e) => e.isActive("bold") },
    { id: "italic", label: "Italic (Ctrl+I)", icon: "italic", run: (e) => chain(e).toggleItalic().run(), isActive: (e) => e.isActive("italic") },
    { id: "underline", label: "Underline (Ctrl+U)", icon: "underline", run: (e) => chain(e).toggleUnderline().run(), isActive: (e) => e.isActive("underline") },
    { id: "strike", label: "Strikethrough (Ctrl+Shift+S)", icon: "strike", run: (e) => chain(e).toggleStrike().run(), isActive: (e) => e.isActive("strike") },
  ],
  [
    { id: "bulletList", label: "Bulleted list (Ctrl+Shift+8)", icon: "bulletList", run: (e) => chain(e).toggleBulletList().run(), isActive: (e) => e.isActive("bulletList") },
    { id: "orderedList", label: "Numbered list (Ctrl+Shift+7)", icon: "orderedList", run: (e) => chain(e).toggleOrderedList().run(), isActive: (e) => e.isActive("orderedList") },
    { id: "blockquote", label: "Quote", icon: "quote", run: (e) => chain(e).toggleBlockquote().run(), isActive: (e) => e.isActive("blockquote") },
  ],
];
