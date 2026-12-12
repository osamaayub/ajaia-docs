import { describe, expect, it } from "vitest";
import { getSchema } from "@tiptap/core";
import { createExtensions } from "@/components/editor/extensions/extensions";
import { findQuote, quoteOf } from "@/lib/comments";

const schema = getSchema(createExtensions(true));
const doc = (...lines: string[]) => schema.node("doc", null, lines.map((l) => schema.node("paragraph", null, [schema.text(l)])));

describe("comment anchors", () => {
  it("finds the selected text again, across paragraphs too", () => {
    const d = doc("alpha beta", "gamma");
    const quote = quoteOf(d, 7, 16);
    expect(quote).toBe("beta\ngam");
    expect(findQuote(d, quote, 7)).toEqual({ from: 7, to: 16 });
  });

  it("picks the occurrence nearest to where the comment was made", () => {
    const d = doc("same word", "same word");
    expect(findQuote(d, "same", 12)).toEqual({ from: 12, to: 16 });
    expect(findQuote(d, "same", 0)).toEqual({ from: 1, to: 5 });
  });

  it("follows text that moved and reports text that is gone", () => {
    expect(findQuote(doc("new intro", "target"), "target", 1)).toEqual({ from: 12, to: 18 });
    expect(findQuote(doc("nothing here"), "target")).toBeNull();
  });
});
