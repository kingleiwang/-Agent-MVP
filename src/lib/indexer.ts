import fs from "node:fs";
import { createEmbedding } from "./clients";
import { chunkMarkdown } from "./chunker";
import { deleteNoteRecord, getNoteFile, listNoteFiles, markNoteStatus, replaceChunks, upsertNoteFile } from "./db";
import { listMarkdownFiles, readNote, resolveNotePath } from "./files";

export type SyncResult = {
  indexed: number;
  skipped: number;
  failed: Array<{ path: string; error: string }>;
  deleted: number;
};

export async function syncIndex(): Promise<SyncResult> {
  const files = listMarkdownFiles();
  const seen = new Set(files);
  const result: SyncResult = { indexed: 0, skipped: 0, failed: [], deleted: 0 };

  for (const filePath of files) {
    try {
      const note = readNote(filePath);
      const existing = getNoteFile(filePath);
      if (existing?.hash === note.hash && existing.indexStatus === "indexed") {
        result.skipped += 1;
        continue;
      }

      upsertNoteFile({ ...note, indexStatus: "pending" });
      if (!note.content.trim()) {
        throw new Error("Empty Markdown files are skipped until they contain note content.");
      }
      const chunks = chunkMarkdown(note.content);
      const embeddedChunks = [];
      for (const chunk of chunks) {
        const embedding = await createEmbedding(chunk.content);
        embeddedChunks.push({ ...chunk, embedding });
      }
      replaceChunks(filePath, embeddedChunks);
      markNoteStatus(filePath, "indexed");
      result.indexed += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      markNoteStatus(filePath, "failed", message);
      result.failed.push({ path: filePath, error: message });
    }
  }

  for (const row of listKnownNotePaths()) {
    if (!seen.has(row.path) || !fs.existsSync(row.absolutePath)) {
      deleteNoteRecord(row.path);
      result.deleted += 1;
    }
  }

  return result;
}

function listKnownNotePaths() {
  return listNoteFiles().map((row) => ({ path: row.path, absolutePath: resolveNotePath(row.path).absolutePath }));
}
