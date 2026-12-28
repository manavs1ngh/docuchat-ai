export type LLMProvider = "gemini" | "claude" | "openai";
export type DocumentStatus = "uploading" | "processing" | "ready" | "error";
export type FileType = "pdf" | "docx" | "txt" | "image";
export type MessageRole = "user" | "assistant" | "system";
export type UserTier = "free" | "pro";

export interface Document {
  id: string;
  user_id: string;
  title: string;
  file_type: FileType;
  file_size: number;
  storage_path: string;
  status: DocumentStatus;
  error_message: string | null;
  chunk_count: number;
  page_count: number | null;
  extracted_text_preview: string | null;
  created_at: string;
  updated_at: string;
}

export interface Conversation {
  id: string;
  user_id: string;
  title: string;
  document_ids: string[];
  provider: LLMProvider;
  model: string;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  user_id: string;
  role: MessageRole;
  content: string;
  sources: SourceChunk[] | null;
  token_count: number | null;
  provider: string | null;
  created_at: string;
}

export interface SourceChunk {
  number: number;
  chunk_id: string;
  document_id: string;
  document_title: string;
  page_number: number | null;
  content: string;
  similarity_score: number;
}

export interface UsageStats {
  messages_count: number;
  documents_count: number;
  tokens_used: number;
  total_documents: number;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  preferred_provider: LLMProvider;
  tier: UserTier;
  created_at: string;
  updated_at: string;
}

export const LIMITS = {
  free: {
    documents_per_day: 5,
    total_documents: 20,
    messages_per_day: 50,
    max_file_size_mb: 4, // Vercel rejects request bodies over 4.5 MB
  },
} as const;
