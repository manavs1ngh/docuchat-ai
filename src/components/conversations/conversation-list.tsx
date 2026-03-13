"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { MessageSquarePlus } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ConversationCard } from "@/components/conversations/conversation-card";
import { ConversationDeleteDialog } from "@/components/conversations/conversation-delete-dialog";
import type { Conversation } from "@/types";

interface ConversationWithExtra extends Conversation {
  message_count?: number;
  last_message_preview?: string;
}

export function ConversationList() {
  const [conversations, setConversations] = useState<ConversationWithExtra[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<ConversationWithExtra | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/conversations");
      if (res.ok) {
        const data = await res.json();
        setConversations(Array.isArray(data) ? data : data.conversations ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function handleDeleteRequest(id: string) {
    const conv = conversations.find((c) => c.id === id);
    if (conv) setDeleteTarget(conv);
  }

  function handleDeleted() {
    setDeleteTarget(null);
    load();
  }

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-36 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-16">
        <MessageSquarePlus className="mb-4 size-10 text-muted-foreground" />
        <p className="mb-1 text-sm font-medium">No conversations yet</p>
        <p className="mb-4 text-sm text-muted-foreground">
          Start chatting with your documents
        </p>
        <Link href="/dashboard/chat">
          <Button>Start New Chat</Button>
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {conversations.map((conv) => (
          <ConversationCard
            key={conv.id}
            conversation={conv}
            onDelete={handleDeleteRequest}
          />
        ))}
      </div>

      {deleteTarget && (
        <ConversationDeleteDialog
          conversationId={deleteTarget.id}
          title={deleteTarget.title}
          open={!!deleteTarget}
          onOpenChange={(open) => {
            if (!open) setDeleteTarget(null);
          }}
          onDeleted={handleDeleted}
        />
      )}
    </>
  );
}
