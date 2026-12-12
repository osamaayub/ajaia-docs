// Builds the document outline (headings) from the editor's JSON document.

export interface OutlineItem {
  level: number;
  text: string;
  /** Position of the heading in the document, used to move the cursor there. */
  pos: number;
}

interface JsonNode {
  type?: string;
  text?: string;
  attrs?: Record<string, unknown>;
  content?: JsonNode[];
  nodeSize?: number;
}

const textOf = (node: JsonNode): string =>
  node.text ?? (node.content ?? []).map(textOf).join("");

/** Size of a node in ProseMirror positions: text length, or children plus 2 for the open and close tokens. */
function sizeOf(node: JsonNode): number {
  if (node.type === "text") return node.text?.length ?? 0;
  if (!node.content || node.content.length === 0) return node.type === "hardBreak" || node.type === "horizontalRule" ? 1 : 2;
  return 2 + node.content.reduce((n, c) => n + sizeOf(c), 0);
}

export function getOutline(doc: JsonNode): OutlineItem[] {
  const items: OutlineItem[] = [];
  let pos = 0;
  for (const node of doc.content ?? []) {
    if (node.type === "heading") {
      const text = textOf(node).trim();
      if (text) items.push({ level: Number(node.attrs?.level ?? 1), text, pos: pos + 1 });
    }
    pos += sizeOf(node);
  }
  return items;
}
