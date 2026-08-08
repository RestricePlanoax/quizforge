import { randomUUID } from "node:crypto";

import { createClient } from "@supabase/supabase-js";

import { AppError } from "@/lib/errors";
import { fileToValidatedPdfBuffer } from "@/services/storage/pdf-validation";
import type {
  FileStorageProvider,
  StoredPdf,
  UploadPdfParams
} from "@/services/storage/types";

function getSupabaseConfig() {
  const url = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = process.env.SUPABASE_STORAGE_BUCKET ?? "quizforge-pdfs";

  if (!url || !serviceRoleKey) {
    throw new AppError(
      "Supabase Storage is not configured. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.",
      500
    );
  }

  return { url, serviceRoleKey, bucket };
}

function supabaseAdminClient() {
  const { url, serviceRoleKey } = getSupabaseConfig();

  return createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  });
}

function safeFileName(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export const supabaseStorageProvider: FileStorageProvider = {
  id: "supabase",

  async uploadPdf({ file, userId }: UploadPdfParams): Promise<StoredPdf> {
    const buffer = await fileToValidatedPdfBuffer(file);
    const { bucket } = getSupabaseConfig();
    const client = supabaseAdminClient();
    const key = `${userId}/${randomUUID()}-${safeFileName(file.name) || "upload.pdf"}`;

    const { error } = await client.storage.from(bucket).upload(key, buffer, {
      contentType: "application/pdf",
      upsert: false
    });

    if (error) {
      throw new AppError(`Supabase upload failed: ${error.message}`, 502);
    }

    const { data } = await client.storage
      .from(bucket)
      .createSignedUrl(key, 60 * 60);

    return {
      provider: "supabase",
      key,
      url: data?.signedUrl ?? `supabase://${bucket}/${key}`,
      name: file.name,
      contentType: "application/pdf",
      size: file.size
    };
  },

  async getPdfBuffer(key: string) {
    const { bucket } = getSupabaseConfig();
    const client = supabaseAdminClient();
    const { data, error } = await client.storage.from(bucket).download(key);

    if (error || !data) {
      throw new AppError(
        `Could not read uploaded PDF from Supabase: ${error?.message ?? "missing file"}`,
        400
      );
    }

    const buffer = Buffer.from(await data.arrayBuffer());

    if (buffer.subarray(0, 5).toString("utf8") !== "%PDF-") {
      throw new AppError("The uploaded file must be a valid PDF.", 400);
    }

    return buffer;
  }
};
