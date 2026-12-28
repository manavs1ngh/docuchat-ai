import type { LLMProvider } from "./types";

export const MODELS: Record<LLMProvider, { id: string; name: string; label: string }> = {
  gemini: { id: "gemini-3.6-flash", name: "Gemini", label: "Gemini 3.6 Flash" },
  claude: { id: "claude-sonnet-5-6", name: "Claude", label: "Claude Sonnet 5.6" },
  openai: { id: "gpt-6-luna", name: "OpenAI", label: "GPT-6 Luna" },
};

// Includes the tokens a model spends thinking before it answers.
export const MAX_OUTPUT_TOKENS = 8192;
