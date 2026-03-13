import { SupabaseClient } from "@supabase/supabase-js";
import { extractText } from "./extractors";
import { chunkText } from "./chunker";
import { embedTexts } from "@/lib/embeddings/jina";

export async function processDocument(
  documentId: string,
  userId: string,
  storagePath: string,
  fileType: string,
  supabase: SupabaseClient
) {
  try {
    // Download file
    const { data: fileData, error: downloadError } = await supabase.storage
      .from("documents")
      .download(storagePath);
    if (downloadError || !fileData) throw new Error("Failed to download file");

    const buffer = Buffer.from(await fileData.arrayBuffer());
    const fileName = storagePath.split("/").pop() || "";

    // Extract text
    const { text, pageCount } = await extractText(buffer, fileType, fileName);

    // Update document with preview
    await supabase.from("documents").update({
      extracted_text_preview: text.slice(0, 500),
      page_count: pageCount ?? null,
    }).eq("id", documentId);

    // Chunk text
    const chunks = chunkText(text, pageCount);
    if (chunks.length === 0) throw new Error("No chunks generated from document");

    // Embed chunks
    const embeddings = await embedTexts(chunks.map(c => c.content));

    // Insert chunks with embeddings
    const chunkRows = chunks.map((chunk, i) => ({
      document_id: documentId,
      user_id: userId,
      content: chunk.content,
      embedding: JSON.stringify(embeddings[i]),
      chunk_index: chunk.chunkIndex,
      metadata: chunk.metadata,
      token_count: Math.ceil(chunk.content.length / 4),
    }));

    // Batch insert (Supabase has row limits, insert in batches of 50)
    for (let i = 0; i < chunkRows.length; i += 50) {
      const batch = chunkRows.slice(i, i + 50);
      const { error } = await supabase.from("document_chunks").insert(batch);
      if (error) throw new Error(`Chunk insert failed: ${error.message}`);
    }

    // Update document status
    await supabase.from("documents").update({
      status: "ready",
      chunk_count: chunks.length,
    }).eq("id", documentId);

  } catch (error) {
    const message = error instanceof Error ? error.message : "Processing failed";
    await supabase.from("documents").update({
      status: "error",
      error_message: message,
    }).eq("id", documentId);
  }
}
