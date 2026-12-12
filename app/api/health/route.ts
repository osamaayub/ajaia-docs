import { NextResponse } from "next/server";
import { db } from "@/server/db";

export const dynamic = "force-dynamic";

/** Health check for uptime monitors: confirms the app and the database respond. */
export async function GET() {
  try {
    await (await db()).query("SELECT 1");
    return NextResponse.json({ status: "ok", database: "ok" });
  } catch (e) {
    console.error("Health check failed", e);
    return NextResponse.json({ status: "error", database: "unreachable" }, { status: 503 });
  }
}
