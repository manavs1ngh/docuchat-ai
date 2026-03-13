"use client";

import { useRef, useEffect } from "react";
import { MessageBubble } from "./message-bubble";
import type { Message } from "@/types";

interface MessageListProps {
  messages: (
    | Message
    | { role: string; content: string; sources?: any[] | null; created_at?: string }
  )[];
  isStreaming: boolean;
}

export function MessageList({ messages, isStreaming }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isStreaming]);

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="flex flex-col gap-6 p-8">
        {messages.map((message, index) => {
          const isLast = index === messages.length - 1;
          return (
            <MessageBubble
              key={"id" in message ? message.id : `msg-${index}`}
              message={message}
              isStreaming={isLast && isStreaming && message.role === "assistant"}
            />
          );
        })}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
