import { getSharedProviders } from "@/lib/llm/provider-factory";
import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const { data: apiKeys } = await supabase
    .from("api_keys")
    .select("provider")
    .eq("user_id", user.id);

  const configuredProviders = (apiKeys ?? []).map(
    (k: { provider: string }) => k.provider
  );

  return NextResponse.json({
    profile,
    configuredProviders,
    sharedProviders: getSharedProviders(),
  });
}
