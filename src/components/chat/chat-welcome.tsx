"use client";

import { MessageSquare, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

const suggestions = [
  "What is this document about?",
  "Summarize the key points",
  "What are the main conclusions?",
];

interface ChatWelcomeProps {
  onSend: (message: string) => void;
}

export function ChatWelcome({ onSend }: ChatWelcomeProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 p-8 text-center">
      <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10">
        <MessageSquare className="size-7 text-primary" />
      </div>
      <div>
        <h2 className="text-xl font-semibold">Start a conversation</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Ask questions about your uploaded documents
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {suggestions.map((s) => (
          <Button
            key={s}
            variant="outline"
            size="sm"
            onClick={() => onSend(s)}
            className="gap-1.5"
          >
            <Sparkles className="size-3" />
            {s}
          </Button>
        ))}
      </div>
    </div>
  );
}
