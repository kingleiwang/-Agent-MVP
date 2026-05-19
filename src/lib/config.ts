import path from "node:path";

export function getNotesRoot() {
  const configured = process.env.NOTES_ROOT?.trim() || "./notes";
  return path.resolve(process.cwd(), configured);
}

export function getDataDir() {
  return path.resolve(process.cwd(), "data");
}

export function getDeepSeekConfig() {
  return {
    apiKey: process.env.DEEPSEEK_API_KEY || "",
    baseUrl: (process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com").replace(/\/$/, ""),
    model: process.env.DEEPSEEK_MODEL || "deepseek-v4-flash"
  };
}

export function getEmbeddingConfig() {
  return {
    apiKey: process.env.EMBEDDING_API_KEY || "",
    baseUrl: (process.env.EMBEDDING_BASE_URL || "").replace(/\/$/, ""),
    model: process.env.EMBEDDING_MODEL || "",
    dimensions: Number(process.env.EMBEDDING_DIMENSIONS || 0) || undefined
  };
}

export function getTopK() {
  return Math.max(1, Math.min(20, Number(process.env.TOP_K || 8) || 8));
}
