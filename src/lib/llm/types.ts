export type LLMProvider = "gemini" | "claude" | "openai";

export interface LLMMessage {
  role: "user" | "assistant";
  content: string;
}

export interface LLMPrompt {
  system: string;
  messages: LLMMessage[];
}

export interface LLMProviderAdapter {
  streamChat(prompt: LLMPrompt): AsyncIterable<string>;
}
