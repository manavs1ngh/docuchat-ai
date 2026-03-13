"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronDown, ChevronUp, FileText } from "lucide-react";
import { truncate } from "@/lib/utils";
import type { SourceChunk } from "@/types";

interface MessageSourcesProps {
  sources: SourceChunk[];
}

export function MessageSources({ sources }: MessageSourcesProps) {
  const [expanded, setExpanded] = useState(false);

  if (!sources.length) return null;

  return (
    <div className="mt-2">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setExpanded(!expanded)}
        className="h-auto gap-1 px-2 py-1 text-xs text-muted-foreground"
      >
        {expanded ? (
          <ChevronUp className="size-3" />
        ) : (
          <ChevronDown className="size-3" />
        )}
        View {sources.length} source{sources.length !== 1 ? "s" : ""}
      </Button>
      {expanded && (
        <div className="mt-2 space-y-2">
          {sources.map((source) => (
            <Card key={source.chunk_id} size="sm">
              <CardContent className="p-3">
                <div className="flex items-start gap-2">
                  <FileText className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium">
                      {source.document_title}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                      {truncate(source.content_preview, 200)}
                    </p>
                    <p className="mt-1 text-[10px] text-muted-foreground">
                      Relevance: {Math.round(source.similarity_score * 100)}%
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
