import { createClient } from "@/lib/supabase/server";
import { encrypt } from "@/lib/crypto/encrypt";
import { NextResponse } from "next/server";

export async function PUT(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { provider, key } = await request.json();
  if (!["gemini", "claude", "openai"].includes(provider) || !key?.trim()) {
    return NextResponse.json(
      { error: "Provider and key required" },
      { status: 400 }
    );
  }

  const encryptedKey = encrypt(key.trim());

  const { error } = await supabase.from("api_keys").upsert(
    {
      user_id: user.id,
      provider,
      encrypted_key: encryptedKey,
    },
    { onConflict: "user_id,provider" }
  );

  if (error)
    return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}

export async function DELETE(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { provider } = await request.json();
  if (!provider)
    return NextResponse.json(
      { error: "Provider required" },
      { status: 400 }
    );

  const { error } = await supabase
    .from("api_keys")
    .delete()
    .eq("user_id", user.id)
    .eq("provider", provider);

  if (error)
    return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
