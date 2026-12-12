import { describe, expect, it } from "vitest";
import { fileToHtml, ImportError, textToHtml, titleFromFilename } from "@/server/importers";

describe("file import", () => {
  it("turns plain text into escaped paragraphs", () => {
    expect(textToHtml("Hello <b>world</b>\nline two\n\nSecond para")).toBe(
      "<p>Hello &lt;b&gt;world&lt;/b&gt;<br>line two</p><p>Second para</p>",
    );
  });

  it("converts markdown headings and lists", async () => {
    const html = await fileToHtml("notes.md", Buffer.from("# Title\n\n- one\n- two\n\n**bold**"));
    expect(html).toContain("<h1>Title</h1>");
    expect(html).toContain("<li>one</li>");
    expect(html).toContain("<strong>bold</strong>");
  });

  it("rejects unsupported file types with a clear message", async () => {
    await expect(fileToHtml("photo.png", Buffer.from("x"))).rejects.toThrow(ImportError);
    await expect(fileToHtml("photo.png", Buffer.from("x"))).rejects.toThrow(/Supported: .txt, .md, .docx/);
  });

  it("rejects an invalid .docx file", async () => {
    await expect(fileToHtml("broken.docx", Buffer.from("not a zip"))).rejects.toThrow(ImportError);
  });

  it("builds a title from the file name", () => {
    expect(titleFromFilename("Q3 plan.docx")).toBe("Q3 plan");
    expect(titleFromFilename(".md")).toBe("Imported document");
  });
});
