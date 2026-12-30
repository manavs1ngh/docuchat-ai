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
    <div className="flex flex-col gap-8 px-6 py-8 md:px-10 md:py-8">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-[28px] font-medium tracking-[-1px] text-dc-text">
          Documents
        </h1>
        <p className="text-sm text-dc-text-secondary">
          Upload and manage your documents
        </p>
      </div>

      <DocumentUpload onUploadComplete={() => listRef.current?.refresh()} />

      <DocumentList ref={listRef} />
    </div>
  );
}
