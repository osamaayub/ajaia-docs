import { Extension, Mark, mergeAttributes } from "@tiptap/core";
import { Fragment, Slice } from "@tiptap/pm/model";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { BYPASS, canTrack, isExempt, trackChanges, type Author } from "@/lib/suggestions";

declare module "@tiptap/core" {
  interface Storage {
    suggestionMode: SuggestionStorage;
  }
}

export interface SuggestionStorage {
  /** True in Suggesting mode. */
  active: boolean;
  author: Author;
  /** Called when a change cannot be shown as a suggestion and was refused. */
  onBlocked: () => void;
}

const attribute = (name: string, html: string) => ({
  [name]: {
    default: null,
    parseHTML: (el: HTMLElement) => el.getAttribute(html),
    renderHTML: (attrs: Record<string, unknown>) => (attrs[name] ? { [html]: attrs[name] } : {}),
  },
});

const suggestionMark = (name: string, tag: "ins" | "del") =>
  Mark.create({
    name,
    priority: 1000, // read <del data-suggestion-id> before plain strikethrough does
    inclusive: false,
    addAttributes: () => ({
      ...attribute("suggestionId", "data-suggestion-id"),
      ...attribute("authorId", "data-author-id"),
      ...attribute("authorName", "data-author-name"),
    }),
    parseHTML: () => [{ tag: `${tag}[data-suggestion-id]` }],
    renderHTML: ({ HTMLAttributes }) => [tag, mergeAttributes(HTMLAttributes, { title: `Suggested by ${HTMLAttributes["data-author-name"]}` }), 0],
  });

export const Insertion = suggestionMark("insertion", "ins");
export const Deletion = suggestionMark("deletion", "del");

export const SuggestionMode = Extension.create<Record<string, never>, SuggestionStorage>({
  name: "suggestionMode",
  addStorage: () => ({ active: false, author: { id: "", name: "" }, onBlocked: () => {} }),
  addProseMirrorPlugins() {
    const storage = this.storage;
    return [
      new Plugin({
        key: new PluginKey("suggestionMode"),
        filterTransaction: (tr) => {
          if (!storage.active || isExempt(tr) || canTrack(tr)) return true;
          if (!tr.getMeta("appendedTransaction")) storage.onBlocked();
          return false;
        },
        appendTransaction: (transactions, oldState, newState) =>
          storage.active ? trackChanges(transactions, oldState, newState, storage.author) : null,
        props: {
          // Paste as plain text on one line, so it can always be tracked.
          transformPasted: (slice, view) => {
            if (!storage.active) return slice;
            const text = slice.content.textBetween(0, slice.content.size, " ").replace(/\s+/g, " ");
            return text ? new Slice(Fragment.from(view.state.schema.text(text)), 0, 0) : Slice.empty;
          },
        },
      }),
    ];
  },
});

export { BYPASS };
