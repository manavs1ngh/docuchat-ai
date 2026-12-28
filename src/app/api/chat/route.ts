import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { UserFacingError } from "@/lib/errors";
import { describeLLMError } from "@/lib/llm/errors";
import { MODELS } from "@/lib/llm/models";
import { createLLMProvider, getApiKeyForProvider } from "@/lib/llm/provider-factory";
import type { LLMMessage, LLMProvider } from "@/lib/llm/types";
import { buildPrompt, getCitedSources } from "@/lib/rag/prompt-builder";
import { searchDocuments } from "@/lib/rag/search";
import { createClient } from "@/lib/supabase/server";
import { returnAllowance, takeAllowance } from "@/lib/usage/allowance";
import { LIMITS, type SourceChunk } from "@/types";

export const maxDuration = 300;

const HISTORY_LENGTH = 10;
const MAX_QUESTION_LENGTH = 4000;

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const question = typeof body.message === "string" ? body.message.trim() : "";
  if (!question) return NextResponse.json({ error: "Type a question first." }, { status: 400 });
  if (question.length > MAX_QUESTION_LENGTH) {
    return NextResponse.json(
      { error: `Questions can be up to ${MAX_QUESTION_LENGTH} characters long.` },
      { status: 400 }
    );
  }

  const conversationId: string | undefined = body.conversation_id;
  let documentIds: string[] = body.document_ids ?? [];
  let history: LLMMessage[] = [];

  if (conversationId) {
    const { data: conversation } = await supabase
      .from("conversations")
      .select("document_ids")
      .eq("id", conversationId)
      .eq("user_id", user.id)
      .maybeSingle();
    if (!conversation) return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
    documentIds = conversation.document_ids;

    const { data: latestMessages } = await supabase
      .from("messages")
      .select("role, content")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: false })
      .limit(HISTORY_LENGTH);
    history = (latestMessages ?? []).reverse();
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("preferred_provider")
    .eq("id", user.id)
    .single();
  const provider: LLMProvider = profile?.preferred_provider ?? "gemini";

  if (!(await takeAllowance(user.id, "messages_count"))) {
    return NextResponse.json(
      { error: `You have reached today's limit of ${LIMITS.free.messages_per_day} questions. It resets at midnight UTC.` },
      { status: 429 }
    );
  }

  const askedAt = new Date().toISOString();
  const encoder = new TextEncoder();
  let connected = true;

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: Record<string, unknown>) => {
        if (connected) controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      };
      let answer = "";

      try {
        const apiKey = await getApiKeyForProvider(user.id, provider, supabase);
        const sources = await searchDocuments(question, documentIds, supabase);

        const llm = createLLMProvider(provider, apiKey);
        for await (const text of llm.streamChat(buildPrompt(question, sources, history))) {
          if (!text) continue;
          answer += text;
          send({ type: "chunk", content: text });
        }
        if (!answer.trim()) throw new UserFacingError("The AI sent back an empty answer. Please try again.");

        const citedSources = getCitedSources(answer, sources);
        send({ type: "sources", sources: citedSources });

        const savedId = await saveExchange(
          { userId: user.id, conversationId, documentIds, provider, question, askedAt, answer, sources: citedSources },
          supabase
        );
        send({ type: "done", conversation_id: savedId, provider });
      } catch (error) {
        console.error("Chat request failed", error);
        send({ type: "error", error: describeLLMError(error, provider) });
        if (!answer.trim()) await returnAllowance(user.id, "messages_count");
      }

      if (connected) controller.close();
    },
    cancel() {
      connected = false;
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

interface Exchange {
  userId: string;
  conversationId?: string;
  documentIds: string[];
  provider: LLMProvider;
  question: string;
  askedAt: string;
  answer: string;
  sources: SourceChunk[];
}

async function saveExchange(exchange: Exchange, supabase: SupabaseClient): Promise<string> {
  const { userId, conversationId, documentIds, provider, question, askedAt, answer, sources } = exchange;
  const model = MODELS[provider].id;
  const answeredAt = new Date().toISOString();

  const conversation = conversationId
    ? await supabase
        .from("conversations")
        .update({ provider, model, updated_at: answeredAt })
        .eq("id", conversationId)
        .select("id")
        .single()
    : await supabase
        .from("conversations")
        .insert({ user_id: userId, document_ids: documentIds, provider, model, title: question.slice(0, 100).toWellFormed() })
        .select("id")
        .single();

  const id = conversation.data?.id;
  const message = { conversation_id: id, user_id: userId };
  const { error } = conversation.error
    ? conversation
    : await supabase.from("messages").insert([
        { ...message, role: "user", content: question, sources: null, provider: null, created_at: askedAt },
        { ...message, role: "assistant", content: answer, sources, provider, created_at: answeredAt },
      ]);

  if (error) {
    console.error("Could not save the conversation", error);
    throw new UserFacingError("This answer could not be saved to your conversation history.");
  }
  return id;
}
