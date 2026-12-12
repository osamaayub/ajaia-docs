import "server-only";
import { cookies } from "next/headers";
import { findSeedUser, type User } from "@/lib/users";
import { HttpError } from "@/server/http";
import { SESSION_COOKIE } from "@/config";

export { SESSION_COOKIE };

export async function getCurrentUser(): Promise<User | null> {
  const store = await cookies();
  return findSeedUser(store.get(SESSION_COOKIE)?.value);
}

export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) throw new HttpError(401, "Please sign in first");
  return user;
}
