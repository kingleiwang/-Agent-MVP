import fs from "node:fs";
import path from "node:path";
import { getDataDir } from "./config";
import type { Citation, IndexStatus, ReviewScope, ReviewType } from "@/types";

type NoteFileRow = {
  path: string;
  title: string;
  hash: string;
  mtime: number;
  size: number;
  indexStatus: IndexStatus;
  error: string | null;
  updatedAt: string;
};

type ChunkRow = {
  id: number;
  notePath: string;
  headingPath: string;
  content: string;
  embedding: string;
  tokenCount: number;
  createdAt: string;
};

type AskRow = {
  id: number;
  question: string;
  answer: string;
  citations: string;
  createdAt: string;
};

type ReportRow = {
  id: number;
  type: ReviewType;
  scope: ReviewScope;
  scopePath: string | null;
  summaryMarkdown: string;
  createdAt: string;
};

type Store = {
  nextChunkId: number;
  nextAskId: number;
  nextReportId: number;
  noteFiles: NoteFileRow[];
  noteChunks: ChunkRow[];
  askHistory: AskRow[];
  reviewReports: ReportRow[];
};

const defaultStore: Store = {
  nextChunkId: 1,
  nextAskId: 1,
  nextReportId: 1,
  noteFiles: [],
  noteChunks: [],
  askHistory: [],
  reviewReports: []
};

function storePath() {
  const dataDir = getDataDir();
  fs.mkdirSync(dataDir, { recursive: true });
  return path.join(dataDir, "notes-agent.json");
}

function readStore(): Store {
  const file = storePath();
  if (!fs.existsSync(file)) {
    writeStore(defaultStore);
    return structuredClone(defaultStore);
  }
  const parsed = JSON.parse(fs.readFileSync(file, "utf8")) as Partial<Store>;
  return {
    ...structuredClone(defaultStore),
    ...parsed,
    noteFiles: parsed.noteFiles || [],
    noteChunks: parsed.noteChunks || [],
    askHistory: parsed.askHistory || [],
    reviewReports: parsed.reviewReports || []
  };
}

function writeStore(store: Store) {
  fs.writeFileSync(storePath(), JSON.stringify(store, null, 2), "utf8");
}

export function upsertNoteFile(note: {
  path: string;
  title: string;
  hash: string;
  mtime: number;
  size: number;
  indexStatus: IndexStatus;
  error?: string | null;
}) {
  const store = readStore();
  const next: NoteFileRow = { ...note, error: note.error || null, updatedAt: new Date().toISOString() };
  const index = store.noteFiles.findIndex((row) => row.path === note.path);
  if (index >= 0) store.noteFiles[index] = next;
  else store.noteFiles.push(next);
  writeStore(store);
}

export function markNoteStatus(notePath: string, indexStatus: IndexStatus, error: string | null = null) {
  const store = readStore();
  const note = store.noteFiles.find((row) => row.path === notePath);
  if (note) {
    note.indexStatus = indexStatus;
    note.error = error;
    note.updatedAt = new Date().toISOString();
    writeStore(store);
  }
}

export function getNoteFile(notePath: string) {
  return readStore().noteFiles.find((row) => row.path === notePath);
}

export function listNoteFiles() {
  return readStore().noteFiles;
}

export function deleteNoteRecord(notePath: string) {
  const store = readStore();
  store.noteChunks = store.noteChunks.filter((row) => row.notePath !== notePath);
  store.noteFiles = store.noteFiles.filter((row) => row.path !== notePath);
  writeStore(store);
}

export function replaceChunks(
  notePath: string,
  chunks: Array<{ headingPath: string; content: string; embedding: number[]; tokenCount: number }>
) {
  const store = readStore();
  store.noteChunks = store.noteChunks.filter((row) => row.notePath !== notePath);
  for (const chunk of chunks) {
    store.noteChunks.push({
      id: store.nextChunkId,
      notePath,
      headingPath: chunk.headingPath,
      content: chunk.content,
      embedding: JSON.stringify(chunk.embedding),
      tokenCount: chunk.tokenCount,
      createdAt: new Date().toISOString()
    });
    store.nextChunkId += 1;
  }
  writeStore(store);
}

export function listChunks() {
  return readStore().noteChunks;
}

export function saveAsk(question: string, answer: string, citations: Citation[]) {
  const store = readStore();
  store.askHistory.push({
    id: store.nextAskId,
    question,
    answer,
    citations: JSON.stringify(citations),
    createdAt: new Date().toISOString()
  });
  store.nextAskId += 1;
  writeStore(store);
}

export function saveReport(type: ReviewType, scope: ReviewScope, scopePath: string | null, summaryMarkdown: string) {
  const store = readStore();
  const id = store.nextReportId;
  store.reviewReports.push({
    id,
    type,
    scope,
    scopePath,
    summaryMarkdown,
    createdAt: new Date().toISOString()
  });
  store.nextReportId += 1;
  writeStore(store);
  return id;
}

export function listReports() {
  return readStore().reviewReports.sort((a, b) => b.id - a.id).slice(0, 50);
}

export function indexStats() {
  const counts = new Map<string, number>();
  const store = readStore();
  for (const row of store.noteFiles) {
    counts.set(row.indexStatus, (counts.get(row.indexStatus) || 0) + 1);
  }
  return {
    files: Array.from(counts.entries()).map(([status, count]) => ({ status, count })),
    chunks: store.noteChunks.length
  };
}
