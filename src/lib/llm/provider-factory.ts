import type { SupabaseClient } from "@supabase/supabase-js";
import { decrypt } from "@/lib/crypto/encrypt";
import { UserFacingError } from "@/lib/errors";
import { MODELS } from "./models";
import { ClaudeAdapter } from "./providers/claude";
import { GeminiAdapter } from "./providers/gemini";
import { OpenAIAdapter } from "./providers/openai";
import type { LLMProvider, LLMProviderAdapter } from "./types";

export function createLLMProvider(provider: LLMProvider, apiKey: string): LLMProviderAdapter {
  switch (provider) {
    case "gemini":
      return new GeminiAdapter(apiKey);
    case "claude":
      return new ClaudeAdapter(apiKey);
    case "openai":
      return new OpenAIAdapter(apiKey);
  }
}

const SHARED_KEYS: Record<LLMProvider, string | undefined> = {
  gemini: process.env.GEMINI_API_KEY,
  claude: process.env.ANTHROPIC_API_KEY,
  openai: process.env.OPENAI_API_KEY,
};

export function getSharedProviders(): string[] {
  return Object.keys(SHARED_KEYS).filter((provider) => SHARED_KEYS[provider as LLMProvider]);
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
    .maybeSingle();

  if (data) {
    try {
      return decrypt(data.encrypted_key);
    } catch (error) {
      console.error("Could not decrypt a saved API key", error);
      throw new UserFacingError(
        `Your saved ${MODELS[provider].name} key could not be read. Please add it again in Settings.`
      );
    }
  }

  const sharedKey = SHARED_KEYS[provider];
  if (!sharedKey) {
    throw new UserFacingError(
      `${MODELS[provider].name} needs an API key. Add yours in Settings, or choose another provider.`
    );
  }
  return sharedKey;
}
