"use client";

import Link from "next/link";
import { LoadError } from "@/components/ui/load-error";
import { useList } from "@/hooks/use-list";
import { cn, formatDate } from "@/lib/utils";
import type { Document } from "@/types";

function StatusBadge({ status }: { status: string }) {
  const isReady = status === "ready";
  const isProcessing = status === "processing";
  const isError = status === "error";

  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 text-xs font-medium",
        isReady && "bg-[#DCFCE7] text-[#166534]",
        isProcessing && "bg-[#FEF3C7] text-[#92400E]",
        isError && "bg-red-100 text-red-800",
        !isReady && !isProcessing && !isError && "bg-[#F0F0F0] text-[#7A7A7A]"
      )}
    >
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

export function RecentDocuments() {
  const { items: documents, failed, reload } = useList<Document>("/api/documents?limit=5", "documents");

  return (
    <div>
      {/* Section header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-heading text-lg font-semibold text-[#0D0D0D]">
          Recent Documents
        </h2>
        <Link
          href="/dashboard/documents"
          className="text-[13px] text-[#E42313] hover:underline"
        >
          View all
        </Link>
      </div>

      {/* Table */}
      {failed && !documents ? (
        <LoadError what="documents" onRetry={reload} />
      ) : (
        <div className="border border-[#E8E8E8] overflow-x-auto">
          {/* Table header */}
          <div className="grid grid-cols-[1fr_80px_90px_70px_120px] min-w-[540px] bg-[#FAFAFA] border-b border-[#E8E8E8]">
            <span className="px-5 py-3 text-xs font-medium text-[#7A7A7A]">Name</span>
            <span className="px-5 py-3 text-xs font-medium text-[#7A7A7A]">Type</span>
            <span className="px-5 py-3 text-xs font-medium text-[#7A7A7A]">Status</span>
            <span className="px-5 py-3 text-xs font-medium text-[#7A7A7A]">Chunks</span>
            <span className="px-5 py-3 text-xs font-medium text-[#7A7A7A]">Uploaded</span>
          </div>

          {/* Table body */}
          {!documents ? (
            <div className="min-w-[540px]">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="grid grid-cols-[1fr_80px_90px_70px_120px] border-t border-[#E8E8E8]"
                >
                  <span className="px-5 py-4">
                    <span className="block h-4 w-32 bg-[#F0F0F0] animate-pulse" />
                  </span>
                  <span className="px-5 py-4">
                    <span className="block h-4 w-10 bg-[#F0F0F0] animate-pulse" />
                  </span>
                  <span className="px-5 py-4">
                    <span className="block h-4 w-14 bg-[#F0F0F0] animate-pulse" />
                  </span>
                  <span className="px-5 py-4">
                    <span className="block h-4 w-8 bg-[#F0F0F0] animate-pulse" />
                  </span>
                  <span className="px-5 py-4">
                    <span className="block h-4 w-20 bg-[#F0F0F0] animate-pulse" />
                  </span>
                </div>
              ))}
            </div>
          ) : documents.length === 0 ? (
            <div className="px-5 py-8 text-center text-sm text-[#7A7A7A]">
              No documents yet. Upload your first document to get started.
            </div>
          ) : (
            <div className="min-w-[540px]">
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  className="grid grid-cols-[1fr_80px_90px_70px_120px] border-t border-[#E8E8E8]"
                >
                  <span className="px-5 py-4 text-sm text-[#0D0D0D] truncate">
                    {doc.title}
                  </span>
                  <span className="px-5 py-4 text-sm text-[#7A7A7A] uppercase">
                    {doc.file_type}
                  </span>
                  <span className="px-5 py-4">
                    <StatusBadge status={doc.status} />
                  </span>
                  <span className="px-5 py-4 text-sm text-[#7A7A7A]">
                    {doc.chunk_count}
                  </span>
                  <span className="px-5 py-4 text-sm text-[#7A7A7A]">
                    {formatDate(doc.created_at)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
