"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MessageSquare, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ProviderBadge } from "@/components/chat/provider-badge";
import { formatDate } from "@/lib/utils";
import type { Conversation } from "@/types";

interface ConversationWithCount extends Conversation {
  message_count?: number;
}

export function RecentConversations() {
  const [conversations, setConversations] = useState<ConversationWithCount[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/conversations?limit=5");
        if (res.ok) {
          const data = await res.json();
          setConversations(Array.isArray(data) ? data : data.conversations ?? []);
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Conversations</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Conversations</CardTitle>
      </CardHeader>
      <CardContent>
        {conversations.length === 0 ? (
          <p className="text-sm text-muted-foreground">No conversations yet</p>
        ) : (
          <div className="space-y-3">
            {conversations.map((conv) => (
              <Link
                key={conv.id}
                href={`/dashboard/chat/${conv.id}`}
                className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-muted/50"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{conv.title}</p>
                  <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                    <ProviderBadge provider={conv.provider} />
                    <span className="flex items-center gap-1">
                      <Clock className="size-3" />
                      {formatDate(conv.updated_at)}
                    </span>
                    {conv.message_count != null && (
                      <span className="flex items-center gap-1">
                        <MessageSquare className="size-3" />
                        {conv.message_count}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
