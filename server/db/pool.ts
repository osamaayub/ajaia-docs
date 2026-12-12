import { Pool } from "pg";

export const globalForDb = globalThis as unknown as {
  pgPool?: Pool;
  schemaReady?: Promise<void>;
};

export function getPool(): Pool {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set. See README for setup.");
  if (!globalForDb.pgPool) {
    globalForDb.pgPool = new Pool({ connectionString: url, max: 5 });
  }
  return globalForDb.pgPool;
}
