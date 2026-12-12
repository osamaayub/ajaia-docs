import type { Extensions } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import TextAlign from "@tiptap/extension-text-align";
import Highlight from "@tiptap/extension-highlight";
import { Color, FontFamily, FontSize, TextStyle } from "@tiptap/extension-text-style";
import Image from "@tiptap/extension-image";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import { TableKit } from "@tiptap/extension-table";
import Collaboration from "@tiptap/extension-collaboration";
import CollaborationCaret from "@tiptap/extension-collaboration-caret";
import type { SyncProvider } from "@/lib/sync";
import { CommentHighlights } from "./comments";
import { Deletion, Insertion, SuggestionMode } from "./suggestions";

export interface CollabOptions {
  provider: SyncProvider;
  user: { name: string; color: string };
}

/** Editor features in one place, so the editor, the sanitizer and the tests agree on what a document can hold. */
export function createExtensions(canEdit: boolean, collab?: CollabOptions): Extensions {
  return [
    StarterKit.configure({
      heading: { levels: [1, 2, 3] },
      // http, https and mailto are built into linkify; registering them again only logs "already initialized" warnings.
      link: { openOnClick: !canEdit, autolink: true, defaultProtocol: "https" },
      // Co-editing brings its own undo, which only takes back your own changes.
      ...(collab ? { undoRedo: false as const } : {}),
      ...(canEdit ? {} : { trailingNode: false as const }),
    }),
    TextAlign.configure({ types: ["heading", "paragraph"] }),
    Highlight,
    // Font, size and colour from the toolbar, kept as a style on a <span>.
    TextStyle,
    FontFamily,
    FontSize,
    Color,
    TaskList,
    TaskItem.configure({ nested: true }),
    // Only pictures uploaded to this app, so pasted web pages cannot bring in outside images.
    Image.extend({ parseHTML: () => [{ tag: 'img[src^="/api/images/"]' }] }),
    TableKit.configure({ table: { resizable: false } }),
    Insertion,
    Deletion,
    SuggestionMode,
    CommentHighlights,
    Placeholder.configure({ placeholder: canEdit ? "Type here, or use Insert > Content from a file" : "This document is empty." }),
    ...(collab
      ? [
          Collaboration.configure({ document: collab.provider.doc }),
          CollaborationCaret.configure({
            provider: collab.provider,
            user: collab.user,
            // A name tag on each person's cursor. Hidden from screen readers, which would read it as text.
            render: (user: { name: string; color: string }) => {
              const caret = document.createElement("span");
              caret.className = "collaboration-carets__caret";
              caret.setAttribute("aria-hidden", "true");
              caret.style.borderColor = user.color;
              const label = document.createElement("span");
              label.className = "collaboration-carets__label";
              label.style.backgroundColor = user.color;
              label.textContent = user.name;
              caret.append(label);
              return caret;
            },
          }),
        ]
      : []),
  ];
}
