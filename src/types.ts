export type IndexStatus = "indexed" | "pending" | "failed" | "deleted";

export type NoteFile = {
  path: string;
  title: string;
  hash: string;
  mtime: number;
  size: number;
  indexStatus: IndexStatus;
  error?: string | null;
};

export type NoteChunk = {
  id: number;
  notePath: string;
  headingPath: string;
  content: string;
  embedding: number[];
  tokenCount: number;
};

export type Citation = {
  notePath: string;
  headingPath: string;
  preview: string;
  score: number;
};

export type AskResult = {
  question: string;
  answer: string;
  citations: Citation[];
  createdAt: string;
};

export type ReviewType = "daily" | "correction" | "organize";
export type ReviewScope = "today" | "week" | "all" | "directory";

export type ReviewReport = {
  id: number;
  type: ReviewType;
  scope: ReviewScope;
  scopePath?: string | null;
  summaryMarkdown: string;
  createdAt: string;
};
