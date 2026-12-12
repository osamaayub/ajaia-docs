// SQL for version history. No permission checks here.
import { db } from "@/server/db";
import type { VersionDetail, VersionKind, VersionSummary } from "@/types";

const toSummary = (r: Record<string, unknown>): VersionSummary => ({
  id: Number(r.id),
  kind: r.kind as VersionKind,
  label: (r.label as string | null) ?? null,
  authorName: r.author_name as string,
  createdAt: (r.created_at as Date).toISOString(),
});

export async function findVersions(documentId: string): Promise<VersionSummary[]> {
  const { rows } = await (await db()).query(
    `SELECT v.id, v.kind, v.label, v.created_at, u.name AS author_name
       FROM document_versions v JOIN users u ON u.id = v.author_id
      WHERE v.document_id = $1 ORDER BY v.id DESC`,
    [documentId],
  );
  return rows.map(toSummary);
}

export async function findVersion(documentId: string, versionId: number): Promise<VersionDetail | null> {
  const { rows } = await (await db()).query(
    `SELECT v.id, v.kind, v.label, v.created_at, v.title, v.content, u.name AS author_name
       FROM document_versions v JOIN users u ON u.id = v.author_id
      WHERE v.document_id = $1 AND v.id = $2`,
    [documentId, versionId],
  );
  return rows[0] ? { ...toSummary(rows[0]), title: rows[0].title, content: rows[0].content } : null;
}
