import { SupabaseClient } from "@supabase/supabase-js";
import { LIMITS } from "@/types";

export async function checkUsageLimits(userId: string, supabase: SupabaseClient) {
  const today = new Date().toISOString().split("T")[0];

  const { data: todayUsage } = await supabase
    .from("usage_tracking")
    .select("messages_count, documents_count, tokens_used")
    .eq("user_id", userId)
    .eq("date", today)
    .single();

  const { count: totalDocuments } = await supabase
    .from("documents")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId);

  return {
    messages: { used: todayUsage?.messages_count ?? 0, limit: LIMITS.free.messages_per_day },
    documentsToday: { used: todayUsage?.documents_count ?? 0, limit: LIMITS.free.documents_per_day },
    totalDocuments: { used: totalDocuments ?? 0, limit: LIMITS.free.total_documents },
    canSendMessage: (todayUsage?.messages_count ?? 0) < LIMITS.free.messages_per_day,
    canUploadDocument: (todayUsage?.documents_count ?? 0) < LIMITS.free.documents_per_day
      && (totalDocuments ?? 0) < LIMITS.free.total_documents,
  };
}
