import { describe, expect, it } from "vitest";
import { selectDocuments } from "@/components/dashboard/Dashboard/selectDocuments";
import type { DocLists, DocSummary } from "@/types";

const doc = (id: string, title: string, updatedAt: string, role: DocSummary["role"], preview = ""): DocSummary => ({
  id, title, updatedAt, role, preview, previewHtml: "", ownerName: role === "owner" ? "Me" : "Alice", shareCount: 0,
});
const lists: DocLists = {
  owned: [doc("1", "beta plan", "2026-01-02T00:00:00Z", "owner", "launch notes"), doc("2", "Alpha", "2026-01-01T00:00:00Z", "owner")],
  shared: [doc("3", "Roadmap", "2026-01-03T00:00:00Z", "viewer")],
};

describe("selectDocuments", () => {
  it("shows owned and shared together, newest first", () => {
    expect(selectDocuments(lists, "all", "", "modified").map((d) => d.id)).toEqual(["3", "1", "2"]);
  });
  it("filters by owner", () => {
    expect(selectDocuments(lists, "owned", "", "modified").map((d) => d.id)).toEqual(["1", "2"]);
    expect(selectDocuments(lists, "shared", "", "modified").map((d) => d.id)).toEqual(["3"]);
  });
  it("searches titles and text, case-insensitively", () => {
    expect(selectDocuments(lists, "all", "ROAD", "modified").map((d) => d.id)).toEqual(["3"]);
    expect(selectDocuments(lists, "all", "launch", "modified").map((d) => d.id)).toEqual(["1"]);
  });
  it("sorts A to Z", () => {
    expect(selectDocuments(lists, "all", "", "title").map((d) => d.title)).toEqual(["Alpha", "beta plan", "Roadmap"]);
  });
});
