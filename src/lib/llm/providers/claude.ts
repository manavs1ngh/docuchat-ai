import Anthropic from "@anthropic-ai/sdk";
import { UserFacingError } from "@/lib/errors";
import { MAX_OUTPUT_TOKENS, MODELS } from "../models";
import type { LLMPrompt, LLMProviderAdapter } from "../types";

export class ClaudeAdapter implements LLMProviderAdapter {
  private client: Anthropic;

  constructor(apiKey: string) {
    this.client = new Anthropic({ apiKey });
  }

  async *streamChat({ system, messages }: LLMPrompt) {
    const stream = this.client.messages.stream({
      model: MODELS.claude.id,
      max_tokens: MAX_OUTPUT_TOKENS,
      output_config: { effort: "low" },
      system,
      messages,
    });

    for await (const event of stream) {
      if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
        yield event.delta.text;
      }
      if (event.type === "message_delta" && event.delta.stop_reason === "refusal") {
        throw new UserFacingError("Claude declined to answer this question. Try asking it another way.");
      }
    }
  }
}
