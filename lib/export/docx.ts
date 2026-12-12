// Builds a Word (.docx) file from the editor's content.
import type { JSONContent } from "@tiptap/core";
import {
  AlignmentType,
  BorderStyle,
  Document,
  ExternalHyperlink,
  HeadingLevel,
  ImageRun,
  LevelFormat,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
  type IParagraphOptions,
  type ParagraphChild,
} from "docx";
import { fit, textRuns, type Pictures, type Run } from "./content";

const PAGE_WIDTH = 600; // pixels
const HEADINGS = [undefined, HeadingLevel.HEADING_1, HeadingLevel.HEADING_2, HeadingLevel.HEADING_3];
const ALIGN = { left: AlignmentType.LEFT, center: AlignmentType.CENTER, right: AlignmentType.RIGHT, justify: AlignmentType.JUSTIFIED };

const textRun = (r: Run) =>
  new TextRun({
    text: r.text === "\n" ? "" : r.text,
    break: r.text === "\n" ? 1 : undefined,
    bold: r.bold,
    italics: r.italic,
    underline: r.underline ? {} : undefined,
    strike: r.strike,
    highlight: r.highlight ? "yellow" : undefined,
    font: r.code ? "Courier New" : r.font,
    size: r.size ? Math.round(r.size * 2) : undefined, // half-points
    color: r.color?.slice(1),
    style: r.link ? "Hyperlink" : undefined,
  });

const inline = (node: JSONContent): ParagraphChild[] =>
  textRuns(node).map((r) => (r.link ? new ExternalHyperlink({ link: r.link, children: [textRun(r)] }) : textRun(r)));

type Block = Paragraph | Table;

export function buildDocx(title: string, doc: JSONContent, pictures: Pictures = new Map()): Document {
  let lists = 0; // every numbered list restarts at its own start number
  const numbering: { reference: string; start: number }[] = [];

  function paragraph(node: JSONContent, extra: IParagraphOptions = {}) {
    return new Paragraph({ children: inline(node), alignment: ALIGN[(node.attrs?.textAlign ?? "left") as keyof typeof ALIGN], ...extra });
  }

  function blocks(nodes: JSONContent[] | undefined, style: IParagraphOptions = {}, depth = 0): Block[] {
    return (nodes ?? []).flatMap((node): Block[] => {
      switch (node.type) {
        case "paragraph":
          return [paragraph(node, style)];
        case "heading":
          return [paragraph(node, { ...style, heading: HEADINGS[node.attrs?.level ?? 1] })];
        case "codeBlock":
          return textRuns(node)
            .map((r) => r.text)
            .join("")
            .split("\n")
            .map((line) => new Paragraph({ ...style, children: [new TextRun({ text: line, font: "Courier New" })] }));
        case "bulletList":
        case "taskList":
        case "orderedList": {
          let reference: string | null = null;
          if (node.type === "orderedList") {
            reference = `ordered-${++lists}`;
            numbering.push({ reference, start: node.attrs?.start ?? 1 });
          }
          return (node.content ?? []).flatMap((item) => {
            const [first, ...rest] = item.content ?? [];
            const marker: IParagraphOptions = reference
              ? { numbering: { reference, level: Math.min(depth, 2) } }
              : node.type === "bulletList"
                ? { bullet: { level: Math.min(depth, 2) } }
                : { indent: { left: 360 * (depth + 1) } };
            const box = node.type === "taskList" ? [new TextRun(item.attrs?.checked ? "☒ " : "☐ ")] : [];
            const head = first ? [new Paragraph({ ...style, ...marker, children: [...box, ...inline(first)] })] : [];
            return [...head, ...blocks(rest, style, depth + 1)];
          });
        }
        case "blockquote":
          return blocks(node.content, { ...style, indent: { left: 567 } }, depth);
        case "horizontalRule":
          return [new Paragraph({ border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: "DADCE0" } } })];
        case "image": {
          const picture = pictures.get(node.attrs?.src);
          if (!picture) return [];
          const data = Uint8Array.from(atob(picture.dataUrl.split(",")[1]), (c) => c.charCodeAt(0));
          return [new Paragraph({ children: [new ImageRun({ type: "png", data, transformation: fit(picture, PAGE_WIDTH, node.attrs?.width) })] })];
        }
        case "table":
          return [
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: (node.content ?? []).map(
                (row) =>
                  new TableRow({
                    children: (row.content ?? []).map(
                      (cell) =>
                        new TableCell({
                          columnSpan: cell.attrs?.colspan ?? 1,
                          rowSpan: cell.attrs?.rowspan ?? 1,
                          shading: cell.type === "tableHeader" ? { fill: "F1F3F4" } : undefined,
                          children: blocks(cell.content),
                        }),
                    ),
                  }),
              ),
            }),
          ];
        default:
          return blocks(node.content, style, depth);
      }
    });
  }

  const children = [new Paragraph({ text: title, heading: HeadingLevel.TITLE }), ...blocks(doc.content)];
  return new Document({
    title,
    numbering: {
      config: numbering.map(({ reference, start }) => ({
        reference,
        levels: [0, 1, 2].map((level) => ({
          level,
          start: level === 0 ? start : 1,
          format: [LevelFormat.DECIMAL, LevelFormat.LOWER_LETTER, LevelFormat.LOWER_ROMAN][level],
          text: `%${level + 1}.`,
          alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720 * (level + 1), hanging: 360 } } },
        })),
      })),
    },
    sections: [{ children }],
  });
}
