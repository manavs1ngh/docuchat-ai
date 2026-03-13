import { createClient } from "@/lib/supabase/server";
import { checkUsageLimits } from "@/lib/usage/check-limits";
import { NextResponse } from "next/server";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const usage = await checkUsageLimits(user.id, supabase);
  return NextResponse.json(usage);
}
