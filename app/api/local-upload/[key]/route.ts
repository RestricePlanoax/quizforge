import { AppError, toErrorResponse } from "@/lib/errors";
import { getStorageProvider } from "@/services/storage";

export const runtime = "nodejs";

function localUploadsEnabled() {
  return process.env.NEXT_PUBLIC_ENABLE_LOCAL_UPLOADS === "true";
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ key: string }> }
) {
  try {
    if (!localUploadsEnabled()) {
      throw new AppError("Local uploads are disabled.", 404);
    }

    const { key } = await context.params;
    const file = await getStorageProvider("local").getPdfBuffer(key);

    return new Response(new Uint8Array(file), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Length": String(file.byteLength),
        "Cache-Control": "private, max-age=300"
      }
    });
  } catch (error) {
    return toErrorResponse(error);
  }
}
