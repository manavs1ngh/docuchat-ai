import { LLMProvider, LLMProviderAdapter } from "./types";
import { GeminiAdapter } from "./providers/gemini";
import { ClaudeAdapter } from "./providers/claude";
import { OpenAIAdapter } from "./providers/openai";
import { SupabaseClient } from "@supabase/supabase-js";
import { decrypt } from "@/lib/crypto/encrypt";

export function createLLMProvider(
  provider: LLMProvider,
  apiKey: string
): LLMProviderAdapter {
  switch (provider) {
    case "gemini":
      return new GeminiAdapter(apiKey);
    case "claude":
      return new ClaudeAdapter(apiKey);
    case "openai":
      return new OpenAIAdapter(apiKey);
  }
}

export async function getApiKeyForProvider(
  userId: string,
  provider: LLMProvider,
  supabase: SupabaseClient
): Promise<string> {
  const { data } = await supabase
    .from("api_keys")
    .select("encrypted_key")
    .eq("user_id", userId)
    .eq("provider", provider)
    .single();

  if (data?.encrypted_key) return decrypt(data.encrypted_key);

  switch (provider) {
    case "gemini":
      return process.env.GEMINI_API_KEY!;
    case "claude":
      return process.env.ANTHROPIC_API_KEY!;
    case "openai":
      return process.env.OPENAI_API_KEY!;
  }
}
