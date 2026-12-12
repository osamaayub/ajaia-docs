import "server-only";
import { randomUUID } from "node:crypto";
import { db } from "@/server/db";
import type { User } from "@/types";

const toUser = (r: Record<string, string>): User => ({ id: r.id, name: r.name, email: r.email });

export async function findUserById(id: string): Promise<User | null> {
  const { rows } = await (await db()).query(`SELECT id, name, email FROM users WHERE id = $1`, [id]);
  return rows[0] ? toUser(rows[0]) : null;
}

/**
 * Finds or creates the user for a verified sign-in (for example Google).
 * Matching is by email, so someone invited before their first sign-in keeps the documents shared with them.
 */
export async function upsertUserByEmail(email: string, name: string): Promise<User> {
  const { rows } = await (await db()).query(
    `INSERT INTO users (id, name, email) VALUES ($1, $2, lower($3))
     ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
     RETURNING id, name, email`,
    [`u_${randomUUID()}`, name || email.split("@")[0], email],
  );
  return toUser(rows[0]);
}

/** Returns the user with this email, creating an invited (not yet signed-in) user if needed. */
export async function findOrInviteUserByEmail(email: string): Promise<User> {
  const { rows } = await (await db()).query(
    `INSERT INTO users (id, name, email) VALUES ($1, $2, lower($3))
     ON CONFLICT (email) DO UPDATE SET email = users.email
     RETURNING id, name, email`,
    [`u_${randomUUID()}`, email.split("@")[0], email],
  );
  return toUser(rows[0]);
}
