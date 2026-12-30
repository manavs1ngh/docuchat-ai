import { UserFacingError } from "@/lib/errors";

const JINA_API_URL = "https://api.jina.ai/v1/embeddings";

// Jina's free plan allows a fixed number of tokens per minute, so a long document has to wait its turn.
const PASSAGE_RETRY_DELAYS_MS = [5_000, 15_000, 30_000, 30_000];
const QUERY_RETRY_DELAYS_MS = [500, 2_000];

export function embedPassages(texts: string[]): Promise<number[][]> {
  return embed(texts, "retrieval.passage", PASSAGE_RETRY_DELAYS_MS);
}

export async function embedQuery(query: string): Promise<number[]> {
  const [embedding] = await embed([query], "retrieval.query", QUERY_RETRY_DELAYS_MS);
  return embedding;
}

async function embed(input: string[], task: string, retryDelaysMs: number[]): Promise<number[][]> {
  const response = await fetch(JINA_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.JINA_API_KEY}`,
    },
    body: JSON.stringify({ model: "jina-embeddings-v3", task, dimensions: 768, input }),
  }).catch((error: Error) => new Response(error.message, { status: 503 }));

  if (response.ok) {
    const { data } = await response.json();
    return data.map((item: { embedding: number[] }) => item.embedding);
  }

  const detail = await response.text();
  const [delay, ...laterDelays] = retryDelaysMs;
  if (delay !== undefined && (response.status === 429 || response.status >= 500)) {
    await new Promise((resolve) => setTimeout(resolve, delay));
    return embed(input, task, laterDelays);
  }

  console.error("Jina embeddings request failed", response.status, detail);
  throw new UserFacingError("Document search is not available right now. Please try again in a few minutes.");
}
