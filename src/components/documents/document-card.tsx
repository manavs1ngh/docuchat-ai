"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardAction,
} from "@/components/ui/card";
import { FileText, FileType, FileCode, ImageIcon } from "lucide-react";
import { formatDate, formatFileSize, truncate } from "@/lib/utils";
import { DocumentStatusBadge } from "./document-status-badge";
import { DocumentDeleteDialog } from "./document-delete-dialog";
import type { Document } from "@/types";

const fileTypeIcons: Record<string, typeof FileText> = {
  pdf: FileText,
  docx: FileType,
  txt: FileCode,
  image: ImageIcon,
};

interface DocumentCardProps {
  document: Document;
  onDeleted: () => void;
}

export function DocumentCard({ document, onDeleted }: DocumentCardProps) {
  const Icon = fileTypeIcons[document.file_type] ?? FileText;

  return (
    <Card size="sm">
      <CardHeader>
        <div className="flex items-center gap-2.5">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
            <Icon className="size-4 text-muted-foreground" />
          </div>
          <div className="min-w-0 flex-1">
            <CardTitle className="truncate">
              {truncate(document.title, 40)}
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              {formatFileSize(document.file_size)} &middot;{" "}
              {document.file_type.toUpperCase()}
            </p>
          </div>
        </div>
        <CardAction>
          <DocumentDeleteDialog
            documentId={document.id}
            documentTitle={document.title}
            onDeleted={onDeleted}
          />
        </CardAction>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <DocumentStatusBadge status={document.status} />
          <span className="text-xs text-muted-foreground">
            {formatDate(document.created_at)}
          </span>
        </div>
        {document.status === "error" && (
          <p className="mt-2 text-xs text-red-700">{document.error_message}</p>
        )}
      </CardContent>
    </Card>
  );
}
