import { describe, expect, it } from "vitest";
import { Packer } from "docx";
import mammoth from "mammoth";
import type { JSONContent } from "@tiptap/core";
import { htmlToMarkdown, imageSources } from "@/lib/export";
import { buildDocx } from "@/lib/export/docx";
import { buildPdfDefinition } from "@/lib/export/pdf";

const text = (value: string, ...marks: string[]): JSONContent => ({ type: "text", text: value, marks: marks.map((type) => ({ type })) });
const p = (...content: JSONContent[]): JSONContent => ({ type: "paragraph", content });
const PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhWpN0QAAAABJRU5ErkJggg==";

const doc: JSONContent = {
  type: "doc",
  content: [
    { type: "heading", attrs: { level: 1 }, content: [text("Plan")] },
    p(text("Ship ", "bold"), text("Friday", "deletion"), text("Monday", "insertion")),
    { type: "orderedList", attrs: { start: 1 }, content: [{ type: "listItem", content: [p(text("first"))] }] },
    { type: "taskList", content: [{ type: "taskItem", attrs: { checked: true }, content: [p(text("done"))] }] },
    {
      type: "table",
      content: [
        { type: "tableRow", content: [{ type: "tableHeader", attrs: { colspan: 2 }, content: [p(text("Head"))] }] },
        { type: "tableRow", content: ["a", "b"].map((v) => ({ type: "tableCell", content: [p(text(v))] })) },
      ],
    },
    { type: "image", attrs: { src: "/api/images/x" } },
  ],
};
const pictures = new Map([["/api/images/x", { dataUrl: PNG, width: 2000, height: 1000 }]]);

describe("PDF and Word export", () => {
  it("builds a PDF with the accepted text, tables and pictures that fit the page", () => {
    const definition = JSON.stringify(buildPdfDefinition("Title", doc, pictures));
    expect(definition).toContain("Ship ");
    expect(definition).toContain("Friday");
    expect(definition).not.toContain("Monday");
    expect(definition).toContain('"colSpan":2');
    expect(definition).toContain('"width":483');
    expect(imageSources(doc)).toEqual(["/api/images/x"]);
  });

  it("builds a Word file that reads back with its headings, lists and table", async () => {
    const buffer = await Packer.toBuffer(buildDocx("Title", doc, pictures));
    const { value } = await mammoth.convertToHtml({ buffer });
    expect(value).toContain("Plan</h1>");
    expect(value).toContain("<strong>Ship </strong>");
    expect(value).not.toContain("Monday");
    expect(value).toMatch(/<ol><li>first<\/li><\/ol>/);
    expect(value).toContain("<table>");
    expect(value).toContain("<img");
  });

  it("writes tables in Markdown", () => {
    const md = htmlToMarkdown("<table><tbody><tr><th><p>A</p></th><th><p>B|C</p></th></tr><tr><td><p><strong>1</strong></p></td><td><p>2</p></td></tr></tbody></table>");
    expect(md).toContain("| A | B\\|C |\n| --- | --- |\n| **1** | 2 |");
  });
});
