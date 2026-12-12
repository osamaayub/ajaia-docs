// Data access only: SQL queries and row mapping. No permission checks here.
import { db } from "@/server/db";
import type { Role, ShareRole } from "@/lib/access";
import type { DocSummary, ShareInfo } from "@/types";
import { sanitizeDocumentHtml } from "@/lib/sanitize";

export interface DocumentRow {
  id: string;
  title: string;
  content: string;
  ownerId: string;
  ownerName: string;
  updatedAt: string;
  epoch: number;
}

const ENTITIES: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&nbsp;": " " };
const decodeEntities = (s: string) => s.replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (m) => ENTITIES[m] ?? m);

const iso = (d: unknown) => (d as Date).toISOString();

// First words of the document as plain text, for the dashboard preview.
const PREVIEW_SQL = `left(regexp_replace(d.content, '<[^>]+>', ' ', 'g'), 240) AS preview, left(d.content, 2500) AS preview_html`;

export async function findDocumentById(id: string): Promise<DocumentRow | null> {
  const { rows } = await (await db()).query(
    `SELECT d.id, d.title, d.content, d.owner_id, d.updated_at, d.sync_epoch, u.name AS owner_name
       FROM documents d JOIN users u ON u.id = d.owner_id WHERE d.id = $1`,
    [id],
  );
  const r = rows[0];
  return r
    ? { id: r.id, title: r.title, content: r.content, ownerId: r.owner_id, ownerName: r.owner_name, updatedAt: iso(r.updated_at), epoch: r.sync_epoch }
    : null;
}

export async function findSharesByDocument(documentId: string): Promise<ShareInfo[]> {
  const { rows } = await (await db()).query(
    `SELECT s.user_id, s.role, u.name, u.email
       FROM document_shares s JOIN users u ON u.id = s.user_id
      WHERE s.document_id = $1 ORDER BY s.created_at`,
    [documentId],
  );
  return rows.map((r) => ({ userId: r.user_id, name: r.name, email: r.email, role: r.role }));
}

const toSummary = (r: Record<string, unknown>, role: Role): DocSummary => ({
  id: r.id as string,
  title: r.title as string,
  updatedAt: iso(r.updated_at),
  ownerName: r.owner_name as string,
  role,
  shareCount: (r.share_count as number | undefined) ?? 0,
  preview: decodeEntities((r.preview as string | null) ?? "").replace(/\s+/g, " ").trim(),
  // Cut HTML can end mid-tag; the sanitizer drops the broken tail and closes open tags.
  previewHtml: sanitizeDocumentHtml((r.preview_html as string | null) ?? ""),
});

export async function findOwnedDocuments(userId: string): Promise<DocSummary[]> {
  const { rows } = await (await db()).query(
    `SELECT d.id, d.title, d.updated_at, u.name AS owner_name, ${PREVIEW_SQL},
            (SELECT count(*) FROM document_shares s WHERE s.document_id = d.id)::int AS share_count
       FROM documents d JOIN users u ON u.id = d.owner_id
      WHERE d.owner_id = $1
      ORDER BY d.updated_at DESC`,
    [userId],
  );
  return rows.map((r) => toSummary(r, "owner"));
}

export async function findSharedDocuments(userId: string): Promise<DocSummary[]> {
  const { rows } = await (await db()).query(
    `SELECT d.id, d.title, d.updated_at, u.name AS owner_name, s.role, ${PREVIEW_SQL}
       FROM document_shares s
       JOIN documents d ON d.id = s.document_id
       JOIN users u ON u.id = d.owner_id
      WHERE s.user_id = $1
      ORDER BY d.updated_at DESC`,
    [userId],
  );
  return rows.map((r) => toSummary(r, r.role as Role));
}

export async function insertDocument(ownerId: string, title: string, content: string): Promise<string> {
  const { rows } = await (await db()).query(
    `INSERT INTO documents (title, content, owner_id) VALUES ($1, $2, $3) RETURNING id`,
    [title, content, ownerId],
  );
  return rows[0].id;
}

/** The few columns a permission check or a sync needs, without the content. */
export async function findDocumentMeta(id: string) {
  const { rows } = await (await db()).query(`SELECT title, owner_id, sync_epoch FROM documents WHERE id = $1`, [id]);
  const r = rows[0];
  return r ? { title: r.title as string, ownerId: r.owner_id as string, epoch: r.sync_epoch as number } : null;
}

export async function updateTitleRow(id: string, title: string) {
  const { rows } = await (await db()).query(
    `UPDATE documents SET title = $2, updated_at = now() WHERE id = $1 RETURNING title, updated_at`,
    [id, title],
  );
  return { title: rows[0].title as string, updatedAt: iso(rows[0].updated_at) };
}

export async function deleteDocumentRow(id: string) {
  await (await db()).query(`DELETE FROM documents WHERE id = $1`, [id]);
}

export async function hasShare(documentId: string, userId: string) {
  const { rowCount } = await (await db()).query(
    `SELECT 1 FROM document_shares WHERE document_id = $1 AND user_id = $2`,
    [documentId, userId],
  );
  return Boolean(rowCount);
}

export async function upsertShare(documentId: string, userId: string, role: ShareRole) {
  await (await db()).query(
    `INSERT INTO document_shares (document_id, user_id, role) VALUES ($1, $2, $3)
     ON CONFLICT (document_id, user_id) DO UPDATE SET role = EXCLUDED.role`,
    [documentId, userId, role],
  );
}

export async function deleteShare(documentId: string, userId: string) {
  await (await db()).query(`DELETE FROM document_shares WHERE document_id = $1 AND user_id = $2`, [documentId, userId]);
}
