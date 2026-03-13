import Anthropic from "@anthropic-ai/sdk";
import { LLMProviderAdapter, LLMStreamOptions, LLMMessage } from "../types";

export class ClaudeAdapter implements LLMProviderAdapter {
  readonly provider = "claude" as const;
  readonly defaultModel = "claude-sonnet-4-20250514";

  private client: Anthropic;

  constructor(apiKey: string) {
    this.client = new Anthropic({ apiKey });
  }

  async streamChat(options: LLMStreamOptions): Promise<ReadableStream<string>> {
    const { system, messages } = this.buildMessages(options.messages);

    const stream = this.client.messages.stream({
      model: options.model ?? this.defaultModel,
      max_tokens: options.maxTokens ?? 2048,
      temperature: options.temperature ?? 0.3,
      ...(system ? { system } : {}),
      messages,
    });

    return new ReadableStream<string>({
      async start(controller) {
        try {
          stream.on("text", (textDelta) => {
            controller.enqueue(textDelta);
          });

          stream.on("error", (error) => {
            controller.error(error);
          });

          stream.on("end", () => {
            controller.close();
          });
        } catch (error) {
          controller.error(error);
        }
      },
    });
  }

  async generateChat(options: LLMStreamOptions): Promise<string> {
    const { system, messages } = this.buildMessages(options.messages);

    const response = await this.client.messages.create({
      model: options.model ?? this.defaultModel,
      max_tokens: options.maxTokens ?? 2048,
      temperature: options.temperature ?? 0.3,
      ...(system ? { system } : {}),
      messages,
    });

    return response.content
      .filter((block): block is Anthropic.TextBlock => block.type === "text")
      .map((block) => block.text)
      .join("");
  }

  private buildMessages(messages: LLMMessage[]): {
    system: string | null;
    messages: Anthropic.MessageParam[];
  } {
    let system: string | null = null;
    const anthropicMessages: Anthropic.MessageParam[] = [];

    for (const msg of messages) {
      if (msg.role === "system") {
        system = msg.content;
      } else {
        anthropicMessages.push({
          role: msg.role,
          content: msg.content,
        });
      }
    }

    return { system, messages: anthropicMessages };
  }
}
