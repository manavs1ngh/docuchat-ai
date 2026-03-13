"use client";

import { Sparkles } from "lucide-react";

const providerConfig: Record<string, { label: string; model: string }> = {
  gemini: { label: "Gemini", model: "Pro 1.5" },
  claude: { label: "Claude", model: "Sonnet 3.5" },
  openai: { label: "OpenAI", model: "GPT-4o" },
};

interface ProviderBadgeProps {
  provider: string;
  model?: string;
}

export function ProviderBadge({ provider, model }: ProviderBadgeProps) {
  const config = providerConfig[provider] ?? {
    label: provider,
    model: "unknown",
  };

  const displayModel = model || config.model;

  return (
    <div className="flex items-center gap-2 rounded-none border border-[#E8E8E8] px-3 py-1.5">
      <Sparkles className="size-3.5 text-[#0D0D0D]" />
      <span className="text-[13px] font-medium text-[#0D0D0D]">
        {config.label}
      </span>
      <span className="text-[13px] text-[#7A7A7A]">{displayModel}</span>
    </div>
  );
}
