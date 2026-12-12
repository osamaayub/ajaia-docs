import { Extension } from "@tiptap/core";
import type { Node } from "@tiptap/pm/model";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import { findQuote } from "@/lib/comments";

export interface CommentAnchor {
  id: string;
  quote: string;
  position: number;
}

declare module "@tiptap/core" {
  interface Storage {
    commentHighlights: CommentStorage;
  }
}

export interface CommentStorage {
  anchors: CommentAnchor[];
  activeId: string | null;
  onSelect: (id: string) => void;
}

export const commentKey = new PluginKey<DecorationSet>("commentHighlights");

/** Highlights the text each open comment is about. Nothing is written into the document. */
export const CommentHighlights = Extension.create<Record<string, never>, CommentStorage>({
  name: "commentHighlights",
  addStorage: () => ({ anchors: [], activeId: null, onSelect: () => {} }),
  addProseMirrorPlugins() {
    const storage = this.storage;
    const decorate = (doc: Node) =>
      DecorationSet.create(
        doc,
        storage.anchors.flatMap((a) => {
          const range = findQuote(doc, a.quote, a.position);
          return range
            ? [Decoration.inline(range.from, range.to, { class: a.id === storage.activeId ? "comment-anchor is-active" : "comment-anchor", "data-comment-id": a.id })]
            : [];
        }),
      );
    return [
      new Plugin<DecorationSet>({
        key: commentKey,
        state: {
          init: (_, state) => decorate(state.doc),
          apply: (tr, old) => (tr.docChanged || tr.getMeta(commentKey) ? decorate(tr.doc) : old),
        },
        props: {
          decorations(state) {
            return commentKey.getState(state);
          },
          handleClick: (_view, _pos, event) => {
            const id = (event.target as HTMLElement).closest<HTMLElement>("[data-comment-id]")?.dataset.commentId;
            if (id) storage.onSelect(id);
            return false;
          },
        },
      }),
    ];
  },
});
