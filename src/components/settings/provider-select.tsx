"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";

const providers = [
  {
    id: "gemini",
    label: "Gemini",
    className:
      "bg-green-100 text-green-700 border-green-300 dark:bg-green-900/30 dark:text-green-400 dark:border-green-700",
    activeClassName:
      "ring-2 ring-green-500 bg-green-200 dark:bg-green-900/50",
  },
  {
    id: "claude",
    label: "Claude",
    className:
      "bg-orange-100 text-orange-700 border-orange-300 dark:bg-orange-900/30 dark:text-orange-400 dark:border-orange-700",
    activeClassName:
      "ring-2 ring-orange-500 bg-orange-200 dark:bg-orange-900/50",
  },
  {
    id: "openai",
    label: "OpenAI",
    className:
      "bg-blue-100 text-blue-700 border-blue-300 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-700",
    activeClassName: "ring-2 ring-blue-500 bg-blue-200 dark:bg-blue-900/50",
  },
];

interface ProviderSelectProps {
  currentProvider: string;
  onProviderChange: (provider: string) => void;
}

export function ProviderSelect({
  currentProvider,
  onProviderChange,
}: ProviderSelectProps) {
  const [loading, setLoading] = useState<string | null>(null);

  async function handleSelect(providerId: string) {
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
      toast.success(`Default provider set to ${providerId}`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update provider"
      );
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="flex flex-wrap gap-3">
      {providers.map((p) => {
        const isActive = currentProvider === p.id;
        const isLoading = loading === p.id;
        return (
          <Button
            key={p.id}
            variant="outline"
            disabled={isLoading}
            onClick={() => handleSelect(p.id)}
            className={cn(
              "relative h-auto px-4 py-3 font-medium border transition-all",
              p.className,
              isActive && p.activeClassName
            )}
          >
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="mr-2 h-4 w-4" />
            )}
            {p.label}
            {isActive && (
              <span className="ml-2 text-xs opacity-75">(active)</span>
            )}
          </Button>
        );
      })}
    </div>
  );
}
