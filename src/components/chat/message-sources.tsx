"use client";

import { FileText } from "lucide-react";
import type { SourceChunk } from "@/types";

interface MessageSourcesProps {
  sources: SourceChunk[];
}

export function MessageSources({ sources }: MessageSourcesProps) {
  if (!sources.length) return null;

  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {sources.map((source) => (
        <div
          key={source.chunk_id}
          className="inline-flex items-center gap-1.5 rounded-none border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-1"
        >
          <FileText className="size-3 text-[#2563EB]" />
          <span className="text-[11px] font-medium text-[#2563EB]">
            Source: {source.document_title}
          </span>
        </div>
      ))}
    </div>
  );
}
