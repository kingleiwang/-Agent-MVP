import { NextResponse } from "next/server";
import { syncIndex } from "@/lib/indexer";

export const runtime = "nodejs";

export async function POST() {
  try {
    const result = await syncIndex();
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : String(error) }, { status: 400 });
  }
}
