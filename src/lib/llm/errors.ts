import { UserFacingError } from "@/lib/errors";
import { MODELS } from "./models";
import type { LLMProvider } from "./types";

export function describeLLMError(error: unknown, provider: LLMProvider): string {
  if (error instanceof UserFacingError) return error.message;

  const { name, label } = MODELS[provider];
  const status = (error as { status?: number } | null)?.status;
  const detail = error instanceof Error ? error.message : "";

  if (status === 401 || status === 403 || /api key not valid|api_key_invalid/i.test(detail)) {
    return `${name} did not accept the API key. Add a valid key in Settings.`;
  }
  if (status === 429 || /quota|credit balance/i.test(detail)) {
    return `The ${name} usage limit has been reached. Try again later, or add your own key in Settings.`;
  }
  if (status === 404) {
    return `The ${label} model is no longer available. Choose another provider in Settings.`;
  }
  if (/blocked/i.test(detail)) {
    return `${name} declined to answer this question. Try asking it another way.`;
  }
  return `${name} did not respond. Please try again.`;
}
