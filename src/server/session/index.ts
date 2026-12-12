import { cookies } from "next/headers";
import { findSeedUser, type User } from "@/lib/users";
import { HttpError } from "@/server/http";

export const SESSION_COOKIE = "ajaia_uid";

export async function getCurrentUser(): Promise<User | null> {
  const store = await cookies();
  return findSeedUser(store.get(SESSION_COOKIE)?.value);
}

export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) throw new HttpError(401, "Please sign in first");
  return user;
}
