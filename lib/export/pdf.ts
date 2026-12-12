// Builds a real PDF (selectable text) from the editor's content.
import type { JSONContent } from "@tiptap/core";
import type { Content, TDocumentDefinitions } from "pdfmake/interfaces";
import { fit, textRuns, type Pictures, type Run } from "./content";

const PAGE_WIDTH = 483; // A4 width minus the margins, in points

const inline = (runs: Run[]) =>
  runs.map((r) => ({
    text: r.text,
    bold: r.bold,
    italics: r.italic,
    decoration: [r.underline || r.link ? "underline" : "", r.strike ? "lineThrough" : ""].filter(Boolean) as ("underline" | "lineThrough")[],
    background: r.highlight ? "#fef08a" : r.code ? "#f1f3f4" : undefined,
    link: r.link,
    color: r.link ? "#0b57d0" : r.color,
    // Sizes carry over; fonts do not, since a PDF can only use the fonts embedded in it.
    fontSize: r.size,
  }));

const paragraph = (node: JSONContent, extra: Record<string, unknown> = {}): Content => {
  const runs = inline(textRuns(node));
  return { text: runs.length ? runs : " ", alignment: node.attrs?.textAlign ?? "left", margin: [0, 0, 0, 6], ...extra } as Content;
};

function block(node: JSONContent, pictures: Pictures): Content[] {
  const children = () => (node.content ?? []).flatMap((c) => block(c, pictures));
  const items = () => (node.content ?? []).map((item) => ({ stack: (item.content ?? []).flatMap((c) => block(c, pictures)) }));
  switch (node.type) {
    case "paragraph":
      return [paragraph(node)];
    case "heading":
      return [paragraph(node, { fontSize: [0, 20, 16, 14][node.attrs?.level ?? 1], margin: [0, 8, 0, 6] })];
    case "bulletList":
      return [{ ul: items(), margin: [0, 0, 0, 6] }];
    case "orderedList":
      return [{ ol: items(), start: node.attrs?.start ?? 1, margin: [0, 0, 0, 6] }];
    case "taskList":
      return (node.content ?? []).map((item) => ({
        columns: [
          { width: 22, text: item.attrs?.checked ? "[x]" : "[ ]" },
          { width: "*", stack: (item.content ?? []).flatMap((c) => block(c, pictures)) },
        ],
      }));
    case "blockquote":
      return [{ stack: children(), margin: [18, 0, 0, 0], color: "#444746" }];
    case "codeBlock":
      return [{ text: textRuns(node).map((r) => r.text).join(""), background: "#f1f3f4", margin: [0, 0, 0, 6], preserveLeadingSpaces: true }];
    case "horizontalRule":
      return [{ canvas: [{ type: "line", x1: 0, y1: 4, x2: PAGE_WIDTH, y2: 4, lineWidth: 0.5, lineColor: "#dadce0" }], margin: [0, 0, 0, 8] }];
    case "image": {
      const picture = pictures.get(node.attrs?.src);
      return picture ? [{ image: picture.dataUrl, ...fit(picture, PAGE_WIDTH, node.attrs?.width), margin: [0, 0, 0, 6] }] : [];
    }
    case "table": {
      const rows = (node.content ?? []).map((row) => (row.content ?? []));
      const columns = Math.max(1, ...rows.map((cells) => cells.reduce((n, c) => n + (c.attrs?.colspan ?? 1), 0)));
      // pdfmake wants a full grid: a merged cell is followed by empty placeholders.
      const grid: Record<string, unknown>[][] = rows.map(() => Array.from({ length: columns }, () => ({}) as Record<string, unknown>));
      const taken = rows.map(() => new Set<number>());
      rows.forEach((cells, y) => {
        let x = 0;
        for (const cell of cells) {
          while (taken[y].has(x)) x++;
          const colSpan = cell.attrs?.colspan ?? 1;
          const rowSpan = Math.min(cell.attrs?.rowspan ?? 1, rows.length - y);
          grid[y][x] = { stack: (cell.content ?? []).flatMap((c) => block(c, pictures)), colSpan, rowSpan, bold: cell.type === "tableHeader" };
          for (let dy = 0; dy < rowSpan; dy++) for (let dx = 0; dx < colSpan; dx++) taken[y + dy].add(x + dx);
          x += colSpan;
        }
      });
      return [{ table: { widths: Array(columns).fill("*"), body: grid as unknown as Content[][] }, margin: [0, 0, 0, 8] }];
    }
    default:
      return children();
  }
}

export function buildPdfDefinition(title: string, doc: JSONContent, pictures: Pictures = new Map()): TDocumentDefinitions {
  return {
    info: { title },
    pageSize: "A4",
    pageMargins: [56, 56, 56, 56],
    defaultStyle: { fontSize: 11, lineHeight: 1.25 },
    content: [{ text: title, fontSize: 24, margin: [0, 0, 0, 12] }, ...(doc.content ?? []).flatMap((n) => block(n, pictures))],
  };
}
