import { db } from "@/server/db";
import { can, resolveRole, type Role, type ShareRole } from "@/lib/access";
import type { DocDetail, DocLists, DocSummary, ShareInfo } from "@/types";
import { HttpError } from "@/server/http";
import { documentIdSchema } from "@/lib/validation";

function parseId(id: string): string {
  const r = documentIdSchema.safeParse(id);
  // Treat malformed ids like missing documents, so we never leak anything.
  if (!r.success) throw new HttpError(404, "Document not found");
  return r.data;
}

export async function listDocuments(userId: string): Promise<DocLists> {
  const pool = await db();
  const owned = await pool.query(
    `SELECT d.id, d.title, d.updated_at, u.name AS owner_name,
            (SELECT count(*) FROM document_shares s WHERE s.document_id = d.id)::int AS share_count
       FROM documents d JOIN users u ON u.id = d.owner_id
      WHERE d.owner_id = $1
      ORDER BY d.updated_at DESC`,
    [userId],
  );
  const shared = await pool.query(
    `SELECT d.id, d.title, d.updated_at, u.name AS owner_name, s.role
       FROM document_shares s
       JOIN documents d ON d.id = s.document_id
       JOIN users u ON u.id = d.owner_id
      WHERE s.user_id = $1
      ORDER BY d.updated_at DESC`,
    [userId],
  );
  const map = (r: Record<string, unknown>, role: Role): DocSummary => ({
    id: r.id as string,
    title: r.title as string,
    updatedAt: (r.updated_at as Date).toISOString(),
    ownerName: r.owner_name as string,
    role,
    shareCount: (r.share_count as number) ?? 0,
  });
  return {
    owned: owned.rows.map((r) => map(r, "owner")),
    shared: shared.rows.map((r) => map(r, r.role as Role)),
  };
}

export async function createDocument(userId: string, title: string, content: string) {
  const pool = await db();
  const res = await pool.query(
    `INSERT INTO documents (title, content, owner_id) VALUES ($1, $2, $3) RETURNING id`,
    [title, content, userId],
  );
  return res.rows[0].id as string;
}

export async function getDocument(rawId: string, userId: string): Promise<DocDetail> {
  const id = parseId(rawId);
  const pool = await db();
  const docRes = await pool.query(
    `SELECT d.id, d.title, d.content, d.owner_id, d.updated_at, u.name AS owner_name
       FROM documents d JOIN users u ON u.id = d.owner_id WHERE d.id = $1`,
    [id],
  );
  const doc = docRes.rows[0];
  if (!doc) throw new HttpError(404, "Document not found");

  const shareRes = await pool.query(
    `SELECT s.user_id, s.role, u.name, u.email
       FROM document_shares s JOIN users u ON u.id = s.user_id
      WHERE s.document_id = $1 ORDER BY s.created_at`,
    [id],
  );
  const shares: ShareInfo[] = shareRes.rows.map((r) => ({
    userId: r.user_id,
    name: r.name,
    email: r.email,
    role: r.role,
  }));

  const role = resolveRole(doc.owner_id, shares, userId);
  // 404 instead of 403 so users cannot probe which documents exist.
  if (!can(role, "view")) throw new HttpError(404, "Document not found");

  return {
    id: doc.id,
    title: doc.title,
    content: doc.content,
    ownerId: doc.owner_id,
    ownerName: doc.owner_name,
    updatedAt: (doc.updated_at as Date).toISOString(),
    role: role!,
    shares,
  };
}

export async function updateDocument(
  rawId: string,
  userId: string,
  patch: { title?: string; content?: string },
) {
  const doc = await getDocument(rawId, userId);
  if (patch.content !== undefined && !can(doc.role, "edit")) {
    throw new HttpError(403, "You have view-only access to this document");
  }
  if (patch.title !== undefined && !can(doc.role, "rename")) {
    throw new HttpError(403, "You cannot rename this document");
  }
  const pool = await db();
  const res = await pool.query(
    `UPDATE documents
        SET title = COALESCE($2, title),
            content = COALESCE($3, content),
            updated_at = now()
      WHERE id = $1
      RETURNING title, updated_at`,
    [doc.id, patch.title ?? null, patch.content ?? null],
  );
  return { title: res.rows[0].title as string, updatedAt: (res.rows[0].updated_at as Date).toISOString() };
}

export async function deleteDocument(rawId: string, userId: string) {
  const doc = await getDocument(rawId, userId);
  if (!can(doc.role, "delete")) throw new HttpError(403, "Only the owner can delete this document");
  const pool = await db();
  await pool.query(`DELETE FROM documents WHERE id = $1`, [doc.id]);
}

export async function shareDocument(rawId: string, userId: string, email: string, role: ShareRole) {
  const doc = await getDocument(rawId, userId);
  if (!can(doc.role, "share")) throw new HttpError(403, "Only the owner can share this document");
  const pool = await db();
  const target = await pool.query(`SELECT id FROM users WHERE lower(email) = lower($1)`, [email]);
  const targetId = target.rows[0]?.id as string | undefined;
  if (!targetId) throw new HttpError(404, `No user found with email ${email}`);
  if (targetId === doc.ownerId) throw new HttpError(400, "You already own this document");
  await pool.query(
    `INSERT INTO document_shares (document_id, user_id, role) VALUES ($1, $2, $3)
     ON CONFLICT (document_id, user_id) DO UPDATE SET role = EXCLUDED.role`,
    [doc.id, targetId, role],
  );
}

export async function unshareDocument(rawId: string, userId: string, targetUserId: string) {
  const doc = await getDocument(rawId, userId);
  if (!can(doc.role, "share")) throw new HttpError(403, "Only the owner can change sharing");
  const pool = await db();
  await pool.query(`DELETE FROM document_shares WHERE document_id = $1 AND user_id = $2`, [
    doc.id,
    targetUserId,
  ]);
}
