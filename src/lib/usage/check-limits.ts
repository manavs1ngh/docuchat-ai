import type { SupabaseClient } from "@supabase/supabase-js";
import { LIMITS } from "@/types";

export async function checkUsageLimits(userId: string, supabase: SupabaseClient) {
  const today = new Date().toISOString().split("T")[0];

  const [{ data: todayUsage }, { count: totalDocuments }] = await Promise.all([
    supabase
      .from("usage_tracking")
      .select("messages_count, documents_count")
      .eq("user_id", userId)
      .eq("date", today)
      .maybeSingle(),
    supabase
      .from("documents")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId),
  ]);

  return {
    messages: { used: todayUsage?.messages_count ?? 0, limit: LIMITS.free.messages_per_day },
    documentsToday: { used: todayUsage?.documents_count ?? 0, limit: LIMITS.free.documents_per_day },
    totalDocuments: { used: totalDocuments ?? 0, limit: LIMITS.free.total_documents },
  };
}
