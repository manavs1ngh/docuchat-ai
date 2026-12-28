import type { SupabaseClient } from "@supabase/supabase-js";
import { embedPassages } from "@/lib/embeddings/jina";
import { UserFacingError } from "@/lib/errors";
import { getApiKeyForProvider } from "@/lib/llm/provider-factory";
import { returnAllowance } from "@/lib/usage/allowance";
import type { FileType } from "@/types";
import { chunkPages, type Page } from "./chunker";
import { extractDocx, extractImage, extractPdf } from "./extractors";

const BATCH_SIZE = 50;
// Keeps the longest document inside Jina's free per-minute limit and the 5 minute function limit.
const MAX_CHUNKS = 1000;

interface UploadedFile {
  documentId: string;
  userId: string;
  storagePath: string;
  fileType: FileType;
  mimeType: string;
  buffer: Buffer;
}

export async function processDocument(file: UploadedFile, supabase: SupabaseClient) {
  const { documentId, userId, storagePath, mimeType, buffer } = file;

  try {
    const storage = await supabase.storage
      .from("documents")
      .upload(storagePath, buffer, { contentType: mimeType });
    if (storage.error) throw storage.error;

    const pages = await extractPages(file, supabase);
    const chunks = chunkPages(pages);
    if (chunks.length === 0) throw new UserFacingError("No text was found in this file.");
    if (chunks.length > MAX_CHUNKS) {
      throw new UserFacingError("This document is too long. Split it into smaller files and upload them separately.");
    }

    for (let i = 0; i < chunks.length; i += BATCH_SIZE) {
      const batch = chunks.slice(i, i + BATCH_SIZE);
      const embeddings = await embedPassages(batch.map((chunk) => chunk.content));

      const { error } = await supabase.from("document_chunks").insert(
        batch.map((chunk, j) => ({
          document_id: documentId,
          user_id: userId,
          content: chunk.content,
          embedding: JSON.stringify(embeddings[j]),
          chunk_index: chunk.chunkIndex,
          metadata: { page_number: chunk.pageNumber },
          token_count: Math.ceil(chunk.content.length / 4),
        }))
      );
      if (error) throw error;
    }

    const { error } = await supabase
      .from("documents")
      .update({
        status: "ready",
        chunk_count: chunks.length,
        page_count: pages.at(-1)?.number ?? null,
        extracted_text_preview: chunks[0].content.slice(0, 500).toWellFormed(),
      })
      .eq("id", documentId);
    if (error) throw error;
  } catch (error) {
    console.error("Document processing failed", documentId, error);
    await supabase.from("document_chunks").delete().eq("document_id", documentId);
    const { data: document } = await supabase
      .from("documents")
      .update({
        status: "error",
        error_message:
          error instanceof UserFacingError
            ? error.message
            : "This file could not be processed. Please delete it and try again.",
      })
      .eq("id", documentId)
      .select("id")
      .maybeSingle();

    if (document) {
      await returnAllowance(userId, "documents_count");
    } else {
      // The user deleted it in the meantime, possibly before the file had arrived in storage.
      await supabase.storage.from("documents").remove([storagePath]);
    }
  }
}

async function extractPages(file: UploadedFile, supabase: SupabaseClient): Promise<Page[]> {
  const pages = await readFile(file, supabase);
  // Postgres text columns reject NUL characters.
  return pages.map((page) => ({ ...page, text: page.text.replaceAll("\0", "") }));
}

async function readFile(file: UploadedFile, supabase: SupabaseClient): Promise<Page[]> {
  switch (file.fileType) {
    case "pdf":
      return extractPdf(file.buffer);
    case "docx":
      return extractDocx(file.buffer);
    case "txt":
      return [{ text: file.buffer.toString("utf-8") }];
    case "image": {
      const geminiKey = await getApiKeyForProvider(file.userId, "gemini", supabase);
      return extractImage(file.buffer, file.mimeType, geminiKey);
    }
  }
}
