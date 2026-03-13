import { createClient } from "@/lib/supabase/server";
import { createServiceRoleClient } from "@/lib/supabase/service-role";
import { NextResponse } from "next/server";
import { processDocument } from "@/lib/processing/pipeline";
import { LIMITS } from "@/types";

const ALLOWED_TYPES: Record<string, string> = {
  "application/pdf": "pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    "docx",
  "text/plain": "txt",
  "image/png": "image",
  "image/jpeg": "image",
  "image/webp": "image",
};

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const formData = await request.formData();
  const file = formData.get("file") as File | null;
  if (!file)
    return NextResponse.json({ error: "No file provided" }, { status: 400 });

  // Validate type and size
  const fileType = ALLOWED_TYPES[file.type];
  if (!fileType)
    return NextResponse.json(
      { error: "Unsupported file type" },
      { status: 400 }
    );
  if (file.size > LIMITS.free.max_file_size)
    return NextResponse.json(
      { error: "File exceeds 10MB" },
      { status: 400 }
    );

  // Check usage limits
  const { data: todayUsage } = await supabase
    .from("usage_tracking")
    .select("documents_count")
    .eq("user_id", user.id)
    .eq("date", new Date().toISOString().split("T")[0])
    .single();

  if ((todayUsage?.documents_count ?? 0) >= LIMITS.free.documents_per_day) {
    return NextResponse.json(
      { error: "Daily document upload limit reached" },
      { status: 429 }
    );
  }

  const { count: totalDocs } = await supabase
    .from("documents")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id);

  if ((totalDocs ?? 0) >= LIMITS.free.total_documents) {
    return NextResponse.json(
      { error: "Total document storage limit reached" },
      { status: 429 }
    );
  }

  // Create document row
  const { data: doc, error: insertError } = await supabase
    .from("documents")
    .insert({
      user_id: user.id,
      title: file.name,
      file_type: fileType,
      file_size: file.size,
      storage_path: "",
      status: "uploading",
    })
    .select()
    .single();

  if (insertError || !doc)
    return NextResponse.json(
      { error: "Failed to create document" },
      { status: 500 }
    );

  // Upload to storage
  const storagePath = `${user.id}/${doc.id}/${file.name}`;
  const arrayBuffer = await file.arrayBuffer();
  const { error: uploadError } = await supabase.storage
    .from("documents")
    .upload(storagePath, arrayBuffer, { contentType: file.type });

  if (uploadError) {
    await supabase
      .from("documents")
      .update({ status: "error", error_message: "Upload failed" })
      .eq("id", doc.id);
    return NextResponse.json(
      { error: "Storage upload failed" },
      { status: 500 }
    );
  }

  // Update storage path and status
  await supabase
    .from("documents")
    .update({ storage_path: storagePath, status: "processing" })
    .eq("id", doc.id);

  // Trigger background processing (non-blocking)
  const serviceClient = createServiceRoleClient();
  processDocument(doc.id, user.id, storagePath, fileType, serviceClient).catch(
    console.error
  );

  // Increment usage
  await supabase.rpc("increment_usage", {
    p_user_id: user.id,
    p_field: "documents_count",
  });

  return NextResponse.json({ document: { id: doc.id, status: "processing" } });
}
