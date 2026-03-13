"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Bot } from "lucide-react";
import { MessageSources } from "./message-sources";
import type { SourceChunk } from "@/types";

interface MessageBubbleProps {
  message: {
    role: string;
    content: string;
    sources?: SourceChunk[] | null;
    created_at?: string;
  };
  isStreaming?: boolean;
}

export function MessageBubble({ message, isStreaming }: MessageBubbleProps) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[60%] rounded-none bg-[#E42313] px-4 py-3">
          <p className="text-sm text-white whitespace-pre-wrap leading-relaxed">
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
      <div className="max-w-[75%] rounded-none border border-[#E8E8E8] bg-[#FAFAFA] px-5 py-4">
        {isStreaming && !message.content ? (
          <div className="flex items-center gap-1 py-1">
            <span className="size-1.5 animate-bounce rounded-full bg-[#7A7A7A] [animation-delay:0ms]" />
            <span className="size-1.5 animate-bounce rounded-full bg-[#7A7A7A] [animation-delay:150ms]" />
            <span className="size-1.5 animate-bounce rounded-full bg-[#7A7A7A] [animation-delay:300ms]" />
          </div>
        ) : (
          <div className="prose prose-sm max-w-none text-sm leading-[1.6] text-[#0D0D0D] [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {message.content}
            </ReactMarkdown>
          </div>
        )}
        {message.sources && message.sources.length > 0 && (
          <MessageSources sources={message.sources} />
        )}
        {message.created_at && (
          <p className="mt-3 text-[11px] text-[#B0B0B0]">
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
