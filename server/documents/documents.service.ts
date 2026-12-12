// Business rules: every function resolves the caller's role and checks it first.
import "server-only";
import { can, resolveRole, type Action, type ShareRole } from "@/lib/access";
import { documentIdSchema } from "@/lib/validation";
import { HttpError } from "@/server/http";
import type { DocDetail, DocLists } from "@/types";
import { sanitizeDocumentHtml } from "@/lib/sanitize";
import { findOrInviteUserByEmail } from "@/server/users";
import { adoptImages } from "@/server/images";
import { saveDocumentContent } from "./content.repository";
import * as repo from "./documents.repository";

function parseId(id: string): string {
  const r = documentIdSchema.safeParse(id);
  // Treat malformed ids like missing documents, so nothing leaks.
  if (!r.success) throw new HttpError(404, "Document not found");
  return r.data;
}

/** Loads a document the user can view. Users without access get 404, not 403. */
export async function getDocument(rawId: string, userId: string): Promise<DocDetail> {
  const doc = await repo.findDocumentById(parseId(rawId));
  if (!doc) throw new HttpError(404, "Document not found");
  const shares = await repo.findSharesByDocument(doc.id);
  const role = resolveRole(doc.ownerId, shares, userId);
  if (!role) throw new HttpError(404, "Document not found");
  return { ...doc, role, shares };
}

/** Loads the document and throws 403 unless the user may perform the action. */
export async function authorize(rawId: string, userId: string, action: Action, message: string) {
  const doc = await getDocument(rawId, userId);
  if (!can(doc.role, action)) throw new HttpError(403, message);
  return doc;
}

export async function listDocuments(userId: string): Promise<DocLists> {
  const [owned, shared] = await Promise.all([repo.findOwnedDocuments(userId), repo.findSharedDocuments(userId)]);
  return { owned, shared };
}

export async function createDocument(userId: string, title: string, content: string) {
  const clean = sanitizeDocumentHtml(content);
  const id = await repo.insertDocument(userId, title, clean);
  // Images in the new content (copy, import) become this document's own, so sharing it shares them.
  const adopted = await adoptImages(id, userId, clean);
  if (adopted !== clean) await saveDocumentContent(id, { content: adopted, authorId: userId });
  return id;
}

export interface DocumentPatch {
  title?: string;
  content?: string;
  epoch?: number;
  syncCursor?: number;
}

export async function updateDocument(rawId: string, userId: string, patch: DocumentPatch) {
  const doc = await getDocument(rawId, userId);
  if (patch.content !== undefined && !can(doc.role, "edit")) {
    throw new HttpError(403, "You have view-only access to this document");
  }
  if (patch.title !== undefined && !can(doc.role, "rename")) {
    throw new HttpError(403, "You cannot rename this document");
  }
  if (patch.content === undefined) return { ...(await repo.updateTitleRow(doc.id, patch.title!)), epoch: doc.epoch };

  const result = await saveDocumentContent(doc.id, {
    content: sanitizeDocumentHtml(patch.content),
    title: patch.title,
    authorId: userId,
    epoch: patch.epoch,
    syncCursor: patch.syncCursor,
  });
  if (result.status === "missing") throw new HttpError(404, "Document not found");
  if (result.status === "stale") throw new HttpError(409, "The document was restored or replaced. Reloading it.");
  return { title: result.title, updatedAt: result.updatedAt, epoch: result.epoch };
}

export async function deleteDocument(rawId: string, userId: string) {
  const doc = await authorize(rawId, userId, "delete", "Only the owner can delete this document");
  await repo.deleteDocumentRow(doc.id);
}

/** Returns who was given access when they did not have it before (to notify them). */
export async function shareDocument(rawId: string, userId: string, email: string, role: ShareRole) {
  const doc = await authorize(rawId, userId, "share", "Only the owner can share this document");
  // Unknown emails become invited users; they see the document once they sign in with that email.
  const target = await findOrInviteUserByEmail(email);
  if (target.id === doc.ownerId) throw new HttpError(400, "You already own this document");
  const isNew = !(await repo.hasShare(doc.id, target.id));
  await repo.upsertShare(doc.id, target.id, role);
  return { added: isNew ? target : null, document: { id: doc.id, title: doc.title } };
}

export async function unshareDocument(rawId: string, userId: string, targetUserId: string) {
  const doc = await authorize(rawId, userId, "share", "Only the owner can change sharing");
  await repo.deleteShare(doc.id, targetUserId);
}
