import { createServiceRoleClient } from "@/lib/supabase/service-role";
import { LIMITS } from "@/types";

const DAILY_LIMITS = {
  messages_count: LIMITS.free.messages_per_day,
  documents_count: LIMITS.free.documents_per_day,
};

type UsageField = keyof typeof DAILY_LIMITS;

// Counts first and checks afterwards, so requests sent at the same moment cannot slip past the limit.
export async function takeAllowance(userId: string, field: UsageField): Promise<boolean> {
  if ((await addUsage(userId, field, 1)) <= DAILY_LIMITS[field]) return true;
  await returnAllowance(userId, field);
  return false;
}

export async function returnAllowance(userId: string, field: UsageField): Promise<void> {
  await addUsage(userId, field, -1);
}

async function addUsage(userId: string, field: UsageField, amount: number): Promise<number> {
  const { data, error } = await createServiceRoleClient().rpc("increment_usage", {
    p_user_id: userId,
    p_field: field,
    p_amount: amount,
  });
  if (error) throw error;
  return data;
}
