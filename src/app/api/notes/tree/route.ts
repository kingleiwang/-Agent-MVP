import { NextResponse } from "next/server";
import { buildTree } from "@/lib/files";

export const runtime = "nodejs";

export async function GET() {
  try {
    return NextResponse.json({ tree: buildTree() });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : String(error) }, { status: 400 });
  }
}
