import OpenAI from "openai";
import { LLMProviderAdapter, LLMStreamOptions, LLMMessage } from "../types";

export class OpenAIAdapter implements LLMProviderAdapter {
  readonly provider = "openai" as const;
  readonly defaultModel = "gpt-4o-mini";

  private client: OpenAI;

  constructor(apiKey: string) {
    this.client = new OpenAI({ apiKey });
  }

  async streamChat(options: LLMStreamOptions): Promise<ReadableStream<string>> {
    const stream = await this.client.chat.completions.create({
      model: options.model ?? this.defaultModel,
      temperature: options.temperature ?? 0.3,
      max_completion_tokens: options.maxTokens ?? 2048,
      messages: this.buildMessages(options.messages),
      stream: true,
    });

    return new ReadableStream<string>({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            const text = chunk.choices[0]?.delta?.content;
            if (text) controller.enqueue(text);
          }
          controller.close();
        } catch (error) {
          controller.error(error);
        }
      },
    });
  }

  async generateChat(options: LLMStreamOptions): Promise<string> {
    const response = await this.client.chat.completions.create({
      model: options.model ?? this.defaultModel,
      temperature: options.temperature ?? 0.3,
      max_completion_tokens: options.maxTokens ?? 2048,
      messages: this.buildMessages(options.messages),
    });

    return response.choices[0]?.message?.content ?? "";
  }

  private buildMessages(
    messages: LLMMessage[]
  ): OpenAI.ChatCompletionMessageParam[] {
    return messages.map((msg) => ({
      role: msg.role,
      content: msg.content,
    }));
  }
}
