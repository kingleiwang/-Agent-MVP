import { NextRequest, NextResponse } from "next/server";
import { createReviewReport } from "@/lib/review";
import type { ReviewScope, ReviewType } from "@/types";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const type = (body.type || "daily") as ReviewType;
    const scope = (body.scope || "today") as ReviewScope;
    const report = await createReviewReport(type, scope, body.scopePath);
    return NextResponse.json(report);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : String(error) }, { status: 400 });
  }
}
