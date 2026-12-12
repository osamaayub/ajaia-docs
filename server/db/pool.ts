import { Pool } from "pg";

export const globalForDb = globalThis as unknown as {
  pgPool?: Pool;
  schemaReady?: Promise<void>;
};

export function getPool(): Pool {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set. See README for setup.");
  if (!globalForDb.pgPool) {
    // Small pool: serverless functions run many instances, and Neon's pooler handles fan-out.
    globalForDb.pgPool = new Pool({
      connectionString: url,
      max: 3,
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 10_000,
    });
    globalForDb.pgPool.on("error", (err) => console.error("Postgres pool error", err));
  }
  return globalForDb.pgPool;
}
