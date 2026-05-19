import { NextResponse } from "next/server";
import { getDeepSeekConfig, getEmbeddingConfig, getNotesRoot } from "@/lib/config";
import { indexStats } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  const deepseek = getDeepSeekConfig();
  const embedding = getEmbeddingConfig();
  return NextResponse.json({
    notesRoot: getNotesRoot(),
    deepseek: {
      baseUrl: deepseek.baseUrl,
      model: deepseek.model,
      configured: Boolean(deepseek.apiKey)
    },
    embedding: {
      baseUrl: embedding.baseUrl,
      model: embedding.model,
      dimensions: embedding.dimensions,
      configured: Boolean(embedding.apiKey && embedding.baseUrl && embedding.model)
    },
    index: indexStats()
  });
}
