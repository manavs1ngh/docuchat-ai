import type { SupabaseClient } from "@supabase/supabase-js";
import { embedQuery } from "@/lib/embeddings/jina";
import { UserFacingError } from "@/lib/errors";
import type { SourceChunk } from "@/types";

const MAX_SOURCES = 20;

interface MatchedChunk {
  id: string;
  document_id: string;
  document_title: string;
  page_number: number | null;
  content: string;
  similarity: number;
}

export async function searchDocuments(
  question: string,
  documentIds: string[],
  supabase: SupabaseClient
): Promise<SourceChunk[]> {
  const embedding = await embedQuery(question);

  // No similarity cut-off: broad questions like "summarize this" score low against every passage.
  const { data, error } = await supabase.rpc("match_document_chunks", {
    query_embedding: JSON.stringify(embedding),
    match_count: MAX_SOURCES,
    filter_document_ids: documentIds.length > 0 ? documentIds : null,
  });
  if (error) {
    console.error("Document search failed", error);
    throw new UserFacingError("Document search is not available right now. Please try again in a few minutes.");
  }
  if (data.length === 0) {
    throw new UserFacingError("There is no document to search yet. Upload one, or start a new chat with another document.");
  }

  return data.map((chunk: MatchedChunk, index: number) => ({
    number: index + 1,
    chunk_id: chunk.id,
    document_id: chunk.document_id,
    document_title: chunk.document_title,
    page_number: chunk.page_number,
    content: chunk.content,
    similarity_score: chunk.similarity,
  }));
}
