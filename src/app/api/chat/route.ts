import { createClient } from "@/lib/supabase/server";
import { createLLMProvider, getApiKeyForProvider } from "@/lib/llm/provider-factory";
import { embedQuery } from "@/lib/embeddings/jina";
import { buildRAGPrompt } from "@/lib/rag/prompt-builder";
import { LIMITS } from "@/types";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { conversation_id, message, document_ids } = await request.json();
  if (!message?.trim()) return NextResponse.json({ error: "Message required" }, { status: 400 });

  // Check usage limits
  const { data: usage } = await supabase
    .from("usage_tracking")
    .select("messages_count")
    .eq("user_id", user.id)
    .eq("date", new Date().toISOString().split("T")[0])
    .single();

  if ((usage?.messages_count ?? 0) >= LIMITS.free.messages_per_day) {
    return NextResponse.json({ error: "Daily message limit reached" }, { status: 429 });
  }

  // Get or create conversation
  let convId = conversation_id;
  if (!convId) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("preferred_provider")
      .eq("id", user.id)
      .single();

    const provider = profile?.preferred_provider ?? "gemini";
    const { data: conv, error } = await supabase
      .from("conversations")
      .insert({
        user_id: user.id,
        document_ids: document_ids ?? [],
        provider,
        title: message.slice(0, 100),
      })
      .select()
      .single();
    if (error || !conv) return NextResponse.json({ error: "Failed to create conversation" }, { status: 500 });
    convId = conv.id;
  }

  // Save user message
  await supabase.from("messages").insert({
    conversation_id: convId,
    user_id: user.id,
    role: "user",
    content: message,
  });

  // Get conversation details
  const { data: conversation } = await supabase
    .from("conversations")
    .select("document_ids, provider, model")
    .eq("id", convId)
    .single();

  const docIds = document_ids ?? conversation?.document_ids ?? [];
  const provider = conversation?.provider ?? "gemini";

  // RAG: embed query → similarity search
  const queryEmbedding = await embedQuery(message);
  const { data: chunks } = await supabase.rpc("match_document_chunks", {
    query_embedding: JSON.stringify(queryEmbedding),
    match_count: 5,
    filter_document_ids: docIds.length > 0 ? docIds : null,
  });

  // Get document titles for sources
  const docTitleMap: Record<string, string> = {};
  if (chunks?.length) {
    const uniqueDocIds = [...new Set(chunks.map((c: any) => c.document_id))];
    const { data: docs } = await supabase
      .from("documents")
      .select("id, title")
      .in("id", uniqueDocIds);
    docs?.forEach((d: any) => { docTitleMap[d.id] = d.title; });
  }

  // Build sources array
  const sources = (chunks ?? []).map((c: any) => ({
    chunk_id: c.id,
    document_id: c.document_id,
    document_title: docTitleMap[c.document_id] ?? "Unknown",
    content_preview: c.content.slice(0, 200),
    similarity_score: c.similarity,
  }));

  // Get conversation history
  const { data: historyMessages } = await supabase
    .from("messages")
    .select("role, content")
    .eq("conversation_id", convId)
    .order("created_at", { ascending: true })
    .limit(10);

  // Build RAG prompt
  const llmMessages = buildRAGPrompt({
    chunks: (chunks ?? []).map((c: any) => ({
      content: c.content,
      document_title: docTitleMap[c.document_id] ?? "Unknown",
      chunk_index: c.chunk_index,
      similarity: c.similarity,
    })),
    conversationHistory: (historyMessages ?? []).slice(0, -1).map((m: any) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    })),
    userQuestion: message,
  });

  // Get API key and create provider
  const apiKey = await getApiKeyForProvider(user.id, provider as any, supabase);
  const llm = createLLMProvider(provider as any, apiKey);

  // Stream response via SSE
  const encoder = new TextEncoder();
  let fullResponse = "";

  const stream = new ReadableStream({
    async start(controller) {
      try {
        // Send sources first
        controller.enqueue(encoder.encode(
          `data: ${JSON.stringify({ type: "sources", sources })}\n\n`
        ));

        const llmStream = await llm.streamChat({
          messages: llmMessages,
          temperature: 0.3,
          maxTokens: 2048,
        });

        const reader = llmStream.getReader();
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          fullResponse += value;
          controller.enqueue(encoder.encode(
            `data: ${JSON.stringify({ type: "chunk", content: value })}\n\n`
          ));
        }

        // Save assistant message
        const { data: savedMsg } = await supabase.from("messages").insert({
          conversation_id: convId,
          user_id: user.id,
          role: "assistant",
          content: fullResponse,
          sources,
          provider,
        }).select("id").single();

        // Increment usage
        await supabase.rpc("increment_usage", { p_user_id: user.id, p_field: "messages_count" });

        controller.enqueue(encoder.encode(
          `data: ${JSON.stringify({ type: "done", message_id: savedMsg?.id, conversation_id: convId })}\n\n`
        ));
        controller.close();
      } catch (error) {
        controller.enqueue(encoder.encode(
          `data: ${JSON.stringify({ type: "error", error: "Stream failed" })}\n\n`
        ));
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
