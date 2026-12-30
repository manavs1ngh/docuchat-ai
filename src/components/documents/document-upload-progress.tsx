"use client";

import { useDocumentStatus } from "@/hooks/use-document-status";
import { Loader2, CheckCircle, XCircle } from "lucide-react";

interface DocumentUploadProgressProps {
  documentId: string;
}

export function DocumentUploadProgress({
  documentId,
}: DocumentUploadProgressProps) {
  const { status, chunkCount, error } = useDocumentStatus(documentId);

  return (
    <div className="flex items-center gap-3 rounded-lg border bg-muted/30 px-4 py-3 text-sm">
      {status === "processing" && (
        <>
          <Loader2 className="size-4 animate-spin text-blue-600" />
          <span className="text-muted-foreground">
            Processing and extracting text...
          </span>
        </>
      )}

      {status === "ready" && (
        <>
          <CheckCircle className="size-4 text-green-600" />
          <span className="text-green-700 dark:text-green-400">
            Ready to chat &mdash; split into {chunkCount} searchable passage{chunkCount !== 1 ? "s" : ""}
          </span>
        </>
      )}

      {status === "error" && (
        <>
          <XCircle className="size-4 text-red-600" />
          <span className="text-red-700 dark:text-red-400">
            {error ?? "An error occurred during processing"}
          </span>
        </>
      )}
    </div>
  );
}
