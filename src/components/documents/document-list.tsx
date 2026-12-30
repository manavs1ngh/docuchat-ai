"use client";

import { useEffect, useImperativeHandle, forwardRef } from "react";
import { FileText } from "lucide-react";
import { LoadError } from "@/components/ui/load-error";
import { Skeleton } from "@/components/ui/skeleton";
import { useList } from "@/hooks/use-list";
import { DocumentCard } from "./document-card";
import type { Document } from "@/types";

export interface DocumentListHandle {
  refresh: () => void;
}

export const DocumentList = forwardRef<DocumentListHandle>(
  function DocumentList(_props, ref) {
    const { items: documents, failed, reload } = useList<Document>("/api/documents", "documents");

    useImperativeHandle(ref, () => ({ refresh: reload }), [reload]);

    const isProcessing = documents?.some((doc) => doc.status === "processing");
    useEffect(() => {
      if (!isProcessing) return;
      const interval = setInterval(reload, 2000);
      return () => clearInterval(interval);
    }, [isProcessing, reload]);

    if (!documents) {
      return failed ? (
        <LoadError what="documents" onRetry={reload} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-[130px]" />
          ))}
        </div>
      );
    }

    if (documents.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center gap-3 border border-dashed border-dc-border py-16 text-center">
          <div className="flex size-12 items-center justify-center bg-dc-surface">
            <FileText className="size-6 text-dc-text-secondary" />
          </div>
          <div>
            <p className="text-sm font-medium text-dc-text">No documents yet</p>
            <p className="text-xs text-dc-text-secondary">
              Upload your first document to get started
            </p>
          </div>
        </div>
      );
    }

    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {documents.map((doc) => (
          <DocumentCard
            key={doc.id}
            document={doc}
            onDeleted={reload}
          />
        ))}
      </div>
    );
  }
);
