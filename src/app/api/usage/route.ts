import { createClient } from "@/lib/supabase/server";
import { checkUsageLimits } from "@/lib/usage/check-limits";
import { NextResponse } from "next/server";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [usage, { data: profile }] = await Promise.all([
    checkUsageLimits(user.id, supabase),
    supabase.from("profiles").select("preferred_provider").eq("id", user.id).single(),
  ]);
  return NextResponse.json({ ...usage, provider: profile?.preferred_provider ?? "gemini" });
}
