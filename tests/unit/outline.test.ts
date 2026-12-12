import { describe, expect, it } from "vitest";
import { getOutline } from "@/lib/outline";

const h = (level: number, text: string) => ({ type: "heading", attrs: { level }, content: [{ type: "text", text }] });
const p = (text: string) => ({ type: "paragraph", content: [{ type: "text", text }] });

describe("getOutline", () => {
  it("lists headings in order with their level and position", () => {
    const outline = getOutline({ type: "doc", content: [h(1, "Plan"), p("intro"), h(2, "Goals"), { type: "paragraph" }, h(3, "Risks")] });
    expect(outline.map((o) => [o.level, o.text])).toEqual([[1, "Plan"], [2, "Goals"], [3, "Risks"]]);
    // "Plan" heading: size 6 (4 chars + 2). Paragraph "intro": 7. So "Goals" starts at 13, text at 14.
    expect(outline[0].pos).toBe(1);
    expect(outline[1].pos).toBe(14);
    expect(outline[2].pos).toBe(14 + 7 + 2);
  });

  it("ignores empty headings and empty documents", () => {
    expect(getOutline({ type: "doc", content: [{ type: "heading", attrs: { level: 1 } }] })).toEqual([]);
    expect(getOutline({ type: "doc" })).toEqual([]);
  });
});
