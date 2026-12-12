import { Pool, type PoolConfig } from "pg";

export const globalForDb = globalThis as unknown as {
  pgPool?: Pool;
  schemaReady?: Promise<void>;
};

/**
 * The pg driver treats sslmode=prefer/require/verify-ca as verify-full and prints a security
 * warning about it on every start. Ask for that behaviour explicitly instead: the connection is
 * just as secure as before (certificate checked), and the warning goes away.
 */
export function connectionOptions(url: string): Pick<PoolConfig, "connectionString" | "ssl"> {
  try {
    const parsed = new URL(url);
    const mode = parsed.searchParams.get("sslmode");
    if (mode === "prefer" || mode === "require" || mode === "verify-ca") {
      parsed.searchParams.delete("sslmode");
      return { connectionString: parsed.toString(), ssl: { rejectUnauthorized: true } };
    }
  } catch {
    // Not a URL pg can parse either; let pg report it.
  }
  return { connectionString: url };
}

export function getPool(): Pool {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set. See README for setup.");
  if (!globalForDb.pgPool) {
    // Small pool: serverless functions run many instances, and Neon's pooler handles fan-out.
    globalForDb.pgPool = new Pool({
      ...connectionOptions(url),
      max: 3,
      // Opening a connection to a remote database costs a TLS handshake (about 2 s from far away),
      // so idle connections are kept for a while instead of being reopened after every pause.
      idleTimeoutMillis: 5 * 60_000,
      keepAlive: true,
      connectionTimeoutMillis: 10_000,
    });
    globalForDb.pgPool.on("error", (err) => console.error("Postgres pool error", err));
  }
  return globalForDb.pgPool;
}
