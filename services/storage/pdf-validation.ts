import { AppError } from "@/lib/errors";
import { MAX_PDF_BYTES } from "@/services/storage/types";

export function assertPdfFile(file: File) {
  const isPdf =
    file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");

  if (!isPdf) {
    throw new AppError("Only PDF uploads are supported.", 400);
  }

  if (file.size === 0) {
    throw new AppError("The uploaded PDF is empty.", 400);
  }

  if (file.size > MAX_PDF_BYTES) {
    throw new AppError("PDFs must be 16MB or smaller.", 413);
  }
}

export async function fileToValidatedPdfBuffer(file: File) {
  assertPdfFile(file);

  const buffer = Buffer.from(await file.arrayBuffer());
  assertPdfBuffer(buffer);

  return buffer;
}

export function assertPdfBuffer(buffer: Buffer) {
  if (buffer.byteLength === 0) {
    throw new AppError("The uploaded PDF is empty.", 400);
  }

  if (buffer.byteLength > MAX_PDF_BYTES) {
    throw new AppError("PDFs must be 16MB or smaller.", 413);
  }

  if (buffer.subarray(0, 5).toString("utf8") !== "%PDF-") {
    throw new AppError("The uploaded file must be a valid PDF.", 400);
  }
}
