import { authedRoute, ok, readJson } from "@/server/route";
import { createDocument, listDocuments } from "@/server/documents";
import { createDocumentSchema } from "@/lib/validation";

export const GET = authedRoute(async ({ user }) => ok(await listDocuments(user.id)));

export const POST = authedRoute(async ({ req, user }) => {
  const body = createDocumentSchema.parse(await readJson(req));
  const id = await createDocument(user.id, body.title ?? "Untitled document", body.content ?? "");
  return ok({ id }, 201);
});
