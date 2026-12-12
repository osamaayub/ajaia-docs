import { describe, expect, it } from "vitest";
import { normalizeUrl } from "@/components/editor/LinkDialog/LinkDialog";

describe("normalizeUrl", () => {
  it("adds https to bare domains and keeps valid links", () => {
    expect(normalizeUrl("example.com")).toBe("https://example.com/");
    expect(normalizeUrl("http://a.test/x")).toBe("http://a.test/x");
    expect(normalizeUrl("mailto:bob@ajaia.test")).toBe("mailto:bob@ajaia.test");
  });
  it("rejects empty and unsafe links", () => {
    expect(normalizeUrl("  ")).toBeNull();
    expect(normalizeUrl("javascript:alert(1)")).toBeNull();
    expect(normalizeUrl("data:text/html,x")).toBeNull();
  });
});
