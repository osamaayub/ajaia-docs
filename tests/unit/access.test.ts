import { describe, expect, it } from "vitest";
import { can, resolveRole } from "@/lib/access";

describe("resolveRole", () => {
  const shares = [
    { userId: "u_bob", role: "editor" as const },
    { userId: "u_carol", role: "viewer" as const },
  ];

  it("gives the owner the owner role", () => {
    expect(resolveRole("u_alice", shares, "u_alice")).toBe("owner");
  });

  it("gives shared users their shared role", () => {
    expect(resolveRole("u_alice", shares, "u_bob")).toBe("editor");
    expect(resolveRole("u_alice", shares, "u_carol")).toBe("viewer");
  });

  it("denies users without a share, and anonymous users", () => {
    expect(resolveRole("u_alice", shares, "u_dave")).toBeNull();
    expect(resolveRole("u_alice", shares, null)).toBeNull();
  });
});

describe("can", () => {
  it("lets only the owner share and delete", () => {
    expect(can("owner", "share")).toBe(true);
    expect(can("owner", "delete")).toBe(true);
    expect(can("editor", "share")).toBe(false);
    expect(can("editor", "delete")).toBe(false);
  });

  it("lets editors edit and rename but keeps viewers read-only", () => {
    expect(can("editor", "edit")).toBe(true);
    expect(can("editor", "rename")).toBe(true);
    expect(can("viewer", "view")).toBe(true);
    expect(can("viewer", "edit")).toBe(false);
    expect(can("viewer", "rename")).toBe(false);
  });

  it("denies everything when there is no role", () => {
    expect(can(null, "view")).toBe(false);
  });
});
