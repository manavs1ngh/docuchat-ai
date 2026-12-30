import OpenAI from "openai";
import { MAX_OUTPUT_TOKENS, MODELS } from "../models";
import type { LLMPrompt, LLMProviderAdapter } from "../types";

export class OpenAIAdapter implements LLMProviderAdapter {
  private client: OpenAI;

  constructor(apiKey: string) {
    this.client = new OpenAI({ apiKey });
  }

  async *streamChat({ system, messages }: LLMPrompt) {
    const stream = await this.client.chat.completions.create({
      model: MODELS.openai.id,
      reasoning_effort: "low",
      max_completion_tokens: MAX_OUTPUT_TOKENS,
      messages: [{ role: "system", content: system }, ...messages],
      stream: true,
    });

    for await (const chunk of stream) yield chunk.choices[0]?.delta?.content ?? "";
  }
}
