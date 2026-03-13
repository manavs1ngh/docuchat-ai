"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { SendHorizontal, Paperclip, Mic } from "lucide-react";

interface ChatInputProps {
  onSend: (message: string) => void;
  isLoading: boolean;
  disabled?: boolean;
}

export function ChatInput({ onSend, isLoading, disabled }: ChatInputProps) {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSend = useCallback(() => {
    const trimmed = value.trim();
    if (!trimmed || isLoading || disabled) return;
    onSend(trimmed);
    setValue("");
  }, [value, isLoading, disabled, onSend]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex items-center gap-3 border-t border-[#E8E8E8] px-8 py-4">
      <div className="relative flex flex-1 items-center">
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask a question about this document..."
          disabled={isLoading || disabled}
          className="w-full rounded-none border border-[#E8E8E8] bg-white px-4 py-3 text-sm text-[#0D0D0D] placeholder:text-[#B0B0B0] focus:outline-none focus:ring-1 focus:ring-[#E42313] disabled:opacity-50"
        />
        <div className="absolute right-3 flex items-center gap-2">
          <button
            type="button"
            className="text-[#B0B0B0] hover:text-[#7A7A7A] transition-colors"
            tabIndex={-1}
          >
            <Paperclip className="size-[18px]" />
          </button>
          <button
            type="button"
            className="text-[#B0B0B0] hover:text-[#7A7A7A] transition-colors"
            tabIndex={-1}
          >
            <Mic className="size-[18px]" />
          </button>
        </div>
      </div>
      <button
        onClick={handleSend}
        disabled={!value.trim() || isLoading || disabled}
        className="flex shrink-0 items-center justify-center rounded-none bg-[#E42313] p-3 text-white transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        <SendHorizontal className="size-[18px]" />
      </button>
    </div>
  );
}
