import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import TextAlign from "@tiptap/extension-text-align";
import Highlight from "@tiptap/extension-highlight";
import { TaskItem, TaskList } from "@tiptap/extension-list";

/** Editor features in one place, so the editor, the sanitizer and the tests agree on what a document can hold. */
export function createExtensions(canEdit: boolean) {
  return [
    StarterKit.configure({
      heading: { levels: [1, 2, 3] },
      link: { openOnClick: !canEdit, autolink: true, defaultProtocol: "https", protocols: ["http", "https", "mailto"] },
    }),
    TextAlign.configure({ types: ["heading", "paragraph"] }),
    Highlight,
    TaskList,
    TaskItem.configure({ nested: true }),
    Placeholder.configure({ placeholder: canEdit ? "Type here, or use Insert > Content from a file" : "This document is empty." }),
  ];
}
