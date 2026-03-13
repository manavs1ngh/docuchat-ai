export type LLMProvider = "gemini" | "claude" | "openai";

export interface LLMMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface LLMStreamOptions {
  messages: LLMMessage[];
  model?: string;
  temperature?: number;
  maxTokens?: number;
}

export interface LLMProviderAdapter {
  readonly provider: LLMProvider;
  readonly defaultModel: string;
  streamChat(options: LLMStreamOptions): Promise<ReadableStream<string>>;
  generateChat(options: LLMStreamOptions): Promise<string>;
}
