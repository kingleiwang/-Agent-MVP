export type MarkdownChunk = {
  headingPath: string;
  content: string;
  tokenCount: number;
};

const MAX_CHARS = 1800;
const OVERLAP_CHARS = 180;

export function chunkMarkdown(markdown: string): MarkdownChunk[] {
  const lines = markdown.split(/\r?\n/);
  const chunks: MarkdownChunk[] = [];
  const headings: string[] = [];
  let buffer: string[] = [];
  let currentHeading = "Untitled";

  function flush() {
    const content = buffer.join("\n").trim();
    buffer = [];
    if (!content) return;
    splitLargeChunk(content, currentHeading).forEach((chunk) => chunks.push(chunk));
  }

  for (const line of lines) {
    const headingMatch = /^(#{1,6})\s+(.+)$/.exec(line);
    if (headingMatch) {
      flush();
      const level = headingMatch[1].length;
      headings.splice(level - 1);
      headings[level - 1] = headingMatch[2].trim();
      currentHeading = headings.filter(Boolean).join(" > ");
      buffer.push(line);
      continue;
    }
    if (!line.trim() && buffer.join("\n").length > MAX_CHARS * 0.75) {
      flush();
      continue;
    }
    buffer.push(line);
  }
  flush();
  return chunks.length ? chunks : [{ headingPath: "Untitled", content: markdown.trim(), tokenCount: estimateTokens(markdown) }];
}

function splitLargeChunk(content: string, headingPath: string): MarkdownChunk[] {
  if (content.length <= MAX_CHARS) {
    return [{ headingPath, content, tokenCount: estimateTokens(content) }];
  }
  const chunks: MarkdownChunk[] = [];
  let start = 0;
  while (start < content.length) {
    const end = Math.min(content.length, start + MAX_CHARS);
    const slice = content.slice(start, end).trim();
    if (slice) {
      chunks.push({ headingPath, content: slice, tokenCount: estimateTokens(slice) });
    }
    start = end - OVERLAP_CHARS;
    if (start < 0 || start >= content.length) break;
  }
  return chunks;
}

export function estimateTokens(text: string) {
  return Math.ceil(text.length / 3.5);
}
