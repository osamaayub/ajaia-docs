"use client";

import { useEditorState, type Editor } from "@tiptap/react";
import { getOutline } from "@/lib/outline";
import { Icon } from "@/components/ui";

/** Left-hand "Document tabs" panel, styled after Google Docs. A document has a single tab, which
 * jumps to the start of the document; the headings under it jump to their place. */
export function DocumentOutline({ editor, onClose }: { editor: Editor; onClose: () => void }) {
  const { items, cursor } = useEditorState({
    editor,
    selector: ({ editor: e }) => ({ items: getOutline(e.getJSON()), cursor: e.state.selection.from }),
  });
  // The heading the cursor is currently in or just past, like Google Docs' bolded outline entry.
  const activePos = [...items].reverse().find((item) => item.pos <= cursor)?.pos;

  function jump(pos: number) {
    editor.chain().focus().setTextSelection(pos).scrollIntoView().run();
    const { node } = editor.view.domAtPos(pos);
    (node instanceof HTMLElement ? node : node.parentElement)?.scrollIntoView({ block: "center", behavior: "smooth" });
  }

  function toStart() {
    editor.chain().focus("start").run();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <nav aria-label="Document tabs" className="w-56">
      <div className="mb-1 flex items-center gap-1">
        <button type="button" onClick={onClose} aria-label="Hide document tabs" title="Hide document tabs" className="icon-btn h-8 w-8">
          <Icon name="arrowLeft" size={16} />
        </button>
        <h2 className="text-sm font-medium text-ink">Document tabs</h2>
      </div>
      <button
        type="button"
        onClick={toStart}
        title="Go to the start of the document"
        className="flex w-full items-center gap-2 rounded bg-accent-soft px-2 py-1.5 text-left text-sm text-ink hover:bg-highlight"
      >
        <Icon name="file" size={16} />
        <span className="truncate">Tab 1</span>
      </button>
      <div className="mt-2 pl-2">
        {items.length === 0 ? (
          <p className="text-xs leading-relaxed text-muted">Headings that you add to the document will appear here.</p>
        ) : (
          <ul className="space-y-0.5">
            {items.map((item, i) => (
              <li key={`${item.pos}-${i}`}>
                <button
                  type="button"
                  onClick={() => jump(item.pos)}
                  style={{ paddingLeft: `${(item.level - 1) * 12 + 8}px` }}
                  aria-current={item.pos === activePos ? "true" : undefined}
                  className={`block w-full truncate rounded py-1 pr-2 text-left text-sm hover:bg-black/5 ${
                    item.pos === activePos ? "bg-accent-soft font-medium text-ink" : item.level === 1 ? "text-ink" : "text-ink-soft"
                  }`}
                >
                  {item.text}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </nav>
  );
}
