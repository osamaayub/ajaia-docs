import "server-only";
import { auth } from "@/server/auth";
import { findUserById } from "@/server/users";
import { HttpError } from "@/server/http";
import { maySignIn } from "@/server/policy";
import type { User } from "@/types";

/** The signed-in user, read from the Auth.js session and confirmed against the database. */
export async function getCurrentUser(): Promise<User | null> {
  const session = await auth();
  const id = session?.user?.id;
  if (!id) return null;
  const user = await findUserById(id);
  return user && maySignIn(user) ? user : null;
}

export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) throw new HttpError(401, "Please sign in first");
  return user;
}
