"use client";

export function ChatLoading() {
  return (
    <div className="flex items-center gap-1 py-1">
      <span className="size-1.5 animate-bounce rounded-full bg-[#7A7A7A] [animation-delay:0ms]" />
      <span className="size-1.5 animate-bounce rounded-full bg-[#7A7A7A] [animation-delay:150ms]" />
      <span className="size-1.5 animate-bounce rounded-full bg-[#7A7A7A] [animation-delay:300ms]" />
    </div>
  );
}
