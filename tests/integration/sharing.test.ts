// End-to-end check of the sharing rules against a real Postgres database.
// Runs only when DATABASE_URL is set (see README), so `npm test` still works without a database.
import { afterAll, describe, expect, it } from "vitest";
import {
  createDocument,
  deleteDocument,
  getDocument,
  listDocuments,
  shareDocument,
  unshareDocument,
  updateDocument,
} from "@/server/documents";
import { db } from "@/server/db";
import { upsertUserByEmail } from "@/server/users";

const hasDb = Boolean(process.env.DATABASE_URL);

describe.skipIf(!hasDb)("document sharing (integration)", () => {
  const created: string[] = [];
  afterAll(async () => {
    for (const id of created) await deleteDocument(id, "u_alice").catch(() => {});
    await (await db()).end();
  });

  it("enforces owner, editor and viewer access end to end", async () => {
    const id = await createDocument("u_alice", "Sharing test", "<p>hello</p>");
    created.push(id);

    // Bob cannot see it before it is shared.
    await expect(getDocument(id, "u_bob")).rejects.toMatchObject({ status: 404 });

    await shareDocument(id, "u_alice", "bob@ajaia.test", "viewer");
    expect((await getDocument(id, "u_bob")).role).toBe("viewer");
    expect((await listDocuments("u_bob")).shared.map((d) => d.id)).toContain(id);
    await expect(updateDocument(id, "u_bob", { content: "<p>hack</p>" })).rejects.toMatchObject({ status: 403 });

    // Upgrade Bob to editor; now he can edit but still cannot share or delete.
    await shareDocument(id, "u_alice", "bob@ajaia.test", "editor");
    await updateDocument(id, "u_bob", { content: "<p>edited by bob</p>" });
    expect((await getDocument(id, "u_alice")).content).toBe("<p>edited by bob</p>");
    await expect(shareDocument(id, "u_bob", "carol@ajaia.test", "viewer")).rejects.toMatchObject({ status: 403 });
    await expect(deleteDocument(id, "u_bob")).rejects.toMatchObject({ status: 403 });

    // Owned vs shared lists stay separate.
    expect((await listDocuments("u_alice")).owned.map((d) => d.id)).toContain(id);
    expect((await listDocuments("u_bob")).owned.map((d) => d.id)).not.toContain(id);

    // Revoking access removes it again.
    await unshareDocument(id, "u_alice", "u_bob");
    await expect(getDocument(id, "u_bob")).rejects.toMatchObject({ status: 404 });
  });

  it("invites unknown emails and rejects sharing with the owner", async () => {
    const id = await createDocument("u_alice", "Edge cases", "");
    created.push(id);
    const email = `new-${Date.now()}@example.com`;
    await shareDocument(id, "u_alice", email, "viewer");
    // The invited person signs in later (for example with Google) and keeps their access.
    const user = await upsertUserByEmail(email.toUpperCase(), "New Person");
    expect(user.email).toBe(email);
    expect((await getDocument(id, user.id)).role).toBe("viewer");
    expect((await listDocuments(user.id)).shared.map((d) => d.id)).toContain(id);
    await expect(shareDocument(id, "u_alice", "alice@ajaia.test", "viewer")).rejects.toMatchObject({ status: 400 });
    const pool = await db();
    await pool.query("DELETE FROM document_shares WHERE user_id = $1", [user.id]);
    await pool.query("DELETE FROM users WHERE id = $1", [user.id]);
  });
});
