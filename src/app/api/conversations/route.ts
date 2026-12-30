import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const query = supabase
    .from("conversations")
    .select("*, counted:messages(count), latest:messages(content)")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false })
    .order("created_at", { referencedTable: "latest", ascending: false })
    .limit(1, { referencedTable: "latest" });

  const limit = new URL(request.url).searchParams.get("limit");
  const { data, error } = await (limit ? query.limit(parseInt(limit)) : query);

  if (error)
    return NextResponse.json({ error: error.message }, { status: 500 });

  const conversations = data.map(({ counted, latest, ...conversation }) => ({
    ...conversation,
    message_count: counted[0]?.count ?? 0,
    last_message_preview: latest[0]?.content.slice(0, 100) ?? null,
  }));

  return NextResponse.json({ conversations });
}
