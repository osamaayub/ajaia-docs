import { Pool } from "pg";
import { SEED_USERS } from "@/lib/users";

const globalForDb = globalThis as unknown as {
  pgPool?: Pool;
  schemaReady?: Promise<void>;
};

function getPool(): Pool {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set. See README for setup.");
  if (!globalForDb.pgPool) {
    globalForDb.pgPool = new Pool({ connectionString: url, max: 5 });
  }
  return globalForDb.pgPool;
}

// Tables are created on first use so reviewers do not need a migration step.
async function initSchema(pool: Pool) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(724001)");
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE
      );
      CREATE TABLE IF NOT EXISTS documents (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        title TEXT NOT NULL,
        content TEXT NOT NULL DEFAULT '',
        owner_id TEXT NOT NULL REFERENCES users(id),
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
      CREATE INDEX IF NOT EXISTS documents_owner_idx ON documents(owner_id);
      CREATE TABLE IF NOT EXISTS document_shares (
        document_id UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
        user_id TEXT NOT NULL REFERENCES users(id),
        role TEXT NOT NULL CHECK (role IN ('viewer', 'editor')),
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        PRIMARY KEY (document_id, user_id)
      );
      CREATE INDEX IF NOT EXISTS document_shares_user_idx ON document_shares(user_id);
    `);
    for (const u of SEED_USERS) {
      await client.query(
        `INSERT INTO users (id, name, email) VALUES ($1, $2, $3)
         ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, email = EXCLUDED.email`,
        [u.id, u.name, u.email],
      );
    }
    await client.query("COMMIT");
  } catch (e) {
    await client.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    client.release();
  }
}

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
