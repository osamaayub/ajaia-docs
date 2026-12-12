import { authedRoute, ok } from "@/server/route";
import { restoreVersion } from "@/server/documents";

export const POST = authedRoute<{ id: string; versionId: string }>(async ({ user, params }) =>
  ok(await restoreVersion(params.id, params.versionId, user.id)),
);
