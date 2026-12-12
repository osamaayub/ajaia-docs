import "server-only";
import type { Pool } from "pg";
import { getPool, globalForDb } from "./pool";
import { initSchema } from "./schema";

/** Returns the shared pool, creating tables and seed users on first use. */
export async function db(): Promise<Pool> {
  const pool = getPool();
  if (!globalForDb.schemaReady) {
    globalForDb.schemaReady = initSchema(pool).catch((e) => {
      globalForDb.schemaReady = undefined; // allow a retry on the next request
      throw e;
    });
  }
  await globalForDb.schemaReady;
  return pool;
}
