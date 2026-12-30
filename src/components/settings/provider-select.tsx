"use client";

import { useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { MODELS } from "@/lib/llm/models";
import type { LLMProvider } from "@/types";

const providers: { id: LLMProvider; label: string }[] = [
  { id: "gemini", label: "Google Gemini" },
  { id: "claude", label: "Anthropic Claude" },
  { id: "openai", label: "OpenAI" },
];

interface ProviderSelectProps {
  currentProvider: string;
  availableProviders: string[];
  onProviderChange: (provider: string) => void;
}

export function ProviderSelect({
  currentProvider,
  availableProviders,
  onProviderChange,
}: ProviderSelectProps) {
  const [loading, setLoading] = useState<string | null>(null);

  async function handleSelect(providerId: LLMProvider) {
    if (providerId === currentProvider) return;
    setLoading(providerId);
    try {
      const res = await fetch("/api/settings/provider", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: providerId }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to update provider");
      }
      onProviderChange(providerId);
      toast.success(`DocuChat will now answer with ${MODELS[providerId].name}`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update provider"
      );
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      {providers.map((p) => {
        const isActive = currentProvider === p.id;
        const isLoading = loading === p.id;
        return (
          <button
            key={p.id}
            disabled={isLoading}
            onClick={() => handleSelect(p.id)}
            className={`flex items-center justify-between w-full border border-[#E8E8E8] px-5 py-4 text-left transition-colors hover:bg-[#FAFAFA] ${
              isActive ? "border-l-2 border-l-[#E42313]" : ""
            }`}
          >
            <div className="flex items-center gap-3">
              {isLoading ? (
                <Loader2 className="h-5 w-5 animate-spin text-[#7A7A7A]" />
              ) : (
                <Sparkles className="h-5 w-5 text-[#7A7A7A]" />
              )}
              <div className="flex flex-col">
                <span className="text-sm font-medium text-[#0D0D0D]">
                  {p.label}
                </span>
                <span className="text-[13px] text-[#7A7A7A]">
                  {MODELS[p.id].label}
                  {!availableProviders.includes(p.id) && " (add your API key below to use it)"}
                </span>
              </div>
            </div>
            {isActive && (
              <span className="font-heading text-[11px] font-medium bg-[#E42313] text-white px-2.5 py-1">
                Active
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
