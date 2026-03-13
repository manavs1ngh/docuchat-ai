"use client";
import { useEffect, useState, useCallback } from "react";

interface UsageData {
  messages: { used: number; limit: number };
  documentsToday: { used: number; limit: number };
  totalDocuments: { used: number; limit: number };
  canSendMessage: boolean;
  canUploadDocument: boolean;
}

export function useUsage() {
  const [usage, setUsage] = useState<UsageData | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const res = await fetch("/api/usage");
    if (res.ok) setUsage(await res.json());
    setLoading(false);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  return { usage, loading, refresh };
}
