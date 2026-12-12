"use client";

import { useEditorState, type Editor } from "@tiptap/react";

type Chain = ReturnType<Editor["chain"]>;
const ACTIONS: [string, (c: Chain) => Chain][] = [
  ["Add row below", (c) => c.addRowAfter()],
  ["Add column right", (c) => c.addColumnAfter()],
  ["Delete row", (c) => c.deleteRow()],
  ["Delete column", (c) => c.deleteColumn()],
  ["Merge or split cells", (c) => c.mergeOrSplit()],
  ["Delete table", (c) => c.deleteTable()],
];

/** Row and column commands, shown while the cursor is in a table. */
export function TableControls({ editor }: { editor: Editor }) {
  const inTable = useEditorState({ editor, selector: ({ editor: e }) => e.isActive("table") });
  if (!inTable) return null;
  return (
    <div role="toolbar" aria-label="Table" className="mt-1 flex flex-wrap items-center gap-1 rounded-lg bg-toolbar px-2 py-1">
      {ACTIONS.map(([label, run]) => (
        <button
          key={label}
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => run(editor.chain().focus()).run()}
          className="rounded px-2 py-1 text-xs text-ink-soft hover:bg-black/5"
        >
          {label}
        </button>
      ))}
    </div>
  );
}
