import "server-only";
import { NextResponse } from "next/server";
import type { User } from "@/lib/users";
import { errorResponse, readJson } from "@/server/http";
import { requireUser } from "@/server/session";
import { bucketFor, enforceRateLimit } from "@/server/ratelimit";

type Params = Record<string, string>;

interface HandlerArgs<P extends Params> {
  req: Request;
  params: P;
}

/** Wraps a route handler so every thrown error becomes a consistent JSON response. */
export function route<P extends Params = Params>(
  fn: (args: HandlerArgs<P>) => Promise<Response>,
) {
  return async (req: Request, ctx: { params: Promise<P> }) => {
    try {
      const params = ((await ctx?.params) ?? {}) as P;
      return await fn({ req, params });
    } catch (e) {
      return errorResponse(e);
    }
  };
}

/** Same as route(), but requires a signed-in user, limits how fast they can write, and passes them on. */
export function authedRoute<P extends Params = Params>(
  fn: (args: HandlerArgs<P> & { user: User }) => Promise<Response>,
) {
  return route<P>(async (args) => {
    const user = await requireUser();
    const bucket = bucketFor(args.req.method, new URL(args.req.url).pathname);
    if (bucket) await enforceRateLimit(user.id, bucket);
    return fn({ ...args, user });
  });
}

export const ok = <T>(data: T, status = 200) => NextResponse.json(data, { status });

export { readJson };
