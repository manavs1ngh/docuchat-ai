import { LIMITS } from "@/types";

const ALLOWED_TYPES: Record<string, string> = {
  "application/pdf": "pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    "docx",
  "text/plain": "txt",
  "image/png": "image",
  "image/jpeg": "image",
  "image/webp": "image",
};

export function validateFile(
  file: File
): { valid: boolean; error?: string; fileType?: string } {
  const fileType = ALLOWED_TYPES[file.type];
  if (!fileType)
    return { valid: false, error: `Unsupported file type: ${file.type}` };
  if (file.size > LIMITS.free.max_file_size)
    return { valid: false, error: "File exceeds 10MB limit" };
  if (file.size === 0) return { valid: false, error: "File is empty" };
  return { valid: true, fileType };
}
