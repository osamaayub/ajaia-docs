// Fixed one-minute windows kept in Postgres, so the limit holds across serverless instances.
import "server-only";
import { db } from "@/server/db";
import { HttpError } from "@/server/http";
import { RATE_LIMITS, type RateBucket } from "@/config";

export function bucketFor(method: string, pathname: string): RateBucket | null {
  if (method === "GET" || method === "HEAD") return null;
  if (pathname.endsWith("/sync")) return "sync";
  if (pathname.endsWith("/shares")) return "share";
  if (pathname.endsWith("/images") || pathname.endsWith("/import")) return "upload";
  return "write";
}

export async function enforceRateLimit(userId: string, bucket: RateBucket, limit: number = RATE_LIMITS[bucket]) {
  const key = `${bucket}:${userId}`;
  const pool = await db();
  const { rows } = await pool.query(
    `INSERT INTO rate_limits (key, window_start) VALUES ($1, date_trunc('minute', now()))
     ON CONFLICT (key, window_start) DO UPDATE SET count = rate_limits.count + 1
     RETURNING count`,
    [key],
  );
  // First request of a new window: forget the old ones.
  if (rows[0].count === 1) {
    await pool.query(`DELETE FROM rate_limits WHERE key = $1 AND window_start < date_trunc('minute', now())`, [key]);
  }
  if (rows[0].count > limit) throw new HttpError(429, "Too many requests. Wait a minute and try again.");
}
