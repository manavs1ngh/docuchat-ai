"use client";

import { useEffect, useRef, useState } from "react";
import { FileText } from "lucide-react";
import { ChatInput } from "./chat-input";
import { ChatWelcome } from "./chat-welcome";
import { MessageList } from "./message-list";
import { ProviderBadge } from "./provider-badge";
import type { LLMProvider, Message, MessageRole, SourceChunk } from "@/types";

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  sources?: SourceChunk[] | null;
  created_at?: string;
  error?: string;
}

type ChatEvent =
  | { type: "chunk"; content: string }
  | { type: "sources"; sources: SourceChunk[] }
  | { type: "done"; conversation_id: string; provider: LLMProvider }
  | { type: "error"; error: string };

interface ChatInterfaceProps {
  conversationId?: string;
  initialDocumentIds?: string[];
  initialMessages?: Message[];
  initialProvider?: LLMProvider;
  title?: string;
}

export function ChatInterface({
  conversationId: initialConversationId,
  initialDocumentIds = [],
  initialMessages = [],
  initialProvider,
  title: savedTitle,
}: ChatInterfaceProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [isStreaming, setIsStreaming] = useState(false);
  const [conversationId, setConversationId] = useState(initialConversationId);
  const [provider, setProvider] = useState(initialProvider);
  const title = savedTitle ?? messages[0]?.content;

  // Leaving the page only stops listening. The server still finishes and saves the answer.
  const request = useRef<AbortController>(null);
  useEffect(() => () => request.current?.abort(), []);

  async function handleSend(content: string) {
    const answerId = crypto.randomUUID();
    const updateAnswer = (update: (answer: ChatMessage) => Partial<ChatMessage>) =>
      setMessages((prev) => prev.map((m) => (m.id === answerId ? { ...m, ...update(m) } : m)));

    setMessages((prev) => [
      ...prev,
      { id: crypto.randomUUID(), role: "user", content },
      { id: answerId, role: "assistant", content: "" },
    ]);
    setIsStreaming(true);
    request.current = new AbortController();

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        signal: request.current.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversation_id: conversationId,
          message: content,
          document_ids: initialDocumentIds,
        }),
      });
      if (!res.ok || !res.body) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error ?? "Something went wrong on our side. Please try again.");
      }

      let finished = false;
      for await (const event of readEvents(res.body)) {
        switch (event.type) {
          case "chunk":
            updateAnswer((answer) => ({ content: answer.content + event.content }));
            break;
          case "sources":
            updateAnswer(() => ({ sources: event.sources }));
            break;
          case "done":
            finished = true;
            updateAnswer(() => ({ created_at: new Date().toISOString() }));
            setProvider(event.provider);
            if (!conversationId) {
              setConversationId(event.conversation_id);
              window.history.replaceState(null, "", `/dashboard/chat/${event.conversation_id}`);
            }
            break;
          case "error":
            throw new Error(event.error);
        }
      }
      if (!finished) throw new Error("The answer was cut off. Please try again.");
    } catch (err) {
      const reason = err instanceof Error && !(err instanceof TypeError) ? err.message : "";
      updateAnswer(() => ({ error: reason || "Could not reach DocuChat. Check your connection and try again." }));
    } finally {
      setIsStreaming(false);
    }
  }

  function handleRetry() {
    const question = messages.at(-2);
    if (!question) return;
    setMessages((prev) => prev.slice(0, -2));
    handleSend(question.content);
  }

  return (
    <div className="flex h-full flex-col">
      {(title || provider) && (
        <div className="flex items-center justify-between gap-3 border-b border-[#E8E8E8] px-4 py-3 md:px-8 md:py-4">
          <div className="flex min-w-0 items-center gap-2">
            {title && (
              <>
                <FileText className="size-[18px] shrink-0 text-[#E42313]" />
                <span className="truncate font-heading text-base font-medium text-[#0D0D0D]">
                  {title}
                </span>
              </>
            )}
          </div>
          {provider && <ProviderBadge provider={provider} />}
        </div>
      )}

      {messages.length === 0 ? (
        <ChatWelcome onSend={handleSend} />
      ) : (
        <MessageList messages={messages} isStreaming={isStreaming} onRetry={handleRetry} />
      )}

      <ChatInput onSend={handleSend} isLoading={isStreaming} />
    </div>
  );
}

async function* readEvents(body: ReadableStream<Uint8Array>): AsyncGenerator<ChatEvent> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) return;

    buffer += decoder.decode(value, { stream: true });
    const events = buffer.split("\n\n");
    buffer = events.pop() ?? "";
    for (const event of events) yield JSON.parse(event.slice("data: ".length));
  }
}
