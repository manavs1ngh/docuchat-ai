"use client";

import { MessageSquare } from "lucide-react";

const suggestions = [
  "What is this document about?",
  "Summarize the key points",
  "What are the main conclusions?",
  "List action items from this document",
];

interface ChatWelcomeProps {
  onSend: (message: string) => void;
}

export function ChatWelcome({ onSend }: ChatWelcomeProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 overflow-y-auto p-8 text-center">
      <MessageSquare className="size-12 text-[#E42313]" />
      <div>
        <h2 className="font-heading text-2xl font-medium text-[#0D0D0D]">
          Start a conversation
        </h2>
        <p className="mt-2 text-sm text-[#7A7A7A]">
          Ask questions about your documents
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {suggestions.map((s) => (
          <button
            key={s}
            onClick={() => onSend(s)}
            className="rounded-none border border-[#E8E8E8] px-4 py-2.5 text-[13px] text-[#0D0D0D] transition-colors hover:bg-[#FAFAFA]"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
