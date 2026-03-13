"use client";

import { useState, useCallback, useRef } from "react";
import { toast } from "sonner";
import { ChatInput } from "./chat-input";
import { ChatWelcome } from "./chat-welcome";
import { MessageList } from "./message-list";
import { ProviderBadge } from "./provider-badge";
import type { Message, SourceChunk } from "@/types";

interface ChatMessage {
  id: string;
  role: string;
  content: string;
  sources?: SourceChunk[] | null;
}

interface ChatInterfaceProps {
  conversationId?: string;
  initialDocumentIds?: string[];
  initialMessages?: Message[];
}

export function ChatInterface({
  conversationId: initialConversationId,
  initialDocumentIds = [],
  initialMessages = [],
}: ChatInterfaceProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(
    initialMessages.map((m) => ({
      id: m.id,
      role: m.role,
      content: m.content,
      sources: m.sources,
    }))
  );
  const [isStreaming, setIsStreaming] = useState(false);
  const [conversationId, setConversationId] = useState<string | undefined>(
    initialConversationId
  );
  const [provider, setProvider] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const handleSend = useCallback(
    async (content: string) => {
      // Add user message optimistically
      const userMsg: ChatMessage = {
        id: `temp-user-${Date.now()}`,
        role: "user",
        content,
      };
      setMessages((prev) => [...prev, userMsg]);

      // Create placeholder for assistant message
      const assistantId = `temp-assistant-${Date.now()}`;
      const assistantMsg: ChatMessage = {
        id: assistantId,
        role: "assistant",
        content: "",
        sources: null,
      };
      setMessages((prev) => [...prev, assistantMsg]);
      setIsStreaming(true);

      let currentSources: SourceChunk[] | null = null;

      try {
        abortRef.current = new AbortController();

        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            conversation_id: conversationId,
            message: content,
            document_ids: initialDocumentIds,
          }),
          signal: abortRef.current.signal,
        });

        if (!res.ok) {
          const err = await res.json().catch(() => ({ error: "Request failed" }));
          throw new Error(err.error || `HTTP ${res.status}`);
        }

        const reader = res.body?.getReader();
        if (!reader) throw new Error("No response stream");

        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });

          // Parse SSE events from buffer
          const lines = buffer.split("\n");
          // Keep the last potentially incomplete line
          buffer = lines.pop() || "";

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith("data: ")) continue;

            const jsonStr = trimmed.slice(6);
            if (!jsonStr) continue;

            try {
              const event = JSON.parse(jsonStr);

              switch (event.type) {
                case "sources":
                  currentSources = event.sources ?? [];
                  setMessages((prev) =>
                    prev.map((m) =>
                      m.id === assistantId
                        ? { ...m, sources: currentSources }
                        : m
                    )
                  );
                  break;

                case "chunk":
                  setMessages((prev) =>
                    prev.map((m) =>
                      m.id === assistantId
                        ? { ...m, content: m.content + (event.content ?? "") }
                        : m
                    )
                  );
                  break;

                case "done":
                  if (event.conversation_id) {
                    setConversationId(event.conversation_id);
                  }
                  if (event.provider) {
                    setProvider(event.provider);
                  }
                  break;

                case "error":
                  toast.error(event.message || "An error occurred");
                  break;
              }
            } catch {
              // Skip malformed JSON lines
            }
          }
        }
      } catch (err: unknown) {
        if (err instanceof Error && err.name === "AbortError") return;
        const errorMessage =
          err instanceof Error ? err.message : "Failed to send message";
        toast.error(errorMessage);
        // Remove empty assistant message on error
        setMessages((prev) =>
          prev.filter(
            (m) => !(m.id === assistantId && !m.content)
          )
        );
      } finally {
        setIsStreaming(false);
        abortRef.current = null;
      }
    },
    [conversationId, initialDocumentIds]
  );

  return (
    <div className="flex h-full flex-col">
      {provider && (
        <div className="flex items-center justify-end px-4 pt-2">
          <ProviderBadge provider={provider} />
        </div>
      )}

      {messages.length === 0 ? (
        <ChatWelcome onSend={handleSend} />
      ) : (
        <MessageList messages={messages} isStreaming={isStreaming} />
      )}

      <ChatInput onSend={handleSend} isLoading={isStreaming} />
    </div>
  );
}
