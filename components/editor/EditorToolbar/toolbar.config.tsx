import type { Editor } from "@tiptap/react";
import type { ReactNode } from "react";

export interface ToolbarItem {
  id: string;
  label: string;
  icon: ReactNode;
  run: (editor: Editor) => void;
  isActive?: (editor: Editor) => boolean;
  isDisabled?: (editor: Editor) => boolean;
}

const chain = (e: Editor) => e.chain().focus();

/** Toolbar buttons grouped by divider. Add a button by adding an entry here. */
export const TOOLBAR_GROUPS: ToolbarItem[][] = [
  [
    { id: "undo", label: "Undo (Ctrl+Z)", icon: "↶", run: (e) => chain(e).undo().run(), isDisabled: (e) => !e.can().undo() },
    { id: "redo", label: "Redo (Ctrl+Shift+Z)", icon: "↷", run: (e) => chain(e).redo().run(), isDisabled: (e) => !e.can().redo() },
  ],
  [
    { id: "paragraph", label: "Normal text", icon: "Text", run: (e) => chain(e).setParagraph().run(), isActive: (e) => e.isActive("paragraph") },
    ...([1, 2, 3] as const).map((level) => ({
      id: `h${level}`,
      label: `Heading ${level}`,
      icon: `H${level}`,
      run: (e: Editor) => chain(e).toggleHeading({ level }).run(),
      isActive: (e: Editor) => e.isActive("heading", { level }),
    })),
  ],
  [
    { id: "bold", label: "Bold (Ctrl+B)", icon: <b>B</b>, run: (e) => chain(e).toggleBold().run(), isActive: (e) => e.isActive("bold") },
    { id: "italic", label: "Italic (Ctrl+I)", icon: <i>I</i>, run: (e) => chain(e).toggleItalic().run(), isActive: (e) => e.isActive("italic") },
    { id: "underline", label: "Underline (Ctrl+U)", icon: <u>U</u>, run: (e) => chain(e).toggleUnderline().run(), isActive: (e) => e.isActive("underline") },
    { id: "strike", label: "Strikethrough", icon: <s>S</s>, run: (e) => chain(e).toggleStrike().run(), isActive: (e) => e.isActive("strike") },
  ],
  [
    { id: "bulletList", label: "Bulleted list", icon: "• List", run: (e) => chain(e).toggleBulletList().run(), isActive: (e) => e.isActive("bulletList") },
    { id: "orderedList", label: "Numbered list", icon: "1. List", run: (e) => chain(e).toggleOrderedList().run(), isActive: (e) => e.isActive("orderedList") },
    { id: "blockquote", label: "Quote", icon: "❝", run: (e) => chain(e).toggleBlockquote().run(), isActive: (e) => e.isActive("blockquote") },
  ],
];
