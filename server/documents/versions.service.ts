import "server-only";
import { db } from "@/server/db";
import { HttpError } from "@/server/http";
import { sanitizeDocumentHtml } from "@/lib/sanitize";
import { versionIdSchema } from "@/lib/validation";
import { authorize } from "./documents.service";
import { insertVersion, saveDocumentContent } from "./content.repository";
import * as repo from "./versions.repository";

const DENIED = "Version history is available to people who can edit";

async function load(rawDocId: string, rawVersionId: string, userId: string) {
  const doc = await authorize(rawDocId, userId, "history", DENIED);
  const id = versionIdSchema.safeParse(rawVersionId);
  const version = id.success ? await repo.findVersion(doc.id, id.data) : null;
  if (!version) throw new HttpError(404, "Version not found");
  return { doc, version };
}

export async function listVersions(rawDocId: string, userId: string) {
  const doc = await authorize(rawDocId, userId, "history", DENIED);
  return repo.findVersions(doc.id);
}

export async function getVersion(rawDocId: string, rawVersionId: string, userId: string) {
  const { version } = await load(rawDocId, rawVersionId, userId);
  return { ...version, content: sanitizeDocumentHtml(version.content) };
}

/** "Name current version": a copy that is never merged or removed. */
export async function nameVersion(rawDocId: string, userId: string, label: string) {
  const doc = await authorize(rawDocId, userId, "history", DENIED);
  await insertVersion(await db(), doc.id, { kind: "named", label, title: doc.title, content: doc.content, authorId: userId });
  return repo.findVersions(doc.id);
}

/** Restoring adds a new version on top, so nothing in the history is lost. */
export async function restoreVersion(rawDocId: string, rawVersionId: string, userId: string) {
  const { doc, version } = await load(rawDocId, rawVersionId, userId);
  const from = version.label ?? `${new Date(version.createdAt).toISOString().slice(0, 16).replace("T", " ")} UTC`;
  const result = await saveDocumentContent(doc.id, {
    content: version.content,
    authorId: userId,
    version: { kind: "restore", label: `Restored from ${from}`.slice(0, 120) },
  });
  if (result.status !== "saved") throw new HttpError(404, "Document not found");
  return { ok: true };
}
