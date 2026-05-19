import path from "node:path";
import { chatWithDeepSeek } from "./clients";
import { listMarkdownFiles, readNote } from "./files";
import { saveReport } from "./db";
import type { ReviewScope, ReviewType } from "@/types";

const MAX_REVIEW_CHARS = 28000;

export async function createReviewReport(type: ReviewType, scope: ReviewScope, scopePath?: string) {
  const notes = selectNotesForScope(scope, scopePath);
  if (!notes.length) {
    throw new Error("No notes matched this review scope.");
  }

  const content = notes
    .map((note) => `# file: ${note.path}\n\n${note.content}`)
    .join("\n\n---\n\n")
    .slice(0, MAX_REVIEW_CHARS);

  const prompt = buildReviewPrompt(type, scope, scopePath, content);
  const summaryMarkdown = await chatWithDeepSeek(
    [
      {
        role: "system",
        content:
          "你是一个严谨的个人学习笔记助手。你只能基于用户给出的 Markdown 笔记内容输出建议，不要声称已经修改笔记。输出使用简洁 Markdown。"
      },
      { role: "user", content: prompt }
    ],
    0.25
  );

  const id = saveReport(type, scope, scopePath || null, summaryMarkdown);
  return { id, type, scope, scopePath: scopePath || null, summaryMarkdown, createdAt: new Date().toISOString() };
}

function selectNotesForScope(scope: ReviewScope, scopePath?: string) {
  const now = Date.now();
  const oneDay = 24 * 60 * 60 * 1000;
  return listMarkdownFiles()
    .filter((notePath) => {
      if (scope !== "directory") return true;
      const normalizedScope = (scopePath || "").replaceAll("\\", "/").replace(/\/+$/, "");
      return notePath === normalizedScope || notePath.startsWith(`${normalizedScope}/`);
    })
    .map((notePath) => readNote(notePath))
    .filter((note) => {
      if (scope === "today") return now - note.mtime <= oneDay;
      if (scope === "week") return now - note.mtime <= oneDay * 7;
      return true;
    })
    .sort((a, b) => a.path.localeCompare(b.path));
}

function buildReviewPrompt(type: ReviewType, scope: ReviewScope, scopePath: string | undefined, content: string) {
  const typeLabel = {
    daily: "学习复盘",
    correction: "错误纠正",
    organize: "笔记整理"
  }[type];
  return `请生成一份“${typeLabel}”报告。

范围：${scope}${scopePath ? ` / ${path.posix.normalize(scopePath)}` : ""}

要求：
- 只基于下面的笔记内容。
- 输出 Markdown。
- 不要直接改写原笔记。
- 给出具体引用文件路径。
- 如果信息不足，请明确说明。

笔记内容：

${content}`;
}
