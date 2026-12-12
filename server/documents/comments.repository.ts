// SQL for comments. No permission checks here.
import { db } from "@/server/db";
import type { CommentInfo } from "@/types";

const toComment = (r: Record<string, unknown>): CommentInfo => ({
  id: r.id as string,
  parentId: (r.parent_id as string | null) ?? null,
  authorId: r.author_id as string,
  authorName: r.author_name as string,
  body: r.body as string,
  quote: (r.quote as string | null) ?? null,
  position: (r.position as number | null) ?? null,
  resolved: r.resolved_at !== null,
  createdAt: (r.created_at as Date).toISOString(),
});

const SELECT = `SELECT c.*, u.name AS author_name FROM document_comments c JOIN users u ON u.id = c.author_id`;

export async function findComments(documentId: string): Promise<CommentInfo[]> {
  const { rows } = await (await db()).query(`${SELECT} WHERE c.document_id = $1 ORDER BY c.created_at, c.id`, [documentId]);
  return rows.map(toComment);
}

export async function findComment(documentId: string, commentId: string): Promise<CommentInfo | null> {
  const { rows } = await (await db()).query(`${SELECT} WHERE c.document_id = $1 AND c.id = $2`, [documentId, commentId]);
  return rows[0] ? toComment(rows[0]) : null;
}

/** Changes whenever a comment is added, resolved or removed, so open editors know to reload them. */
export async function commentsStamp(documentId: string): Promise<string> {
  const { rows } = await (await db()).query(
    `SELECT count(*) || ':' || COALESCE(extract(epoch FROM max(updated_at))::text, '') AS stamp
       FROM document_comments WHERE document_id = $1`,
    [documentId],
  );
  return rows[0].stamp;
}

export async function insertComment(
  documentId: string,
  authorId: string,
  c: { body: string; quote?: string; position?: number; parentId?: string },
) {
  await (await db()).query(
    `INSERT INTO document_comments (document_id, author_id, body, quote, position, parent_id)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [documentId, authorId, c.body, c.quote ?? null, c.position ?? null, c.parentId ?? null],
  );
}

export async function setCommentResolved(commentId: string, resolved: boolean) {
  await (await db()).query(
    `UPDATE document_comments SET resolved_at = CASE WHEN $2 THEN now() END, updated_at = clock_timestamp() WHERE id = $1`,
    [commentId, resolved],
  );
}

export async function deleteCommentRow(commentId: string) {
  await (await db()).query(`DELETE FROM document_comments WHERE id = $1`, [commentId]);
}
