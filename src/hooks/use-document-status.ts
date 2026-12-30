"use client";
import { useEffect, useState } from "react";

export function useDocumentStatus(documentId: string) {
  const [status, setStatus] = useState("processing");
  const [chunkCount, setChunkCount] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === "ready" || status === "error") return;

    const interval = setInterval(async () => {
      const res = await fetch(`/api/documents/${documentId}/status`);
      if (!res.ok) return;
      const data = await res.json();
      setStatus(data.status);
      setChunkCount(data.chunk_count ?? 0);
      if (data.error_message) setError(data.error_message);
    }, 2000);

    return () => clearInterval(interval);
  }, [documentId, status]);

  return { status, chunkCount, error };
}
