"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ChatInterface } from "@/components/chat/chat-interface";
import { DocumentSelector } from "@/components/documents/document-selector";
import { MessageSquare, ArrowRight } from "lucide-react";

export default function NewChatPage() {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [started, setStarted] = useState(false);

  if (started) {
    return (
      <div className="flex h-[calc(100vh-8rem)] flex-col">
        <ChatInterface initialDocumentIds={selectedIds} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">New Chat</h1>
        <p className="text-muted-foreground">
          Select documents and start a conversation
        </p>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium">
            Select documents{" "}
            {selectedIds.length > 0 && (
              <span className="text-muted-foreground">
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
        <Button
          onClick={() => setStarted(true)}
          disabled={selectedIds.length === 0}
          className="gap-2"
        >
          <MessageSquare className="size-4" />
          Start Chat
          <ArrowRight className="size-4" />
        </Button>
        <Button
          variant="ghost"
          onClick={() => setStarted(true)}
          className="text-muted-foreground"
        >
          or chat without documents
        </Button>
      </div>
    </div>
  );
}
