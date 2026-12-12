import { authedRoute, ok, readJson } from "@/server/route";
import { deleteDocument, getDocument, updateDocument } from "@/server/documents";
import { updateDocumentSchema } from "@/lib/validation";

type P = { id: string };

export const GET = authedRoute<P>(async ({ user, params }) => ok(await getDocument(params.id, user.id)));

export const PATCH = authedRoute<P>(async ({ req, user, params }) => {
  const patch = updateDocumentSchema.parse(await readJson(req));
  return ok(await updateDocument(params.id, user.id, patch));
});

export const DELETE = authedRoute<P>(async ({ user, params }) => {
  await deleteDocument(params.id, user.id);
  return ok({ ok: true });
});
