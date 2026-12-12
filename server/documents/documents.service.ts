// Business rules: every function resolves the caller's role and checks it first.
import "server-only";
import { can, resolveRole, type Action, type ShareRole } from "@/lib/access";
import { documentIdSchema } from "@/lib/validation";
import { HttpError } from "@/server/http";
import type { DocDetail, DocLists } from "@/types";
import { sanitizeDocumentHtml } from "@/lib/sanitize";
import { findOrInviteUserByEmail } from "@/server/users";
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
async function authorize(rawId: string, userId: string, action: Action, message: string) {
  const doc = await getDocument(rawId, userId);
  if (!can(doc.role, action)) throw new HttpError(403, message);
  return doc;
}

export async function listDocuments(userId: string): Promise<DocLists> {
  const [owned, shared] = await Promise.all([repo.findOwnedDocuments(userId), repo.findSharedDocuments(userId)]);
  return { owned, shared };
}

export function createDocument(userId: string, title: string, content: string) {
  return repo.insertDocument(userId, title, sanitizeDocumentHtml(content));
}

export async function updateDocument(rawId: string, userId: string, patch: { title?: string; content?: string }) {
  const doc = await getDocument(rawId, userId);
  if (patch.content !== undefined && !can(doc.role, "edit")) {
    throw new HttpError(403, "You have view-only access to this document");
  }
  if (patch.title !== undefined && !can(doc.role, "rename")) {
    throw new HttpError(403, "You cannot rename this document");
  }
  return repo.updateDocumentRow(doc.id, {
    title: patch.title,
    content: patch.content === undefined ? undefined : sanitizeDocumentHtml(patch.content),
  });
}

export async function deleteDocument(rawId: string, userId: string) {
  const doc = await authorize(rawId, userId, "delete", "Only the owner can delete this document");
  await repo.deleteDocumentRow(doc.id);
}

export async function shareDocument(rawId: string, userId: string, email: string, role: ShareRole) {
  const doc = await authorize(rawId, userId, "share", "Only the owner can share this document");
  // Unknown emails become invited users; they see the document once they sign in with that email.
  const target = await findOrInviteUserByEmail(email);
  if (target.id === doc.ownerId) throw new HttpError(400, "You already own this document");
  await repo.upsertShare(doc.id, target.id, role);
}

export async function unshareDocument(rawId: string, userId: string, targetUserId: string) {
  const doc = await authorize(rawId, userId, "share", "Only the owner can change sharing");
  await repo.deleteShare(doc.id, targetUserId);
}
