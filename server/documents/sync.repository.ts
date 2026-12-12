// SQL for co-editing: Yjs updates and who has the document open. No permission checks here.
// An open document checks in about once a second, so each check-in is kept to a few queries.
import * as Y from "yjs";
import { db, transaction } from "@/server/db";
import { COMPACT_AFTER_UPDATES, PRESENCE_TTL_SECONDS } from "@/config";
import type { Peer, ShareRole } from "@/types";

/** What a check-in needs to decide access, in one query. */
export async function findSyncAccess(documentId: string, userId: string) {
  const { rows } = await (await db()).query(
    `SELECT d.owner_id, s.role
       FROM documents d LEFT JOIN document_shares s ON s.document_id = d.id AND s.user_id = $2
      WHERE d.id = $1`,
    [documentId, userId],
  );
  return rows[0] ? { ownerId: rows[0].owner_id as string, shareRole: (rows[0].role as ShareRole | null) ?? null } : null;
}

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

/** Says "I am here" (or "I left"), and clears out people who stopped checking in. One statement. */
export async function touchPresence(
  documentId: string,
  clientId: number,
  userId: string,
  presence: { editing: boolean; awareness: string | null } | "leaving",
) {
  const expire = `DELETE FROM document_presence WHERE document_id = $1 AND last_seen < now() - make_interval(secs => ${PRESENCE_TTL_SECONDS})`;
  if (presence === "leaving") {
    await (await db()).query(
      `WITH expired AS (${expire})
       DELETE FROM document_presence WHERE document_id = $1 AND client_id = $2 AND user_id = $3`,
      [documentId, clientId, userId],
    );
    return;
  }
  await (await db()).query(
    `WITH expired AS (${expire})
     INSERT INTO document_presence (document_id, client_id, user_id, editing, awareness)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (document_id, client_id) DO UPDATE
       SET editing = EXCLUDED.editing, awareness = COALESCE(EXCLUDED.awareness, document_presence.awareness), last_seen = now()
       WHERE document_presence.user_id = EXCLUDED.user_id`,
    [documentId, clientId, userId, presence.editing, presence.awareness],
  );
}

/** Everything a check-in sends back, in one query. */
export async function readSyncState(documentId: string, clientId: number, since: number) {
  const { rows } = await (await db()).query(
    `SELECT d.sync_epoch, d.title,
            (SELECT count(*) || ':' || COALESCE(extract(epoch FROM max(c.updated_at))::text, '')
               FROM document_comments c WHERE c.document_id = d.id) AS comments_stamp,
            (SELECT COALESCE(json_agg(json_build_object('id', u.id, 'data', replace(encode(u.data, 'base64'), E'\\n', '')) ORDER BY u.id), '[]')
               FROM document_updates u WHERE u.document_id = d.id AND u.id > $3) AS updates,
            (SELECT COALESCE(json_agg(json_build_object(
                      'clientId', p.client_id, 'userId', p.user_id, 'name', us.name, 'editing', p.editing, 'awareness', p.awareness)
                    ORDER BY us.name, p.client_id), '[]')
               FROM document_presence p JOIN users us ON us.id = p.user_id
              WHERE p.document_id = d.id AND p.client_id <> $2
                AND p.last_seen >= now() - make_interval(secs => ${PRESENCE_TTL_SECONDS})) AS peers
       FROM documents d WHERE d.id = $1`,
    [documentId, clientId, since],
  );
  const r = rows[0];
  if (!r) return null;
  const updates = r.updates as { id: number; data: string }[];
  return {
    epoch: r.sync_epoch as number,
    title: r.title as string,
    commentsStamp: r.comments_stamp as string,
    cursor: updates.length ? Number(updates[updates.length - 1].id) : since,
    updates: updates.map((u) => u.data),
    peers: (r.peers as Peer[]).map((p) => ({ ...p, clientId: Number(p.clientId) })),
  };
}
