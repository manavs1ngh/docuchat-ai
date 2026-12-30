import { LIMITS, type FileType } from "@/types";

const FILE_TYPES: Record<string, FileType> = {
  "application/pdf": "pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "text/plain": "txt",
  "image/png": "image",
  "image/jpeg": "image",
  "image/webp": "image",
};

export function getFileType(file: File): FileType | undefined {
  return FILE_TYPES[file.type];
}

export function getFileError(file: File): string | null {
  if (!getFileType(file)) {
    return `"${file.name}" is not a supported file type. Use PDF, DOCX, TXT, PNG, JPG or WEBP.`;
  }
  if (file.size === 0) return `"${file.name}" is empty.`;
  if (file.size > LIMITS.free.max_file_size_mb * 1024 * 1024) {
    return `"${file.name}" is larger than ${LIMITS.free.max_file_size_mb} MB.`;
  }
  return null;
}
