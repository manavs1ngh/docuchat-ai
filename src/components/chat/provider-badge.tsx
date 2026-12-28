"use client";

import { Sparkles } from "lucide-react";
import { MODELS } from "@/lib/llm/models";
import type { LLMProvider } from "@/types";

export function ProviderBadge({ provider }: { provider: LLMProvider }) {
  return (
    <div className="flex shrink-0 items-center gap-2 rounded-none border border-[#E8E8E8] px-3 py-1.5">
      <Sparkles className="size-3.5 text-[#0D0D0D]" />
      <span className="text-[13px] font-medium text-[#0D0D0D]">{MODELS[provider].label}</span>
    </div>
  );
}
