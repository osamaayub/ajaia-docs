import "server-only";
import { HttpError } from "@/server/http";
import { commentIdSchema } from "@/lib/validation";
import { authorize } from "./documents.service";
import * as repo from "./comments.repository";

const DENIED = "You need comment access to do this";

async function load(documentId: string, rawCommentId: string) {
  const id = commentIdSchema.safeParse(rawCommentId);
  const comment = id.success ? await repo.findComment(documentId, id.data) : null;
  if (!comment) throw new HttpError(404, "Comment not found");
  return comment;
}

/** Everyone with access can read comments; commenting needs the comment permission. */
export async function listComments(rawDocId: string, userId: string) {
  const doc = await authorize(rawDocId, userId, "view", DENIED);
  return repo.findComments(doc.id);
}

export async function addComment(
  rawDocId: string,
  userId: string,
  input: { body: string; quote?: string; position?: number; parentId?: string },
) {
  const doc = await authorize(rawDocId, userId, "comment", DENIED);
  if (input.parentId) {
    const parent = await load(doc.id, input.parentId);
    if (parent.parentId) throw new HttpError(400, "Reply to the first comment of the thread");
  }
  await repo.insertComment(doc.id, userId, input);
  return repo.findComments(doc.id);
}

export async function resolveComment(rawDocId: string, rawCommentId: string, userId: string, resolved: boolean) {
  const doc = await authorize(rawDocId, userId, "comment", DENIED);
  const comment = await load(doc.id, rawCommentId);
  await repo.setCommentResolved(comment.id, resolved);
  return repo.findComments(doc.id);
}

export async function deleteComment(rawDocId: string, rawCommentId: string, userId: string) {
  const doc = await authorize(rawDocId, userId, "comment", DENIED);
  const comment = await load(doc.id, rawCommentId);
  if (comment.authorId !== userId && doc.role !== "owner") {
    throw new HttpError(403, "Only the author or the document owner can delete a comment");
  }
  await repo.deleteCommentRow(comment.id);
  return repo.findComments(doc.id);
}
