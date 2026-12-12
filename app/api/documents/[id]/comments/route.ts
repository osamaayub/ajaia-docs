import { authedRoute, ok, readJson } from "@/server/route";
import { addComment, listComments } from "@/server/documents";
import { commentSchema } from "@/lib/validation";

type P = { id: string };

export const GET = authedRoute<P>(async ({ user, params }) => ok({ comments: await listComments(params.id, user.id) }));

export const POST = authedRoute<P>(async ({ req, user, params }) => {
  const input = commentSchema.parse(await readJson(req));
  return ok({ comments: await addComment(params.id, user.id, input) }, 201);
});
