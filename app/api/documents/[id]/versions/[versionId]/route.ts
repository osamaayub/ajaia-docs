import { authedRoute, ok } from "@/server/route";
import { getVersion } from "@/server/documents";

export const GET = authedRoute<{ id: string; versionId: string }>(async ({ user, params }) =>
  ok(await getVersion(params.id, params.versionId, user.id)),
);
