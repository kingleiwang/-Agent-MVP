import { NextRequest, NextResponse } from "next/server";
import { deleteNoteRecord, upsertNoteFile } from "@/lib/db";
import { deleteNote, readNote, writeNote } from "@/lib/files";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const notePath = request.nextUrl.searchParams.get("path") || "";
    return NextResponse.json(readNote(notePath));
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : String(error) }, { status: 400 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const note = writeNote(body.path, body.content || "");
    upsertNoteFile({ ...note, indexStatus: "pending" });
    return NextResponse.json(note);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : String(error) }, { status: 400 });
  }
}

export async function PUT(request: NextRequest) {
  return POST(request);
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const notePath = deleteNote(body.path);
    deleteNoteRecord(notePath);
    return NextResponse.json({ ok: true, path: notePath });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : String(error) }, { status: 400 });
  }
}
