import { NextRequest, NextResponse } from "next/server";
import { chatWithDeepSeek } from "@/lib/clients";
import { buildAskPrompt, chunksToCitations, persistAsk, retrieveRelevantChunks } from "@/lib/rag";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const question = String(body.question || "").trim();
    if (!question) throw new Error("Question is required.");

    const chunks = await retrieveRelevantChunks(question);
    if (!chunks.length) {
      const answer = "笔记中未找到足够依据。请先同步索引，或补充相关 Markdown 笔记。";
      return NextResponse.json(persistAsk(question, answer, []));
    }

    const answer = await chatWithDeepSeek([
      {
        role: "system",
        content:
          "你是个人技术学习笔记 Agent。回答必须优先基于提供的本地笔记片段，保持准确、克制，并在信息不足时明确说明。"
      },
      { role: "user", content: buildAskPrompt(question, chunks) }
    ]);
    return NextResponse.json(persistAsk(question, answer, chunksToCitations(chunks)));
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : String(error) }, { status: 400 });
  }
}
