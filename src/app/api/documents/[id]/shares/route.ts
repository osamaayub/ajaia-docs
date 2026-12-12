import { authedRoute, ok, readJson } from "@/server/route";
import { HttpError } from "@/server/http";
import { getDocument, shareDocument, unshareDocument } from "@/server/documents";
import { shareSchema } from "@/lib/validation";

type P = { id: string };

export const POST = authedRoute<P>(async ({ req, user, params }) => {
  const { email, role } = shareSchema.parse(await readJson(req));
  await shareDocument(params.id, user.id, email, role);
  const doc = await getDocument(params.id, user.id);
  return ok({ shares: doc.shares });
});

export const DELETE = authedRoute<P>(async ({ req, user, params }) => {
  const target = new URL(req.url).searchParams.get("userId");
  if (!target) throw new HttpError(400, "userId is required");
  await unshareDocument(params.id, user.id, target);
  const doc = await getDocument(params.id, user.id);
  return ok({ shares: doc.shares });
});
