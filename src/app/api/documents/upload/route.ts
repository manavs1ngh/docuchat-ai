import { after, NextResponse } from "next/server";
import { getFileError, getFileType } from "@/lib/processing/validation";
import { processDocument } from "@/lib/processing/pipeline";
import { createClient } from "@/lib/supabase/server";
import { createServiceRoleClient } from "@/lib/supabase/service-role";
import { takeAllowance } from "@/lib/usage/allowance";
import { LIMITS } from "@/types";

export const maxDuration = 300;

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const file = (await request.formData()).get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  const fileError = getFileError(file);
  const fileType = getFileType(file);
  if (fileError || !fileType) {
    return NextResponse.json({ error: fileError }, { status: 400 });
  }

  const { documents_per_day, total_documents } = LIMITS.free;
  const { count } = await supabase
    .from("documents")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id);
  if ((count ?? 0) >= total_documents) {
    return NextResponse.json(
      { error: `You can keep up to ${total_documents} documents. Delete one to upload another.` },
      { status: 429 }
    );
  }
  if (!(await takeAllowance(user.id, "documents_count"))) {
    return NextResponse.json(
      { error: `You have reached today's limit of ${documents_per_day} uploads. It resets at midnight UTC.` },
      { status: 429 }
    );
  }

  const documentId = crypto.randomUUID();
  const storagePath = `${user.id}/${documentId}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: insertError } = await supabase.from("documents").insert({
    id: documentId,
    user_id: user.id,
    title: file.name,
    file_type: fileType,
    file_size: file.size,
    storage_path: storagePath,
    status: "processing",
  });
  if (insertError) {
    console.error("Could not create document", insertError);
    return NextResponse.json({ error: "Upload failed. Please try again." }, { status: 500 });
  }

  after(() =>
    processDocument(
      { documentId, userId: user.id, storagePath, fileType, mimeType: file.type, buffer },
      createServiceRoleClient()
    )
  );

  return NextResponse.json({ document: { id: documentId, status: "processing" } });
}
