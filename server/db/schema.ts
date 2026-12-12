import type { Pool } from "pg";
import { SEED_USERS } from "@/lib/users";

// Tables are created on first use so reviewers do not need a migration step.
export async function initSchema(pool: Pool) {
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
      CREATE TABLE IF NOT EXISTS document_versions (
        id BIGSERIAL PRIMARY KEY,
        document_id UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
        kind TEXT NOT NULL CHECK (kind IN ('original', 'auto', 'named', 'restore')),
        label TEXT,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        author_id TEXT NOT NULL REFERENCES users(id),
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
      CREATE INDEX IF NOT EXISTS document_versions_doc_idx ON document_versions(document_id, id DESC);
      CREATE TABLE IF NOT EXISTS document_comments (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        document_id UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
        parent_id UUID REFERENCES document_comments(id) ON DELETE CASCADE,
        author_id TEXT NOT NULL REFERENCES users(id),
        body TEXT NOT NULL,
        quote TEXT,
        position INTEGER,
        resolved_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
      CREATE INDEX IF NOT EXISTS document_comments_doc_idx ON document_comments(document_id);
      -- Co-editing: the Yjs updates of a document, and who has it open right now.
      CREATE TABLE IF NOT EXISTS document_updates (
        id BIGSERIAL PRIMARY KEY,
        document_id UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
        data BYTEA NOT NULL
      );
      CREATE INDEX IF NOT EXISTS document_updates_doc_idx ON document_updates(document_id, id);
      CREATE TABLE IF NOT EXISTS document_presence (
        document_id UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
        client_id BIGINT NOT NULL,
        user_id TEXT NOT NULL REFERENCES users(id),
        editing BOOLEAN NOT NULL DEFAULT false,
        awareness TEXT,
        last_seen TIMESTAMPTZ NOT NULL DEFAULT now(),
        PRIMARY KEY (document_id, client_id)
      );
      CREATE TABLE IF NOT EXISTS document_images (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        document_id UUID REFERENCES documents(id) ON DELETE SET NULL,
        owner_id TEXT NOT NULL REFERENCES users(id),
        mime TEXT NOT NULL,
        data BYTEA NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
      CREATE TABLE IF NOT EXISTS rate_limits (
        key TEXT NOT NULL,
        window_start TIMESTAMPTZ NOT NULL,
        count INTEGER NOT NULL DEFAULT 1,
        PRIMARY KEY (key, window_start)
      );
    `);
    // Changes to tables that already exist in deployed databases. Checked first, so a
    // normal start takes no table locks.
    await client.query(`
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns
                        WHERE table_schema = current_schema() AND table_name = 'documents' AND column_name = 'sync_epoch') THEN
          -- sync_epoch changes when content is replaced from outside co-editing (restore, plain API save).
          -- content_cursor is the last co-editing update included in the saved content.
          ALTER TABLE documents ADD COLUMN sync_epoch INTEGER NOT NULL DEFAULT 0;
          ALTER TABLE documents ADD COLUMN content_cursor BIGINT NOT NULL DEFAULT 0;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM pg_constraint
                        WHERE conname = 'document_shares_role_values' AND conrelid = 'document_shares'::regclass) THEN
          ALTER TABLE document_shares DROP CONSTRAINT IF EXISTS document_shares_role_check;
          ALTER TABLE document_shares ADD CONSTRAINT document_shares_role_values
            CHECK (role IN ('viewer', 'commenter', 'editor'));
        END IF;
      END $$;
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
