"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Bot, RotateCcw } from "lucide-react";
import { MessageSources } from "./message-sources";
import type { ChatMessage } from "./chat-interface";

// Text hidden in a document could make the AI write an image address that sends data to another site.
const BLOCKED_ELEMENTS = ["img"];

interface MessageBubbleProps {
  message: ChatMessage;
  isStreaming?: boolean;
  onRetry?: () => void;
}

export function MessageBubble({ message, isStreaming, onRetry }: MessageBubbleProps) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-none bg-[#E42313] px-4 py-3 md:max-w-[60%]">
          <p className="text-sm text-white whitespace-pre-wrap wrap-break-word leading-relaxed">
            {message.content}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3">
      <div className="flex size-8 shrink-0 items-center justify-center rounded-none bg-[#E42313]">
        <Bot className="size-[18px] text-white" />
      </div>
      <div className="min-w-0 max-w-[85%] rounded-none border border-[#E8E8E8] bg-[#FAFAFA] px-5 py-4 md:max-w-[75%]">
        {isStreaming && !message.content && (
          <div className="flex items-center gap-1 py-1" role="status" aria-label="Looking through your documents">
            <span className="size-1.5 animate-bounce rounded-full bg-[#7A7A7A] [animation-delay:0ms]" />
            <span className="size-1.5 animate-bounce rounded-full bg-[#7A7A7A] [animation-delay:150ms]" />
            <span className="size-1.5 animate-bounce rounded-full bg-[#7A7A7A] [animation-delay:300ms]" />
          </div>
        )}
        {message.content && (
          <div className="markdown text-sm leading-[1.6] text-[#0D0D0D]">
            <ReactMarkdown remarkPlugins={[remarkGfm]} disallowedElements={BLOCKED_ELEMENTS}>
              {message.content}
            </ReactMarkdown>
          </div>
        )}
        {message.error && (
          <div role="alert" className="flex flex-col items-start gap-2 text-sm text-[#B91C1C]">
            <p>{message.error}</p>
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="flex items-center gap-1.5 border border-[#E8E8E8] bg-white px-3 py-1.5 text-[13px] text-[#0D0D0D] transition-colors hover:bg-[#F0F0F0]"
              >
                <RotateCcw className="size-3.5" />
                Try again
              </button>
            )}
          </div>
        )}
        {message.sources && <MessageSources sources={message.sources} />}
        {message.created_at && (
          <p className="mt-3 text-[11px] text-[#7A7A7A]">
            {new Date(message.created_at).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        )}
      </div>
    </div>
  );
}
