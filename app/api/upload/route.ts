import { AppError, toErrorResponse } from "@/lib/errors";
import { getStorageProvider } from "@/services/storage";
import { assertPdfFile } from "@/services/storage/pdf-validation";
import { recordUploadedPdf } from "@/services/uploads";
import { getOrCreateCurrentUser } from "@/services/users";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const user = await getOrCreateCurrentUser();

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      throw new AppError("Attach a PDF file under the 'file' field.", 400);
    }

    assertPdfFile(file);
    const storage = getStorageProvider();
    const storedPdf = await storage.uploadPdf({
      file,
      userId: user.id,
      origin: request.url
    });

    await recordUploadedPdf({
      userId: user.id,
      storageProvider: storedPdf.provider,
      key: storedPdf.key,
      url: storedPdf.url,
      name: storedPdf.name,
      contentType: storedPdf.contentType,
      size: storedPdf.size
    });

    return Response.json({
      key: storedPdf.key,
      url: storedPdf.url,
      name: storedPdf.name
    });
  } catch (error) {
    return toErrorResponse(error);
  }
}
