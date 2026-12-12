import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { errorResponse, HttpError } from "@/server/http";
import { ImportError } from "@/server/importers";

describe("errorResponse", () => {
  it("returns the status and message of an HttpError", async () => {
    const res = errorResponse(new HttpError(403, "No access"));
    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ error: "No access" });
  });

  it("turns validation and import errors into 400 with a readable message", async () => {
    const zodErr = z.object({ title: z.string().min(1, "Title cannot be empty") }).safeParse({ title: "" }).error!;
    const res = errorResponse(zodErr);
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "Title cannot be empty" });
    expect(errorResponse(new ImportError("Bad file")).status).toBe(400);
  });

  it("hides unexpected errors behind a generic 500", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const res = errorResponse(new Error("connection string leaked"));
    expect(res.status).toBe(500);
    expect(JSON.stringify(await res.json())).not.toContain("leaked");
    spy.mockRestore();
  });
});
