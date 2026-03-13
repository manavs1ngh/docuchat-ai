"use client";

import { useState } from "react";
import { ChatInterface } from "@/components/chat/chat-interface";
import { DocumentSelector } from "@/components/documents/document-selector";
import { MessageSquare, ArrowRight } from "lucide-react";

export default function NewChatPage() {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [started, setStarted] = useState(false);

  if (started) {
    return (
      <div className="flex h-full flex-col">
        <ChatInterface initialDocumentIds={selectedIds} />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto p-8">
        <div className="mb-6">
          <h1 className="font-heading text-2xl font-medium text-[#0D0D0D]">
            New Chat
          </h1>
          <p className="mt-1 text-sm text-[#7A7A7A]">
            Select documents and start a conversation
          </p>
        </div>

        <div className="mb-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-medium text-[#0D0D0D]">
              Select documents{" "}
              {selectedIds.length > 0 && (
                <span className="text-[#7A7A7A]">
                  ({selectedIds.length} selected)
                </span>
              )}
            </h2>
          </div>
          <DocumentSelector
            selectedIds={selectedIds}
            onSelectionChange={setSelectedIds}
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setStarted(true)}
            disabled={selectedIds.length === 0}
            className="flex items-center gap-2 rounded-none bg-[#E42313] px-5 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            <MessageSquare className="size-4" />
            Start Chat
            <ArrowRight className="size-4" />
          </button>
          <button
            onClick={() => setStarted(true)}
            className="text-sm text-[#7A7A7A] hover:text-[#0D0D0D] transition-colors"
          >
            or chat without documents
          </button>
        </div>
      </div>
    </div>
  );
}
