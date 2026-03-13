"use client";

import { useRef } from "react";
import { DocumentUpload } from "@/components/documents/document-upload";
import {
  DocumentList,
  type DocumentListHandle,
} from "@/components/documents/document-list";

export default function DocumentsPage() {
  const listRef = useRef<DocumentListHandle>(null);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">Documents</h1>
        <p className="text-sm text-muted-foreground">
          Upload and manage your documents
        </p>
      </div>

      <DocumentUpload onUploadComplete={() => listRef.current?.refresh()} />

      <DocumentList ref={listRef} />
    </div>
  );
}
