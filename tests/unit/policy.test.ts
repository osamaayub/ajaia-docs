import { describe, expect, it } from "vitest";
import { demoEnabled, isEmailAllowed, maySignIn } from "@/server/policy";
import { bucketFor } from "@/server/ratelimit";
import { shareMessage } from "@/server/email";
import { detectImageType } from "@/server/images";
import { can } from "@/lib/access";
import { sanitizeDocumentHtml } from "@/lib/sanitize";

describe("sign-in rules", () => {
  it("is open by default and limits domains when configured", () => {
    expect(isEmailAllowed("a@anywhere.com", {})).toBe(true);
    const env = { ALLOWED_EMAIL_DOMAINS: "@Ajaia.com, partner.io" };
    expect(isEmailAllowed("a@ajaia.com", env)).toBe(true);
    expect(isEmailAllowed("a@partner.io", env)).toBe(true);
    expect(isEmailAllowed("a@evil-ajaia.com", env)).toBe(false);
  });

  it("can switch off the demo accounts, including existing sessions", () => {
    const off = { DISABLE_DEMO_ACCOUNTS: "true" };
    expect(demoEnabled({})).toBe(true);
    expect(maySignIn({ id: "u_alice", email: "alice@ajaia.test" }, off)).toBe(false);
    expect(maySignIn({ id: "u_123", email: "real@ajaia.com" }, off)).toBe(true);
  });
});

describe("new rules", () => {
  it("lets commenters comment but not edit", () => {
    expect(can("commenter", "comment")).toBe(true);
    expect(can("commenter", "edit")).toBe(false);
    expect(can("commenter", "history")).toBe(false);
    expect(can("viewer", "comment")).toBe(false);
  });

  it("limits writes by kind and leaves reads alone", () => {
    expect(bucketFor("GET", "/api/documents")).toBeNull();
    expect(bucketFor("POST", "/api/documents/1/sync")).toBe("sync");
    expect(bucketFor("POST", "/api/documents/1/shares")).toBe("share");
    expect(bucketFor("POST", "/api/import")).toBe("upload");
    expect(bucketFor("PATCH", "/api/documents/1")).toBe("write");
  });

  it("escapes what goes into a notification email", () => {
    const mail = shareMessage({ sharerName: "<b>x</b>", title: '"><script>', role: "commenter", url: "https://x.test/docs/1" });
    expect(mail.html).not.toContain("<script>");
    expect(mail.html).not.toContain("<b>x</b>");
    expect(mail.text).toContain("comment on");
  });

  it("recognises images by their content, not their name", () => {
    expect(detectImageType(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0]))).toBe("image/png");
    expect(detectImageType(Buffer.from("<svg onload=alert(1)>"))).toBeNull();
  });

  it("keeps tables, suggestions and uploaded pictures, and drops outside pictures", () => {
    const src = "/api/images/123e4567-e89b-12d3-a456-426614174000";
    const html = `<table><tbody><tr><td colspan="2"><p>a</p></td></tr></tbody></table><p><ins data-suggestion-id="s1" data-author-id="u" data-author-name="A">x</ins><del data-suggestion-id="s1">y</del></p><img src="${src}">`;
    const clean = sanitizeDocumentHtml(html);
    expect(clean).toContain('<td colspan="2">');
    expect(clean).toContain('<ins data-suggestion-id="s1"');
    expect(clean).toContain('<del data-suggestion-id="s1">y</del>');
    expect(clean).toContain(`src="${src}"`);
    expect(sanitizeDocumentHtml('<p><del>old</del></p><img src="https://evil.test/p.gif"><img src="data:image/png;base64,x">')).toBe("<p><s>old</s></p>");
  });
});
