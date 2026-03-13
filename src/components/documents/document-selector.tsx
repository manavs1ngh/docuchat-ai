"use client";

import { useEffect, useState } from "react";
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
          <div
            key={i}
            className="h-20 animate-pulse rounded-none border border-[#E8E8E8] bg-[#FAFAFA]"
          />
        ))}
      </div>
    );
  }

  if (!documents.length) {
    return (
      <div className="rounded-none border border-dashed border-[#E8E8E8] p-8 text-center">
        <FileText className="mx-auto size-8 text-[#B0B0B0]" />
        <p className="mt-2 text-sm text-[#7A7A7A]">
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
          <div
            key={doc.id}
            className={cn(
              "cursor-pointer rounded-none border border-[#E8E8E8] p-4 transition-colors hover:bg-[#FAFAFA]",
              isSelected && "border-[#E42313] bg-[#FEF2F2]"
            )}
            onClick={() => toggle(doc.id)}
          >
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-none",
                  isSelected
                    ? "bg-[#E42313] text-white"
                    : "bg-[#FAFAFA] text-[#7A7A7A]"
                )}
              >
                {isSelected ? (
                  <Check className="size-4" />
                ) : (
                  <Icon className="size-4" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-[#0D0D0D] truncate">
                  {truncate(doc.title, 35)}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-[#7A7A7A]">
                    {doc.file_type.toUpperCase()}
                  </span>
                  <span className="text-xs text-[#B0B0B0]">
                    {doc.status === "ready" ? "Ready" : doc.status}
                  </span>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
