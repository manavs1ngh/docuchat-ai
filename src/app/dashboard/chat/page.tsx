"use client";

import { useState } from "react";
import { redirect, usePathname } from "next/navigation";
import { ChatInterface } from "@/components/chat/chat-interface";
import { DocumentSelector } from "@/components/documents/document-selector";
import { MessageSquare, ArrowRight } from "lucide-react";

export default function NewChatPage() {
  const pathname = usePathname();
  const [lastPathname, setLastPathname] = useState(pathname);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [started, setStarted] = useState(false);

  // The first answer changes the URL to /dashboard/chat/[id], so coming back here means "new chat".
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    if (pathname === "/dashboard/chat") {
      setStarted(false);
      setSelectedIds([]);
    }
  }

  if (started) return <ChatInterface initialDocumentIds={selectedIds} />;

  // Reached with the Back button: the address is a chat that started here, so open that chat.
  if (pathname !== "/dashboard/chat") redirect(pathname);

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto px-6 py-8 md:p-8">
        <div className="mb-6">
          <h1 className="font-heading text-2xl font-medium text-[#0D0D0D]">
            New Chat
          </h1>
          <p className="mt-1 text-sm text-[#7A7A7A]">
            Choose the documents to ask about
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

        <div className="flex flex-wrap items-center gap-3">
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
            or search all your documents
          </button>
        </div>
      </div>
    </div>
  );
}
