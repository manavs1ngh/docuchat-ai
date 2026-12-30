import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

const STUCK_AFTER_MS = 6 * 60 * 1000;

export async function GET(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // The server stops an upload after 5 minutes, and then nothing is left running that could report it.
  await supabase
    .from("documents")
    .update({ status: "error", error_message: "Reading this file took too long. Please delete it and upload it again." })
    .eq("user_id", user.id)
    .eq("status", "processing")
    .lt("created_at", new Date(Date.now() - STUCK_AFTER_MS).toISOString());

  const url = new URL(request.url);
  const status = url.searchParams.get("status");
  const limit = parseInt(url.searchParams.get("limit") ?? "20");
  const offset = parseInt(url.searchParams.get("offset") ?? "0");

  let query = supabase.from("documents").select("*").eq("user_id", user.id);
  if (status) query = query.eq("status", status);
  query = query.order("created_at", { ascending: false }).range(offset, offset + limit - 1);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ documents: data });
}
