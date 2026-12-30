"use client";

import { useRef, useEffect } from "react";
import { MessageBubble } from "./message-bubble";
import type { ChatMessage } from "./chat-interface";

interface MessageListProps {
  messages: ChatMessage[];
  isStreaming: boolean;
  onRetry: () => void;
}

export function MessageList({ messages, isStreaming, onRetry }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isStreaming]);

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="flex flex-col gap-6 px-4 py-6 md:p-8">
        {messages.map((message, index) => {
          const isLast = index === messages.length - 1;
          return (
            <MessageBubble
              key={message.id}
              message={message}
              isStreaming={isLast && isStreaming}
              onRetry={isLast && !isStreaming ? onRetry : undefined}
            />
          );
        })}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
