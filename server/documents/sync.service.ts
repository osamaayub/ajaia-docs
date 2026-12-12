import "server-only";
import * as Y from "yjs";
import { can, resolveRole } from "@/lib/access";
import { documentIdSchema } from "@/lib/validation";
import { HttpError } from "@/server/http";
import type { SyncRequest, SyncResponse } from "@/types";
import { findDocumentMeta, findSharesByDocument } from "./documents.repository";
import { commentsStamp } from "./comments.repository";
import * as repo from "./sync.repository";

const notFound = () => new HttpError(404, "Document not found");

/**
 * One round trip of co-editing: push local changes, pull everyone else's, say "I am here".
 * The access role is checked on every call, so removing someone takes effect within seconds.
 */
export async function syncDocument(rawId: string, userId: string, input: SyncRequest): Promise<SyncResponse> {
  const parsed = documentIdSchema.safeParse(rawId);
  if (!parsed.success) throw notFound();
  const id = parsed.data;
  const meta = await findDocumentMeta(id);
  const role = meta && resolveRole(meta.ownerId, await findSharesByDocument(id), userId);
  if (!role) throw notFound();

  if (input.updates !== undefined) {
    if (!can(role, "edit")) throw new HttpError(403, "You have view-only access to this document");
    const data = Buffer.from(input.updates, "base64");
    try {
      Y.decodeUpdate(new Uint8Array(data));
    } catch {
      throw new HttpError(400, "That change could not be read");
    }
    await repo.appendUpdate(id, input.epoch, data, input.seed ?? false);
  }

  if (input.leaving) {
    await repo.deletePresence(id, input.clientId, userId);
  } else {
    const editor = can(role, "edit");
    await repo.upsertPresence(id, input.clientId, userId, editor && (input.editing ?? false), editor ? (input.awareness ?? null) : null);
  }

  const { cursor, updates } = await repo.findUpdatesSince(id, input.since);
  const [peers, stamp, latest] = await Promise.all([repo.findPeers(id, input.clientId), commentsStamp(id), findDocumentMeta(id)]);
  if (!latest) throw notFound();
  return { epoch: latest.epoch, cursor, updates, peers, title: latest.title, role, commentsStamp: stamp };
}
