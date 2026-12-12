// SQL for co-editing: Yjs updates and who has the document open. No permission checks here.
import * as Y from "yjs";
import { db, transaction } from "@/server/db";
import { COMPACT_AFTER_UPDATES, PRESENCE_TTL_SECONDS } from "@/config";
import type { Peer } from "@/types";

/**
 * Stores an update. Ignored if the epoch is out of date, or if it is a seed and the shared state
 * already exists (only the first seed wins, so content is never duplicated).
 */
export function appendUpdate(documentId: string, epoch: number, data: Buffer, seed: boolean): Promise<void> {
  return transaction(async (client) => {
    // Locking the document row makes ids of one document commit in order.
    const { rows } = await client.query(`SELECT sync_epoch FROM documents WHERE id = $1 FOR UPDATE`, [documentId]);
    if (rows[0]?.sync_epoch !== epoch) return;
    const counted = await client.query(`SELECT count(*)::int AS n FROM document_updates WHERE document_id = $1`, [documentId]);
    const count: number = counted.rows[0].n;
    if (seed && count > 0) return;

    let stored = data;
    if (count >= COMPACT_AFTER_UPDATES) {
      const old = await client.query(`SELECT data FROM document_updates WHERE document_id = $1 ORDER BY id`, [documentId]);
      stored = Buffer.from(Y.mergeUpdates([...old.rows.map((r) => new Uint8Array(r.data)), new Uint8Array(data)]));
      await client.query(`DELETE FROM document_updates WHERE document_id = $1`, [documentId]);
    }
    await client.query(`INSERT INTO document_updates (document_id, data) VALUES ($1, $2)`, [documentId, stored]);
  });
}

export async function findUpdatesSince(documentId: string, since: number) {
  const { rows } = await (await db()).query(
    `SELECT id, data FROM document_updates WHERE document_id = $1 AND id > $2 ORDER BY id`,
    [documentId, since],
  );
  return {
    cursor: rows.length ? Number(rows[rows.length - 1].id) : since,
    updates: rows.map((r) => (r.data as Buffer).toString("base64")),
  };
}

export async function upsertPresence(documentId: string, clientId: number, userId: string, editing: boolean, awareness: string | null) {
  await (await db()).query(
    `INSERT INTO document_presence (document_id, client_id, user_id, editing, awareness)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (document_id, client_id) DO UPDATE
       SET editing = EXCLUDED.editing, awareness = COALESCE(EXCLUDED.awareness, document_presence.awareness), last_seen = now()
       WHERE document_presence.user_id = EXCLUDED.user_id`,
    [documentId, clientId, userId, editing, awareness],
  );
}

export async function deletePresence(documentId: string, clientId: number, userId: string) {
  await (await db()).query(
    `DELETE FROM document_presence WHERE document_id = $1 AND client_id = $2 AND user_id = $3`,
    [documentId, clientId, userId],
  );
}

/** Other open copies of the document. Stale rows are removed on the way. */
export async function findPeers(documentId: string, clientId: number): Promise<Peer[]> {
  const pool = await db();
  await pool.query(
    `DELETE FROM document_presence WHERE document_id = $1 AND last_seen < now() - make_interval(secs => $2)`,
    [documentId, PRESENCE_TTL_SECONDS],
  );
  const { rows } = await pool.query(
    `SELECT p.client_id, p.user_id, p.editing, p.awareness, u.name
       FROM document_presence p JOIN users u ON u.id = p.user_id
      WHERE p.document_id = $1 AND p.client_id <> $2 ORDER BY u.name, p.client_id`,
    [documentId, clientId],
  );
  return rows.map((r) => ({
    clientId: Number(r.client_id),
    userId: r.user_id,
    name: r.name,
    editing: r.editing,
    awareness: r.awareness,
  }));
}
