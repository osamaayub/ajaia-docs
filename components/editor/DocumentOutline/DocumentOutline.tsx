"use client";

import { useEditorState, type Editor } from "@tiptap/react";
import { getOutline } from "@/lib/outline";
import { Icon } from "@/components/ui";

/** Left-hand list of headings. Clicking one moves the cursor there and scrolls it into view. */
export function DocumentOutline({ editor, onClose }: { editor: Editor; onClose: () => void }) {
  const items = useEditorState({ editor, selector: ({ editor: e }) => getOutline(e.getJSON()) });

  function jump(pos: number) {
    editor.chain().focus().setTextSelection(pos).scrollIntoView().run();
    const { node } = editor.view.domAtPos(pos);
    (node instanceof HTMLElement ? node : node.parentElement)?.scrollIntoView({ block: "center", behavior: "smooth" });
  }

  return (
    <nav aria-label="Document outline" className="w-56">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-medium text-ink">Outline</h2>
        <button type="button" onClick={onClose} aria-label="Hide outline" title="Hide outline" className="grid h-8 w-8 place-items-center rounded-full text-ink-soft hover:bg-black/5">
          <Icon name="x" size={16} />
        </button>
      </div>
      {items.length === 0 ? (
        <p className="text-xs leading-relaxed text-muted">Headings you add to the document will appear here.</p>
      ) : (
        <ul className="space-y-0.5">
          {items.map((item, i) => (
            <li key={`${item.pos}-${i}`}>
              <button
                type="button"
                onClick={() => jump(item.pos)}
                style={{ paddingLeft: `${(item.level - 1) * 12 + 8}px` }}
                className={`block w-full truncate rounded py-1 pr-2 text-left text-sm hover:bg-black/5 ${item.level === 1 ? "text-ink" : "text-ink-soft"}`}
              >
                {item.text}
              </button>
            </li>
          ))}
        </ul>
      )}
    </nav>
  );
}
