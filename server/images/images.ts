// Images live in Postgres and follow the permissions of the document they were added to.
import "server-only";
import { db } from "@/server/db";
import { HttpError } from "@/server/http";
import { MAX_IMAGE_BYTES } from "@/config";
import { imageIdSchema } from "@/lib/validation";

export const imageSrc = (id: string) => `/api/images/${id}`;
const SRC = /\/api\/images\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/g;

/** The type from the file's first bytes, never from its name or the browser's claim. */
export function detectImageType(data: Buffer): "image/png" | "image/jpeg" | "image/gif" | "image/webp" | null {
  if (data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return "image/jpeg";
  if (/^GIF8[79]a/.test(data.subarray(0, 6).toString("latin1"))) return "image/gif";
  if (data.subarray(0, 4).toString("latin1") === "RIFF" && data.subarray(8, 12).toString("latin1") === "WEBP") return "image/webp";
  return null;
}

/** Stores an image and returns the address to use in a document. */
export async function saveImage(ownerId: string, documentId: string | null, data: Buffer): Promise<string> {
  if (data.byteLength > MAX_IMAGE_BYTES) throw new HttpError(400, "Image is too large. The limit is 2 MB.");
  const mime = detectImageType(data);
  if (!mime) throw new HttpError(400, "Unsupported image. Use PNG, JPEG, GIF or WebP.");
  const { rows } = await (await db()).query(
    `INSERT INTO document_images (document_id, owner_id, mime, data) VALUES ($1, $2, $3, $4) RETURNING id`,
    [documentId, ownerId, mime, data],
  );
  return imageSrc(rows[0].id);
}

// The uploader, or anyone with access to the image's document.
const VISIBLE = `(i.owner_id = $2 OR EXISTS (
  SELECT 1 FROM documents d
    LEFT JOIN document_shares s ON s.document_id = d.id AND s.user_id = $2
   WHERE d.id = i.document_id AND (d.owner_id = $2 OR s.user_id IS NOT NULL)))`;

export async function getImage(rawId: string, userId: string) {
  const id = imageIdSchema.safeParse(rawId);
  if (id.success) {
    const { rows } = await (await db()).query(
      `SELECT i.mime, i.data FROM document_images i WHERE i.id = $1 AND ${VISIBLE}`,
      [id.data, userId],
    );
    if (rows[0]) return { mime: rows[0].mime as string, data: rows[0].data as Buffer };
  }
  throw new HttpError(404, "Image not found");
}

/** Gives a new document its own copy of each image it shows that the user can see. */
export async function adoptImages(documentId: string, userId: string, html: string): Promise<string> {
  let result = html;
  for (const id of new Set(Array.from(html.matchAll(SRC), (m) => m[1]))) {
    const pool = await db();
    // A freshly imported image has no document yet: claim it.
    const claimed = await pool.query(
      `UPDATE document_images SET document_id = $1 WHERE id = $2 AND owner_id = $3 AND document_id IS NULL`,
      [documentId, id, userId],
    );
    if (claimed.rowCount) continue;
    const { rows } = await pool.query(
      `INSERT INTO document_images (document_id, owner_id, mime, data)
       SELECT $3, $2, i.mime, i.data FROM document_images i WHERE i.id = $1 AND ${VISIBLE}
       RETURNING id`,
      [id, userId, documentId],
    );
    if (rows[0]) result = result.replaceAll(imageSrc(id), imageSrc(rows[0].id));
  }
  return result;
}
