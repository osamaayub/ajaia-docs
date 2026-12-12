import { authedRoute, ok, readJson } from "@/server/route";
import { listVersions, nameVersion } from "@/server/documents";
import { versionNameSchema } from "@/lib/validation";

type P = { id: string };

export const GET = authedRoute<P>(async ({ user, params }) => ok({ versions: await listVersions(params.id, user.id) }));

export const POST = authedRoute<P>(async ({ req, user, params }) => {
  const { label } = versionNameSchema.parse(await readJson(req));
  return ok({ versions: await nameVersion(params.id, user.id, label) }, 201);
});
