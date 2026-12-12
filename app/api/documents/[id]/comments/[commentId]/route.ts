import { authedRoute, ok, readJson } from "@/server/route";
import { deleteComment, resolveComment } from "@/server/documents";
import { resolveCommentSchema } from "@/lib/validation";

type P = { id: string; commentId: string };

export const PATCH = authedRoute<P>(async ({ req, user, params }) => {
  const { resolved } = resolveCommentSchema.parse(await readJson(req));
  return ok({ comments: await resolveComment(params.id, params.commentId, user.id, resolved) });
});

export const DELETE = authedRoute<P>(async ({ user, params }) =>
  ok({ comments: await deleteComment(params.id, params.commentId, user.id) }),
);
