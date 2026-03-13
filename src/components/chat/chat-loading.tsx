"use client";

import { Loader2 } from "lucide-react";

export function ChatLoading() {
  return (
    <div className="flex items-center gap-2 text-muted-foreground">
      <Loader2 className="size-4 animate-spin" />
      <span className="text-sm animate-pulse">AI is thinking...</span>
    </div>
  );
}
