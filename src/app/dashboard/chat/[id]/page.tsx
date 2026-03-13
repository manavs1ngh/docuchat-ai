"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ChatInterface } from "@/components/chat/chat-interface";
import { Skeleton } from "@/components/ui/skeleton";
import { ProviderBadge } from "@/components/chat/provider-badge";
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
      <div className="space-y-4 p-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (error || !conversation) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20">
        <p className="text-muted-foreground">{error || "Not found"}</p>
        <button
          onClick={() => router.push("/dashboard/chat")}
          className="text-sm text-primary underline-offset-4 hover:underline"
        >
          Start a new chat
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col">
      <div className="flex items-center justify-between border-b px-4 py-2">
        <h1 className="text-sm font-medium truncate">{conversation.title}</h1>
        <ProviderBadge provider={conversation.provider} />
      </div>
      <ChatInterface
        conversationId={conversation.id}
        initialDocumentIds={conversation.document_ids}
        initialMessages={messages}
      />
    </div>
  );
}
