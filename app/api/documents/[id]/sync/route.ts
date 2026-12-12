import { authedRoute, ok, readJson } from "@/server/route";
import { syncDocument } from "@/server/documents";
import { syncSchema } from "@/lib/validation";

export const POST = authedRoute<{ id: string }>(async ({ req, user, params }) =>
  ok(await syncDocument(params.id, user.id, syncSchema.parse(await readJson(req)))),
);
