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

describe("sanitizeDocumentHtml with rich features", () => {
  it("keeps alignment, highlight, links and checklists", () => {
    const html =
      '<p style="text-align: center">mid</p><p><mark>hi</mark></p>' +
      '<ul data-type="taskList"><li data-checked="true" data-type="taskItem"><label><input type="checkbox" checked="checked" /><span></span></label><div><p>done</p></div></li></ul>';
    const out = sanitizeDocumentHtml(html);
    expect(out).toContain('style="text-align:center"');
    expect(out).toContain("<mark>hi</mark>");
    expect(out).toContain('data-type="taskList"');
    expect(out).toContain('data-checked="true"');
    expect(out).toMatch(/<input type="checkbox" checked="checked" \/>/);
  });

  it("drops other styles and forces safe link attributes", () => {
    const out = sanitizeDocumentHtml('<p style="color:red;text-align:right">x</p><a href="https://a.test" onclick="y()">a</a><input type="text" value="x">');
    expect(out).toContain('style="text-align:right"');
    expect(out).not.toContain("color");
    expect(out).toContain('rel="noopener noreferrer nofollow"');
    expect(out).not.toContain("onclick");
    expect(out).not.toContain('type="text"');
  });
});

describe("sanitizeDocumentHtml with text styles", () => {
  it("keeps the font, size and colour the toolbar sets", () => {
    const out = sanitizeDocumentHtml('<p><span style="font-family: Georgia; font-size: 14pt; color: #cc4125">Hi</span> <span style="font-family: &quot;Times New Roman&quot;; color: rgb(204, 65, 37)">there</span></p>');
    expect(out).toContain("font-family:Georgia");
    expect(out).toContain("font-size:14pt");
    expect(out).toContain("color:#cc4125");
    expect(out).toContain("rgb(204, 65, 37)");
    expect(out).toMatch(/Times New Roman/);
  });

  it("drops anything else in a text style", () => {
    const out = sanitizeDocumentHtml('<p><span style="color: red; background: url(https://x.test/a.png); font-size: 14px; font-family: x;y">Hi</span></p>');
    expect(out).not.toMatch(/url\(|background|14px|red/);
  });
});

