import { z } from "zod";
import { findSeedUser } from "@/lib/users";
import { SESSION_COOKIE, SESSION_MAX_AGE_SECONDS } from "@/config";
import { HttpError } from "@/server/http";
import { ok, readJson, route } from "@/server/route";

const bodySchema = z.object({ userId: z.string() });

export const POST = route(async ({ req }) => {
  const { userId } = bodySchema.parse(await readJson(req));
  const user = findSeedUser(userId);
  if (!user) throw new HttpError(400, "Unknown user");
  const res = ok({ user });
  res.cookies.set(SESSION_COOKIE, user.id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
  return res;
});

export const DELETE = route(async () => {
  const res = ok({ ok: true });
  res.cookies.delete(SESSION_COOKIE);
  return res;
});
