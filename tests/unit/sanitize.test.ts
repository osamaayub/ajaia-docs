import { describe, expect, it } from "vitest";
import { sanitizeDocumentHtml } from "@/lib/sanitize";

describe("sanitizeDocumentHtml", () => {
  it("keeps the formatting the editor produces", () => {
    const html = "<h1>Title</h1><p><strong>b</strong> <em>i</em> <u>u</u> <s>s</s></p><ul><li><p>one</p></li></ul><ol><li><p>two</p></li></ol><blockquote><p>q</p></blockquote>";
    expect(sanitizeDocumentHtml(html)).toBe(html);
  });

  it("removes scripts, event handlers and javascript links", () => {
    const out = sanitizeDocumentHtml('<p onclick="x()">hi</p><script>alert(1)</script><img src=x onerror=alert(1)><a href="javascript:alert(1)">bad</a>');
    expect(out).not.toMatch(/script|onclick|onerror|javascript:|<img/i);
    expect(out).toContain("<p>hi</p>");
  });

  it("maps unsupported headings and tags to supported ones", () => {
    expect(sanitizeDocumentHtml("<h5>x</h5><b>y</b>")).toBe("<h3>x</h3><strong>y</strong>");
  });
});
