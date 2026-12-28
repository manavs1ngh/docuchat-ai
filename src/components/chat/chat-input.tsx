"use client";

import { useRef, useEffect, useState } from "react";
import { SendHorizontal } from "lucide-react";

interface ChatInputProps {
  onSend: (message: string) => void;
  isLoading: boolean;
}

export function ChatInput({ onSend, isLoading }: ChatInputProps) {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed || isLoading) return;
    onSend(trimmed);
    setValue("");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-center gap-3 border-t border-[#E8E8E8] px-4 py-3 md:px-8 md:py-4"
    >
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        maxLength={4000}
        placeholder="Ask a question about your documents..."
        aria-label="Your question"
        className="min-w-0 flex-1 rounded-none border border-[#E8E8E8] bg-white px-4 py-3 text-sm text-[#0D0D0D] placeholder:text-[#7A7A7A] focus:outline-none focus:ring-1 focus:ring-[#E42313]"
      />
      <button
        type="submit"
        aria-label="Send"
        disabled={!value.trim() || isLoading}
        className="flex shrink-0 items-center justify-center rounded-none bg-[#E42313] p-3 text-white transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        <SendHorizontal className="size-[18px]" />
      </button>
    </form>
  );
}
