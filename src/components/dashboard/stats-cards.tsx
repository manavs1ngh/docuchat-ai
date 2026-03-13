"use client";

import { FileText, MessageSquare, Upload, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useUsage } from "@/hooks/use-usage";
import { cn } from "@/lib/utils";

function usageColor(used: number, limit: number) {
  const pct = limit > 0 ? used / limit : 0;
  if (pct >= 1) return "text-red-600 dark:text-red-400";
  if (pct >= 0.8) return "text-yellow-600 dark:text-yellow-400";
  return "";
}

export function StatsCards() {
  const { usage, loading } = useUsage();

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-4 w-24" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-20" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!usage) return null;

  const cards = [
    {
      title: "Total Documents",
      icon: FileText,
      used: usage.totalDocuments.used,
      limit: usage.totalDocuments.limit,
    },
    {
      title: "Messages Today",
      icon: MessageSquare,
      used: usage.messages.used,
      limit: usage.messages.limit,
    },
    {
      title: "Documents Today",
      icon: Upload,
      used: usage.documentsToday.used,
      limit: usage.documentsToday.limit,
    },
    {
      title: "Remaining Messages",
      icon: TrendingUp,
      used: Math.max(0, usage.messages.limit - usage.messages.used),
      limit: usage.messages.limit,
      raw: true,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {cards.map((card) => {
        const color = card.raw ? "" : usageColor(card.used, card.limit);
        return (
          <Card key={card.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.title}
              </CardTitle>
              <card.icon className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className={cn("text-2xl font-bold", color)}>
                {card.raw
                  ? card.used
                  : `${card.used} / ${card.limit}`}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
