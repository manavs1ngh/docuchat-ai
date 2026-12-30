"use client";
import { useEffect, useState } from "react";
import type { LLMProvider } from "@/types";

interface UsageData {
  messages: { used: number; limit: number };
  documentsToday: { used: number; limit: number };
  totalDocuments: { used: number; limit: number };
  provider: LLMProvider;
}

export function useUsage() {
  const [usage, setUsage] = useState<UsageData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/usage");
      if (res.ok) setUsage(await res.json());
      setLoading(false);
    }
    load();
  }, []);

  return { usage, loading };
}
