import { getTopK } from "./config";
import { createEmbedding } from "./clients";
import { listChunks, saveAsk } from "./db";
import { cosineSimilarity } from "./vector";
import type { Citation } from "@/types";

export async function retrieveRelevantChunks(question: string, topK = getTopK()) {
  const queryEmbedding = await createEmbedding(question);
  return searchByEmbedding(queryEmbedding, topK);
}

export function searchByEmbedding(queryEmbedding: number[], topK = getTopK()) {
  return listChunks()
    .map((row) => {
      const embedding = JSON.parse(row.embedding) as number[];
      const score = cosineSimilarity(queryEmbedding, embedding);
      return {
        id: row.id,
        notePath: row.notePath,
        headingPath: row.headingPath,
        content: row.content,
        tokenCount: row.tokenCount,
        score
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}

export function chunksToCitations(
  chunks: Array<{ notePath: string; headingPath: string; content: string; score: number }>
): Citation[] {
  return chunks.map((chunk) => ({
    notePath: chunk.notePath,
    headingPath: chunk.headingPath,
    preview: chunk.content.slice(0, 220),
    score: Number(chunk.score.toFixed(4))
  }));
}

export function buildAskPrompt(question: string, chunks: Array<{ notePath: string; headingPath: string; content: string; score: number }>) {
  const context = chunks
    .map(
      (chunk, index) =>
        `[#${index + 1}] file: ${chunk.notePath}\nheading: ${chunk.headingPath}\nscore: ${chunk.score.toFixed(4)}\n${chunk.content}`
    )
    .join("\n\n---\n\n");

  return `用户问题：${question}

以下是从本地 Markdown 笔记库检索出的片段。请只基于这些片段回答；如果片段不足以支持答案，请明确说“笔记中未找到足够依据”。

${context}`;
}

export function persistAsk(question: string, answer: string, citations: Citation[]) {
  saveAsk(question, answer, citations);
  return { question, answer, citations, createdAt: new Date().toISOString() };
}
