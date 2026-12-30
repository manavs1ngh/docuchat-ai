"use client";

import Link from "next/link";
import { FileText, MessageSquare, Clock, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardAction } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ProviderBadge } from "@/components/chat/provider-badge";
import { formatDate } from "@/lib/utils";
import type { Conversation } from "@/types";

interface ConversationCardProps {
  conversation: Conversation & {
    message_count?: number;
    last_message_preview?: string;
  };
  onDelete: (id: string) => void;
}

export function ConversationCard({ conversation, onDelete }: ConversationCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="truncate">
          <Link
            href={`/dashboard/chat/${conversation.id}`}
            className="hover:underline"
          >
            {conversation.title}
          </Link>
        </CardTitle>
        <CardAction>
          <Button
            variant="ghost"
            size="icon-sm"
            className="text-muted-foreground hover:text-destructive"
            onClick={() => onDelete(conversation.id)}
          >
            <Trash2 className="size-4" />
            <span className="sr-only">Delete</span>
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        {conversation.last_message_preview && (
          <p className="mb-3 text-sm text-muted-foreground line-clamp-2">
            {conversation.last_message_preview}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <ProviderBadge provider={conversation.provider} />
          <span className="flex items-center gap-1">
            <FileText className="size-3" />
            {conversation.document_ids.length || "All"} doc{conversation.document_ids.length !== 1 ? "s" : ""}
          </span>
          {conversation.message_count != null && (
            <span className="flex items-center gap-1">
              <MessageSquare className="size-3" />
              {conversation.message_count} msg{conversation.message_count !== 1 ? "s" : ""}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Clock className="size-3" />
            {formatDate(conversation.updated_at)}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
