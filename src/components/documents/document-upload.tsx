"use client";

import { useCallback, useRef, useState } from "react";
import { Upload, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { getFileError } from "@/lib/processing/validation";
import { LIMITS } from "@/types";
import { toast } from "sonner";
import { DocumentUploadProgress } from "./document-upload-progress";

const ACCEPTED_EXTENSIONS = ".pdf,.docx,.txt,.png,.jpg,.jpeg,.webp";

interface DocumentUploadProps {
  onUploadComplete: () => void;
}

export function DocumentUpload({ onUploadComplete }: DocumentUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedDocId, setUploadedDocId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function uploadFile(file: File) {
    const fileError = getFileError(file);
    if (fileError) {
      toast.error(fileError);
      return;
    }

    setIsUploading(true);
    setUploadedDocId(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/documents/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "Upload failed");
      }

      const data = await res.json();
      setUploadedDocId(data.document.id);
      onUploadComplete();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to upload document"
      );
    } finally {
      setIsUploading(false);
    }
  }

  const handleDragOver = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!isDragging) setIsDragging(true);
    },
    [isDragging]
  );

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      const file = e.dataTransfer.files[0];
      if (file) uploadFile(file);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) uploadFile(file);
    // reset input so re-selecting the same file triggers onChange
    e.target.value = "";
  }

  return (
    <div className="space-y-3">
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
        }}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-2 border-2 border-dashed px-6 py-10 text-center transition-colors",
          isDragging
            ? "border-dc-red bg-dc-red/5"
            : "border-dc-border hover:border-dc-text-secondary hover:bg-dc-surface",
          isUploading && "pointer-events-none opacity-60"
        )}
      >
        {isUploading ? (
          <Loader2 className="size-8 animate-spin text-dc-text-secondary" />
        ) : (
          <Upload className="size-8 text-dc-text-secondary" />
        )}
        <div>
          <p className="text-sm font-medium text-dc-text">
            {isUploading
              ? "Uploading..."
              : "Drag & drop a file here, or click to browse"}
          </p>
          <p className="mt-1 text-xs text-dc-text-secondary">
            PDF, DOCX, TXT, PNG, JPG, WEBP &mdash; up to {LIMITS.free.max_file_size_mb} MB
          </p>
        </div>
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          accept={ACCEPTED_EXTENSIONS}
          onChange={handleFileChange}
          disabled={isUploading}
        />
      </div>

      {uploadedDocId && (
        <DocumentUploadProgress key={uploadedDocId} documentId={uploadedDocId} />
      )}
    </div>
  );
}
