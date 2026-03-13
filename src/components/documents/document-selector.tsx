"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { FileText, FileType, FileCode, ImageIcon, Check } from "lucide-react";
import { cn, formatDate, truncate } from "@/lib/utils";
import type { Document } from "@/types";

const fileTypeIcons: Record<string, typeof FileText> = {
  pdf: FileText,
  docx: FileType,
  txt: FileCode,
  image: ImageIcon,
};

interface DocumentSelectorProps {
  selectedIds: string[];
  onSelectionChange: (ids: string[]) => void;
}

export function DocumentSelector({
  selectedIds,
  onSelectionChange,
}: DocumentSelectorProps) {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDocs() {
      try {
        const res = await fetch("/api/documents?status=ready");
        if (!res.ok) throw new Error();
        const data = await res.json();
        setDocuments(data.documents ?? []);
      } catch {
        setDocuments([]);
      } finally {
        setLoading(false);
      }
    }
    fetchDocs();
  }, []);

  const toggle = (id: string) => {
    if (selectedIds.includes(id)) {
      onSelectionChange(selectedIds.filter((s) => s !== id));
    } else {
      onSelectionChange([...selectedIds, id]);
    }
  };

  if (loading) {
    return (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-20 rounded-xl" />
        ))}
      </div>
    );
  }

  if (!documents.length) {
    return (
      <div className="rounded-xl border border-dashed p-8 text-center">
        <FileText className="mx-auto size-8 text-muted-foreground" />
        <p className="mt-2 text-sm text-muted-foreground">
          No documents ready. Upload and process documents first.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {documents.map((doc) => {
        const Icon = fileTypeIcons[doc.file_type] ?? FileText;
        const isSelected = selectedIds.includes(doc.id);

        return (
          <Card
            key={doc.id}
            size="sm"
            className={cn(
              "cursor-pointer transition-colors hover:bg-muted/50",
              isSelected && "ring-2 ring-primary"
            )}
            onClick={() => toggle(doc.id)}
          >
            <CardContent className="flex items-center gap-3 p-3">
              <div
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-lg",
                  isSelected ? "bg-primary text-primary-foreground" : "bg-muted"
                )}
              >
                {isSelected ? (
                  <Check className="size-4" />
                ) : (
                  <Icon className="size-4 text-muted-foreground" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate">
                  {truncate(doc.title, 35)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {doc.file_type.toUpperCase()} &middot;{" "}
                  {formatDate(doc.created_at)}
                </p>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
