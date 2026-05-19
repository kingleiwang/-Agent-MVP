import { getDeepSeekConfig, getEmbeddingConfig } from "./config";

type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export async function createEmbedding(input: string): Promise<number[]> {
  const config = getEmbeddingConfig();
  if (!config.apiKey || !config.baseUrl || !config.model) {
    throw new Error("Embedding API is not configured. Set EMBEDDING_BASE_URL, EMBEDDING_API_KEY and EMBEDDING_MODEL.");
  }
  const response = await fetch(`${config.baseUrl}/v1/embeddings`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.apiKey}`
    },
    body: JSON.stringify({
      model: config.model,
      input,
      ...(config.dimensions ? { dimensions: config.dimensions } : {})
    })
  });
  if (!response.ok) {
    throw new Error(`Embedding API failed: ${response.status} ${await response.text()}`);
  }
  const json = await response.json();
  const embedding = json?.data?.[0]?.embedding;
  if (!Array.isArray(embedding)) {
    throw new Error("Embedding API returned an invalid response.");
  }
  return embedding;
}

export async function chatWithDeepSeek(messages: ChatMessage[], temperature = 0.2) {
  const config = getDeepSeekConfig();
  if (!config.apiKey) {
    throw new Error("DeepSeek API is not configured. Set DEEPSEEK_API_KEY.");
  }
  const response = await fetch(`${config.baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.apiKey}`
    },
    body: JSON.stringify({
      model: config.model,
      messages,
      temperature
    })
  });
  if (!response.ok) {
    throw new Error(`DeepSeek API failed: ${response.status} ${await response.text()}`);
  }
  const json = await response.json();
  const content = json?.choices?.[0]?.message?.content;
  if (typeof content !== "string") {
    throw new Error("DeepSeek API returned an invalid response.");
  }
  return content;
}
