import "server-only";
import * as Y from "yjs";
import { can, resolveRole } from "@/lib/access";
import { documentIdSchema } from "@/lib/validation";
import { HttpError } from "@/server/http";
import type { SyncRequest, SyncResponse } from "@/types";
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
  const access = await repo.findSyncAccess(id, userId);
  const role = access && resolveRole(access.ownerId, access.shareRole ? [{ userId, role: access.shareRole }] : [], userId);
  if (!role) throw notFound();
  const editor = can(role, "edit");

  if (input.updates !== undefined) {
    if (!editor) throw new HttpError(403, "You have view-only access to this document");
    const data = Buffer.from(input.updates, "base64");
    try {
      Y.decodeUpdate(new Uint8Array(data));
    } catch {
      throw new HttpError(400, "That change could not be read");
    }
    await repo.appendUpdate(id, input.epoch, data, input.seed ?? false);
  }

  await repo.touchPresence(
    id,
    input.clientId,
    userId,
    input.leaving ? "leaving" : { editing: editor && (input.editing ?? false), awareness: editor ? (input.awareness ?? null) : null },
  );

  const state = await repo.readSyncState(id, input.clientId, input.since);
  if (!state) throw notFound();
  return { ...state, role };
}
