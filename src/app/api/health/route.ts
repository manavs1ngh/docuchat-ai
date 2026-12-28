import { NextResponse } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase/service-role";

export const dynamic = "force-dynamic";

// Called once a day by the cron job in vercel.json, because Supabase pauses free projects that nobody uses.
export async function GET() {
  const { error } = await createServiceRoleClient().from("profiles").select("id").limit(1);
  if (error) console.error("Health check failed", error);
  return NextResponse.json({ ok: !error }, { status: error ? 503 : 200 });
}
