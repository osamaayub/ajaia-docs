import { describe, expect, it } from "vitest";
import { shareSchema, titleSchema, updateDocumentSchema } from "@/lib/validation";

describe("validation", () => {
  it("trims titles and rejects empty ones", () => {
    expect(titleSchema.parse("  Plan  ")).toBe("Plan");
    expect(titleSchema.safeParse("   ").success).toBe(false);
    expect(titleSchema.safeParse("x".repeat(201)).success).toBe(false);
  });

  it("requires at least one field when updating", () => {
    expect(updateDocumentSchema.safeParse({}).success).toBe(false);
    expect(updateDocumentSchema.safeParse({ content: "<p>hi</p>" }).success).toBe(true);
  });

  it("normalizes share emails and defaults the role to editor", () => {
    expect(shareSchema.parse({ email: " Bob@Ajaia.test " })).toEqual({ email: "bob@ajaia.test", role: "editor" });
    expect(shareSchema.safeParse({ email: "not-an-email" }).success).toBe(false);
    expect(shareSchema.safeParse({ email: "bob@ajaia.test", role: "admin" }).success).toBe(false);
  });
});
