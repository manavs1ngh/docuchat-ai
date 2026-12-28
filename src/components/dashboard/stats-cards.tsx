"use client";

import { TrendingUp } from "lucide-react";
import { useUsage } from "@/hooks/use-usage";
import { MODELS } from "@/lib/llm/models";

export function StatsCards() {
  const { usage, loading } = useUsage();

  if (loading) {
    return (
      <div className="grid gap-5 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="border border-[#E8E8E8] p-6">
            <div className="h-3 w-28 bg-[#F0F0F0] animate-pulse mb-3" />
            <div className="h-9 w-16 bg-[#F0F0F0] animate-pulse" />
          </div>
        ))}
      </div>
    );
  }

  if (!usage) return null;

  const totalDocs = usage.totalDocuments.used;
  const messagesToday = usage.messages.used;

  const cards = [
    {
      label: "TOTAL DOCUMENTS",
      value: String(totalDocs),
      sub: totalDocs > 0 ? `${usage.totalDocuments.limit - totalDocs} more allowed` : null,
      positive: totalDocs > 0,
    },
    {
      label: "MESSAGES TODAY",
      value: String(messagesToday),
      sub: messagesToday > 0 ? `${usage.messages.limit - messagesToday} remaining` : null,
      positive: messagesToday > 0,
    },
    {
      label: "ACTIVE PROVIDER",
      value: MODELS[usage.provider].name,
      sub: MODELS[usage.provider].label,
      positive: true,
    },
  ];

  return (
    <div className="grid gap-5 sm:grid-cols-3">
      {cards.map((card) => (
        <div key={card.label} className="border border-[#E8E8E8] p-6 flex flex-col gap-2">
          <span className="text-xs font-medium text-[#7A7A7A] uppercase" style={{ letterSpacing: "1px" }}>
            {card.label}
          </span>
          <span className="font-heading text-4xl font-semibold text-[#0D0D0D]">
            {card.value}
          </span>
          {card.sub && (
            <span className="flex items-center gap-1 text-xs text-[#22C55E]">
              {card.positive && <TrendingUp className="size-3" />}
              {card.sub}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
