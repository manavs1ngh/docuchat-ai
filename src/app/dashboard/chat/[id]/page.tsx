"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ChatInterface } from "@/components/chat/chat-interface";
import type { Conversation, Message } from "@/types";

export default function ChatPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const [convRes, msgRes] = await Promise.all([
          fetch(`/api/conversations/${params.id}`),
          fetch(`/api/conversations/${params.id}/messages`),
        ]);

        if (convRes.status === 404) {
          setError("Conversation not found");
          return;
        }
        if (!convRes.ok || !msgRes.ok) {
          setError("Failed to load conversation");
          return;
        }

        const convData = await convRes.json();
        const msgData = await msgRes.json();

        setConversation(convData.conversation);
        setMessages(msgData.messages ?? []);
      } catch {
        setError("Failed to load conversation");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [params.id]);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="flex items-center gap-2 text-[#7A7A7A]">
          <div className="size-4 animate-spin rounded-full border-2 border-[#E8E8E8] border-t-[#E42313]" />
          <span className="text-sm">Loading conversation...</span>
        </div>
      </div>
    );
  }

  if (error || !conversation) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4">
        <p className="text-sm text-[#7A7A7A]">{error || "Not found"}</p>
        <button
          onClick={() => router.push("/dashboard/chat")}
          className="text-sm text-[#E42313] hover:underline"
        >
          Start a new chat
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <ChatInterface
        conversationId={conversation.id}
        initialDocumentIds={conversation.document_ids}
        initialMessages={messages}
        documentTitle={conversation.title}
      />
    </div>
  );
}
