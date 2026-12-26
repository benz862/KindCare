import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * Liveness check described in docs/RUNBOOK.md. Intentionally returns no
 * environment, configuration, or database details.
 */
export async function GET() {
  return NextResponse.json({ status: "ok" });
}
