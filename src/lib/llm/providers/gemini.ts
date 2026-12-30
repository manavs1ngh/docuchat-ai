import { GoogleGenerativeAI, type GenerationConfig } from "@google/generative-ai";
import { MAX_OUTPUT_TOKENS, MODELS } from "../models";
import type { LLMPrompt, LLMProviderAdapter } from "../types";

export class GeminiAdapter implements LLMProviderAdapter {
  private client: GoogleGenerativeAI;

  constructor(apiKey: string) {
    this.client = new GoogleGenerativeAI(apiKey);
  }

  async *streamChat({ system, messages }: LLMPrompt) {
    const model = this.client.getGenerativeModel({
      model: MODELS.gemini.id,
      systemInstruction: system,
      // thinkingConfig is a valid API field that this SDK version has no type for.
      generationConfig: {
        maxOutputTokens: MAX_OUTPUT_TOKENS,
        thinkingConfig: { thinkingLevel: "low" },
      } as GenerationConfig,
    });

    const { stream } = await model.generateContentStream({
      contents: messages.map((msg) => ({
        role: msg.role === "assistant" ? "model" : "user",
        parts: [{ text: msg.content }],
      })),
    });

    for await (const chunk of stream) yield chunk.text();
  }
}
