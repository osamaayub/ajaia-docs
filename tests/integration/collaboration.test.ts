// Co-editing, history, comments, images, email and rate limits against a real database.
// Runs only when DATABASE_URL is set.
import { createServer, type Server } from "node:net";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import * as Y from "yjs";
import type { SyncRequest, SyncResponse, User } from "@/types";
import { SEED_USERS } from "@/lib/users";
import { SyncProvider } from "@/lib/sync";

// Who is making each request. Kept per call, because two people sync at the same time here.
const signedIn = await vi.hoisted(async () => {
  const { AsyncLocalStorage } = await import("node:async_hooks");
  return new AsyncLocalStorage<User>();
});
vi.mock("@/server/session", () => ({ requireUser: async () => signedIn.getStore()! }));

const documents = await import("@/app/api/documents/route");
const document = await import("@/app/api/documents/[id]/route");
const shares = await import("@/app/api/documents/[id]/shares/route");
const sync = await import("@/app/api/documents/[id]/sync/route");
const versions = await import("@/app/api/documents/[id]/versions/route");
const restore = await import("@/app/api/documents/[id]/versions/[versionId]/restore/route");
const comments = await import("@/app/api/documents/[id]/comments/route");
const comment = await import("@/app/api/documents/[id]/comments/[commentId]/route");
const images = await import("@/app/api/documents/[id]/images/route");
const image = await import("@/app/api/images/[imageId]/route");
const { db } = await import("@/server/db");
const { enforceRateLimit } = await import("@/server/ratelimit");

const [alice, bob, carol] = SEED_USERS;
const request = (method: string, body?: unknown, path = "/api/x") =>
  new Request(`http://test${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
const ctx = <T extends object>(params: T) => ({ params: Promise.resolve(params) });
/** Calls a route handler as one person. */
const as = <T,>(user: User, call: () => T) => signedIn.run(user, call);

describe.skipIf(!process.env.DATABASE_URL)("collaboration (integration)", () => {
  const created: string[] = [];
  const mail: string[] = [];
  let smtp: Server;

  beforeAll(async () => {
    // A minimal mail server that keeps what it receives.
    smtp = createServer((socket) => {
      let data = false;
      socket.write("220 test\r\n");
      socket.on("data", (chunk) => {
        const text = chunk.toString();
        if (data) {
          mail.push(text);
          if (text.includes("\r\n.\r\n")) {
            data = false;
            socket.write("250 ok\r\n");
          }
        } else if (/^DATA/i.test(text)) {
          data = true;
          socket.write("354 go\r\n");
        } else if (/^QUIT/i.test(text)) socket.end("221 bye\r\n");
        else socket.write("250 ok\r\n");
      });
    });
    await new Promise<void>((done) => smtp.listen(0, "127.0.0.1", done));
    vi.stubEnv("SMTP_URL", `smtp://127.0.0.1:${(smtp.address() as AddressInfo).port}`);
    vi.stubEnv("EMAIL_FROM", "docs@ajaia.test");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://docs.example.com");
    await (await db()).query("DELETE FROM rate_limits");
  });

  afterAll(async () => {
    for (const id of created) await as(alice, () => document.DELETE(request("DELETE"), ctx({ id })));
    vi.unstubAllEnvs();
    smtp.close();
    await (await db()).end();
  });

  async function createDoc(content = "<p>Hello</p>") {
    const res = await as(alice, () => documents.POST(request("POST", { title: "Collab", content }), ctx({})));
    const { id } = await res.json();
    created.push(id);
    return id as string;
  }
  const share = (id: string, user: User, role: string) =>
    as(alice, () => shares.POST(request("POST", { email: user.email, role }), ctx({ id }))).then((r) => r.json());
  const load = (id: string, user = alice) => as(user, () => document.GET(request("GET"), ctx({ id }))).then((r) => r.json());

  function provider(id: string, user: User, epoch: number, canEdit = true) {
    return new SyncProvider(epoch, canEdit, async (body: SyncRequest) => {
      const res = await as(user, () => sync.POST(request("POST", body, `/api/documents/${id}/sync`), ctx({ id })));
      const json = await res.json();
      if (!res.ok) throw Object.assign(new Error(json.error), { status: res.status });
      return json as SyncResponse;
    });
  }
  const seedWith = (text: string) => () => {
    const doc = new Y.Doc();
    doc.getText("t").insert(0, text);
    return Y.encodeStateAsUpdate(doc);
  };
  const read = (p: SyncProvider) => p.doc.getText("t").toString();

  it("merges two people's edits and only seeds the document once", async () => {
    const id = await createDoc();
    await share(id, bob, "editor");
    const a = provider(id, alice, 0);
    const b = provider(id, bob, 0);
    await Promise.all([a.connect(seedWith("Hello")), b.connect(seedWith("Hello"))]);
    expect(read(a)).toBe("Hello");
    expect(read(b)).toBe("Hello");

    // Both type before either has seen the other's change.
    a.doc.getText("t").insert(0, "A ");
    b.doc.getText("t").insert(5, " B");
    await a.flush();
    await b.flush();
    await a.sync();
    expect(read(a)).toBe("A Hello B");
    expect(read(b)).toBe("A Hello B");
    expect(a.status.peers.map((p) => p.name)).toEqual(["Bob Smith"]);
    a.destroy();
    b.destroy();
  });

  it("does not let an older save overwrite a newer one", async () => {
    const id = await createDoc();
    const save = (content: string, syncCursor: number) =>
      as(alice, () => document.PATCH(request("PATCH", { content, epoch: 0, syncCursor }), ctx({ id })));
    await save("<p>newer</p>", 20);
    await save("<p>older</p>", 10);
    expect((await load(id)).content).toBe("<p>newer</p>");
    expect((await load(id)).epoch).toBe(0);
  });

  it("keeps viewers and commenters read-only, and notices lost access", async () => {
    const id = await createDoc();
    await share(id, bob, "commenter");
    const owner = provider(id, alice, 0);
    await owner.connect(seedWith("Hello"));
    const res = await as(bob, () =>
      sync.POST(request("POST", { clientId: 7, epoch: 0, since: 0, updates: "AAA=" }), ctx({ id })),
    );
    expect(res.status).toBe(403);

    const reader = provider(id, bob, 0, false);
    const gone = vi.fn();
    reader.onGone = gone;
    await reader.connect();
    expect(read(reader)).toBe("Hello");
    await as(alice, () => shares.DELETE(new Request(`http://test/api?userId=${bob.id}`, { method: "DELETE" }), ctx({ id })));
    await reader.sync().catch(() => {});
    expect(gone).toHaveBeenCalled();
    owner.destroy();
  });

  it("keeps version history and restores without losing anything", async () => {
    const id = await createDoc("<p>Start</p>");
    await share(id, bob, "editor");
    await as(alice, () => document.PATCH(request("PATCH", { content: "<p>One</p>" }), ctx({ id })));
    await as(alice, () => document.PATCH(request("PATCH", { content: "<p>Two</p>" }), ctx({ id })));
    await as(bob, () => document.PATCH(request("PATCH", { content: "<p>Bob</p>" }), ctx({ id })));
    await as(alice, () => versions.POST(request("POST", { label: "Approved" }), ctx({ id })));

    const list = async () => (await as(alice, () => versions.GET(request("GET"), ctx({ id })))).json();
    let history = (await list()).versions as { id: number; kind: string; label: string | null; authorName: string }[];
    // Alice's two quick saves are one version; the original and Bob's change are their own.
    expect(history.map((v) => v.kind)).toEqual(["named", "auto", "auto", "original"]);
    expect(history[1].authorName).toBe("Bob Smith");

    const before = await load(id);
    const open = provider(id, alice, before.epoch);
    await open.connect(seedWith("Bob"));
    const reset = vi.fn();
    open.onReset = reset;

    const original = history.at(-1)!;
    const res = await as(bob, () => restore.POST(request("POST"), ctx({ id, versionId: String(original.id) })));
    expect(res.status).toBe(200);
    const after = await load(id);
    expect(after.content).toBe("<p>Start</p>");
    expect(after.epoch).toBe(before.epoch + 1);
    history = (await list()).versions;
    expect(history).toHaveLength(5);
    expect(history[0].kind).toBe("restore");

    // Open editors are told to reload, and their stale saves are refused.
    await open.sync();
    expect(reset).toHaveBeenCalled();
    const stale = await as(alice, () => document.PATCH(request("PATCH", { content: "<p>x</p>", epoch: before.epoch, syncCursor: 999 }), ctx({ id })));
    expect(stale.status).toBe(409);

    await share(id, carol, "viewer");
    expect((await as(carol, () => versions.GET(request("GET"), ctx({ id })))).status).toBe(403);
  });

  it("handles comment threads with the right permissions", async () => {
    const id = await createDoc();
    await share(id, bob, "commenter");
    await share(id, carol, "viewer");
    const add = (user: User, body: object) => as(user, () => comments.POST(request("POST", body), ctx({ id })));

    expect((await add(carol, { body: "no" })).status).toBe(403);
    const first = await (await add(bob, { body: "Check this", quote: "Hello", position: 1 })).json();
    const threadId = first.comments[0].id as string;
    const replied = await (await add(alice, { body: "Done", parentId: threadId })).json();
    const replyId = replied.comments[1].id as string;
    expect((await add(alice, { body: "nested", parentId: replyId })).status).toBe(400);
    expect((await add(alice, { body: "   " })).status).toBe(400);

    const resolved = await (
      await as(bob, () => comment.PATCH(request("PATCH", { resolved: true }), ctx({ id, commentId: threadId })))
    ).json();
    expect(resolved.comments[0].resolved).toBe(true);
    expect((await as(bob, () => comment.DELETE(request("DELETE"), ctx({ id, commentId: replyId })))).status).toBe(403);
    const left = await (await as(alice, () => comment.DELETE(request("DELETE"), ctx({ id, commentId: threadId })))).json();
    expect(left.comments).toEqual([]);
    // Comments never change the document itself.
    expect((await load(id)).content).toBe("<p>Hello</p>");
  });

  it("serves images only to people with access, and copies keep their pictures", async () => {
    const id = await createDoc();
    const form = new FormData();
    form.append("file", new File([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1])], "a.png"));
    const uploaded = await as(alice, () => images.POST(new Request("http://test/api/x/images", { method: "POST", body: form }), ctx({ id })));
    expect(uploaded.status).toBe(201);
    const { src } = await uploaded.json();
    const imageId = src.split("/").pop() as string;
    const get = (user: User, target = imageId) => as(user, () => image.GET(request("GET"), ctx({ imageId: target })));

    expect((await get(bob)).status).toBe(404);
    await share(id, bob, "viewer");
    const served = await get(bob);
    expect(served.headers.get("content-type")).toBe("image/png");

    const copy = await (await as(bob, () => documents.POST(request("POST", { content: `<img src="${src}">` }), ctx({})))).json();
    const copied = (await load(copy.id, bob)).content as string;
    expect(copied).toMatch(/\/api\/images\/[0-9a-f-]{36}/);
    expect(copied).not.toContain(imageId);
    await as(bob, () => document.DELETE(request("DELETE"), ctx({ id: copy.id })));
  });

  it("emails someone the first time a document is shared with them", async () => {
    const id = await createDoc();
    mail.length = 0;
    const first = await share(id, bob, "editor");
    expect(first).toMatchObject({ emailed: true, emailEnabled: true });
    const sent = mail.join("");
    expect(sent).toContain("To: bob@ajaia.test");
    expect(sent).toContain(`https://docs.example.com/docs/${id}`);
    expect((await share(id, bob, "viewer")).emailed).toBe(false);
  });

  it("limits how fast one person can write", async () => {
    const who = `test-${Date.now()}`;
    await enforceRateLimit(who, "share", 2);
    await enforceRateLimit(who, "share", 2);
    await expect(enforceRateLimit(who, "share", 2)).rejects.toMatchObject({ status: 429 });
  });
});
