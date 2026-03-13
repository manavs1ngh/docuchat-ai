"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MessageSquare, Clock } from "lucide-react";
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

  return (
    <div>
      {/* Section header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-heading text-lg font-semibold text-[#0D0D0D]">
          Recent Conversations
        </h2>
        <Link
          href="/dashboard/chat"
          className="text-[13px] text-[#E42313] hover:underline"
        >
          View all
        </Link>
      </div>

      {/* Content */}
      {loading ? (
        <div className="border border-[#E8E8E8]">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center gap-3 px-5 py-4 border-t border-[#E8E8E8] first:border-t-0"
            >
              <span className="block h-4 w-48 bg-[#F0F0F0] animate-pulse" />
            </div>
          ))}
        </div>
      ) : conversations.length === 0 ? (
        <div className="border border-[#E8E8E8] px-5 py-8 text-center text-sm text-[#7A7A7A]">
          No conversations yet. Start a new chat to begin.
        </div>
      ) : (
        <div className="border border-[#E8E8E8]">
          {conversations.map((conv, i) => (
            <Link
              key={conv.id}
              href={`/dashboard/chat/${conv.id}`}
              className="flex items-center justify-between px-5 py-4 hover:bg-[#FAFAFA] transition-colors border-t border-[#E8E8E8] first:border-t-0"
            >
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-[#0D0D0D] truncate">
                  {conv.title}
                </p>
                <div className="mt-1 flex items-center gap-3 text-xs text-[#7A7A7A]">
                  <span className="capitalize">{conv.provider}</span>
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
    </div>
  );
}
