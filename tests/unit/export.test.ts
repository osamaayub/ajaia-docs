import { describe, expect, it } from "vitest";
import { htmlToMarkdown, safeFilename, toHtmlDocument } from "@/lib/export";

describe("export", () => {
  it("converts editor HTML to Markdown", () => {
    const md = htmlToMarkdown(
      "<h1>Plan</h1><p><strong>Bold</strong>, <em>italic</em>, <u>under</u>, <s>gone</s></p><ul><li><p>one</p></li></ul><ol><li><p>first</p></li></ol>",
    );
    expect(md).toContain("# Plan");
    expect(md).toContain("**Bold**");
    expect(md).toContain("_italic_");
    expect(md).toContain("under");
    expect(md).toContain("~~gone~~");
    expect(md).toMatch(/-\s+one/);
    expect(md).toMatch(/1\.\s+first/);
  });

  it("escapes the title in HTML export and builds safe file names", () => {
    expect(toHtmlDocument("<b>x</b>", "<p>hi</p>")).toContain("<title>&lt;b&gt;x&lt;/b&gt;</title>");
    expect(safeFilename("Q3: plan/v2?")).toBe("Q3 planv2");
    expect(safeFilename("///")).toBe("document");
  });
});
