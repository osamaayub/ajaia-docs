// Saving document content, together with its version history. SQL only, no permission checks.
import type { PoolClient } from "pg";
import { transaction } from "@/server/db";
import { MAX_AUTO_VERSIONS, VERSION_WINDOW_SECONDS } from "@/config";
import type { VersionKind } from "@/types";

export interface SaveInput {
  content: string;
  title?: string;
  authorId: string;
  /** The co-editing generation the editor works in. */
  epoch?: number;
  /** The last co-editing update the content includes. Absent for saves from outside co-editing. */
  syncCursor?: number;
  version?: { kind: "restore"; label: string };
}

export type SaveResult =
  | { status: "missing" }
  | { status: "stale" }
  | { status: "saved" | "behind"; title: string; updatedAt: string; epoch: number };

const iso = (d: unknown) => (d as Date).toISOString();

export async function insertVersion(
  client: Pick<PoolClient, "query">,
  documentId: string,
  v: { kind: VersionKind; label?: string; title: string; content: string; authorId: string; createdAt?: Date },
) {
  await client.query(
    `INSERT INTO document_versions (document_id, kind, label, title, content, author_id, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, COALESCE($7, now()))`,
    [documentId, v.kind, v.label ?? null, v.title, v.content, v.authorId, v.createdAt ?? null],
  );
}

/** Keeps one "auto" version per person per window, so typing does not flood the history. */
async function recordVersion(client: PoolClient, id: string, before: Record<string, unknown>, title: string, input: SaveInput) {
  const { rows } = await client.query(
    `SELECT id, kind, author_id, created_at > now() - make_interval(secs => $2) AS recent
       FROM document_versions WHERE document_id = $1 ORDER BY id DESC LIMIT 1`,
    [id, VERSION_WINDOW_SECONDS],
  );
  const latest = rows[0];
  // The first change to a document with content (template, import) keeps what it looked like before.
  if (!latest && before.content && before.content !== "<p></p>") {
    await insertVersion(client, id, {
      kind: "original",
      title: before.title as string,
      content: before.content as string,
      authorId: before.owner_id as string,
      createdAt: before.updated_at as Date,
    });
  }
  if (input.version) {
    await insertVersion(client, id, { ...input.version, title, content: input.content, authorId: input.authorId });
  } else if (latest?.kind === "auto" && latest.author_id === input.authorId && latest.recent) {
    await client.query(`UPDATE document_versions SET title = $2, content = $3 WHERE id = $1`, [latest.id, title, input.content]);
  } else {
    await insertVersion(client, id, { kind: "auto", title, content: input.content, authorId: input.authorId });
  }
  await client.query(
    `DELETE FROM document_versions WHERE id IN (
       SELECT id FROM document_versions WHERE document_id = $1 AND kind = 'auto' ORDER BY id DESC OFFSET $2)`,
    [id, MAX_AUTO_VERSIONS],
  );
}

export function saveDocumentContent(id: string, input: SaveInput): Promise<SaveResult> {
  return transaction(async (client): Promise<SaveResult> => {
    // The row lock also orders co-editing updates and saves for this document.
    const { rows } = await client.query(
      `SELECT title, content, owner_id, updated_at, sync_epoch, content_cursor FROM documents WHERE id = $1 FOR UPDATE`,
      [id],
    );
    const before = rows[0];
    if (!before) return { status: "missing" };
    if (input.epoch !== undefined && input.epoch !== before.sync_epoch) return { status: "stale" };

    const unchanged = { title: before.title as string, updatedAt: iso(before.updated_at), epoch: before.sync_epoch as number };
    const coediting = input.syncCursor !== undefined;
    // Someone has already saved content that includes newer changes than this one.
    if (coediting && input.syncCursor! < Number(before.content_cursor)) return { status: "behind", ...unchanged };

    const title = input.title ?? (before.title as string);
    if (input.content === before.content && title === before.title) {
      if (coediting) await client.query(`UPDATE documents SET content_cursor = $2 WHERE id = $1`, [id, input.syncCursor]);
      return { status: "saved", ...unchanged };
    }
    if (input.content !== before.content) await recordVersion(client, id, before, title, input);

    // Content that did not come from co-editing replaces the shared state: open editors reload.
    const replaces = !coediting && input.content !== before.content;
    if (replaces) await client.query(`DELETE FROM document_updates WHERE document_id = $1`, [id]);
    const updated = await client.query(
      `UPDATE documents
          SET content = $2, title = $3, updated_at = now(), sync_epoch = sync_epoch + $4, content_cursor = $5
        WHERE id = $1
        RETURNING updated_at, sync_epoch`,
      [id, input.content, title, replaces ? 1 : 0, coediting ? input.syncCursor : replaces ? 0 : before.content_cursor],
    );
    return { status: "saved", title, updatedAt: iso(updated.rows[0].updated_at), epoch: updated.rows[0].sync_epoch };
  });
}
