"use client";

import { useEditorState, type Editor } from "@tiptap/react";

export function WordCount({ editor }: { editor: Editor }) {
  const { words, chars } = useEditorState({
    editor,
    selector: ({ editor: e }) => {
      const text = e.state.doc.textBetween(0, e.state.doc.content.size, " ");
      return { words: text.trim() ? text.trim().split(/\s+/).length : 0, chars: text.length };
    },
  });
  return (
    <span className="text-xs text-muted" aria-live="off">
      {words} {words === 1 ? "word" : "words"}, {chars} characters
    </span>
  );
}
