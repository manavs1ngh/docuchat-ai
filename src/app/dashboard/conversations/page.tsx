"use client";

import { ConversationList } from "@/components/conversations/conversation-list";

export default function ConversationsPage() {
  return (
    <div className="flex flex-col gap-8 px-6 py-8 md:px-10">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-[28px] font-medium tracking-[-1px] text-dc-text">
          Conversations
        </h1>
        <p className="text-sm text-dc-text-secondary">Pick up where you left off</p>
      </div>

      <ConversationList />
    </div>
  );
}
