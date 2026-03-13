import { GoogleGenerativeAI, Content } from "@google/generative-ai";
import { LLMProviderAdapter, LLMStreamOptions, LLMMessage } from "../types";

export class GeminiAdapter implements LLMProviderAdapter {
  readonly provider = "gemini" as const;
  readonly defaultModel = "gemini-2.0-flash";

  private client: GoogleGenerativeAI;

  constructor(apiKey: string) {
    this.client = new GoogleGenerativeAI(apiKey);
  }

  async streamChat(options: LLMStreamOptions): Promise<ReadableStream<string>> {
    const { systemInstruction, contents } = this.buildContents(options.messages);
    const model = this.client.getGenerativeModel({
      model: options.model ?? this.defaultModel,
      systemInstruction: systemInstruction || undefined,
      generationConfig: {
        temperature: options.temperature ?? 0.3,
        maxOutputTokens: options.maxTokens ?? 2048,
      },
    });

    const result = await model.generateContentStream({ contents });

    return new ReadableStream<string>({
      async start(controller) {
        try {
          for await (const chunk of result.stream) {
            const text = chunk.text();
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
    const { systemInstruction, contents } = this.buildContents(options.messages);
    const model = this.client.getGenerativeModel({
      model: options.model ?? this.defaultModel,
      systemInstruction: systemInstruction || undefined,
      generationConfig: {
        temperature: options.temperature ?? 0.3,
        maxOutputTokens: options.maxTokens ?? 2048,
      },
    });

    const result = await model.generateContent({ contents });
    return result.response.text();
  }

  private buildContents(messages: LLMMessage[]): {
    systemInstruction: string | null;
    contents: Content[];
  } {
    let systemInstruction: string | null = null;
    const contents: Content[] = [];

    for (const msg of messages) {
      if (msg.role === "system") {
        systemInstruction = msg.content;
      } else {
        contents.push({
          role: msg.role === "assistant" ? "model" : "user",
          parts: [{ text: msg.content }],
        });
      }
    }

    return { systemInstruction, contents };
  }
}
