"use client";

import { useCallback, useEffect, useImperativeHandle, useState, forwardRef } from "react";
import { FileText } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { DocumentCard } from "./document-card";
import type { Document } from "@/types";

export interface DocumentListHandle {
  refresh: () => void;
}

export const DocumentList = forwardRef<DocumentListHandle>(
  function DocumentList(_props, ref) {
    const [documents, setDocuments] = useState<Document[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchDocuments = useCallback(async () => {
      try {
        const res = await fetch("/api/documents");
        if (!res.ok) return;
        const data = await res.json();
        setDocuments(data.documents ?? data);
      } catch {
        // silently fail — user will see empty state
      } finally {
        setIsLoading(false);
      }
    }, []);

    useImperativeHandle(ref, () => ({ refresh: fetchDocuments }), [
      fetchDocuments,
    ]);

    useEffect(() => {
      fetchDocuments();
    }, [fetchDocuments]);

    if (isLoading) {
      return (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-[130px] rounded-xl" />
          ))}
        </div>
      );
    }

    if (documents.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed py-16 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-muted">
            <FileText className="size-6 text-muted-foreground" />
          </div>
          <div>
            <p className="text-sm font-medium">No documents yet</p>
            <p className="text-xs text-muted-foreground">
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
            onDeleted={fetchDocuments}
          />
        ))}
      </div>
    );
  }
);
