import { AppError } from "@/lib/errors";
import { MAX_PDF_BYTES } from "@/services/storage/types";

const MAX_PROMPT_CHARS = 90_000;

export async function fetchPdfBuffer(fileUrl: string) {
  const response = await fetch(fileUrl, {
    signal: AbortSignal.timeout(20_000)
  });

  if (!response.ok) {
    throw new AppError("We could not read the uploaded PDF.", 400);
  }

  const contentLength = response.headers.get("content-length");
  if (contentLength && Number(contentLength) > MAX_PDF_BYTES) {
    throw new AppError("PDFs must be 16MB or smaller.", 413);
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (contentType && !contentType.includes("pdf") && !contentType.includes("octet-stream")) {
    throw new AppError("The uploaded file must be a PDF.", 400);
  }

  const arrayBuffer = await response.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (buffer.byteLength === 0) {
    throw new AppError("The uploaded PDF is empty.", 400);
  }

  if (buffer.byteLength > MAX_PDF_BYTES) {
    throw new AppError("PDFs must be 16MB or smaller.", 413);
  }

  if (buffer.subarray(0, 5).toString("utf8") !== "%PDF-") {
    throw new AppError("The uploaded file must be a valid PDF.", 400);
  }

  return buffer;
}

export async function extractPdfText(buffer: Buffer) {
  try {
    const pdfParse = (await import("pdf-parse")).default;
    const parsed = await pdfParse(buffer);
    const cleaned = cleanPdfText(parsed.text);

    if (!cleaned) {
      throw new AppError("We could not find readable text in this PDF.", 400);
    }

    return cleaned.slice(0, MAX_PROMPT_CHARS);
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    throw new AppError("This PDF could not be processed. Try another file.", 400);
  }
}

export function cleanPdfText(text: string) {
  return text
    .replace(/\u0000/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
