// Suggestion mode: typed text is marked as an insertion, and deleted text stays in place marked as a
// deletion, until someone accepts or rejects it. Pure ProseMirror logic, testable without a browser.
import type { Mark, Node } from "@tiptap/pm/model";
import { Fragment } from "@tiptap/pm/model";
import { TextSelection, type EditorState, type Transaction } from "@tiptap/pm/state";
import { isHistoryTransaction } from "@tiptap/pm/history";
import { ReplaceStep, type Step } from "@tiptap/pm/transform";
import { ySyncPluginKey } from "@tiptap/y-tiptap";

export const INSERTION = "insertion";
export const DELETION = "deletion";
/** Set on a transaction that must not be tracked (accept, reject, loading content). */
export const BYPASS = "suggestionBypass";

export interface Author {
  id: string;
  name: string;
}

export interface Suggestion {
  id: string;
  authorName: string;
  inserted: string;
  deleted: string;
  from: number;
}

/** Changes that are never tracked: nothing changed, undo and redo, or other people's edits. */
export function isExempt(tr: Transaction): boolean {
  return !tr.docChanged || Boolean(tr.getMeta(BYPASS)) || isHistoryTransaction(tr) || Boolean(tr.getMeta(ySyncPluginKey)?.isChangeOrigin);
}

/** Only text typed, pasted or deleted inside one paragraph can be shown as a suggestion. */
function isTextEdit(doc: Node, step: Step): step is ReplaceStep {
  if (!(step instanceof ReplaceStep) || step.slice.openStart || step.slice.openEnd) return false;
  const $from = doc.resolve(step.from);
  const $to = doc.resolve(step.to);
  const { insertion, deletion } = doc.type.schema.marks;
  const block = $from.parent;
  if (!block.isTextblock || !$from.sameParent($to) || !block.type.allowsMarkType(insertion)) return false;
  // Inline code excludes every other mark, so it cannot carry a suggestion.
  const own = (type: unknown) => type === insertion || type === deletion;
  const blocked = (node: Node) => node.marks.some((m) => !own(m.type) && (m.type.excludes(insertion) || m.type.excludes(deletion)));
  let ok = true;
  const check = (node: Node) => {
    if (!node.isInline || blocked(node)) ok = false;
  };
  step.slice.content.forEach(check);
  doc.slice(step.from, step.to).content.forEach(check);
  return ok;
}

export const canTrack = (tr: Transaction) => tr.steps.every((step, i) => isTextEdit(tr.docs[i], step));

const suggestionMark = (node: Node | null | undefined, type: string) => node?.marks.find((m) => m.type.name === type);

/** Keeps consecutive typing by one person as one suggestion instead of one per letter. */
function neighbourId(doc: Node, from: number, to: number, author: Author): string | null {
  for (const node of [doc.resolve(from).nodeBefore, doc.resolve(to).nodeAfter]) {
    const mark = node?.marks.find((m) => (m.type.name === INSERTION || m.type.name === DELETION) && m.attrs.authorId === author.id);
    if (mark) return mark.attrs.suggestionId;
  }
  return null;
}

const newId = () => globalThis.crypto.randomUUID().slice(0, 8);

/** The follow-up change that turns a normal edit into a suggestion. */
export function trackChanges(
  transactions: readonly Transaction[],
  oldState: EditorState,
  newState: EditorState,
  author: Author,
): Transaction | null {
  const tr = newState.tr;
  const { insertion, deletion } = newState.schema.marks;
  let cursor: number | null = null;

  transactions.forEach((source, t) => {
    if (isExempt(source)) return;
    source.steps.forEach((step, i) => {
      const before = source.docs[i];
      if (!isTextEdit(before, step)) return;
      // Where this step's result is now, after later steps and our own changes.
      const rest = source.mapping.slice(i + 1);
      const map = (pos: number, assoc: number) => {
        let p = rest.map(pos, assoc);
        for (const later of transactions.slice(t + 1)) p = later.mapping.map(p, assoc);
        return tr.mapping.map(p, assoc);
      };
      const from = map(step.from, -1);
      const to = map(step.from + step.slice.size, 1);

      // Your own unaccepted text is simply removed; everything else is kept and struck through.
      const kept: Node[] = [];
      before.slice(step.from, step.to).content.forEach((node) => {
        if (suggestionMark(node, INSERTION)?.attrs.authorId !== author.id) kept.push(node);
      });
      if (from === to && !kept.length) return;

      const id = neighbourId(tr.doc, from, to, author) ?? newId();
      const attrs = { suggestionId: id, authorId: author.id, authorName: author.name };
      if (to > from) tr.removeMark(from, to, deletion).addMark(from, to, insertion.create(attrs));
      if (!kept.length) return;
      const size = Fragment.from(kept).size;
      tr.insert(from, Fragment.from(kept));
      let pos = from;
      for (const node of kept) {
        if (!suggestionMark(node, DELETION)) tr.addMark(pos, pos + node.nodeSize, deletion.create(attrs));
        pos += node.nodeSize;
      }
      // A plain delete: Backspace leaves the cursor before the struck text, Delete moves past it.
      if (step.slice.size === 0 && oldState.selection.empty) {
        cursor = oldState.selection.from === step.to ? from : from + size;
      }
    });
  });

  if (!tr.docChanged) return null;
  if (cursor !== null) tr.setSelection(TextSelection.create(tr.doc, cursor));
  return tr.setMeta(BYPASS, true);
}

/** Pending suggestions in reading order. */
export function listSuggestions(doc: Node): Suggestion[] {
  const found = new Map<string, Suggestion>();
  doc.descendants((node, pos) => {
    for (const mark of node.marks) {
      const inserted = mark.type.name === INSERTION;
      if (!inserted && mark.type.name !== DELETION) continue;
      const id = mark.attrs.suggestionId as string;
      const entry = found.get(id) ?? { id, authorName: mark.attrs.authorName, inserted: "", deleted: "", from: pos };
      entry[inserted ? "inserted" : "deleted"] += node.textContent;
      found.set(id, entry);
    }
  });
  return [...found.values()];
}

/** Accepts or rejects one suggestion, or all of them when id is null. */
export function resolveSuggestions(state: EditorState, id: string | null, accept: boolean): Transaction {
  const tr = state.tr;
  const remove: [number, number][] = [];
  const keep: { from: number; to: number; mark: Mark }[] = [];
  state.doc.descendants((node, pos) => {
    for (const mark of node.marks) {
      const name = mark.type.name;
      if ((name !== INSERTION && name !== DELETION) || (id !== null && mark.attrs.suggestionId !== id)) continue;
      const to = pos + node.nodeSize;
      // Accepting keeps insertions and drops deletions; rejecting does the opposite.
      if ((name === INSERTION) === accept) keep.push({ from: pos, to, mark });
      else remove.push([pos, to]);
    }
  });
  for (const { from, to, mark } of keep) tr.removeMark(from, to, mark);
  let end = Infinity;
  for (const [from, to] of remove.sort((a, b) => b[0] - a[0])) {
    if (to > end) continue; // already removed as part of an overlapping suggestion
    tr.delete(from, to);
    end = from;
  }
  return tr.setMeta(BYPASS, true);
}
