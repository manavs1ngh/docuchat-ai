import { LLMMessage } from "@/lib/llm/types";

interface RAGContext {
  chunks: Array<{
    content: string;
    document_title: string;
    chunk_index: number;
    similarity: number;
  }>;
  conversationHistory: LLMMessage[];
  userQuestion: string;
}

const SYSTEM_PROMPT = `You are a helpful AI assistant that answers questions based on the provided documents.

Rules:
- Base your answers ONLY on the provided document context
- If the context doesn't contain enough information to answer, say so clearly
- Cite your sources by referencing document names when possible
- Be concise but thorough
- Format responses with markdown when helpful`;

export function buildRAGPrompt(ctx: RAGContext): LLMMessage[] {
  const contextText = ctx.chunks
    .map((c, i) => `[Source ${i + 1}: ${c.document_title}]\n${c.content}`)
    .join("\n\n---\n\n");

  const messages: LLMMessage[] = [
    { role: "system", content: SYSTEM_PROMPT },
    { role: "user", content: `Here are relevant document excerpts:\n\n${contextText}` },
    { role: "assistant", content: "I've reviewed the document excerpts. What would you like to know?" },
  ];

  // Add conversation history (last 10 messages)
  const history = ctx.conversationHistory.slice(-10);
  messages.push(...history);

  // Add current question
  messages.push({ role: "user", content: ctx.userQuestion });

  return messages;
}
