// Calls the real API route handlers against a real database, with the session mocked.
// Runs only when DATABASE_URL is set.
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { User } from "@/types";
import { SEED_USERS } from "@/lib/users";

let currentUser: User | null = null;
vi.mock("@/server/session", async () => {
  const { HttpError } = await import("@/server/http");
  return {
    getCurrentUser: async () => currentUser,
    requireUser: async () => {
      if (!currentUser) throw new HttpError(401, "Please sign in first");
      return currentUser;
    },
  };
});

const documents = await import("@/app/api/documents/route");
const document = await import("@/app/api/documents/[id]/route");
const shares = await import("@/app/api/documents/[id]/shares/route");
const importRoute = await import("@/app/api/import/route");
const health = await import("@/app/api/health/route");
const { db } = await import("@/server/db");

const [alice, bob, carol] = SEED_USERS;
const json = (method: string, body?: unknown) =>
  new Request("http://test/api", {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
const ctx = (id: string) => ({ params: Promise.resolve({ id }) });
const created: string[] = [];

describe.skipIf(!process.env.DATABASE_URL)("API routes (integration)", () => {
  beforeEach(() => {
    currentUser = alice;
  });

  afterAll(async () => {
    currentUser = alice;
    for (const id of created) await document.DELETE(json("DELETE"), ctx(id));
    await (await db()).end();
  });

  async function createDoc(body: unknown = { title: "API test" }) {
    const res = await documents.POST(json("POST", body), ctx(""));
    expect(res.status).toBe(201);
    const { id } = await res.json();
    created.push(id);
    return id as string;
  }

  it("rejects requests without a session", async () => {
    currentUser = null;
    const res = await documents.GET(json("GET"), ctx(""));
    expect(res.status).toBe(401);
  });

  it("creates, renames, saves and reloads a document with formatting", async () => {
    const id = await createDoc();
    const html = "<h1>Plan</h1><p><strong>Bold</strong> and <u>underline</u></p><ul><li><p>item</p></li></ul>";
    expect((await document.PATCH(json("PATCH", { title: "Renamed", content: html }), ctx(id))).status).toBe(200);
    const doc = await (await document.GET(json("GET"), ctx(id))).json();
    expect(doc.title).toBe("Renamed");
    expect(doc.content).toBe(html);
    expect(doc.role).toBe("owner");
  });

  it("validates input", async () => {
    const id = await createDoc();
    expect((await document.PATCH(json("PATCH", { title: "   " }), ctx(id))).status).toBe(400);
    expect((await document.PATCH(json("PATCH", {}), ctx(id))).status).toBe(400);
    expect((await shares.POST(json("POST", { email: "not-an-email" }), ctx(id))).status).toBe(400);
    expect((await document.GET(json("GET"), ctx("not-a-uuid"))).status).toBe(404);
  });

  it("strips unsafe HTML before saving", async () => {
    const id = await createDoc();
    await document.PATCH(json("PATCH", { content: '<p onclick="x()">hi</p><script>alert(1)</script>' }), ctx(id));
    const doc = await (await document.GET(json("GET"), ctx(id))).json();
    expect(doc.content).toBe("<p>hi</p>");
  });

  it("enforces sharing: owned vs shared lists, viewer read-only, revoke", async () => {
    const id = await createDoc({ title: "Shared via API" });

    currentUser = bob;
    expect((await document.GET(json("GET"), ctx(id))).status).toBe(404);

    currentUser = alice;
    const shareRes = await shares.POST(json("POST", { email: bob.email, role: "viewer" }), ctx(id));
    expect(shareRes.status).toBe(200);

    currentUser = bob;
    const lists = await (await documents.GET(json("GET"), ctx(""))).json();
    expect(lists.shared.map((d: { id: string }) => d.id)).toContain(id);
    expect(lists.owned.map((d: { id: string }) => d.id)).not.toContain(id);
    expect((await document.PATCH(json("PATCH", { content: "<p>x</p>" }), ctx(id))).status).toBe(403);
    expect((await shares.POST(json("POST", { email: carol.email }), ctx(id))).status).toBe(403);
    expect((await document.DELETE(json("DELETE"), ctx(id))).status).toBe(403);

    currentUser = alice;
    const del = new Request(`http://test/api?userId=${bob.id}`, { method: "DELETE" });
    expect((await shares.DELETE(del, ctx(id))).status).toBe(200);
    currentUser = bob;
    expect((await document.GET(json("GET"), ctx(id))).status).toBe(404);
  });

  it("imports a Markdown file as a new document and rejects unsupported types", async () => {
    const upload = (name: string, text: string, mode = "new") => {
      const form = new FormData();
      form.append("file", new File([text], name));
      return importRoute.POST(new Request(`http://test/api/import?mode=${mode}`, { method: "POST", body: form }), ctx(""));
    };
    const res = await upload("notes.md", "# Notes\n\n- a\n- b");
    expect(res.status).toBe(201);
    const { id } = await res.json();
    created.push(id);
    const doc = await (await document.GET(json("GET"), ctx(id))).json();
    expect(doc.title).toBe("notes");
    expect(doc.content).toContain("<h1>Notes</h1>");

    const converted = await (await upload("a.txt", "hello", "convert")).json();
    expect(converted.html).toBe("<p>hello</p>");
    expect((await upload("image.png", "x")).status).toBe(400);
    expect((await upload("empty.txt", "")).status).toBe(400);
  });

  it("reports health", async () => {
    const res = await health.GET();
    expect(await res.json()).toEqual({ status: "ok", database: "ok" });
  });
});
