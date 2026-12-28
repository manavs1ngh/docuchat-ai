"use client";

import type { SourceChunk } from "@/types";

export function MessageSources({ sources }: { sources: SourceChunk[] }) {
  // Older saved answers have sources without the passage text.
  const readable = sources.filter((source) => source.content);
  if (readable.length === 0) return null;

  return (
    <div className="mt-3 flex flex-col gap-1.5">
      {readable.map((source) => (
        <details
          key={source.chunk_id}
          className="rounded-none border border-[#BFDBFE] bg-[#EFF6FF] text-[#2563EB]"
        >
          <summary className="cursor-pointer px-2.5 py-1.5 text-[11px] font-medium">
            [{source.number}] {source.document_title}
            {source.page_number && `, page ${source.page_number}`}
          </summary>
          <p className="border-t border-[#BFDBFE] px-2.5 py-2 text-xs leading-relaxed whitespace-pre-wrap text-[#0D0D0D]">
            {source.content}
          </p>
        </details>
      ))}
    </div>
  );
}
