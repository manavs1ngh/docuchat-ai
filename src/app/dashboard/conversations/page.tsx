"use client";

import { ConversationList } from "@/components/conversations/conversation-list";

export default function ConversationsPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">Conversations</h1>
        <p className="text-muted-foreground">View your past conversations</p>
      </div>

      <ConversationList />
    </div>
  );
}
