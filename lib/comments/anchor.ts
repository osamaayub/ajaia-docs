// A comment remembers the text it is about, not a mark in the document, so commenting never
// changes the content and people with comment-only access can do it.
import type { Node } from "@tiptap/pm/model";

/** The document as one string, with the position of every character. */
function flatten(doc: Node) {
  let text = "";
  const positions: number[] = [];
  let blocks = 0;
  doc.descendants((node, pos) => {
    if (node.isTextblock && blocks++ > 0) {
      text += "\n";
      positions.push(pos);
    }
    if (node.isText) {
      for (let i = 0; i < node.text!.length; i++) positions.push(pos + i);
      text += node.text;
    }
  });
  return { text, positions };
}

/** The selected text, built the same way it is later searched. */
export function quoteOf(doc: Node, from: number, to: number): string {
  const { text, positions } = flatten(doc);
  return text.split("").filter((_, i) => positions[i] >= from && positions[i] < to).join("");
}

/** Where the quoted text is now: the occurrence closest to where it was, or null if it is gone. */
export function findQuote(doc: Node, quote: string, near = 0): { from: number; to: number } | null {
  if (!quote) return null;
  const { text, positions } = flatten(doc);
  let best: { from: number; to: number } | null = null;
  for (let at = text.indexOf(quote); at !== -1; at = text.indexOf(quote, at + 1)) {
    const found = { from: positions[at], to: positions[at + quote.length - 1] + 1 };
    if (!best || Math.abs(found.from - near) < Math.abs(best.from - near)) best = found;
  }
  return best;
}
